const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  text: {
    type: String,
    required: true,
    trim: true
  },
  value: {
    type: mongoose.Schema.Types.Mixed
  },
  score: {
    type: Number,
    default: 0
  }
});

const questionSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true
  },
  type: {
    type: String,
    required: true,
    enum: [
      'single_choice',    // 单选题
      'multiple_choice',  // 多选题
      'text_input',       // 文本输入
      'number_input',     // 数字输入
      'textarea',         // 长文本
      'dropdown',         // 下拉选择
      'matrix',           // 矩阵题
      'rating',           // 评分题
      'slider',           // 滑块
      'date',             // 日期
      'datetime',         // 日期时间
      'file_upload'       // 文件上传
    ]
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  required: {
    type: Boolean,
    default: false
  },
  options: [optionSchema],
  validation: {
    min: Number,
    max: Number,
    minLength: Number,
    maxLength: Number,
    pattern: String,
    customMessage: String
  },
  settings: {
    randomizeOptions: {
      type: Boolean,
      default: false
    },
    allowOther: {
      type: Boolean,
      default: false
    },
    otherText: {
      type: String,
      default: '其他'
    },
    multipleSelect: {
      min: Number,
      max: Number
    },
    ratingScale: {
      min: {
        type: Number,
        default: 1
      },
      max: {
        type: Number,
        default: 5
      },
      step: {
        type: Number,
        default: 1
      }
    },
    fileUpload: {
      maxSize: {
        type: Number,
        default: 5242880 // 5MB
      },
      allowedTypes: [String],
      maxFiles: {
        type: Number,
        default: 1
      }
    }
  },
  logic: {
    showIf: {
      questionId: String,
      operator: {
        type: String,
        enum: ['equals', 'not_equals', 'contains', 'not_contains', 'greater_than', 'less_than']
      },
      value: mongoose.Schema.Types.Mixed
    },
    skipTo: String // Question ID to skip to
  },
  order: {
    type: Number,
    required: true
  }
});

const surveySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 200
  },
  description: {
    type: String,
    trim: true,
    maxlength: 1000
  },
  coverImage: {
    type: String
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: String,
    enum: ['education', 'market_research', 'satisfaction', 'feedback', 'registration', 'other'],
    default: 'other'
  },
  status: {
    type: String,
    enum: ['draft', 'published', 'paused', 'closed'],
    default: 'draft'
  },
  questions: [questionSchema],
  settings: {
    startDate: Date,
    endDate: Date,
    maxResponses: Number,
    allowAnonymous: {
      type: Boolean,
      default: true
    },
    requireLogin: {
      type: Boolean,
      default: false
    },
    password: String,
    allowedIPs: [String],
    preventDuplicates: {
      type: Boolean,
      default: true
    },
    duplicateCheckMethod: {
      type: String,
      enum: ['ip', 'cookie', 'login'],
      default: 'ip'
    },
    showProgressBar: {
      type: Boolean,
      default: true
    },
    allowSaveDraft: {
      type: Boolean,
      default: true
    },
    randomizeQuestions: {
      type: Boolean,
      default: false
    },
    thankYouMessage: {
      type: String,
      default: '感谢您的参与！'
    },
    redirectUrl: String
  },
  theme: {
    primaryColor: {
      type: String,
      default: '#3B82F6'
    },
    backgroundColor: {
      type: String,
      default: '#FFFFFF'
    },
    fontFamily: {
      type: String,
      default: 'system-ui'
    }
  },
  statistics: {
    totalViews: {
      type: Number,
      default: 0
    },
    totalResponses: {
      type: Number,
      default: 0
    },
    completionRate: {
      type: Number,
      default: 0
    },
    averageTime: {
      type: Number,
      default: 0
    }
  },
  tags: [String],
  isTemplate: {
    type: Boolean,
    default: false
  },
  templateCategory: String
}, {
  timestamps: true
});

// Indexes for better performance
surveySchema.index({ creator: 1 });
surveySchema.index({ status: 1 });
surveySchema.index({ category: 1 });
surveySchema.index({ createdAt: -1 });
surveySchema.index({ 'settings.startDate': 1, 'settings.endDate': 1 });

// Virtual for response count
surveySchema.virtual('responseCount', {
  ref: 'Answer',
  localField: '_id',
  foreignField: 'survey',
  count: true
});

// Check if survey is active
surveySchema.methods.isActive = function() {
  const now = new Date();
  const { startDate, endDate, maxResponses } = this.settings;
  
  if (this.status !== 'published') return false;
  if (startDate && now < startDate) return false;
  if (endDate && now > endDate) return false;
  if (maxResponses && this.statistics.totalResponses >= maxResponses) return false;
  
  return true;
};

// Update statistics
surveySchema.methods.updateStatistics = async function() {
  const Answer = mongoose.model('Answer');
  
  const stats = await Answer.aggregate([
    { $match: { survey: this._id } },
    {
      $group: {
        _id: null,
        totalResponses: { $sum: 1 },
        completedResponses: {
          $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
        },
        averageTime: { $avg: '$timeSpent' }
      }
    }
  ]);
  
  if (stats.length > 0) {
    const stat = stats[0];
    this.statistics.totalResponses = stat.totalResponses;
    this.statistics.completionRate = stat.totalResponses > 0 
      ? (stat.completedResponses / stat.totalResponses) * 100 
      : 0;
    this.statistics.averageTime = stat.averageTime || 0;
    await this.save();
  }
};

module.exports = mongoose.model('Survey', surveySchema);