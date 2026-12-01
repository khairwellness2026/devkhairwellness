import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { requireAdminApi, logAdminActivity } from '@/lib/auth/admin';

const updateRoleSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  role: z.enum(['SUPER_ADMIN', 'ADMIN', 'EDITOR']),
});

export async function PATCH(req: NextRequest) {
  const { session, errorResponse } = await requireAdminApi(['SUPER_ADMIN']);
  if (errorResponse) return errorResponse;

  try {
    const { userId, role } = updateRoleSchema.parse(await req.json());
    const supabase = getServiceRoleClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database client unavailable' }, { status: 500 });
    }

    // Prevent removing the last SUPER_ADMIN
    if (userId === session.id && role !== 'SUPER_ADMIN') {
      const { count } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'SUPER_ADMIN');
      if ((count || 0) <= 1) {
        return NextResponse.json(
          { error: 'Cannot demote the only remaining SUPER_ADMIN account.' },
          { status: 400 }
        );
      }
    }

    const { error: profErr } = await supabase
      .from('profiles')
      .update({ role, updated_at: new Date().toISOString() })
      .eq('id', userId);
    if (profErr) throw new Error(profErr.message);

    // Keep user_roles table synchronized
    await supabase.from('user_roles').delete().eq('user_id', userId);
    await supabase.from('user_roles').insert({ user_id: userId, role });

    await logAdminActivity({
      userId: session.id,
      userEmail: session.email,
      action: 'UPDATE_USER_ROLE',
      entityType: 'profile',
      entityId: userId,
      metadata: { newRole: role },
    });

    return NextResponse.json({ success: true });
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: 'Invalid role update payload' }, { status: 400 });
    }
    console.error('Update user role error:', err);
    return NextResponse.json({ error: err.message || 'Role update failed' }, { status: 500 });
  }
}
