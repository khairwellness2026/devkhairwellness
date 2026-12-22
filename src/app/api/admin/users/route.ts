import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const createUserSchema = z.object({
  email: z.string().trim().email('Valid email address is required').max(255),
  full_name: z.string().trim().min(1, 'Full name is required').max(150),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR']),
  password: z.string().min(10, 'Password must be at least 10 characters').max(128),
});

const updateUserSchema = z
  .object({
    userId: z.string().uuid('Invalid user ID'),
    role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR']).optional(),
    full_name: z.string().trim().min(1, 'Full name cannot be empty').max(150).optional(),
  })
  .refine((data) => data.role !== undefined || data.full_name !== undefined, {
    message: 'Provide role or full_name to update',
  });

const deleteUserSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
});

async function getSuperAdminUserIds(
  supabase: NonNullable<ReturnType<typeof getServiceRoleClient>>
): Promise<Set<string>> {
  const [{ data: profRows, error: pErr }, { data: roleRows, error: rErr }] = await Promise.all([
    supabase.from('profiles').select('id').eq('role', 'SUPER_ADMIN'),
    supabase.from('user_roles').select('user_id').eq('role', 'SUPER_ADMIN'),
  ]);
  if (pErr) throw pErr;
  if (rErr) throw rErr;

  const ids = new Set<string>();
  for (const row of profRows || []) {
    if (row.id) ids.add(row.id);
  }
  for (const row of roleRows || []) {
    if (row.user_id) ids.add(row.user_id);
  }
  return ids;
}

export async function POST(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const { email, full_name, role, password } = createUserSchema.parse(rawBody);
    const normalizedEmail = email.toLowerCase();

    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const { data: createdAuth, error: authErr } = await supabase.auth.admin.createUser({
      email: normalizedEmail,
      password,
      email_confirm: true,
      user_metadata: { full_name },
    });

    if (authErr || !createdAuth?.user) {
      const msg = (authErr?.message || '').toLowerCase();
      if (msg.includes('already') || msg.includes('exists') || msg.includes('registered')) {
        return NextResponse.json(
          { error: 'An account with this email address already exists.' },
          { status: 409 }
        );
      }
      console.error('Supabase auth.admin.createUser error:', authErr);
      return NextResponse.json({ error: 'Failed to create staff account' }, { status: 500 });
    }

    const newUserId = createdAuth.user.id;
    const now = new Date().toISOString();

    const { error: profileErr } = await supabase.from('profiles').upsert(
      {
        id: newUserId,
        email: normalizedEmail,
        full_name,
        role,
        updated_at: now,
      },
      { onConflict: 'id' }
    );

    if (profileErr) {
      console.error('Failed inserting staff profile, rolling back auth user:', profileErr);
      await supabase.auth.admin.deleteUser(newUserId).catch(() => {});
      return NextResponse.json({ error: 'Failed to create staff profile' }, { status: 500 });
    }

    const { error: roleErr } = await supabase
      .from('user_roles')
      .insert({ user_id: newUserId, role });

    if (roleErr) {
      console.error('Failed inserting user_roles, rolling back:', roleErr);
      await supabase.from('profiles').delete().eq('id', newUserId);
      await supabase.auth.admin.deleteUser(newUserId).catch(() => {});
      return NextResponse.json({ error: 'Failed to assign staff role' }, { status: 500 });
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'CREATE_STAFF_USER',
      entityType: 'profile',
      entityId: newUserId,
      metadata: { email: normalizedEmail, role },
    });

    return NextResponse.json(
      {
        success: true,
        user: {
          id: newUserId,
          email: normalizedEmail,
          full_name,
          role,
          created_at: createdAuth.user.created_at || now,
        },
      },
      { status: 201 }
    );
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid staff user payload' },
        { status: 400 }
      );
    }
    console.error('Create staff user error:', err);
    return NextResponse.json({ error: 'Failed to create staff user' }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const { userId, role, full_name } = updateUserSchema.parse(rawBody);
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    // Prevent removing the last SUPER_ADMIN across BOTH profiles and user_roles
    if (role !== undefined && role !== 'SUPER_ADMIN') {
      const superAdminIds = await getSuperAdminUserIds(supabase);
      if (superAdminIds.has(userId) && superAdminIds.size <= 1) {
        return NextResponse.json(
          { error: 'Cannot demote the only remaining SUPER_ADMIN account.' },
          { status: 400 }
        );
      }
    }

    const now = new Date().toISOString();
    const { data: existingProfile, error: lookupErr } = await supabase
      .from('profiles')
      .select('id, email, full_name, role')
      .eq('id', userId)
      .maybeSingle();
    if (lookupErr) throw lookupErr;

    if (existingProfile) {
      const profileUpdates: Record<string, unknown> = { updated_at: now };
      if (role !== undefined) profileUpdates.role = role;
      if (full_name !== undefined) profileUpdates.full_name = full_name;

      const { error: profErr } = await supabase
        .from('profiles')
        .update(profileUpdates)
        .eq('id', userId);
      if (profErr) throw profErr;
    } else {
      const { data: authLookup, error: authLookupErr } =
        await supabase.auth.admin.getUserById(userId);
      if (authLookupErr || !authLookup?.user?.email) {
        return NextResponse.json({ error: 'Staff user not found' }, { status: 404 });
      }
      const { data: existingRoleRow } = await supabase
        .from('user_roles')
        .select('role')
        .eq('user_id', userId)
        .limit(1)
        .maybeSingle();

      const resolvedRole = role ?? existingRoleRow?.role ?? 'EDITOR';
      const resolvedName =
        full_name ??
        (typeof authLookup.user.user_metadata?.full_name === 'string'
          ? authLookup.user.user_metadata.full_name
          : null);

      const { error: insertProfErr } = await supabase.from('profiles').insert({
        id: userId,
        email: authLookup.user.email,
        full_name: resolvedName,
        role: resolvedRole,
        updated_at: now,
      });
      if (insertProfErr) throw insertProfErr;
    }

    if (role !== undefined) {
      const { error: delRoleErr } = await supabase
        .from('user_roles')
        .delete()
        .eq('user_id', userId);
      if (delRoleErr) throw delRoleErr;

      const { error: insRoleErr } = await supabase
        .from('user_roles')
        .insert({ user_id: userId, role });
      if (insRoleErr) throw insRoleErr;
    }

    if (full_name !== undefined) {
      await supabase.auth.admin
        .updateUserById(userId, { user_metadata: { full_name } })
        .catch((err) => console.error('Best-effort auth metadata update failed:', err));
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: role !== undefined ? 'UPDATE_USER_ROLE' : 'UPDATE_STAFF_PROFILE',
      entityType: 'profile',
      entityId: userId,
      metadata: {
        ...(role !== undefined ? { newRole: role } : {}),
        ...(full_name !== undefined ? { full_name } : {}),
      },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid user update payload' },
        { status: 400 }
      );
    }
    console.error('Update staff user error:', err);
    return NextResponse.json({ error: 'User update failed' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN']);
  if (errorResponse) return errorResponse;

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json({ error: 'Malformed JSON body' }, { status: 400 });
  }

  try {
    const { userId } = deleteUserSchema.parse(rawBody);

    if (userId === session.id) {
      return NextResponse.json(
        { error: 'You cannot delete your own account.' },
        { status: 400 }
      );
    }

    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    const superAdminIds = await getSuperAdminUserIds(supabase);
    if (superAdminIds.has(userId) && superAdminIds.size <= 1) {
      return NextResponse.json(
        { error: 'Cannot remove the only remaining SUPER_ADMIN account.' },
        { status: 400 }
      );
    }

    const { error: roleDelErr } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', userId);
    if (roleDelErr) throw roleDelErr;

    const { error: profDelErr } = await supabase
      .from('profiles')
      .delete()
      .eq('id', userId);
    if (profDelErr) throw profDelErr;

    const { error: authDelErr } = await supabase.auth.admin.deleteUser(userId);
    if (authDelErr) {
      const msg = (authDelErr.message || '').toLowerCase();
      if (!msg.includes('not found')) {
        throw authDelErr;
      }
    }

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'DELETE_STAFF_USER',
      entityType: 'profile',
      entityId: userId,
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid delete payload' },
        { status: 400 }
      );
    }
    console.error('Delete staff user error:', err);
    return NextResponse.json({ error: 'Failed to delete staff user' }, { status: 500 });
  }
}
