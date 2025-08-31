import React from 'react';
import { useParams } from 'react-router-dom';

const SurveyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            问卷详情 - ID: {id}
          </h1>
          <p className="text-gray-600">
            这里将显示问卷的详细信息，包括问卷描述、题目预览等。
          </p>
        </div>
      </div>
    </div>
  );
};

export default SurveyDetail;