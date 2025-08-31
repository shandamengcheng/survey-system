import React from 'react';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8">
        <h1 className="text-3xl font-bold text-center text-blue-600 mb-8">
          问卷调查系统
        </h1>
        <div className="space-y-4">
          <div className="text-center">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              系统正在启动中...
            </h2>
            <p className="text-gray-600">
              专业的在线问卷调查平台
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-900">多样化题型</h3>
              <p className="text-sm text-blue-700">支持单选、多选、填空等多种题型</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-medium text-green-900">实时统计</h3>
              <p className="text-sm text-green-700">提供丰富的数据分析功能</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-medium text-purple-900">权限管理</h3>
              <p className="text-sm text-purple-700">支持多角色权限管理</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;