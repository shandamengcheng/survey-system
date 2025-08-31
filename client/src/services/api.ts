import axios, { AxiosInstance, AxiosResponse } from 'axios';
import { 
  User, 
  Survey, 
  Answer, 
  SurveyStatistics, 
  QuestionStatistics,
  LoginForm,
  RegisterForm,
  ApiResponse,
  PaginationResponse
} from '../types/index.ts';

// Create axios instance
const api: AxiosInstance = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const authData = localStorage.getItem('auth-storage');
    if (authData) {
      try {
        const { state } = JSON.parse(authData);
        if (state.token) {
          config.headers.Authorization = `Bearer ${state.token}`;
        }
      } catch (error) {
        console.error('Error parsing auth data:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      
      try {
        const authData = localStorage.getItem('auth-storage');
        if (authData) {
          const { state } = JSON.parse(authData);
          if (state.refreshToken) {
            const response = await axios.post('/api/auth/refresh', {
              refreshToken: state.refreshToken
            });
            
            const { token, refreshToken } = response.data;
            
            // Update stored tokens
            const newAuthData = {
              ...JSON.parse(authData),
              state: {
                ...state,
                token,
                refreshToken
              }
            };
            localStorage.setItem('auth-storage', JSON.stringify(newAuthData));
            
            // Retry original request with new token
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        // Refresh failed, redirect to login
        localStorage.removeItem('auth-storage');
        window.location.href = '/login';
      }
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  
  register: async (name: string, email: string, password: string) => {
    const response = await api.post('/auth/register', { name, email, password });
    return response.data;
  },
  
  refreshToken: (refreshToken: string): Promise<AxiosResponse<ApiResponse<{
    token: string;
    refreshToken: string;
  }>>> => api.post('/auth/refresh', { refreshToken }),
  
  getProfile: (): Promise<AxiosResponse<ApiResponse<{ user: User }>>> => 
    api.get('/auth/profile'),
  
  updateProfile: (data: { profile?: Partial<User['profile']>; settings?: Partial<User['settings']> }): Promise<AxiosResponse<ApiResponse<{ user: User }>>> => 
    api.put('/auth/profile', data),
  
  changePassword: (data: { currentPassword: string; newPassword: string }): Promise<AxiosResponse<ApiResponse>> => 
    api.put('/auth/password', data),
  
  logout: (): Promise<AxiosResponse<ApiResponse>> => 
    api.post('/auth/logout'),
};

// Survey API
export const surveyAPI = {
  getPublicSurveys: async (params?: {
    category?: string;
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
  }) => {
    const response = await api.get('/surveys/public', { params });
    return response.data.data || [];
  },
  
  getMySurveys: async () => {
    const response = await api.get('/surveys/my');
    return response.data.data || [];
  },
  
  getDashboardStats: async () => {
    const response = await api.get('/surveys/stats');
    return response.data.data || {};
  },
  
  getSurveyForFilling: (id: string): Promise<AxiosResponse<ApiResponse<{ survey: Survey }>>> => 
    api.get(`/surveys/${id}/fill`),
  
  getSurveys: (params?: {
    status?: string;
    category?: string;
    page?: number;
    limit?: number;
    search?: string;
  }): Promise<AxiosResponse<PaginationResponse<Survey>>> => 
    api.get('/surveys', { params }),
  
  getSurvey: (id: string): Promise<AxiosResponse<ApiResponse<{ survey: Survey }>>> => 
    api.get(`/surveys/${id}`),
  
  createSurvey: (data: Partial<Survey>): Promise<AxiosResponse<ApiResponse<{ survey: Survey }>>> => 
    api.post('/surveys', data),
  
  updateSurvey: (id: string, data: Partial<Survey>): Promise<AxiosResponse<ApiResponse<{ survey: Survey }>>> => 
    api.put(`/surveys/${id}`, data),
  
  deleteSurvey: (id: string): Promise<AxiosResponse<ApiResponse>> => 
    api.delete(`/surveys/${id}`),
  
  duplicateSurvey: (id: string): Promise<AxiosResponse<ApiResponse<{ survey: Survey }>>> => 
    api.post(`/surveys/${id}/duplicate`),
};

// Answer API
export const answerApi = {
  startSurvey: (data: { surveyId: string; password?: string }): Promise<AxiosResponse<ApiResponse<{ sessionId: string }>>> => 
    api.post('/answers/start', data),
  
  saveDraft: (data: {
    surveyId: string;
    sessionId: string;
    answers: Array<{
      questionId: string;
      questionType: string;
      value: any;
      textValue?: string;
      score?: number;
    }>;
    contactInfo?: {
      name?: string;
      email?: string;
      phone?: string;
    };
  }): Promise<AxiosResponse<ApiResponse<{ answerId: string }>>> => 
    api.post('/answers/save', data),
  
  submitAnswer: (data: {
    surveyId: string;
    sessionId: string;
    answers: Array<{
      questionId: string;
      questionType: string;
      value: any;
      textValue?: string;
      score?: number;
    }>;
    contactInfo?: {
      name?: string;
      email?: string;
      phone?: string;
    };
  }): Promise<AxiosResponse<ApiResponse<{ answerId: string; thankYouMessage: string }>>> => 
    api.post('/answers/submit', data),
  
  getDraft: (surveyId: string, sessionId: string): Promise<AxiosResponse<ApiResponse<{
    answers: Array<{
      questionId: string;
      value: any;
      textValue?: string;
    }>;
    contactInfo?: {
      name?: string;
      email?: string;
      phone?: string;
    };
  }>>> => 
    api.get(`/answers/draft/${surveyId}/${sessionId}`),
  
  getSurveyAnswers: (surveyId: string, params?: {
    page?: number;
    limit?: number;
    status?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AxiosResponse<PaginationResponse<Answer>>> => 
    api.get(`/answers/survey/${surveyId}`, { params }),
  
  getAnswer: (id: string): Promise<AxiosResponse<ApiResponse<{ answer: Answer }>>> => 
    api.get(`/answers/${id}`),
  
  deleteAnswer: (id: string): Promise<AxiosResponse<ApiResponse>> => 
    api.delete(`/answers/${id}`),
};

// Statistics API
export const statisticsApi = {
  getSurveyOverview: (surveyId: string): Promise<AxiosResponse<ApiResponse<{ statistics: SurveyStatistics }>>> => 
    api.get(`/statistics/${surveyId}/overview`),
  
  getQuestionStatistics: (surveyId: string): Promise<AxiosResponse<ApiResponse<{ questionStats: QuestionStatistics[] }>>> => 
    api.get(`/statistics/${surveyId}/questions`),
  
  getCrossAnalysis: (surveyId: string, params: {
    question1: string;
    question2: string;
  }): Promise<AxiosResponse<ApiResponse<{ crossData: any[] }>>> => 
    api.get(`/statistics/${surveyId}/cross-analysis`, { params }),
  
  exportData: (surveyId: string, format: 'json' | 'csv' = 'json'): Promise<AxiosResponse> => 
    api.get(`/statistics/${surveyId}/export`, { 
      params: { format },
      responseType: format === 'csv' ? 'blob' : 'json'
    }),
};

// Admin API
export const adminApi = {
  getDashboard: (): Promise<AxiosResponse<ApiResponse<{ dashboard: any }>>> => 
    api.get('/admin/dashboard'),
  
  getUsers: (params?: {
    page?: number;
    limit?: number;
    role?: string;
    status?: string;
    search?: string;
  }): Promise<AxiosResponse<PaginationResponse<User>>> => 
    api.get('/admin/users', { params }),
  
  updateUser: (id: string, data: {
    role?: string;
    status?: string;
  }): Promise<AxiosResponse<ApiResponse<{ user: User }>>> => 
    api.put(`/admin/users/${id}`, data),
  
  deleteUser: (id: string): Promise<AxiosResponse<ApiResponse>> => 
    api.delete(`/admin/users/${id}`),
  
  getLogs: (params?: {
    page?: number;
    limit?: number;
    level?: string;
    startDate?: string;
    endDate?: string;
  }): Promise<AxiosResponse<PaginationResponse<any>>> => 
    api.get('/admin/logs', { params }),
  
  getSettings: (): Promise<AxiosResponse<ApiResponse<{ settings: any }>>> => 
    api.get('/admin/settings'),
  
  updateSettings: (settings: any): Promise<AxiosResponse<ApiResponse<{ settings: any }>>> => 
    api.put('/admin/settings', { settings }),
};

// User API
export const userApi = {
  getMySurveys: (params?: {
    page?: number;
    limit?: number;
    status?: string;
    category?: string;
  }): Promise<AxiosResponse<PaginationResponse<Survey>>> => 
    api.get('/users/my-surveys', { params }),
  
  getMyResponses: (params?: {
    page?: number;
    limit?: number;
    status?: string;
  }): Promise<AxiosResponse<PaginationResponse<Answer>>> => 
    api.get('/users/my-responses', { params }),
  
  getStats: (): Promise<AxiosResponse<ApiResponse<{ stats: any }>>> => 
    api.get('/users/stats'),
  
  updatePreferences: (data: {
    language?: string;
    timezone?: string;
    emailNotifications?: boolean;
    theme?: string;
  }): Promise<AxiosResponse<ApiResponse<{ settings: any }>>> => 
    api.put('/users/preferences', data),
  
  getActivity: (params?: {
    page?: number;
    limit?: number;
    type?: string;
  }): Promise<AxiosResponse<PaginationResponse<any>>> => 
    api.get('/users/activity', { params }),
  
  deleteAccount: (data: {
    password: string;
    confirmation: string;
  }): Promise<AxiosResponse<ApiResponse>> => 
    api.delete('/users/account', { data }),
  
  exportData: (): Promise<AxiosResponse> => 
    api.get('/users/export', { responseType: 'blob' }),
};

export default api;