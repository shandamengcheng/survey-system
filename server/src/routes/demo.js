const express = require('express');
const router = express.Router();

// Demo data
const demoSurveys = [
  {
    _id: '1',
    title: '用户体验调研',
    description: '帮助我们了解您对产品的使用体验',
    category: 'satisfaction',
    status: 'published',
    responseCount: 156,
    estimatedTime: 5,
    createdAt: new Date('2024-01-15'),
    endDate: new Date('2024-12-31')
  },
  {
    _id: '2',
    title: '市场调研问卷',
    description: '了解市场需求和用户偏好',
    category: 'market',
    status: 'published',
    responseCount: 89,
    estimatedTime: 8,
    createdAt: new Date('2024-02-01'),
    endDate: new Date('2024-12-31')
  },
  {
    _id: '3',
    title: '教育培训反馈',
    description: '收集培训课程的反馈意见',
    category: 'education',
    status: 'published',
    responseCount: 234,
    estimatedTime: 3,
    createdAt: new Date('2024-01-20'),
    endDate: new Date('2024-12-31')
  }
];

const demoUser = {
  _id: 'demo-user',
  name: '演示用户',
  email: 'demo@example.com',
  role: 'user'
};

// Get public surveys
router.get('/surveys/public', (req, res) => {
  res.json({
    data: demoSurveys
  });
});

// Get my surveys
router.get('/surveys/my', (req, res) => {
  res.json({
    data: demoSurveys.slice(0, 2)
  });
});

// Get dashboard stats
router.get('/surveys/stats', (req, res) => {
  res.json({
    data: {
      totalSurveys: 2,
      activeSurveys: 2,
      totalResponses: 245
    }
  });
});

// Demo login
router.post('/auth/login', (req, res) => {
  const { email, password } = req.body;
  
  if (email === 'demo@example.com' && password === 'demo123') {
    res.json({
      message: '登录成功',
      user: demoUser,
      token: 'demo-token-123'
    });
  } else if (email === 'admin@example.com' && password === 'admin123') {
    res.json({
      message: '登录成功',
      user: { ...demoUser, role: 'admin', name: '管理员' },
      token: 'admin-token-123'
    });
  } else {
    res.status(401).json({ error: '用户名或密码错误' });
  }
});

// Demo register
router.post('/auth/register', (req, res) => {
  const { name, email, password } = req.body;
  
  res.status(201).json({
    message: '注册成功',
    user: { ...demoUser, name, email },
    token: 'demo-token-123'
  });
});

module.exports = router;