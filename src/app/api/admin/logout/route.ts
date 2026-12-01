import { NextResponse } from 'next/server';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { getAdminSession, logAdminActivity } from '@/lib/auth/admin';

export async function POST() {
  try {
    const session = await getAdminSession();
    const supabase = await createServerSupabaseClient();
    await supabase.auth.signOut();

    if (session) {
      await logAdminActivity({
        userId: session.id,
        userEmail: session.email,
        action: 'ADMIN_LOGOUT',
        entityType: 'auth',
        entityId: session.id,
      });
    }

    const response = NextResponse.json({ success: true });
    response.cookies.delete('khair_admin_auth');
    return response;
  } catch (err: any) {
    console.error('Admin logout error:', err);
    return NextResponse.json({ error: 'Logout failed' }, { status: 500 });
  }
}
