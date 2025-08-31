# 问卷调查系统

一个功能完整的在线问卷调查系统，包含用户端问卷填写和后台管理系统。

## 功能特性

### 用户端功能
- 📝 多种题型支持（单选、多选、填空、评分等）
- 🔄 逻辑跳转和条件显示
- 💾 自动保存草稿
- 📊 实时进度显示
- 🔒 防重复提交
- 📱 响应式设计

### 管理端功能
- 👥 多角色权限管理
- 🎨 可视化问卷设计
- 📈 实时数据统计分析
- 📤 多格式数据导出
- 🎯 问卷模板管理
- 📋 操作日志记录

## 技术栈

- **前端**: React 18 + TypeScript + Tailwind CSS
- **后端**: Node.js + Express + MongoDB
- **认证**: JWT + bcrypt
- **图表**: Chart.js + React-Chartjs-2
- **UI组件**: Headless UI + Heroicons

## 快速开始

### 环境要求
- Node.js 16+
- MongoDB 4.4+
- npm 或 yarn

### 安装依赖
```bash
npm run install-all
```

### 配置环境变量
复制 `server/.env.example` 到 `server/.env` 并配置：
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/survey-system
JWT_SECRET=your-jwt-secret
NODE_ENV=development
```

### 启动开发服务器
```bash
npm run dev
```

- 前端: http://localhost:3000
- 后端: http://localhost:5000

## 项目结构

```
survey-system/
├── client/                 # React前端
│   ├── src/
│   │   ├── components/     # 通用组件
│   │   ├── pages/         # 页面组件
│   │   ├── hooks/         # 自定义Hooks
│   │   ├── services/      # API服务
│   │   ├── types/         # TypeScript类型
│   │   └── utils/         # 工具函数
├── server/                # Node.js后端
│   ├── src/
│   │   ├── controllers/   # 控制器
│   │   ├── models/        # 数据模型
│   │   ├── routes/        # 路由
│   │   ├── middleware/    # 中间件
│   │   └── utils/         # 工具函数
└── docs/                  # 文档
```

## API文档

### 用户端API
- `GET /api/surveys` - 获取问卷列表
- `GET /api/survey/:id` - 获取问卷详情
- `POST /api/answer/submit` - 提交答案
- `POST /api/answer/save` - 保存草稿

### 管理端API
- `POST /api/admin/login` - 管理员登录
- `POST /api/survey/create` - 创建问卷
- `PUT /api/survey/:id` - 更新问卷
- `DELETE /api/survey/:id` - 删除问卷
- `GET /api/statistics/:id` - 获取统计数据

## 部署

### 生产环境构建
```bash
npm run build
```

### Docker部署
```bash
docker-compose up -d
```

## 贡献

欢迎提交Issue和Pull Request！

## 许可证

MIT License