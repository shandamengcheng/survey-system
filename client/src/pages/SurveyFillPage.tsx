import React, { useState } from 'react';
import { useParams } from 'react-router-dom';

const SurveyFillPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [answers, setAnswers] = useState<Record<string, any>>({});

  // 模拟问卷数据
  const survey = {
    id: id,
    title: '客户满意度调查',
    description: '请根据您的真实体验填写以下问卷',
    questions: [
      {
        id: 1,
        type: 'radio',
        title: '您对我们的服务总体满意度如何？',
        required: true,
        options: ['非常满意', '满意', '一般', '不满意', '非常不满意']
      },
      {
        id: 2,
        type: 'checkbox',
        title: '您通过哪些渠道了解我们的服务？（多选）',
        required: false,
        options: ['朋友推荐', '网络搜索', '广告', '社交媒体', '其他']
      },
      {
        id: 3,
        type: 'text',
        title: '您还有什么建议或意见？',
        required: false
      }
    ]
  };

  const handleAnswerChange = (questionId: number, value: any) => {
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('提交答案:', answers);
    alert('问卷提交成功！感谢您的参与。');
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg">
          {/* 问卷头部 */}
          <div className="px-6 py-8 border-b border-gray-200">
            <h1 className="text-2xl font-bold text-gray-900">{survey.title}</h1>
            <p className="mt-2 text-gray-600">{survey.description}</p>
          </div>

          {/* 问卷内容 */}
          <form onSubmit={handleSubmit} className="px-6 py-8">
            <div className="space-y-8">
              {survey.questions.map((question, index) => (
                <div key={question.id} className="space-y-4">
                  <div className="flex items-start">
                    <span className="text-sm text-gray-500 mr-2">{index + 1}.</span>
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">
                        {question.title}
                        {question.required && <span className="text-red-500 ml-1">*</span>}
                      </h3>

                      {/* 单选题 */}
                      {question.type === 'radio' && (
                        <div className="mt-4 space-y-2">
                          {question.options?.map((option, optionIndex) => (
                            <label key={optionIndex} className="flex items-center">
                              <input
                                type="radio"
                                name={`question_${question.id}`}
                                value={option}
                                onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                              />
                              <span className="ml-2 text-gray-700">{option}</span>
                            </label>
                          ))}
                        </div>
                      )}

                      {/* 多选题 */}
                      {question.type === 'checkbox' && (
                        <div className="mt-4 space-y-2">
                          {question.options?.map((option, optionIndex) => (
                            <label key={optionIndex} className="flex items-center">
                              <input
                                type="checkbox"
                                value={option}
                                onChange={(e) => {
                                  const currentAnswers = answers[question.id] || [];
                                  if (e.target.checked) {
                                    handleAnswerChange(question.id, [...currentAnswers, option]);
                                  } else {
                                    handleAnswerChange(question.id, currentAnswers.filter((a: string) => a !== option));
                                  }
                                }}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                              <span className="ml-2 text-gray-700">{option}</span>
                            </label>
                          ))}
                        </div>
                      )}

                      {/* 文本题 */}
                      {question.type === 'text' && (
                        <div className="mt-4">
                          <textarea
                            rows={4}
                            onChange={(e) => handleAnswerChange(question.id, e.target.value)}
                            className="block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                            placeholder="请输入您的答案..."
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <button
                type="submit"
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                提交问卷
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SurveyFillPage;