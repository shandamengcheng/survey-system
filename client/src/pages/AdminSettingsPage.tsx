import React, { useState } from 'react';

const AdminSettingsPage: React.FC = () => {
  const [settings, setSettings] = useState({
    siteName: '问卷调查系统',
    siteDescription: '专业的在线问卷调查平台',
    allowRegistration: true,
    requireEmailVerification: true,
    maxSurveysPerUser: 10,
    maxResponsesPerSurvey: 1000,
    emailHost: 'smtp.example.com',
    emailPort: '587',
    emailUser: 'noreply@example.com',
    emailPassword: '',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setSettings(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('保存设置:', settings);
    alert('设置已保存');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">系统设置</h1>
        <p className="mt-2 text-gray-600">配置系统参数和功能</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 基本设置 */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">基本设置</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="siteName" className="block text-sm font-medium text-gray-700">
                网站名称
              </label>
              <input
                type="text"
                id="siteName"
                name="siteName"
                value={settings.siteName}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div className="md:col-span-2">
              <label htmlFor="siteDescription" className="block text-sm font-medium text-gray-700">
                网站描述
              </label>
              <textarea
                id="siteDescription"
                name="siteDescription"
                rows={3}
                value={settings.siteDescription}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        {/* 用户设置 */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">用户设置</h2>
          <div className="space-y-4">
            <div className="flex items-center">
              <input
                type="checkbox"
                id="allowRegistration"
                name="allowRegistration"
                checked={settings.allowRegistration}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="allowRegistration" className="ml-2 text-sm text-gray-700">
                允许用户注册
              </label>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="requireEmailVerification"
                name="requireEmailVerification"
                checked={settings.requireEmailVerification}
                onChange={handleInputChange}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <label htmlFor="requireEmailVerification" className="ml-2 text-sm text-gray-700">
                需要邮箱验证
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="maxSurveysPerUser" className="block text-sm font-medium text-gray-700">
                  每用户最大问卷数
                </label>
                <input
                  type="number"
                  id="maxSurveysPerUser"
                  name="maxSurveysPerUser"
                  value={settings.maxSurveysPerUser}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <div>
                <label htmlFor="maxResponsesPerSurvey" className="block text-sm font-medium text-gray-700">
                  每问卷最大回复数
                </label>
                <input
                  type="number"
                  id="maxResponsesPerSurvey"
                  name="maxResponsesPerSurvey"
                  value={settings.maxResponsesPerSurvey}
                  onChange={handleInputChange}
                  className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        {/* 邮件设置 */}
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">邮件设置</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="emailHost" className="block text-sm font-medium text-gray-700">
                SMTP 主机
              </label>
              <input
                type="text"
                id="emailHost"
                name="emailHost"
                value={settings.emailHost}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="emailPort" className="block text-sm font-medium text-gray-700">
                SMTP 端口
              </label>
              <input
                type="text"
                id="emailPort"
                name="emailPort"
                value={settings.emailPort}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="emailUser" className="block text-sm font-medium text-gray-700">
                邮箱用户名
              </label>
              <input
                type="email"
                id="emailUser"
                name="emailUser"
                value={settings.emailUser}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>

            <div>
              <label htmlFor="emailPassword" className="block text-sm font-medium text-gray-700">
                邮箱密码
              </label>
              <input
                type="password"
                id="emailPassword"
                name="emailPassword"
                value={settings.emailPassword}
                onChange={handleInputChange}
                className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700"
          >
            保存设置
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminSettingsPage;