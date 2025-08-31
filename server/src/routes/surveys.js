const express = require('express');
const { body, query, validationResult } = require('express-validator');
const Survey = require('../models/Survey');
const Answer = require('../models/Answer');
const { 
  authenticateToken, 
  optionalAuth, 
  requireAdmin, 
  canAccessSurvey 
} = require('../middleware/auth');

const router = express.Router();

// Get public surveys list (for users to fill)
router.get('/public', [
  query('category').optional().isIn(['education', 'market_research', 'satisfaction', 'feedback', 'registration', 'other']),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('search').optional().isLength({ max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { category, page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    // Build query
    let query = { 
      status: 'published',
      $or: [
        { 'settings.startDate': { $exists: false } },
        { 'settings.startDate': { $lte: new Date() } }
      ]
    };

    // Add end date filter
    query.$and = [
      {
        $or: [
          { 'settings.endDate': { $exists: false } },
          { 'settings.endDate': { $gte: new Date() } }
        ]
      }
    ];

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$text = { $search: search };
    }

    const surveys = await Survey.find(query)
      .select('title description coverImage category statistics settings tags createdAt')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const total = await Survey.countDocuments(query);

    // Filter out surveys that have reached max responses
    const activeSurveys = surveys.filter(survey => {
      const { maxResponses } = survey.settings;
      return !maxResponses || survey.statistics.totalResponses < maxResponses;
    });

    res.json({
      data: activeSurveys,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        limit,
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get public surveys error:', error);
    res.status(500).json({ error: '获取问卷列表失败' });
  }
});

// Get survey details for filling
router.get('/:id/fill', optionalAuth, async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id)
      .select('-statistics -creator')
      .lean();

    if (!survey) {
      return res.status(404).json({ error: '问卷不存在' });
    }

    // Check if survey is active
    const surveyDoc = new Survey(survey);
    if (!surveyDoc.isActive()) {
      return res.status(403).json({ error: '问卷已关闭或未开始' });
    }

    // Check if login is required
    if (survey.settings.requireLogin && !req.user) {
      return res.status(401).json({ error: '此问卷需要登录后填写' });
    }

    // Remove sensitive settings
    delete survey.settings.password;
    delete survey.settings.allowedIPs;

    res.json({ survey });
  } catch (error) {
    console.error('Get survey for filling error:', error);
    res.status(500).json({ error: '获取问卷详情失败' });
  }
});

// Get surveys for management (admin)
router.get('/', authenticateToken, [
  query('status').optional().isIn(['draft', 'published', 'paused', 'closed']),
  query('category').optional().isIn(['education', 'market_research', 'satisfaction', 'feedback', 'registration', 'other']),
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 50 }).toInt(),
  query('search').optional().isLength({ max: 100 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { status, category, page = 1, limit = 10, search } = req.query;
    const skip = (page - 1) * limit;

    // Build query based on user role
    let query = {};
    
    if (req.user.role === 'user') {
      query.creator = req.user._id;
    } else if (req.user.role === 'admin') {
      // Admin can see all surveys
    } else if (req.user.role === 'super_admin') {
      // Super admin can see all surveys
    }

    if (status) {
      query.status = status;
    }

    if (category) {
      query.category = category;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const surveys = await Survey.find(query)
      .populate('creator', 'username profile.firstName profile.lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Survey.countDocuments(query);

    res.json({
      surveys,
      pagination: {
        current: page,
        total: Math.ceil(total / limit),
        limit,
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get surveys error:', error);
    res.status(500).json({ error: '获取问卷列表失败' });
  }
});

// Get survey by ID (for management)
router.get('/:id', authenticateToken, canAccessSurvey, async (req, res) => {
  try {
    const survey = await Survey.findById(req.params.id)
      .populate('creator', 'username profile.firstName profile.lastName');

    res.json({ survey });
  } catch (error) {
    console.error('Get survey error:', error);
    res.status(500).json({ error: '获取问卷详情失败' });
  }
});

// Create new survey
router.post('/', authenticateToken, [
  body('title')
    .notEmpty()
    .withMessage('问卷标题不能为空')
    .isLength({ max: 200 })
    .withMessage('标题长度不能超过200个字符'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('描述长度不能超过1000个字符'),
  body('category')
    .optional()
    .isIn(['education', 'market_research', 'satisfaction', 'feedback', 'registration', 'other'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const surveyData = {
      ...req.body,
      creator: req.user._id
    };

    const survey = new Survey(surveyData);
    await survey.save();

    await survey.populate('creator', 'username profile.firstName profile.lastName');

    res.status(201).json({
      message: '问卷创建成功',
      survey
    });
  } catch (error) {
    console.error('Create survey error:', error);
    res.status(500).json({ error: '创建问卷失败' });
  }
});

// Update survey
router.put('/:id', authenticateToken, canAccessSurvey, [
  body('title')
    .optional()
    .notEmpty()
    .withMessage('问卷标题不能为空')
    .isLength({ max: 200 })
    .withMessage('标题长度不能超过200个字符'),
  body('description')
    .optional()
    .isLength({ max: 1000 })
    .withMessage('描述长度不能超过1000个字符')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const survey = req.survey;
    
    // Don't allow updating published surveys with responses
    if (survey.status === 'published' && survey.statistics.totalResponses > 0) {
      const allowedFields = ['settings.endDate', 'settings.maxResponses', 'status'];
      const updateFields = Object.keys(req.body);
      const hasRestrictedUpdates = updateFields.some(field => !allowedFields.includes(field));
      
      if (hasRestrictedUpdates) {
        return res.status(400).json({ 
          error: '已有回答的问卷只能修改结束时间、最大回答数和状态' 
        });
      }
    }

    Object.assign(survey, req.body);
    await survey.save();

    await survey.populate('creator', 'username profile.firstName profile.lastName');

    res.json({
      message: '问卷更新成功',
      survey
    });
  } catch (error) {
    console.error('Update survey error:', error);
    res.status(500).json({ error: '更新问卷失败' });
  }
});

// Delete survey
router.delete('/:id', authenticateToken, canAccessSurvey, async (req, res) => {
  try {
    const survey = req.survey;

    // Don't allow deleting surveys with responses unless super admin
    if (survey.statistics.totalResponses > 0 && req.user.role !== 'super_admin') {
      return res.status(400).json({ error: '有回答的问卷不能删除' });
    }

    // Delete associated answers
    await Answer.deleteMany({ survey: survey._id });

    // Delete survey
    await Survey.findByIdAndDelete(survey._id);

    res.json({ message: '问卷删除成功' });
  } catch (error) {
    console.error('Delete survey error:', error);
    res.status(500).json({ error: '删除问卷失败' });
  }
});

// Duplicate survey
router.post('/:id/duplicate', authenticateToken, canAccessSurvey, async (req, res) => {
  try {
    const originalSurvey = req.survey;
    
    const duplicatedSurvey = new Survey({
      ...originalSurvey.toObject(),
      _id: undefined,
      title: `${originalSurvey.title} (副本)`,
      creator: req.user._id,
      status: 'draft',
      statistics: {
        totalViews: 0,
        totalResponses: 0,
        completionRate: 0,
        averageTime: 0
      },
      createdAt: undefined,
      updatedAt: undefined
    });

    await duplicatedSurvey.save();
    await duplicatedSurvey.populate('creator', 'username profile.firstName profile.lastName');

    res.status(201).json({
      message: '问卷复制成功',
      survey: duplicatedSurvey
    });
  } catch (error) {
    console.error('Duplicate survey error:', error);
    res.status(500).json({ error: '复制问卷失败' });
  }
});

// Get my surveys
router.get('/my', authenticateToken, async (req, res) => {
  try {
    const surveys = await Survey.find({ creator: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    res.json({
      data: surveys
    });
  } catch (error) {
    console.error('Get my surveys error:', error);
    res.status(500).json({ error: '获取我的问卷失败' });
  }
});

// Get dashboard stats
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const totalSurveys = await Survey.countDocuments({ creator: req.user._id });
    const activeSurveys = await Survey.countDocuments({ 
      creator: req.user._id, 
      status: 'published' 
    });
    
    const surveys = await Survey.find({ creator: req.user._id }).lean();
    const totalResponses = surveys.reduce((sum, survey) => 
      sum + (survey.statistics?.totalResponses || 0), 0
    );

    res.json({
      data: {
        totalSurveys,
        activeSurveys,
        totalResponses
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: '获取统计数据失败' });
  }
});

module.exports = router;