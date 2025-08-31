import React from 'react';
import { useParams } from 'react-router-dom';

const SurveyAnalyticsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">问卷数据分析</h1>
        <p className="mt-2 text-gray-600">查看问卷 #{id} 的详细统计数据</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 基础统计 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">基础统计</h2>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">总提交数</span>
              <span className="font-semibold">156</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">完成率</span>
              <span className="font-semibold">87.5%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">平均用时</span>
              <span className="font-semibold">3分42秒</span>
            </div>
          </div>
        </div>

        {/* 来源分析 */}
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">来源分析</h2>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-gray-600">直接访问</span>
              <span className="font-semibold">45%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">分享链接</span>
              <span className="font-semibold">35%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">二维码</span>
              <span className="font-semibold">20%</span>
            </div>
          </div>
        </div>

        {/* 题目分析 */}
        <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">题目分析</h2>
          <div className="text-gray-600">
            题目详细分析图表将在这里显示...
          </div>
        </div>
      </div>
    </div>
  );
};

export default SurveyAnalyticsPage;