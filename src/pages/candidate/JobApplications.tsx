import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import Alert from '../../components/Alert';
import Toast from '../../components/Toast';

interface Application {
  id: string;
  job: {
    id: string;
    title: string;
    company_name: string;
    location: string;
    job_type: string;
    salary_range: string;
    description?: string;
  };
  status: string;
  applied_at: string;
  status_changed_at: string | null;
  cover_letter: string | null;
  source: string;
  feedback: string | null;
  rejection_reason: string | null;
  ai_match_score: number | null;
}

interface StatusSummary {
  [key: string]: number;
}

const JobApplications: React.FC = () => {
  const { user } = useAuth();
  const [applications, setApplications] = useState<Application[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [statusSummary, setStatusSummary] = useState<StatusSummary>({});
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);
      params.append('limit', '50');

      const response = await fetch(`/api/v1/candidate/applications?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch applications');
      }

      const data = await response.json();
      setApplications(data.applications);
      setStatusSummary(data.status_summary || {});

    } catch (err: any) {
      setError(err.message || 'Failed to fetch applications');
      showToast('Failed to fetch applications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const viewApplicationDetails = async (application: Application) => {
    try {
      const response = await fetch(`/api/v1/candidate/applications/${application.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch application details');
      }

      const details = await response.json();
      setSelectedApplication(details);
      setShowDetailsModal(true);
    } catch (err: any) {
      showToast('Failed to load application details', 'error');
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [statusFilter]);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return 'bg-blue-100 text-blue-800';
      case 'screening':
        return 'bg-yellow-100 text-yellow-800';
      case 'interviewing':
        return 'bg-purple-100 text-purple-800';
      case 'offered':
        return 'bg-green-100 text-green-800';
      case 'hired':
        return 'bg-green-100 text-green-800';
      case 'rejected':
        return 'bg-red-100 text-red-800';
      case 'withdrawn':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'applied':
        return '📋';
      case 'screening':
        return '🔍';
      case 'interviewing':
        return '💬';
      case 'offered':
        return '🎉';
      case 'hired':
        return '✅';
      case 'rejected':
        return '❌';
      case 'withdrawn':
        return '↩️';
      default:
        return '📄';
    }
  };

  const ApplicationCard: React.FC<{ application: Application }> = ({ application }) => (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">{application.job.title}</h3>
          <p className="text-gray-600 mb-2">{application.job.company_name}</p>
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <span>📍 {application.job.location}</span>
            <span>💼 {application.job.job_type?.replace('_', ' ')}</span>
            {application.job.salary_range && (
              <span>💰 {application.job.salary_range}</span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end space-y-2">
          <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(application.status)}`}>
            {getStatusIcon(application.status)} {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
          </span>
          {application.ai_match_score && (
            <div className="text-right">
              <div className="text-xs text-gray-500">Match Score</div>
              <div className="text-sm font-semibold text-green-600">
                {Math.round(application.ai_match_score * 100)}%
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
        <span>Applied: {new Date(application.applied_at).toLocaleDateString()}</span>
        {application.status_changed_at && (
          <span>Updated: {new Date(application.status_changed_at).toLocaleDateString()}</span>
        )}
      </div>

      {application.feedback && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="text-sm font-medium text-blue-800 mb-1">Feedback</div>
          <p className="text-sm text-blue-700">{application.feedback}</p>
        </div>
      )}

      {application.rejection_reason && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 mb-4">
          <div className="text-sm font-medium text-red-800 mb-1">Rejection Reason</div>
          <p className="text-sm text-red-700">{application.rejection_reason}</p>
        </div>
      )}

      <div className="flex space-x-3">
        <button
          onClick={() => viewApplicationDetails(application)}
          className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
        >
          View Details
        </button>
        <button
          onClick={() => window.open(`/jobs/${application.job.id}`, '_blank')}
          className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
        >
          View Job
        </button>
      </div>
    </div>
  );

  return (
    <div>
      {/* Status Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4 mb-8">
        <div
          className={`bg-white rounded-lg p-4 cursor-pointer border-2 transition-colors ${
            statusFilter === '' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
          }`}
          onClick={() => setStatusFilter('')}
        >
          <div className="text-2xl font-bold text-gray-900">
            {Object.values(statusSummary).reduce((a, b) => a + b, 0)}
          </div>
          <div className="text-sm text-gray-600">All Applications</div>
        </div>
        
        {[
          { key: 'applied', label: 'Applied', icon: '📋' },
          { key: 'screening', label: 'Screening', icon: '🔍' },
          { key: 'interviewing', label: 'Interviewing', icon: '💬' },
          { key: 'offered', label: 'Offered', icon: '🎉' },
          { key: 'hired', label: 'Hired', icon: '✅' },
          { key: 'rejected', label: 'Rejected', icon: '❌' }
        ].map(({ key, label, icon }) => (
          <div
            key={key}
            className={`bg-white rounded-lg p-4 cursor-pointer border-2 transition-colors ${
              statusFilter === key ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
            }`}
            onClick={() => setStatusFilter(key)}
          >
            <div className="text-2xl font-bold text-gray-900">
              {statusSummary[key] || 0}
            </div>
            <div className="text-sm text-gray-600">{icon} {label}</div>
          </div>
        ))}
      </div>

      {/* Error State */}
      {error && (
        <Alert
          type="error"
          message={`Error: ${error}`}
          onClose={() => setError(null)}
        />
      )}

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Applications Grid */}
      {!loading && applications.length > 0 && (
        <div className="space-y-6">
          {applications.map((application) => (
            <ApplicationCard key={application.id} application={application} />
          ))}
        </div>
      )}

      {/* No Applications */}
      {!loading && applications.length === 0 && (
        <div className="text-center py-12">
          <div className="text-gray-400 text-6xl mb-4">📄</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">
            {statusFilter ? `No ${statusFilter} applications` : 'No applications yet'}
          </h3>
          <p className="text-gray-600 mb-4">
            {statusFilter 
              ? `You don't have any applications with ${statusFilter} status.`
              : "You haven't applied to any jobs yet. Start browsing opportunities!"
            }
          </p>
          <div className="space-x-4">
            {statusFilter && (
              <button
                onClick={() => setStatusFilter('')}
                className="px-6 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
              >
                View All Applications
              </button>
            )}
            <button
              onClick={() => window.location.href = '/candidate/jobs'}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Browse Jobs
            </button>
          </div>
        </div>
      )}

      {/* Application Details Modal */}
      {showDetailsModal && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">{selectedApplication.job.title}</h2>
                  <p className="text-gray-600 text-lg">{selectedApplication.job.company_name}</p>
                  <p className="text-gray-500">{selectedApplication.job.location}</p>
                </div>
                <button
                  onClick={() => setShowDetailsModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <div className="space-y-6">
                    {selectedApplication.cover_letter && (
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Your Cover Letter</h3>
                        <div className="bg-gray-50 rounded-lg p-4">
                          <p className="text-gray-700 whitespace-pre-wrap">{selectedApplication.cover_letter}</p>
                        </div>
                      </div>
                    )}

                    {selectedApplication.feedback && (
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Recruiter Feedback</h3>
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                          <p className="text-blue-700">{selectedApplication.feedback}</p>
                        </div>
                      </div>
                    )}

                    {selectedApplication.rejection_reason && (
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Rejection Reason</h3>
                        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                          <p className="text-red-700">{selectedApplication.rejection_reason}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Application Status</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span>Current Status:</span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedApplication.status)}`}>
                          {getStatusIcon(selectedApplication.status)} {selectedApplication.status.charAt(0).toUpperCase() + selectedApplication.status.slice(1)}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        <div>Applied: {new Date(selectedApplication.applied_at).toLocaleDateString()}</div>
                        {selectedApplication.status_changed_at && (
                          <div>Updated: {new Date(selectedApplication.status_changed_at).toLocaleDateString()}</div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-semibold mb-3">Job Details</h4>
                    <div className="space-y-2 text-sm">
                      <div><strong>Type:</strong> {selectedApplication.job.job_type?.replace('_', ' ')}</div>
                      <div><strong>Location:</strong> {selectedApplication.job.location}</div>
                      {selectedApplication.job.salary_range && (
                        <div><strong>Salary:</strong> {selectedApplication.job.salary_range}</div>
                      )}
                      <div><strong>Source:</strong> {selectedApplication.source}</div>
                    </div>
                  </div>

                  {selectedApplication.ai_match_score && (
                    <div className="bg-green-50 rounded-lg p-4">
                      <h4 className="font-semibold mb-3">AI Match Analysis</h4>
                      <div className="text-center">
                        <div className="text-3xl font-bold text-green-600 mb-1">
                          {Math.round(selectedApplication.ai_match_score * 100)}%
                        </div>
                        <div className="text-sm text-gray-600">Match Score</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={true}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
};

export default JobApplications;