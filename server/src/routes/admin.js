const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Survey = require('../models/Survey');
const Answer = require('../models/Answer');
const { 
  authenticateToken, 
  requireAdmin, 
  requireSuperAdmin 
} = require('../middleware/auth');

const router = express.Router();

// Get dashboard statistics
router.get('/dashboard', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const now = new Date();
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    // Basic counts
    const totalUsers = await User.countDocuments();
    const totalSurveys = await Survey.countDocuments();
    const totalAnswers = await Answer.countDocuments({ status: 'completed' });
    const activeSurveys = await Survey.countDocuments({ status: 'published' });

    // Recent activity (last 30 days)
    const recentUsers = await User.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    const recentSurveys = await Survey.countDocuments({
      createdAt: { $gte: thirtyDaysAgo }
    });
    const recentAnswers = await Answer.countDocuments({
      createdAt: { $gte: thirtyDaysAgo },
      status: 'completed'
    });

    // Daily activity trend
    const dailyActivity = await Answer.aggregate([
      {
        $match: {
          createdAt: { $gte: thirtyDaysAgo },
          status: 'completed'
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 }
      }
    ]);

    // Top surveys by response count
    const topSurveys = await Survey.aggregate([
      {
        $lookup: {
          from: 'answers',
          localField: '_id',
          foreignField: 'survey',
          as: 'answers'
        }
      },
      {
        $project: {
          title: 1,
          creator: 1,
          status: 1,
          responseCount: { $size: '$answers' }
        }
      },
      { $sort: { responseCount: -1 } },
      { $limit: 10 }
    ]);

    // User role distribution
    const userRoles = await User.aggregate([
      {
        $group: {
          _id: '$role',
          count: { $sum: 1 }
        }
      }
    ]);

    // Survey category distribution
    const surveyCategories = await Survey.aggregate([
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 }
        }
      }
    ]);

    const dashboard = {
      overview: {
        totalUsers,
        totalSurveys,
        totalAnswers,
        activeSurveys
      },
      recent: {
        users: recentUsers,
        surveys: recentSurveys,
        answers: recentAnswers
      },
      trends: {
        daily: dailyActivity
      },
      topSurveys,
      distributions: {
        userRoles,
        surveyCategories
      }
    };

    res.json({ dashboard });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({ error: '获取仪表板数据失败' });
  }
});

// Get all users (super admin only)
router.get('/users', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, role, status, search } = req.query;
    const skip = (page - 1) * limit;

    let query = {};

    if (role) {
      query.role = role;
    }

    if (status) {
      query.status = status;
    }

    if (search) {
      query.$or = [
        { username: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { 'profile.firstName': { $regex: search, $options: 'i' } },
        { 'profile.lastName': { $regex: search, $options: 'i' } }
      ];
    }

    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await User.countDocuments(query);

    res.json({
      users,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        limit: parseInt(limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: '获取用户列表失败' });
  }
});

// Update user role/status (super admin only)
router.put('/users/:id', authenticateToken, requireSuperAdmin, [
  body('role').optional().isIn(['super_admin', 'admin', 'analyst', 'user']),
  body('status').optional().isIn(['active', 'inactive', 'suspended'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { role, status } = req.body;
    const userId = req.params.id;

    // Prevent self-modification
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ error: '不能修改自己的角色或状态' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    if (role) {
      user.role = role;
    }

    if (status) {
      user.status = status;
    }

    await user.save();

    res.json({
      message: '用户信息更新成功',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: '更新用户信息失败' });
  }
});

// Delete user (super admin only)
router.delete('/users/:id', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const userId = req.params.id;

    // Prevent self-deletion
    if (userId === req.user._id.toString()) {
      return res.status(400).json({ error: '不能删除自己的账户' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ error: '用户不存在' });
    }

    // Check if user has surveys
    const surveyCount = await Survey.countDocuments({ creator: userId });
    if (surveyCount > 0) {
      return res.status(400).json({ 
        error: `用户有 ${surveyCount} 个问卷，请先处理这些问卷` 
      });
    }

    await User.findByIdAndDelete(userId);

    res.json({ message: '用户删除成功' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: '删除用户失败' });
  }
});

// Get system logs (admin only)
router.get('/logs', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 50, level, startDate, endDate } = req.query;
    const skip = (page - 1) * limit;

    // This is a placeholder - in a real system, you'd have a proper logging system
    // For now, we'll return recent user activities
    let query = {};

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    // Get recent surveys and answers as activity logs
    const recentSurveys = await Survey.find(query)
      .populate('creator', 'username')
      .select('title creator status createdAt')
      .sort({ createdAt: -1 })
      .limit(25);

    const recentAnswers = await Answer.find(query)
      .populate('survey', 'title')
      .populate('respondent', 'username')
      .select('survey respondent status createdAt')
      .sort({ createdAt: -1 })
      .limit(25);

    // Combine and format as logs
    const logs = [
      ...recentSurveys.map(survey => ({
        id: survey._id,
        type: 'survey_created',
        message: `问卷 "${survey.title}" 被创建`,
        user: survey.creator?.username || 'Unknown',
        timestamp: survey.createdAt,
        level: 'info'
      })),
      ...recentAnswers.map(answer => ({
        id: answer._id,
        type: 'answer_submitted',
        message: `问卷 "${answer.survey?.title}" 收到新回答`,
        user: answer.respondent?.username || 'Anonymous',
        timestamp: answer.createdAt,
        level: 'info'
      }))
    ].sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    res.json({
      logs: logs.slice(skip, skip + parseInt(limit)),
      pagination: {
        current: parseInt(page),
        total: Math.ceil(logs.length / limit),
        limit: parseInt(limit),
        totalItems: logs.length
      }
    });
  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({ error: '获取系统日志失败' });
  }
});

// Get system settings (admin only)
router.get('/settings', authenticateToken, requireAdmin, async (req, res) => {
  try {
    // In a real system, these would be stored in database
    const settings = {
      general: {
        siteName: 'Survey System',
        siteDescription: '专业的在线问卷调查系统',
        allowRegistration: true,
        defaultUserRole: 'user',
        maxFileSize: 5242880, // 5MB
        supportedLanguages: ['zh-CN', 'en-US']
      },
      email: {
        enabled: false,
        host: process.env.EMAIL_HOST || '',
        port: process.env.EMAIL_PORT || 587,
        secure: false,
        user: process.env.EMAIL_USER || '',
        from: process.env.EMAIL_USER || ''
      },
      security: {
        passwordMinLength: 6,
        sessionTimeout: 7 * 24 * 60 * 60 * 1000, // 7 days
        maxLoginAttempts: 5,
        lockoutDuration: 15 * 60 * 1000 // 15 minutes
      },
      features: {
        allowAnonymousResponses: true,
        enableFileUpload: true,
        enableDataExport: true,
        enableAdvancedAnalytics: true
      }
    };

    res.json({ settings });
  } catch (error) {
    console.error('Get settings error:', error);
    res.status(500).json({ error: '获取系统设置失败' });
  }
});

// Update system settings (super admin only)
router.put('/settings', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    // In a real system, you would validate and save these to database
    const { settings } = req.body;

    // Validate settings structure
    if (!settings || typeof settings !== 'object') {
      return res.status(400).json({ error: '无效的设置数据' });
    }

    // Here you would save to database
    // await SystemSettings.findOneAndUpdate({}, settings, { upsert: true });

    res.json({
      message: '系统设置更新成功',
      settings
    });
  } catch (error) {
    console.error('Update settings error:', error);
    res.status(500).json({ error: '更新系统设置失败' });
  }
});

module.exports = router;