const mongoose = require('mongoose');

const answerItemSchema = new mongoose.Schema({
  questionId: {
    type: String,
    required: true
  },
  questionType: {
    type: String,
    required: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true
  },
  textValue: String, // For "other" options or text inputs
  score: {
    type: Number,
    default: 0
  },
  timeSpent: {
    type: Number,
    default: 0
  }
});

const answerSchema = new mongoose.Schema({
  survey: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Survey',
    required: true
  },
  respondent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  sessionId: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['draft', 'completed'],
    default: 'draft'
  },
  answers: [answerItemSchema],
  metadata: {
    ipAddress: String,
    userAgent: String,
    referrer: String,
    startTime: {
      type: Date,
      default: Date.now
    },
    submitTime: Date,
    timeSpent: {
      type: Number,
      default: 0
    },
    deviceInfo: {
      type: String
    },
    location: {
      country: String,
      region: String,
      city: String,
      coordinates: {
        lat: Number,
        lng: Number
      }
    }
  },
  contactInfo: {
    name: String,
    email: String,
    phone: String
  },
  isAnonymous: {
    type: Boolean,
    default: true
  },
  language: {
    type: String,
    default: 'zh-CN'
  },
  source: {
    type: String,
    enum: ['direct', 'share_link', 'qr_code', 'embed', 'social_media'],
    default: 'direct'
  },
  tags: [String]
}, {
  timestamps: true
});

// Indexes for better performance
answerSchema.index({ survey: 1 });
answerSchema.index({ respondent: 1 });
answerSchema.index({ sessionId: 1 });
answerSchema.index({ status: 1 });
answerSchema.index({ createdAt: -1 });
answerSchema.index({ 'metadata.ipAddress': 1 });

// Compound indexes
answerSchema.index({ survey: 1, status: 1 });
answerSchema.index({ survey: 1, createdAt: -1 });

// Calculate total score
answerSchema.virtual('totalScore').get(function() {
  return this.answers.reduce((total, answer) => total + (answer.score || 0), 0);
});

// Get answer by question ID
answerSchema.methods.getAnswerByQuestionId = function(questionId) {
  return this.answers.find(answer => answer.questionId === questionId);
};

// Add or update answer for a question
answerSchema.methods.setAnswer = function(questionId, questionType, value, textValue = null, score = 0) {
  const existingAnswerIndex = this.answers.findIndex(answer => answer.questionId === questionId);
  
  const answerData = {
    questionId,
    questionType,
    value,
    textValue,
    score
  };
  
  if (existingAnswerIndex >= 0) {
    this.answers[existingAnswerIndex] = answerData;
  } else {
    this.answers.push(answerData);
  }
};

// Mark as completed
answerSchema.methods.complete = function() {
  this.status = 'completed';
  this.metadata.submitTime = new Date();
  this.metadata.timeSpent = this.metadata.submitTime - this.metadata.startTime;
};

// Calculate completion percentage
answerSchema.methods.getCompletionPercentage = function(totalQuestions) {
  if (!totalQuestions) return 0;
  return Math.round((this.answers.length / totalQuestions) * 100);
};

// Static method to find by survey and session
answerSchema.statics.findBySessionId = function(surveyId, sessionId) {
  return this.findOne({ survey: surveyId, sessionId });
};

// Static method to check for duplicates
answerSchema.statics.checkDuplicate = async function(surveyId, checkData) {
  const { method, ipAddress, userId, sessionId } = checkData;
  
  let query = { survey: surveyId, status: 'completed' };
  
  switch (method) {
    case 'ip':
      query['metadata.ipAddress'] = ipAddress;
      break;
    case 'login':
      if (userId) {
        query.respondent = userId;
      }
      break;
    case 'cookie':
      // This would typically be handled on the frontend
      return false;
    default:
      return false;
  }
  
  const existing = await this.findOne(query);
  return !!existing;
};

// Pre-save middleware to update survey statistics
answerSchema.post('save', async function(doc) {
  if (doc.status === 'completed') {
    const Survey = mongoose.model('Survey');
    const survey = await Survey.findById(doc.survey);
    if (survey) {
      await survey.updateStatistics();
    }
  }
});

module.exports = mongoose.model('Answer', answerSchema);