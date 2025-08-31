import React from 'react';
import { UsersIcon, DocumentTextIcon, ChartBarIcon, CogIcon } from '@heroicons/react/24/outline';

const AdminDashboardPage: React.FC = () => {
  const stats = [
    {
      name: '总用户数',
      value: '1,234',
      icon: UsersIcon,
      change: '+12%',
      changeType: 'increase',
    },
    {
      name: '总问卷数',
      value: '567',
      icon: DocumentTextIcon,
      change: '+8%',
      changeType: 'increase',
    },
    {
      name: '总回复数',
      value: '12,345',
      icon: ChartBarIcon,
      change: '+23%',
      changeType: 'increase',
    },
    {
      name: '活跃问卷',
      value: '89',
      icon: CogIcon,
      change: '+5%',
      changeType: 'increase',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">管理员仪表板</h1>
        <p className="mt-2 text-gray-600">系统总览和关键指标</p>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat) => (
          <div key={stat.name} className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <stat.icon className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">{stat.name}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-sm text-green-600">{stat.change}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">用户增长趋势</h2>
          <div className="h-64 flex items-center justify-center text-gray-500">
            用户增长图表将在这里显示
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">问卷活跃度</h2>
          <div className="h-64 flex items-center justify-center text-gray-500">
            问卷活跃度图表将在这里显示
          </div>
        </div>
      </div>

      {/* 最近活动 */}
      <div className="mt-8 bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">最近活动</h2>
        </div>
        <div className="px-6 py-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">用户 "张三" 创建了新问卷</p>
                <p className="text-sm text-gray-500">2分钟前</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">问卷 "客户满意度调查" 收到新回复</p>
                <p className="text-sm text-gray-500">5分钟前</p>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-900">用户 "李四" 注册了账户</p>
                <p className="text-sm text-gray-500">10分钟前</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboardPage;