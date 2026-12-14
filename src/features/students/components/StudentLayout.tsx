'use client';
import React, { useState, useEffect } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import DashboardHeader from '@/components/layout/DashboardHeader';
import DashFooter from '@/components/layout/DashFooter';
import authStorage from '@/lib/authStorage';

export interface StudentLayoutProps {
  children: React.ReactNode;
}

export default function StudentLayout({ children }: StudentLayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userInfo, setUserInfo] = useState<any>(null);

  useEffect(() => {
    const storedUserInfo = authStorage.getUserInfo();
    setUserInfo(storedUserInfo || {});
  }, []);

  return (
    <div className="app-dashboard min-h-screen bg-[#F8FAFC] font-josefin flex flex-col lg:flex-row">
      {/* Sidebar - Always visible on desktop, toggle on mobile */}
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} userInfo={userInfo} />

      {/* Main Section (Header + Content) */}
      <div className="flex flex-col flex-1 lg:pl-64 min-w-0 min-h-screen">
        {/* Header - Always visible */}
        <DashboardHeader
          role="student"
          onToggleSidebar={() => setMobileOpen(true)}
          user={userInfo}
        />

        {/* Main Content */}
        <main className="flex-1 py-6 px-4 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        {/* Footer */}
        <DashFooter />
      </div>
    </div>
  );
}
