import React from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from 'react-query';
import {
  DocumentTextIcon,
  ChartBarIcon,
  UserGroupIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import { surveyAPI } from '../services/api.ts';
import { useAuthStore } from '../stores/authStore.ts';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  const { data: surveys = [], isLoading } = useQuery(
    'my-surveys',
    () => surveyAPI.getMySurveys()
  );

  const { data: stats } = useQuery(
    'dashboard-stats',
    () => surveyAPI.getDashboardStats()
  );

  const recentSurveys = surveys.slice(0, 5);

  const statCards = [
    {
      title: '我的问卷',
      value: stats?.totalSurveys || 0,
      icon: DocumentTextIcon,
      color: 'blue',
      href: '/my-surveys'
    },
    {
      title: '总回复数',
      value: stats?.totalResponses || 0,
      icon: UserGroupIcon,
      color: 'green',
      href: '/my-surveys'
    },
    {
      title: '活跃问卷',
      value: stats?.activeSurveys || 0,
      icon: ChartBarIcon,
      color: 'yellow',
      href: '/my-surveys'
    }
  ];

  const getColorClasses = (color: string) => {
    switch (color) {
      case 'blue':
        return 'bg-blue-500 text-white';
      case 'green':
        return 'bg-green-500 text-white';
      case 'yellow':
        return 'bg-yellow-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          欢迎回来，{user?.name}！
        </h1>
        <p className="text-gray-600">
          这里是您的问卷管理中心，您可以创建、管理和分析您的问卷调查。
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <Link
            key={index}
            to={stat.href}
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center">
              <div className={`p-3 rounded-lg ${getColorClasses(stat.color)}`}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <p className="text-2xl font-semibold text-gray-900">{stat.value}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">快速操作</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <Link
            to="/survey/create"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <PlusIcon className="h-8 w-8 text-blue-500 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">创建新问卷</h3>
              <p className="text-sm text-gray-500">开始创建您的问卷调查</p>
            </div>
          </Link>
          
          <Link
            to="/my-surveys"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <DocumentTextIcon className="h-8 w-8 text-green-500 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">管理问卷</h3>
              <p className="text-sm text-gray-500">查看和编辑您的问卷</p>
            </div>
          </Link>

          <Link
            to="/surveys"
            className="flex items-center p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <EyeIcon className="h-8 w-8 text-purple-500 mr-3" />
            <div>
              <h3 className="font-medium text-gray-900">浏览问卷</h3>
              <p className="text-sm text-gray-500">参与其他人的问卷</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Recent Surveys */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">最近的问卷</h2>
            <Link
              to="/my-surveys"
              className="text-sm text-blue-600 hover:text-blue-500"
            >
              查看全部
            </Link>
          </div>
        </div>
        
        {isLoading ? (
          <div className="p-6">
            <div className="animate-pulse space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                </div>
              ))}
            </div>
          </div>
        ) : recentSurveys.length === 0 ? (
          <div className="p-6 text-center">
            <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">暂无问卷</h3>
            <p className="mt-1 text-sm text-gray-500">开始创建您的第一个问卷吧！</p>
            <div className="mt-6">
              <Link
                to="/survey/create"
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <PlusIcon className="-ml-1 mr-2 h-5 w-5" />
                创建问卷
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {recentSurveys.map((survey) => (
              <div key={survey._id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-medium text-gray-900">
                      {survey.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      {survey.description}
                    </p>
                    <div className="flex items-center mt-2 text-xs text-gray-500">
                      <span>{survey.responseCount || 0} 回复</span>
                      <span className="mx-2">•</span>
                      <span>
                        {new Date(survey.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/survey/${survey._id}/analytics`}
                      className="text-blue-600 hover:text-blue-500"
                    >
                      <ChartBarIcon className="h-5 w-5" />
                    </Link>
                    <Link
                      to={`/survey/${survey._id}/edit`}
                      className="text-gray-600 hover:text-gray-500"
                    >
                      <PencilIcon className="h-5 w-5" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;