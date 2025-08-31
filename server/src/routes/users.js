const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Survey = require('../models/Survey');
const Answer = require('../models/Answer');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Get user's own surveys
router.get('/my-surveys', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status, category } = req.query;
    const skip = (page - 1) * limit;

    let query = { creator: req.user._id };

    if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    const surveys = await Survey.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Survey.countDocuments(query);

    res.json({
      surveys,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        limit: parseInt(limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get my surveys error:', error);
    res.status(500).json({ error: '获取我的问卷失败' });
  }
});

// Get user's survey responses (surveys they filled out)
router.get('/my-responses', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    let query = { respondent: req.user._id };

    if (status) {
      query.status = status;
    }

    const responses = await Answer.find(query)
      .populate('survey', 'title description category')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Answer.countDocuments(query);

    res.json({
      responses,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        limit: parseInt(limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get my responses error:', error);
    res.status(500).json({ error: '获取我的回答失败' });
  }
});

// Get user statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;

    // Survey statistics
    const totalSurveys = await Survey.countDocuments({ creator: userId });
    const publishedSurveys = await Survey.countDocuments({ 
      creator: userId, 
      status: 'published' 
    });
    const draftSurveys = await Survey.countDocuments({ 
      creator: userId, 
      status: 'draft' 
    });

    // Response statistics
    const totalResponses = await Answer.countDocuments({ 
      survey: { $in: await Survey.find({ creator: userId }).distinct('_id') },
      status: 'completed'
    });

    const myResponses = await Answer.countDocuments({ 
      respondent: userId,
      status: 'completed'
    });

    // Recent activity
    const recentSurveys = await Survey.find({ creator: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .select('title status createdAt statistics');

    const recentResponses = await Answer.find({ respondent: userId })
      .populate('survey', 'title')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('survey status createdAt');

    // Monthly activity (last 12 months)
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const monthlySurveys = await Survey.aggregate([
      {
        $match: {
          creator: userId,
          createdAt: { $gte: twelveMonthsAgo }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    const stats = {
      overview: {
        totalSurveys,
        publishedSurveys,
        draftSurveys,
        totalResponses,
        myResponses
      },
      recent: {
        surveys: recentSurveys,
        responses: recentResponses
      },
      trends: {
        monthly: monthlySurveys
      }
    };

    res.json({ stats });
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: '获取用户统计失败' });
  }
});

// Update user preferences
router.put('/preferences', authenticateToken, [
  body('language').optional().isIn(['zh-CN', 'en-US']),
  body('timezone').optional().isString(),
  body('emailNotifications').optional().isBoolean(),
  body('theme').optional().isIn(['light', 'dark', 'auto'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const user = req.user;
    const { language, timezone, emailNotifications, theme } = req.body;

    if (language !== undefined) {
      user.settings.language = language;
    }

    if (timezone !== undefined) {
      user.settings.timezone = timezone;
    }

    if (emailNotifications !== undefined) {
      user.settings.emailNotifications = emailNotifications;
    }

    if (theme !== undefined) {
      user.settings.theme = theme;
    }

    await user.save();

    res.json({
      message: '偏好设置更新成功',
      settings: user.settings
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({ error: '更新偏好设置失败' });
  }
});

// Get user activity log
router.get('/activity', authenticateToken, async (req, res) => {
  try {
    const { page = 1, limit = 20, type } = req.query;
    const skip = (page - 1) * limit;
    const userId = req.user._id;

    let activities = [];

    // Get survey activities
    if (!type || type === 'surveys') {
      const surveys = await Survey.find({ creator: userId })
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .select('title status createdAt updatedAt');

      activities.push(...surveys.map(survey => ({
        id: survey._id,
        type: 'survey',
        action: 'created',
        title: survey.title,
        status: survey.status,
        timestamp: survey.createdAt
      })));
    }

    // Get response activities
    if (!type || type === 'responses') {
      const responses = await Answer.find({ respondent: userId })
        .populate('survey', 'title')
        .sort({ createdAt: -1 })
        .limit(parseInt(limit))
        .select('survey status createdAt');

      activities.push(...responses.map(response => ({
        id: response._id,
        type: 'response',
        action: response.status === 'completed' ? 'submitted' : 'saved',
        title: response.survey?.title || 'Unknown Survey',
        status: response.status,
        timestamp: response.createdAt
      })));
    }

    // Sort by timestamp and paginate
    activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    const paginatedActivities = activities.slice(skip, skip + parseInt(limit));

    res.json({
      activities: paginatedActivities,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(activities.length / limit),
        limit: parseInt(limit),
        totalItems: activities.length
      }
    });
  } catch (error) {
    console.error('Get user activity error:', error);
    res.status(500).json({ error: '获取活动记录失败' });
  }
});

// Delete user account
router.delete('/account', authenticateToken, [
  body('password').notEmpty().withMessage('请输入密码确认删除'),
  body('confirmation').equals('DELETE').withMessage('请输入 DELETE 确认删除')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { password } = req.body;
    const user = await User.findById(req.user._id);

    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: '密码错误' });
    }

    // Check if user has active surveys
    const activeSurveys = await Survey.countDocuments({
      creator: user._id,
      status: 'published'
    });

    if (activeSurveys > 0) {
      return res.status(400).json({
        error: `您有 ${activeSurveys} 个正在进行的问卷，请先关闭这些问卷`
      });
    }

    // Delete user's surveys and answers
    await Survey.deleteMany({ creator: user._id });
    await Answer.deleteMany({ respondent: user._id });

    // Delete user account
    await User.findByIdAndDelete(user._id);

    res.json({ message: '账户删除成功' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ error: '删除账户失败' });
  }
});

// Export user data
router.get('/export', authenticateToken, async (req, res) => {
  try {
    const userId = req.user._id;
    const user = await User.findById(userId).select('-password');

    // Get user's surveys
    const surveys = await Survey.find({ creator: userId });

    // Get user's responses
    const responses = await Answer.find({ respondent: userId })
      .populate('survey', 'title');

    const exportData = {
      user: user.toJSON(),
      surveys: surveys.map(survey => survey.toJSON()),
      responses: responses.map(response => response.toJSON()),
      exportedAt: new Date()
    };

    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="user-data-${userId}.json"`);
    res.json(exportData);
  } catch (error) {
    console.error('Export user data error:', error);
    res.status(500).json({ error: '导出用户数据失败' });
  }
});

module.exports = router;