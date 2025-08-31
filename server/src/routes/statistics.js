const express = require('express');
const Survey = require('../models/Survey');
const Answer = require('../models/Answer');
const { authenticateToken, canAccessSurvey } = require('../middleware/auth');

const router = express.Router();

// Get survey statistics overview
router.get('/:id/overview', authenticateToken, canAccessSurvey, async (req, res) => {
  try {
    const surveyId = req.params.id;
    const survey = req.survey;

    // Basic statistics
    const totalAnswers = await Answer.countDocuments({ survey: surveyId });
    const completedAnswers = await Answer.countDocuments({ 
      survey: surveyId, 
      status: 'completed' 
    });

    // Time-based statistics
    const timeStats = await Answer.aggregate([
      { $match: { survey: survey._id, status: 'completed' } },
      {
        $group: {
          _id: null,
          averageTime: { $avg: '$metadata.timeSpent' },
          minTime: { $min: '$metadata.timeSpent' },
          maxTime: { $max: '$metadata.timeSpent' }
        }
      }
    ]);

    // Daily response trend (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const dailyTrend = await Answer.aggregate([
      {
        $match: {
          survey: survey._id,
          status: 'completed',
          createdAt: { $gte: thirtyDaysAgo }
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

    // Device and source statistics
    const deviceStats = await Answer.aggregate([
      { $match: { survey: survey._id, status: 'completed' } },
      {
        $group: {
          _id: '$metadata.deviceInfo',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    const sourceStats = await Answer.aggregate([
      { $match: { survey: survey._id, status: 'completed' } },
      {
        $group: {
          _id: '$source',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    // Completion rate by hour
    const hourlyCompletion = await Answer.aggregate([
      { $match: { survey: survey._id, status: 'completed' } },
      {
        $group: {
          _id: { $hour: '$createdAt' },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    const statistics = {
      overview: {
        totalViews: survey.statistics.totalViews,
        totalResponses: totalAnswers,
        completedResponses: completedAnswers,
        completionRate: totalAnswers > 0 ? (completedAnswers / totalAnswers) * 100 : 0,
        averageTime: timeStats[0]?.averageTime || 0,
        minTime: timeStats[0]?.minTime || 0,
        maxTime: timeStats[0]?.maxTime || 0
      },
      trends: {
        daily: dailyTrend,
        hourly: hourlyCompletion
      },
      demographics: {
        devices: deviceStats,
        sources: sourceStats
      }
    };

    res.json({ statistics });
  } catch (error) {
    console.error('Get statistics overview error:', error);
    res.status(500).json({ error: '获取统计概览失败' });
  }
});

// Get question-specific statistics
router.get('/:id/questions', authenticateToken, canAccessSurvey, async (req, res) => {
  try {
    const surveyId = req.params.id;
    const survey = req.survey;

    const questionStats = [];

    for (const question of survey.questions) {
      let stats = {
        questionId: question.id,
        questionType: question.type,
        title: question.title,
        totalAnswers: 0,
        statistics: {}
      };

      // Get all answers for this question
      const answers = await Answer.aggregate([
        { $match: { survey: survey._id, status: 'completed' } },
        { $unwind: '$answers' },
        { $match: { 'answers.questionId': question.id } },
        {
          $group: {
            _id: '$answers.value',
            count: { $sum: 1 },
            textValues: { $push: '$answers.textValue' }
          }
        },
        { $sort: { count: -1 } }
      ]);

      stats.totalAnswers = answers.reduce((sum, answer) => sum + answer.count, 0);

      switch (question.type) {
        case 'single_choice':
        case 'multiple_choice':
        case 'dropdown':
          stats.statistics = {
            options: answers.map(answer => ({
              value: answer._id,
              count: answer.count,
              percentage: stats.totalAnswers > 0 ? (answer.count / stats.totalAnswers) * 100 : 0
            }))
          };
          break;

        case 'rating':
        case 'slider':
          const numericAnswers = answers.filter(a => typeof a._id === 'number');
          const sum = numericAnswers.reduce((total, answer) => total + (answer._id * answer.count), 0);
          const count = numericAnswers.reduce((total, answer) => total + answer.count, 0);
          
          stats.statistics = {
            average: count > 0 ? sum / count : 0,
            distribution: answers.map(answer => ({
              value: answer._id,
              count: answer.count,
              percentage: stats.totalAnswers > 0 ? (answer.count / stats.totalAnswers) * 100 : 0
            }))
          };
          break;

        case 'text_input':
        case 'textarea':
          // For text questions, we'll provide word cloud data
          const allTexts = answers.flatMap(answer => 
            answer.textValues.filter(text => text && text.trim())
          );
          
          // Simple word frequency analysis
          const wordFreq = {};
          allTexts.forEach(text => {
            const words = text.toLowerCase().split(/\s+/).filter(word => word.length > 2);
            words.forEach(word => {
              wordFreq[word] = (wordFreq[word] || 0) + 1;
            });
          });

          const topWords = Object.entries(wordFreq)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 50)
            .map(([word, count]) => ({ text: word, count }));

          stats.statistics = {
            totalTexts: allTexts.length,
            averageLength: allTexts.length > 0 
              ? allTexts.reduce((sum, text) => sum + text.length, 0) / allTexts.length 
              : 0,
            wordCloud: topWords
          };
          break;

        case 'number_input':
          const numbers = answers
            .filter(a => typeof a._id === 'number')
            .map(a => ({ value: a._id, count: a.count }));
          
          if (numbers.length > 0) {
            const allNumbers = numbers.flatMap(n => Array(n.count).fill(n.value));
            allNumbers.sort((a, b) => a - b);
            
            stats.statistics = {
              min: Math.min(...allNumbers),
              max: Math.max(...allNumbers),
              average: allNumbers.reduce((sum, num) => sum + num, 0) / allNumbers.length,
              median: allNumbers[Math.floor(allNumbers.length / 2)],
              distribution: numbers
            };
          }
          break;

        default:
          stats.statistics = {
            responses: answers.map(answer => ({
              value: answer._id,
              count: answer.count
            }))
          };
      }

      questionStats.push(stats);
    }

    res.json({ questionStats });
  } catch (error) {
    console.error('Get question statistics error:', error);
    res.status(500).json({ error: '获取题目统计失败' });
  }
});

// Get cross-analysis between questions
router.get('/:id/cross-analysis', authenticateToken, canAccessSurvey, async (req, res) => {
  try {
    const { question1, question2 } = req.query;
    
    if (!question1 || !question2) {
      return res.status(400).json({ error: '需要指定两个问题ID进行交叉分析' });
    }

    const surveyId = req.params.id;

    const crossData = await Answer.aggregate([
      { $match: { survey: surveyId, status: 'completed' } },
      {
        $project: {
          answer1: {
            $arrayElemAt: [
              {
                $filter: {
                  input: '$answers',
                  cond: { $eq: ['$$this.questionId', question1] }
                }
              },
              0
            ]
          },
          answer2: {
            $arrayElemAt: [
              {
                $filter: {
                  input: '$answers',
                  cond: { $eq: ['$$this.questionId', question2] }
                }
              },
              0
            ]
          }
        }
      },
      {
        $match: {
          'answer1.value': { $exists: true },
          'answer2.value': { $exists: true }
        }
      },
      {
        $group: {
          _id: {
            value1: '$answer1.value',
            value2: '$answer2.value'
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({ crossData });
  } catch (error) {
    console.error('Get cross analysis error:', error);
    res.status(500).json({ error: '获取交叉分析失败' });
  }
});

// Export statistics data
router.get('/:id/export', authenticateToken, canAccessSurvey, async (req, res) => {
  try {
    const { format = 'json' } = req.query;
    const surveyId = req.params.id;
    const survey = req.survey;

    // Get all completed answers
    const answers = await Answer.find({ 
      survey: surveyId, 
      status: 'completed' 
    }).populate('respondent', 'username email profile');

    const exportData = {
      survey: {
        id: survey._id,
        title: survey.title,
        description: survey.description,
        questions: survey.questions
      },
      responses: answers.map(answer => ({
        id: answer._id,
        respondent: answer.respondent,
        submittedAt: answer.metadata.submitTime,
        timeSpent: answer.metadata.timeSpent,
        answers: answer.answers,
        contactInfo: answer.contactInfo,
        metadata: answer.metadata
      })),
      statistics: {
        totalResponses: answers.length,
        exportedAt: new Date()
      }
    };

    if (format === 'csv') {
      // Convert to CSV format
      const csv = convertToCSV(exportData);
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="survey-${surveyId}-data.csv"`);
      res.send(csv);
    } else {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="survey-${surveyId}-data.json"`);
      res.json(exportData);
    }
  } catch (error) {
    console.error('Export statistics error:', error);
    res.status(500).json({ error: '导出数据失败' });
  }
});

// Helper function to convert data to CSV
function convertToCSV(data) {
  const { survey, responses } = data;
  
  // Create headers
  const headers = ['Response ID', 'Submitted At', 'Time Spent (seconds)'];
  survey.questions.forEach(q => {
    headers.push(q.title);
  });
  
  // Create rows
  const rows = [headers];
  
  responses.forEach(response => {
    const row = [
      response.id,
      response.submittedAt,
      response.timeSpent
    ];
    
    survey.questions.forEach(question => {
      const answer = response.answers.find(a => a.questionId === question.id);
      if (answer) {
        let value = answer.value;
        if (Array.isArray(value)) {
          value = value.join('; ');
        }
        if (answer.textValue) {
          value += ` (${answer.textValue})`;
        }
        row.push(value);
      } else {
        row.push('');
      }
    });
    
    rows.push(row);
  });
  
  // Convert to CSV string
  return rows.map(row => 
    row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(',')
  ).join('\n');
}

module.exports = router;