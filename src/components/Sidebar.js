import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import './Sidebar.css';

const Sidebar = () => {
  const pathname = usePathname();

  return (
    <div className="sidebar">
      <h2>StudyBuddy</h2>
      <div className="menu-items">
        <Link href="/dashboard/home" className={`menu-item ${pathname === "/dashboard/home" ? "active" : ""}`}>
          <div className="icon">🏠</div> Home
        </Link>
        <Link href="/dashboard/courses" className={`menu-item ${pathname === "/dashboard/courses" ? "active" : ""}`}>
          <div className="icon">📚</div> Courses
        </Link>
        <Link href="/dashboard/assignments" className={`menu-item ${pathname === "/dashboard/assignments" ? "active" : ""}`}>
          <div className="icon">📝</div> Assignments
        </Link>
        <Link href="/dashboard/grades" className={`menu-item ${pathname === "/dashboard/grades" ? "active" : ""}`}>
          <div className="icon">📊</div> Grades
        </Link>
        <Link href="/dashboard/settings" className={`menu-item ${pathname === "/dashboard/settings" ? "active" : ""}`}>
          <div className="icon">⚙️</div> Settings
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;
