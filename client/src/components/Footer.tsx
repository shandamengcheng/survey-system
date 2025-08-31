import React from 'react';
import { Link } from 'react-router-dom';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-900">
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center">
              <span className="text-2xl font-bold text-white">问卷系统</span>
            </div>
            <p className="mt-4 text-gray-300 text-sm">
              专业的在线问卷调查平台，帮助您轻松创建问卷、收集数据、分析结果。
              功能强大、操作简单，是您进行市场调研、用户反馈、学术研究的最佳选择。
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">
              快速链接
            </h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link to="/" className="text-base text-gray-300 hover:text-white transition-colors">
                  首页
                </Link>
              </li>
              <li>
                <Link to="/surveys" className="text-base text-gray-300 hover:text-white transition-colors">
                  问卷列表
                </Link>
              </li>
              <li>
                <Link to="/login" className="text-base text-gray-300 hover:text-white transition-colors">
                  登录
                </Link>
              </li>
              <li>
                <Link to="/register" className="text-base text-gray-300 hover:text-white transition-colors">
                  注册
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 tracking-wider uppercase">
              支持
            </h3>
            <ul className="mt-4 space-y-4">
              <li>
                <Link to="/help" className="text-base text-gray-300 hover:text-white transition-colors">
                  帮助中心
                </Link>
              </li>
              <li>
                <Link to="/contact" className="text-base text-gray-300 hover:text-white transition-colors">
                  联系我们
                </Link>
              </li>
              <li>
                <Link to="/terms" className="text-base text-gray-300 hover:text-white transition-colors">
                  服务条款
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="text-base text-gray-300 hover:text-white transition-colors">
                  隐私政策
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-gray-700 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-base text-gray-400">
              &copy; 2024 问卷系统. 保留所有权利.
            </p>
            <div className="mt-4 md:mt-0">
              <p className="text-sm text-gray-400">
                技术支持：React + Node.js + MongoDB
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;