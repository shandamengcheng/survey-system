const express = require('express');
const { body, validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');
const Survey = require('../models/Survey');
const Answer = require('../models/Answer');
const { optionalAuth, authenticateToken, canAccessSurvey } = require('../middleware/auth');

const router = express.Router();

// Get client IP address
const getClientIP = (req) => {
  return req.headers['x-forwarded-for'] || 
         req.connection.remoteAddress || 
         req.socket.remoteAddress ||
         (req.connection.socket ? req.connection.socket.remoteAddress : null);
};

// Generate session ID
const generateSessionId = () => {
  return uuidv4();
};

// Start survey session
router.post('/start', optionalAuth, [
  body('surveyId').isMongoId().withMessage('Invalid survey ID'),
  body('password').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { surveyId, password } = req.body;
    
    const survey = await Survey.findById(surveyId);
    if (!survey) {
      return res.status(404).json({ error: '问卷不存在' });
    }

    // Check if survey is active
    if (!survey.isActive()) {
      return res.status(403).json({ error: '问卷已关闭或未开始' });
    }

    // Check password if required
    if (survey.settings.password && survey.settings.password !== password) {
      return res.status(401).json({ error: '密码错误' });
    }

    // Check login requirement
    if (survey.settings.requireLogin && !req.user) {
      return res.status(401).json({ error: '此问卷需要登录后填写' });
    }

    const clientIP = getClientIP(req);
    
    // Check for duplicates
    if (survey.settings.preventDuplicates) {
      const isDuplicate = await Answer.checkDuplicate(surveyId, {
        method: survey.settings.duplicateCheckMethod,
        ipAddress: clientIP,
        userId: req.user?._id
      });

      if (isDuplicate) {
        return res.status(409).json({ error: '您已经填写过此问卷' });
      }
    }

    // Generate session ID
    const sessionId = generateSessionId();

    // Create draft answer
    const answer = new Answer({
      survey: surveyId,
      respondent: req.user?._id,
      sessionId,
      status: 'draft',
      isAnonymous: !req.user || survey.settings.allowAnonymous,
      metadata: {
        ipAddress: clientIP,
        userAgent: req.headers['user-agent'],
        referrer: req.headers.referer,
        startTime: new Date()
      }
    });

    await answer.save();

    // Update survey view count
    await Survey.findByIdAndUpdate(surveyId, {
      $inc: { 'statistics.totalViews': 1 }
    });

    res.json({
      sessionId,
      message: '开始填写问卷'
    });
  } catch (error) {
    console.error('Start survey error:', error);
    res.status(500).json({ error: '开始填写失败' });
  }
});

// Save draft answer
router.post('/save', optionalAuth, [
  body('surveyId').isMongoId().withMessage('Invalid survey ID'),
  body('sessionId').isUUID().withMessage('Invalid session ID'),
  body('answers').isArray().withMessage('Answers must be an array'),
  body('answers.*.questionId').notEmpty().withMessage('Question ID is required'),
  body('answers.*.value').exists().withMessage('Answer value is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { surveyId, sessionId, answers, contactInfo } = req.body;

    // Find existing draft
    const answer = await Answer.findBySessionId(surveyId, sessionId);
    if (!answer) {
      return res.status(404).json({ error: '会话不存在或已过期' });
    }

    if (answer.status === 'completed') {
      return res.status(400).json({ error: '问卷已提交，无法修改' });
    }

    // Update answers
    answers.forEach(ans => {
      answer.setAnswer(ans.questionId, ans.questionType, ans.value, ans.textValue, ans.score);
    });

    // Update contact info if provided
    if (contactInfo) {
      answer.contactInfo = { ...answer.contactInfo, ...contactInfo };
    }

    await answer.save();

    res.json({
      message: '草稿保存成功',
      answerId: answer._id
    });
  } catch (error) {
    console.error('Save draft error:', error);
    res.status(500).json({ error: '保存草稿失败' });
  }
});

// Submit final answer
router.post('/submit', optionalAuth, [
  body('surveyId').isMongoId().withMessage('Invalid survey ID'),
  body('sessionId').isUUID().withMessage('Invalid session ID'),
  body('answers').isArray().withMessage('Answers must be an array'),
  body('answers.*.questionId').notEmpty().withMessage('Question ID is required'),
  body('answers.*.value').exists().withMessage('Answer value is required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { surveyId, sessionId, answers, contactInfo } = req.body;

    // Get survey and validate
    const survey = await Survey.findById(surveyId);
    if (!survey) {
      return res.status(404).json({ error: '问卷不存在' });
    }

    if (!survey.isActive()) {
      return res.status(403).json({ error: '问卷已关闭' });
    }

    // Find existing answer
    const answer = await Answer.findBySessionId(surveyId, sessionId);
    if (!answer) {
      return res.status(404).json({ error: '会话不存在或已过期' });
    }

    if (answer.status === 'completed') {
      return res.status(400).json({ error: '问卷已提交' });
    }

    // Validate required questions
    const requiredQuestions = survey.questions.filter(q => q.required);
    const answeredQuestionIds = answers.map(a => a.questionId);
    
    const missingRequired = requiredQuestions.filter(q => 
      !answeredQuestionIds.includes(q.id)
    );

    if (missingRequired.length > 0) {
      return res.status(400).json({
        error: '请完成所有必填题',
        missingQuestions: missingRequired.map(q => ({ id: q.id, title: q.title }))
      });
    }

    // Update answers
    answers.forEach(ans => {
      answer.setAnswer(ans.questionId, ans.questionType, ans.value, ans.textValue, ans.score);
    });

    // Update contact info
    if (contactInfo) {
      answer.contactInfo = { ...answer.contactInfo, ...contactInfo };
    }

    // Mark as completed
    answer.complete();
    await answer.save();

    res.json({
      message: '问卷提交成功',
      answerId: answer._id,
      thankYouMessage: survey.settings.thankYouMessage
    });
  } catch (error) {
    console.error('Submit answer error:', error);
    res.status(500).json({ error: '提交失败，请稍后重试' });
  }
});

// Get draft answer
router.get('/draft/:surveyId/:sessionId', optionalAuth, async (req, res) => {
  try {
    const { surveyId, sessionId } = req.params;

    const answer = await Answer.findBySessionId(surveyId, sessionId);
    if (!answer) {
      return res.status(404).json({ error: '草稿不存在' });
    }

    if (answer.status === 'completed') {
      return res.status(400).json({ error: '问卷已提交' });
    }

    res.json({
      answers: answer.answers,
      contactInfo: answer.contactInfo
    });
  } catch (error) {
    console.error('Get draft error:', error);
    res.status(500).json({ error: '获取草稿失败' });
  }
});

// Get answers for a survey (admin only)
router.get('/survey/:id', authenticateToken, canAccessSurvey, async (req, res) => {
  try {
    const { page = 1, limit = 20, status, startDate, endDate } = req.query;
    const skip = (page - 1) * limit;

    let query = { survey: req.params.id };

    if (status) {
      query.status = status;
    }

    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const answers = await Answer.find(query)
      .populate('respondent', 'username profile.firstName profile.lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await Answer.countDocuments(query);

    res.json({
      answers,
      pagination: {
        current: parseInt(page),
        total: Math.ceil(total / limit),
        limit: parseInt(limit),
        totalItems: total
      }
    });
  } catch (error) {
    console.error('Get survey answers error:', error);
    res.status(500).json({ error: '获取答案列表失败' });
  }
});

// Get single answer details
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id)
      .populate('survey', 'title questions')
      .populate('respondent', 'username profile.firstName profile.lastName');

    if (!answer) {
      return res.status(404).json({ error: '答案不存在' });
    }

    // Check access permission
    const survey = answer.survey;
    if (req.user.role !== 'super_admin' && 
        req.user.role !== 'admin' && 
        survey.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权访问此答案' });
    }

    res.json({ answer });
  } catch (error) {
    console.error('Get answer error:', error);
    res.status(500).json({ error: '获取答案详情失败' });
  }
});

// Delete answer
router.delete('/:id', authenticateToken, async (req, res) => {
  try {
    const answer = await Answer.findById(req.params.id).populate('survey');
    
    if (!answer) {
      return res.status(404).json({ error: '答案不存在' });
    }

    // Check permission
    const survey = answer.survey;
    if (req.user.role !== 'super_admin' && 
        req.user.role !== 'admin' && 
        survey.creator.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: '无权删除此答案' });
    }

    await Answer.findByIdAndDelete(req.params.id);

    // Update survey statistics
    await survey.updateStatistics();

    res.json({ message: '答案删除成功' });
  } catch (error) {
    console.error('Delete answer error:', error);
    res.status(500).json({ error: '删除答案失败' });
  }
});

module.exports = router;