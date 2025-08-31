import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  HomeIcon,
  DocumentTextIcon,
  PlusIcon,
  ChartBarIcon,
  UserIcon,
  Cog6ToothIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { useAuthStore } from '../stores/authStore.ts';

const Sidebar: React.FC = () => {
  const location = useLocation();
  const { user } = useAuthStore();

  const navigation = [
    { name: '仪表板', href: '/dashboard', icon: HomeIcon },
    { name: '我的问卷', href: '/my-surveys', icon: DocumentTextIcon },
    { name: '创建问卷', href: '/survey/create', icon: PlusIcon },
    { name: '个人资料', href: '/profile', icon: UserIcon },
  ];

  const adminNavigation = [
    { name: '管理后台', href: '/admin', icon: Cog6ToothIcon },
    { name: '用户管理', href: '/admin/users', icon: UsersIcon },
    { name: '系统设置', href: '/admin/settings', icon: Cog6ToothIcon },
  ];

  const isActive = (href: string) => {
    return location.pathname === href;
  };

  return (
    <div className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 md:pt-16">
      <div className="flex-1 flex flex-col min-h-0 bg-white border-r border-gray-200">
        <div className="flex-1 flex flex-col pt-5 pb-4 overflow-y-auto">
          <nav className="mt-5 flex-1 px-2 space-y-1">
            {navigation.map((item) => (
              <Link
                key={item.name}
                to={item.href}
                className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                  isActive(item.href)
                    ? 'bg-blue-100 text-blue-900'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                <item.icon
                  className={`mr-3 flex-shrink-0 h-6 w-6 ${
                    isActive(item.href) ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                  }`}
                />
                {item.name}
              </Link>
            ))}

            {user?.role === 'admin' && (
              <>
                <div className="border-t border-gray-200 mt-6 pt-6">
                  <p className="px-2 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    管理功能
                  </p>
                </div>
                {adminNavigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`group flex items-center px-2 py-2 text-sm font-medium rounded-md transition-colors ${
                      isActive(item.href)
                        ? 'bg-blue-100 text-blue-900'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <item.icon
                      className={`mr-3 flex-shrink-0 h-6 w-6 ${
                        isActive(item.href) ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                      }`}
                    />
                    {item.name}
                  </Link>
                ))}
              </>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;