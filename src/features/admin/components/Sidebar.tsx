import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap,
  UserPlus,
  CreditCard,
  FileText,
  Calendar,
  Settings
} from 'lucide-react';

const Sidebar = () => {
  const pathname = usePathname();
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Users, label: 'Users', path: '/users' },
    { icon: GraduationCap, label: 'Teachers', path: '/teachers' },
    { icon: UserPlus, label: 'Students', path: '/students' },
    { icon: CreditCard, label: 'Transactions', path: '/transactions' },
    { icon: FileText, label: 'Blogs', path: '/blogs' },
    { icon: Calendar, label: 'Events', path: '/events' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <div className="h-screen w-64 text-gray-900 p-4" style={{ backgroundColor: '#87CEEB' }}>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Admin Panel</h1>
      </div>
      <nav>
        {menuItems.map((item) => {
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center space-x-3 p-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-800'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default Sidebar;