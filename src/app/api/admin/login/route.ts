import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getServiceRoleClient } from '@/lib/supabase/service-role';
import { logAdminActivity } from '@/lib/auth/admin';
import { checkRateLimit, getClientIp } from '@/lib/security/rateLimit';
import { UserRole } from '@/types';

const loginSchema = z.object({
  email: z.string().trim().email('Valid email address is required'),
  password: z.string().min(6, 'Password is required').max(128),
});

const VALID_ROLES: UserRole[] = ['SUPER_ADMIN', 'ADMIN', 'EDITOR'];

export async function POST(req: NextRequest) {
  try {
    const ip = getClientIp(req);
    const rate = checkRateLimit(`admin_login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many login attempts. Try again in ${rate.retryAfterSeconds}s.` },
        { status: 429, headers: { 'Retry-After': String(rate.retryAfterSeconds) } }
      );
    }

    const body = await req.json();
    const { email, password } = loginSchema.parse(body);

    const supabase = await createServerSupabaseClient();
    const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: 'Invalid email or password' },
        { status: 401 }
      );
    }

    // Verify user holds an authorized staff role in profiles or user_roles
    const serviceClient = getServiceRoleClient();
    const db = serviceClient || supabase;

    const [{ data: profile }, { data: roleRows }] = await Promise.all([
      db.from('profiles').select('role, full_name').eq('id', authData.user.id).maybeSingle(),
      db.from('user_roles').select('role').eq('user_id', authData.user.id),
    ]);

    const roles = [
      profile?.role,
      ...(Array.isArray(roleRows) ? roleRows.map((r: any) => r.role) : []),
    ].filter((r): r is UserRole => Boolean(r && VALID_ROLES.includes(r as UserRole)));

    const role: UserRole | null = roles.includes('SUPER_ADMIN')
      ? 'SUPER_ADMIN'
      : roles.includes('ADMIN')
      ? 'ADMIN'
      : roles.includes('EDITOR')
      ? 'EDITOR'
      : null;

    if (!role) {
      await supabase.auth.signOut();
      return NextResponse.json(
        { error: 'Your account is not authorized to access the admin portal.' },
        { status: 403 }
      );
    }

    await logAdminActivity({
      userId: authData.user.id,
      userEmail: authData.user.email,
      action: 'ADMIN_LOGIN',
      entityType: 'auth',
      entityId: authData.user.id,
      metadata: { role, ip },
    });

    const response = NextResponse.json({
      success: true,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        full_name: profile?.full_name || authData.user.email?.split('@')[0],
        role,
      },
    });

    // Clear any legacy insecure cookie if present
    response.cookies.delete('khair_admin_auth');
    return response;
  } catch (err: any) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues[0]?.message || 'Invalid login payload' },
        { status: 400 }
      );
    }
    console.error('Admin login error:', err);
    return NextResponse.json({ error: 'Authentication service unavailable' }, { status: 500 });
  }
}
