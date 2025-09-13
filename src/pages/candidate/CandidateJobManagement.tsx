import React, { useState } from 'react';
import JobBrowsing from './JobBrowsing';
import JobApplications from './JobApplications';

const CandidateJobManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'browse' | 'applications'>('browse');

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Jobs</h1>
            <p className="mt-2 text-gray-600">
              Browse and apply to job opportunities, track your applications
            </p>
          </div>
        </div>
      </div>

      {/* Sub-tabs */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('browse')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'browse'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <span className="text-lg">🔍</span>
                <div className="text-left">
                  <div className="flex items-center space-x-2">
                    <span>Browse Jobs</span>
                  </div>
                  <div className="text-xs text-gray-500 font-normal">
                    Discover new opportunities
                  </div>
                </div>
              </div>
            </button>
            
            <button
              onClick={() => setActiveTab('applications')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'applications'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center space-x-2">
                <span className="text-lg">📋</span>
                <div className="text-left">
                  <div className="flex items-center space-x-2">
                    <span>My Applications</span>
                  </div>
                  <div className="text-xs text-gray-500 font-normal">
                    Track application status
                  </div>
                </div>
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'browse' && <JobBrowsing />}
      {activeTab === 'applications' && <JobApplications />}
    </div>
  );
};

export default CandidateJobManagement; 