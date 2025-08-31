// User types
export interface User {
  _id: string;
  name: string;
  username?: string;
  email: string;
  role: 'super_admin' | 'admin' | 'analyst' | 'user';
  profile: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
    phone?: string;
    organization?: string;
  };
  settings: {
    language: string;
    timezone: string;
    emailNotifications: boolean;
    theme?: 'light' | 'dark' | 'auto';
  };
  status: 'active' | 'inactive' | 'suspended';
  lastLogin?: Date;
  loginCount: number;
  emailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Survey types
export interface SurveyOption {
  id: string;
  text: string;
  value?: any;
  score?: number;
}

export interface SurveyQuestion {
  id: string;
  type: 'single_choice' | 'multiple_choice' | 'text_input' | 'number_input' | 
        'textarea' | 'dropdown' | 'matrix' | 'rating' | 'slider' | 
        'date' | 'datetime' | 'file_upload';
  title: string;
  description?: string;
  required: boolean;
  options: SurveyOption[];
  validation?: {
    min?: number;
    max?: number;
    minLength?: number;
    maxLength?: number;
    pattern?: string;
    customMessage?: string;
  };
  settings?: {
    randomizeOptions?: boolean;
    allowOther?: boolean;
    otherText?: string;
    multipleSelect?: {
      min?: number;
      max?: number;
    };
    ratingScale?: {
      min: number;
      max: number;
      step: number;
    };
    fileUpload?: {
      maxSize: number;
      allowedTypes: string[];
      maxFiles: number;
    };
  };
  logic?: {
    showIf?: {
      questionId: string;
      operator: 'equals' | 'not_equals' | 'contains' | 'not_contains' | 'greater_than' | 'less_than';
      value: any;
    };
    skipTo?: string;
  };
  order: number;
}

export interface Survey {
  _id: string;
  title: string;
  description?: string;
  coverImage?: string;
  creator: string | User;
  category: 'education' | 'market' | 'satisfaction' | 'feedback' | 'other';
  status: 'draft' | 'published' | 'paused' | 'closed';
  responseCount?: number;
  estimatedTime?: number;
  maxResponses?: number;
  endDate?: Date;
  questions: SurveyQuestion[];
  settings: {
    startDate?: Date;
    endDate?: Date;
    maxResponses?: number;
    allowAnonymous: boolean;
    requireLogin: boolean;
    password?: string;
    allowedIPs?: string[];
    preventDuplicates: boolean;
    duplicateCheckMethod: 'ip' | 'cookie' | 'login';
    showProgressBar: boolean;
    allowSaveDraft: boolean;
    randomizeQuestions: boolean;
    thankYouMessage: string;
    redirectUrl?: string;
  };
  theme: {
    primaryColor: string;
    backgroundColor: string;
    fontFamily: string;
  };
  statistics: {
    totalViews: number;
    totalResponses: number;
    completionRate: number;
    averageTime: number;
  };
  tags: string[];
  isTemplate: boolean;
  templateCategory?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Answer types
export interface AnswerItem {
  questionId: string;
  questionType: string;
  value: any;
  textValue?: string;
  score?: number;
  timeSpent?: number;
}

export interface Answer {
  _id: string;
  survey: string | Survey;
  respondent?: string | User;
  sessionId: string;
  status: 'draft' | 'completed';
  answers: AnswerItem[];
  metadata: {
    ipAddress?: string;
    userAgent?: string;
    referrer?: string;
    startTime: Date;
    submitTime?: Date;
    timeSpent?: number;
    deviceInfo?: string;
    location?: {
      country?: string;
      region?: string;
      city?: string;
      coordinates?: {
        lat: number;
        lng: number;
      };
    };
  };
  contactInfo?: {
    name?: string;
    email?: string;
    phone?: string;
  };
  isAnonymous: boolean;
  language: string;
  source: 'direct' | 'share_link' | 'qr_code' | 'embed' | 'social_media';
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Statistics types
export interface SurveyStatistics {
  overview: {
    totalViews: number;
    totalResponses: number;
    completedResponses: number;
    completionRate: number;
    averageTime: number;
    minTime: number;
    maxTime: number;
  };
  trends: {
    daily: Array<{
      _id: { year: number; month: number; day: number };
      count: number;
    }>;
    hourly: Array<{
      _id: number;
      count: number;
    }>;
  };
  demographics: {
    devices: Array<{
      _id: string;
      count: number;
    }>;
    sources: Array<{
      _id: string;
      count: number;
    }>;
  };
}

export interface QuestionStatistics {
  questionId: string;
  questionType: string;
  title: string;
  totalAnswers: number;
  statistics: {
    options?: Array<{
      value: any;
      count: number;
      percentage: number;
    }>;
    average?: number;
    distribution?: Array<{
      value: any;
      count: number;
      percentage: number;
    }>;
    totalTexts?: number;
    averageLength?: number;
    wordCloud?: Array<{
      text: string;
      count: number;
    }>;
    min?: number;
    max?: number;
    median?: number;
    responses?: Array<{
      value: any;
      count: number;
    }>;
  };
}

// API Response types
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
  details?: any[];
}

export interface PaginationResponse<T = any> {
  data: T[];
  pagination: {
    current: number;
    total: number;
    limit: number;
    totalItems: number;
  };
}

// Form types
export interface LoginForm {
  identifier: string;
  password: string;
}

export interface RegisterForm {
  username: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

export interface SurveyForm {
  title: string;
  description?: string;
  category: string;
  coverImage?: string;
  questions: SurveyQuestion[];
  settings: Survey['settings'];
  theme: Survey['theme'];
  tags: string[];
}

// UI State types
export interface LoadingState {
  [key: string]: boolean;
}

export interface ErrorState {
  [key: string]: string | null;
}

// Chart data types
export interface ChartData {
  labels: string[];
  datasets: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }>;
}

// File upload types
export interface FileUpload {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  url?: string;
  error?: string;
}