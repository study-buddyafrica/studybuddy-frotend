'use client';
import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpen,
  Video,
  Calendar,
  Wallet,
  User,
  LogOut,
  X
} from 'lucide-react';
import authStorage from '@/lib/authStorage';

export interface NavigationItem {
  name: string;
  href: string;
  icon: React.ReactNode;
}

export const navigation: NavigationItem[] = [
  { name: "Home", href: "/teacher-dashboard", icon: <LayoutDashboard className="w-5 h-5" /> },
  { name: "Lessons", href: "/teacher-dashboard/lessons", icon: <BookOpen className="w-5 h-5" /> },
  { name: "Live Classes", href: "/teacher-dashboard/liveclasses", icon: <Video className="w-5 h-5" /> },
  { name: "Schedule", href: "/teacher-dashboard/schedule", icon: <Calendar className="w-5 h-5" /> },
  { name: "My Wallet", href: "/teacher-dashboard/mywallet", icon: <Wallet className="w-5 h-5" /> },
  { name: "My Account", href: "/teacher-dashboard/myaccount", icon: <User className="w-5 h-5" /> },
];

export interface TeacherSidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
  userInfo?: any;
}

export default function TeacherSidebar({
  mobileOpen = false,
  onClose,
  userInfo,
}: TeacherSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    authStorage.clearTokens();
    router.push('/login');
  };

  const avatarSrc = userInfo?.profile_picture || userInfo?.profilePicture || userInfo?.avatar;
  const displayName = userInfo?.username || userInfo?.full_name || userInfo?.first_name || 'Teacher';
  const displayEmail = userInfo?.email || '';

  const sidebarBody = (
    <div className="flex flex-col h-full bg-[#013349] text-white">
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-6 border-b border-white/10 shrink-0">
        <h2 className="text-xl font-lilita tracking-wide text-white">Teacher Portal</h2>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-slate-300 hover:text-white lg:hidden transition-colors"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* User Info */}
      {userInfo && (
        <div className="px-6 py-5 border-b border-white/10 flex flex-col items-center text-center shrink-0">
          <div className="w-14 h-14 rounded-full bg-indigo-500/20 text-white flex items-center justify-center font-bold text-lg border border-white/20 overflow-hidden relative mb-2">
            {avatarSrc ? (
              <Image
                src={avatarSrc}
                alt={displayName}
                fill
                sizes="56px"
                className="object-cover"
              />
            ) : (
              <span>{displayName ? displayName[0].toUpperCase() : 'T'}</span>
            )}
          </div>
          <p className="font-semibold text-sm text-white truncate max-w-[200px]">{displayName}</p>
          {displayEmail && <p className="text-xs text-slate-300 truncate max-w-[200px]">{displayEmail}</p>}
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.name}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#01B0F1] text-white shadow-sm font-semibold'
                  : 'text-[#B4C8DC] hover:bg-white/10 hover:text-white'
              }`}
            >
              <span className="shrink-0">{item.icon}</span>
              <span className="truncate">{item.name}</span>
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-white/10 shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-3 py-2.5 text-sm font-medium text-rose-400 hover:text-white hover:bg-rose-500/20 rounded-xl transition-colors"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={onClose}
        />
      )}

      {/* Mobile Drawer */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 ease-in-out lg:hidden ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarBody}
      </aside>

      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:flex flex-col fixed inset-y-0 left-0 z-30 w-64 border-r border-slate-800 shadow-lg">
        {sidebarBody}
      </aside>
    </>
  );
}
