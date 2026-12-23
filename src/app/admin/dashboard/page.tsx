import Link from 'next/link';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import { requireAdmin } from '@/lib/auth/admin';
import { getAppointments } from '@/services/appointmentService';
import { getContactSubmissions } from '@/services/enquiryService';
import {
  getAdminDepartmentsByLocale,
  getAdminDoctorsByLocale,
  getAdminGalleryImagesByLocale,
} from '@/services/contentService';
import { CalendarCheck, Users, Building2, Mail, ArrowRight } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminDashboardPage() {
  const session = await requireAdmin();

  const [appointments, submissions, deptsByLoc, docsByLoc, galleryByLoc] = await Promise.all([
    getAppointments(),
    getContactSubmissions(),
    getAdminDepartmentsByLocale(),
    getAdminDoctorsByLocale(),
    getAdminGalleryImagesByLocale(),
  ]);

  const departments = deptsByLoc.en;
  const doctors = docsByLoc.en;
  const galleryImages = galleryByLoc.en;

  const totalAppointments = appointments.length;
  const newAppointments = appointments.filter((a) => a.status === 'New').length;
  const newSubmissions = submissions.filter((s) => s.status === 'New').length;

  const stats = [
    {
      title: 'Total Appointments',
      value: totalAppointments,
      subtitle: `${newAppointments} awaiting review`,
      href: '/admin/appointments',
      icon: CalendarCheck,
      color: 'bg-emerald-500',
    },
    {
      title: 'Contact Enquiries',
      value: submissions.length,
      subtitle: `${newSubmissions} new enquiries`,
      href: '/admin/enquiries',
      icon: Mail,
      color: 'bg-blue-500',
    },
    {
      title: 'Clinical Departments',
      value: departments.length,
      subtitle: `${departments.filter((d) => d.is_published).length} published in 3 languages`,
      href: '/admin/departments',
      icon: Building2,
      color: 'bg-amber-500',
    },
    {
      title: 'Medical Specialists',
      value: doctors.length,
      subtitle: `${doctors.filter((d) => d.is_published).length} active consultants`,
      href: '/admin/doctors',
      icon: Users,
      color: 'bg-teal-500',
    },
  ];

  return (
    <div className="flex flex-col lg:flex-row w-full min-h-screen bg-gray-50">
      <AdminSidebar userRole={session.role} userEmail={session.email} />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminHeader
          title="Dashboard Overview"
          subtitle="Real-time clinical management and content metrics"
        />

        <div className="p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8 w-full max-w-7xl">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <Link
                  key={stat.title}
                  href={stat.href}
                  className="bg-white p-5 sm:p-6 rounded-2xl border border-gray-200/80 shadow-sm hover:border-khair-gold/60 hover:shadow-md transition-all flex items-center justify-between gap-4"
                >
                  <div className="space-y-1 min-w-0">
                    <p className="text-[11px] font-semibold text-gray-500 uppercase tracking-wider truncate">
                      {stat.title}
                    </p>
                    <p className="text-3xl font-serif font-bold text-khair-deepForest">
                      {stat.value}
                    </p>
                    <p className="text-[11px] text-gray-400 font-medium truncate">{stat.subtitle}</p>
                  </div>
                  <div
                    className={`w-11 h-11 sm:w-12 sm:h-12 rounded-2xl ${stat.color} text-white flex items-center justify-center shadow-sm flex-shrink-0`}
                  >
                    <Icon className="w-5 h-5 sm:w-6 sm:h-6" />
                  </div>
                </Link>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-7 bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-sm space-y-4 min-w-0">
              <div className="flex items-center justify-between pb-2 border-b border-gray-100">
                <div>
                  <h3 className="font-serif text-lg font-bold text-khair-deepForest">
                    Recent Consultation Enquiries
                  </h3>
                  <p className="text-xs text-gray-400">Incoming patient appointment requests</p>
                </div>
                <Link
                  href="/admin/appointments"
                  className="text-xs font-bold text-khair-botanical hover:underline flex items-center gap-1"
                >
                  <span>View All</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {appointments.length > 0 ? (
                <div className="overflow-x-auto -mx-2 px-2">
                  <table className="w-full min-w-[520px] text-left text-xs">
                    <thead>
                      <tr className="text-gray-400 border-b border-gray-100">
                        <th className="py-2.5 pr-3 font-medium whitespace-nowrap">Ref #</th>
                        <th className="py-2.5 pr-3 font-medium whitespace-nowrap">Patient</th>
                        <th className="py-2.5 pr-3 font-medium whitespace-nowrap">Department</th>
                        <th className="py-2.5 pr-3 font-medium whitespace-nowrap">Date</th>
                        <th className="py-2.5 font-medium whitespace-nowrap">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {appointments.slice(0, 5).map((app) => (
                        <tr key={app.id} className="hover:bg-gray-50/60 transition-colors">
                          <td className="py-3 pr-3 font-mono font-bold text-khair-deepForest whitespace-nowrap">
                            {app.reference_no}
                          </td>
                          <td className="py-3 pr-3 font-semibold text-gray-800 whitespace-nowrap">
                            {app.patient_name}
                          </td>
                          <td className="py-3 pr-3 text-gray-600 whitespace-nowrap">
                            {app.department_name || 'General Consultation'}
                          </td>
                          <td className="py-3 pr-3 text-gray-500 whitespace-nowrap">
                            {app.preferred_date}
                          </td>
                          <td className="py-3 whitespace-nowrap">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                                app.status === 'New'
                                  ? 'bg-amber-100 text-amber-700'
                                  : app.status === 'Confirmed'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : 'bg-gray-100 text-gray-600'
                              }`}
                            >
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-8 text-center text-xs text-gray-400">
                  No appointment enquiries received yet.
                </div>
              )}
            </div>

            <div className="xl:col-span-5 bg-white rounded-2xl border border-gray-200/80 p-5 sm:p-6 shadow-sm space-y-5 min-w-0">
              <div>
                <h3 className="font-serif text-lg font-bold text-khair-deepForest">
                  Website Health &amp; CMS Status
                </h3>
                <p className="text-xs text-gray-400">Active content items in database</p>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-gray-50">
                  <span className="font-semibold text-gray-700">Supported Languages</span>
                  <span className="font-bold text-khair-deepForest">
                    English (en), हिन्दी (hi), العربية (ar)
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-gray-50">
                  <span className="font-semibold text-gray-700">Media Storage Engine</span>
                  <span className="font-bold text-khair-deepForest">Cloudinary (Server-signed)</span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-gray-50">
                  <span className="font-semibold text-gray-700">Database &amp; Auth</span>
                  <span className="font-bold text-khair-deepForest">
                    Supabase PostgreSQL (RLS + RBAC)
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-gray-50">
                  <span className="font-semibold text-gray-700">Gallery Assets</span>
                  <span className="font-bold text-khair-deepForest">
                    {galleryImages.length} total (
                    {galleryImages.filter((g) => g.is_published).length} published)
                  </span>
                </div>
              </div>

              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Link
                  href="/admin/homepage"
                  className="py-3 px-4 text-xs font-bold text-white bg-khair-deepForest hover:bg-khair-darkGreen rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  <span>Homepage CMS</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <Link
                  href="/admin/enquiries"
                  className="py-3 px-4 text-xs font-bold text-khair-deepForest bg-khair-warmIvory hover:bg-khair-softBeige border border-khair-gold/40 rounded-xl flex items-center justify-center gap-2 transition-all"
                >
                  <span>Enquiries ({newSubmissions} New)</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
