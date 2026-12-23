'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { UserRole } from '@/types';
import {
  LayoutDashboard,
  Home,
  FileText,
  Building2,
  Users,
  Image as ImageIcon,
  CalendarCheck,
  Mail,
  FolderOpen,
  Settings,
  Search,
  ShieldCheck,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from 'lucide-react';

interface SidebarProps {
  userRole: UserRole;
  userEmail: string;
}

export default function AdminSidebar({ userRole, userEmail }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: Array<{
    label: string;
    href: string;
    icon: typeof LayoutDashboard;
    badge?: string;
    roles?: UserRole[];
  }> = [
    { label: 'Overview', href: '/admin/dashboard', icon: LayoutDashboard },
    { label: 'Homepage CMS', href: '/admin/homepage', icon: Home },
    { label: 'Page CMS', href: '/admin/pages', icon: FileText },
    { label: 'Departments', href: '/admin/departments', icon: Building2 },
    { label: 'Doctors', href: '/admin/doctors', icon: Users },
    { label: 'Gallery', href: '/admin/gallery', icon: ImageIcon },
    { label: 'Appointments', href: '/admin/appointments', icon: CalendarCheck, badge: 'Live' },
    { label: 'Contact Enquiries', href: '/admin/enquiries', icon: Mail },
    { label: 'Media Library', href: '/admin/media', icon: FolderOpen },
    { label: 'Website Settings', href: '/admin/settings', icon: Settings, roles: ['SUPER_ADMIN', 'ADMIN'] },
    { label: 'SEO Management', href: '/admin/seo', icon: Search },
    { label: 'Users & Roles', href: '/admin/users', icon: ShieldCheck, roles: ['SUPER_ADMIN'] },
    { label: 'Activity Logs', href: '/admin/logs', icon: History, roles: ['SUPER_ADMIN', 'ADMIN'] },
  ];

  // Close mobile drawer on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Escape key & body scroll lock for mobile drawer
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileOpen]);

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } catch {}
    setMobileOpen(false);
    router.push('/admin/login');
    router.refresh();
  };

  const visibleItems = navItems.filter((item) => !item.roles || item.roles.includes(userRole));

  const renderSidebarBody = (isMobileDrawer = false) => (
    <div className="flex flex-col h-full">
      {/* Top Brand Header */}
      <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between gap-3 flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-khair-gold/20 border border-khair-gold/40 flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-4 h-4 text-khair-goldLight" />
          </div>
          <div className="min-w-0">
            <h2 className="font-serif text-base font-bold tracking-tight text-white leading-none truncate">
              KHAIR Admin
            </h2>
            <span className="text-[10px] font-semibold tracking-widest text-khair-goldLight uppercase block mt-0.5">
              Healthcare CMS
            </span>
          </div>
        </div>

        {isMobileDrawer && (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Logged-in Staff Strip */}
      <div className="px-5 py-3 bg-white/[0.04] border-b border-white/10 flex items-center justify-between gap-2 flex-shrink-0">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-white truncate">{userEmail}</p>
          <span className="inline-block px-2 py-0.5 mt-1 text-[9px] font-bold rounded-full bg-khair-gold text-khair-deepForest">
            {userRole}
          </span>
        </div>
        <a
          href="/en"
          target="_blank"
          rel="noopener noreferrer"
          title="View Live Website"
          aria-label="View Live Website"
          className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-khair-goldLight transition-colors flex-shrink-0"
        >
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>

      {/* Scrollable Navigation (clean hidden scrollbar — no white track!) */}
      <nav className="flex-1 overflow-y-auto scrollbar-none px-3 py-3 space-y-0.5">
        {visibleItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                isActive
                  ? 'bg-khair-gold text-khair-deepForest font-bold shadow-sm'
                  : 'text-khair-warmIvory/85 hover:bg-white/10 hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{item.label}</span>
              </div>
              {item.badge && (
                <span
                  className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full flex-shrink-0 ${
                    isActive
                      ? 'bg-khair-deepForest text-khair-goldLight'
                      : 'bg-emerald-500 text-white'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Sign Out */}
      <div className="p-3 border-t border-white/10 flex-shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 flex-shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile & Tablet Compact Top Bar (< lg) */}
      <div className="lg:hidden sticky top-0 z-40 h-14 w-full bg-khair-deepForest text-white px-4 flex items-center justify-between border-b border-khair-gold/25 flex-shrink-0">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open admin menu"
            aria-expanded={mobileOpen}
            className="p-2 -ml-1.5 rounded-lg text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-khair-gold/20 border border-khair-gold/40 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-khair-goldLight" />
            </div>
            <span className="font-serif text-base font-bold text-white truncate">KHAIR Admin</span>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="hidden xs:inline-block px-2 py-0.5 text-[9px] font-bold rounded-full bg-khair-gold text-khair-deepForest">
            {userRole}
          </span>
          <a
            href="/en"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="View Live Website"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-khair-goldLight transition-colors"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Mobile & Tablet Slide-Over Drawer (< lg) */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin navigation"
          className="lg:hidden fixed inset-0 z-50 flex"
        >
          <div
            onClick={() => setMobileOpen(false)}
            className="fixed inset-0 bg-black/55 backdrop-blur-sm"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-khair-deepForest text-white border-r border-khair-gold/20 shadow-2xl">
            {renderSidebarBody(true)}
          </aside>
        </div>
      )}

      {/* Desktop Sticky Full-Height Sidebar (>= lg) */}
      <aside className="hidden lg:flex lg:flex-col lg:sticky lg:top-0 lg:h-screen lg:w-64 bg-khair-deepForest text-white border-r border-khair-gold/20 flex-shrink-0">
        {renderSidebarBody(false)}
      </aside>
    </>
  );
}
