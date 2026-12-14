'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Bell, Search, MessageSquare, ChevronDown, User, Settings, LogOut, Menu, Home } from 'lucide-react';
import authStorage from '@/lib/authStorage';
import { UserInfo } from '@/types/auth';

export interface DashboardHeaderProps {
  role?: string;
  title?: string;
  subtitle?: string;
  user?: Partial<UserInfo> | Record<string, any> | null;
  userInfo?: Partial<UserInfo> | Record<string, any> | null;
  onToggleSidebar?: () => void;
  onMenuClick?: () => void;
  showSidebarToggle?: boolean;
  unreadNotifications?: number;
  notificationCount?: number;
  unreadMessages?: number;
  onOpenSearch?: () => void;
  onOpenNotifications?: () => void;
  onOpenMessages?: () => void;
  onViewProfile?: () => void;
  onEditProfile?: () => void;
  onLogout?: () => void;
  rightContent?: React.ReactNode;
}

export default function DashboardHeader({
  role = 'student',
  title,
  subtitle,
  user: propUser,
  userInfo: propUserInfo,
  onToggleSidebar,
  onMenuClick,
  showSidebarToggle = true,
  unreadNotifications = 0,
  notificationCount = 0,
  unreadMessages = 0,
  onOpenSearch,
  onOpenNotifications,
  onOpenMessages,
  onViewProfile,
  onEditProfile,
  onLogout,
  rightContent,
}: DashboardHeaderProps) {
  const router = useRouter();
  const _pathname = usePathname();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<Partial<UserInfo> | Record<string, any> | null>(propUser || propUserInfo || null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (propUser || propUserInfo) {
      setCurrentUser(propUser || propUserInfo || null);
    } else {
      const stored = authStorage.getUserInfo();
      if (stored) {
        setCurrentUser(stored);
      }
    }
  }, [propUser, propUserInfo]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    setProfileDropdownOpen(false);
    if (onLogout) {
      onLogout();
    } else {
      authStorage.clearTokens();
      router.push('/login');
    }
  };

  const handleToggle = onToggleSidebar || onMenuClick;
  const effectiveNotifications = unreadNotifications || notificationCount;

  const roleBadgeColors: Record<string, string> = {
    student: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    teacher: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    parent: 'bg-amber-50 text-amber-700 border-amber-200',
    admin: 'bg-purple-50 text-purple-700 border-purple-200',
  };

  const userName = (currentUser as any)?.full_name ||
    (currentUser as any)?.username ||
    `${(currentUser as any)?.first_name || ''} ${(currentUser as any)?.last_name || ''}`.trim() ||
    'User';
  const userEmail = (currentUser as any)?.email || '';
  const avatarUrl = (currentUser as any)?.profile_picture || (currentUser as any)?.avatar;

  return (
    <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3 transition-all">
      <div className="flex items-center justify-between gap-4">
        {/* Left: Mobile Menu Toggle + Breadcrumbs/Title */}
        <div className="flex items-center gap-3 min-w-0">
          {showSidebarToggle && handleToggle && (
            <button
              type="button"
              onClick={handleToggle}
              className="p-2 -ml-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 lg:hidden transition-colors"
              aria-label="Toggle navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
          <div className="min-w-0 flex items-center gap-2">
            <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors hidden sm:inline-flex">
              <Home className="w-4 h-4" />
            </Link>
            {title && (
              <div className="min-w-0">
                <h1 className="text-lg sm:text-xl font-bold text-slate-900 truncate tracking-tight font-lilita">{title}</h1>
                {subtitle && <p className="text-xs text-slate-500 truncate hidden sm:block">{subtitle}</p>}
              </div>
            )}
          </div>
        </div>

        {/* Center: Search */}
        <div className="hidden md:flex items-center flex-1 max-w-xs mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search..."
              onClick={onOpenSearch}
              className="w-full pl-9 pr-4 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
          </div>
        </div>

        {/* Right: Actions & User Dropdown */}
        <div className="flex items-center gap-2 sm:gap-3 ml-auto">
          {rightContent}

          {onOpenSearch && (
            <button
              type="button"
              onClick={onOpenSearch}
              className="p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 md:hidden transition-colors"
              aria-label="Search"
            >
              <Search className="w-5 h-5" />
            </button>
          )}

          {onOpenMessages && (
            <button
              type="button"
              onClick={onOpenMessages}
              className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              aria-label="Messages"
            >
              <MessageSquare className="w-5 h-5" />
              {unreadMessages > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-emerald-500 rounded-full ring-2 ring-white" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenNotifications}
            className="relative p-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5" />
            {effectiveNotifications > 0 && (
              <span className="absolute top-1.5 right-1.5 min-w-[16px] h-4 px-1 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                {effectiveNotifications}
              </span>
            )}
          </button>

          <div className="h-6 w-px bg-slate-200 mx-1 hidden sm:block" />

          {/* User Menu */}
          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              className="flex items-center gap-2.5 p-1 sm:px-2 sm:py-1 rounded-xl hover:bg-slate-100 transition-colors text-left"
              aria-expanded={profileDropdownOpen}
            >
              <div className="w-8 h-8 rounded-full bg-blue-100 text-[#015575] flex items-center justify-center font-bold text-xs border border-blue-200 overflow-hidden relative">
                {avatarUrl ? (
                  <Image
                    src={avatarUrl}
                    alt={userName}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                ) : (
                  <span>{userName ? userName[0].toUpperCase() : 'U'}</span>
                )}
              </div>
              <div className="hidden md:block min-w-0">
                <p className="text-xs font-semibold text-slate-800 truncate max-w-[120px]">{userName}</p>
                <span className={`inline-block text-[10px] font-medium px-1.5 py-0.2 rounded-full border ${roleBadgeColors[role] || roleBadgeColors.student}`}>
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </span>
              </div>
              <ChevronDown className="w-4 h-4 text-slate-400 hidden sm:block" />
            </button>

            {profileDropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-sm font-semibold text-slate-800 truncate">{userName}</p>
                  {userEmail && <p className="text-xs text-slate-500 truncate">{userEmail}</p>}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    if (onViewProfile) onViewProfile();
                    else router.push(`/${role}/profile`);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <User className="w-4 h-4 text-slate-400" />
                  My Profile
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    if (onEditProfile) onEditProfile();
                    else router.push(`/${role}/settings`);
                  }}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <Settings className="w-4 h-4 text-slate-400" />
                  Account Settings
                </button>

                <div className="my-1 border-t border-slate-100" />

                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <LogOut className="w-4 h-4 text-rose-500" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
