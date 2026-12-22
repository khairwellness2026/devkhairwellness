import { redirect } from 'next/navigation';
import { getAdminSession } from '@/lib/auth/admin';
import AdminLoginClient from './AdminLoginClient';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const session = await getAdminSession();
  if (session) {
    redirect('/admin/dashboard');
  }

  return <AdminLoginClient />;
}
