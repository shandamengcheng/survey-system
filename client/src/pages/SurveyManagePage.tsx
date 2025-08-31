import React from 'react';
import { Link } from 'react-router-dom';
import { PlusIcon, EyeIcon, PencilIcon, ChartBarIcon } from '@heroicons/react/24/outline';

const SurveyManagePage: React.FC = () => {
  // 模拟数据
  const surveys = [
    {
      id: 1,
      title: '客户满意度调查',
      status: '进行中',
      responses: 45,
      createdAt: '2024-01-15',
    },
    {
      id: 2,
      title: '产品使用体验调研',
      status: '已结束',
      responses: 128,
      createdAt: '2024-01-10',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">我的问卷</h1>
          <p className="mt-2 text-gray-600">管理您创建的所有问卷</p>
        </div>
        <Link
          to="/survey/create"
          className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          创建问卷
        </Link>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {surveys.map((survey) => (
            <li key={survey.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                      {survey.title}
                    </h3>
                    <div className="mt-2 flex items-center text-sm text-gray-500">
                      <span className="mr-4">状态: {survey.status}</span>
                      <span className="mr-4">回复数: {survey.responses}</span>
                      <span>创建时间: {survey.createdAt}</span>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Link
                      to={`/survey/${survey.id}/fill`}
                      className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <EyeIcon className="h-4 w-4 mr-1" />
                      预览
                    </Link>
                    <Link
                      to={`/survey/${survey.id}/edit`}
                      className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <PencilIcon className="h-4 w-4 mr-1" />
                      编辑
                    </Link>
                    <Link
                      to={`/survey/${survey.id}/analytics`}
                      className="inline-flex items-center px-3 py-1 border border-gray-300 rounded-md text-sm text-gray-700 hover:bg-gray-50"
                    >
                      <ChartBarIcon className="h-4 w-4 mr-1" />
                      统计
                    </Link>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default SurveyManagePage;