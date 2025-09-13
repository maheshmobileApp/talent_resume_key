import React, { useState, useEffect } from 'react';
import { Search, Filter, Eye, UserX, CheckCircle, XCircle, Clock, Shield, AlertCircle, User, FileText, X } from 'lucide-react';

interface BackgroundVerification {
  criminal_check: string | null;
  employment_check: string | null;
  education_check: string | null;
  reference_check: string | null;
  overall_status: 'none' | 'partial' | 'complete';
}

interface Verification {
  email_verified: boolean;
  email_verified_at: string | null;
  id_verified: boolean;
  id_verified_at: string | null;
  background_verification: BackgroundVerification;
}

interface JobSeeker {
  id: string;
  name: string;
  email: string;
  job_title: string;
  location: string;
  status: string;
  tier: string;
  profile_completion: number;
  resume_count: number;
  application_count: number;
  verification: Verification;
  joined_date: string;
  years_of_experience: number;
  last_active: string | null;
}

interface JobSeekersResponse {
  job_seekers: JobSeeker[];
  total_count: number;
  average_profile_completion: number;
  stats: {
    active: number;
    email_verified: number;
    id_verified: number;
    bg_verified: number;
    with_resumes: number;
    with_applications: number;
  };
}

interface JobSeekerDetails {
  id: string;
  personal_info: {
    first_name: string;
    last_name: string;
    email: string;
    phone: string | null;
    date_of_birth: string | null;
  };
  professional_info: {
    current_job_title: string;
    years_of_experience: number;
    skills: string[];
    industry: string | null;
    salary_expectation: number | null;
  };
  location: {
    city: string | null;
    state: string | null;
    country: string | null;
    postal_code: string | null;
  };
  account_status: {
    is_active: boolean;
    status: string;
    created_at: string;
    last_login: string | null;
    profile_completion: number;
  };
  verification: {
    email_verified: boolean;
    email_verified_at: string | null;
    id_verified: boolean;
    background_checks: {
      criminal_check: string | null;
      employment_check: string | null;
      education_check: string | null;
      reference_check: string | null;
    };
  };
  activity: {
    resumes: Array<{
      id: string;
      filename: string;
      uploaded_at: string;
      file_size: number;
      status: string;
    }>;
    resume_count: number;
    application_count: number;
    public_profile_enabled: boolean;
    allow_recruiter_contact: boolean;
  };
}

const JobSeekers: React.FC = () => {
  const [jobSeekers, setJobSeekers] = useState<JobSeeker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedJobSeeker, setSelectedJobSeeker] = useState<JobSeekerDetails | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    email_verified: 0,
    id_verified: 0,
    bg_verified: 0,
    with_resumes: 0,
    with_applications: 0,
    average_completion: 0
  });

  const fetchJobSeekers = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('No access token found');
      }

      const response = await fetch('/api/v1/super-admin/job-seekers', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data: JobSeekersResponse = await response.json();
      console.log('Job seekers data:', data);
      
      setJobSeekers(data.job_seekers || []);
      setStats({
        total: data.total_count || 0,
        active: data.stats?.active || 0,
        email_verified: data.stats?.email_verified || 0,
        id_verified: data.stats?.id_verified || 0,
        bg_verified: data.stats?.bg_verified || 0,
        with_resumes: data.stats?.with_resumes || 0,
        with_applications: data.stats?.with_applications || 0,
        average_completion: data.average_profile_completion || 0
      });
    } catch (err) {
      console.error('Error fetching job seekers:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch job seekers');
      setJobSeekers([]);
      setStats({
        total: 0,
        active: 0,
        email_verified: 0,
        id_verified: 0,
        bg_verified: 0,
        with_resumes: 0,
        with_applications: 0,
        average_completion: 0
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchJobSeekerDetails = async (jobSeekerId: string) => {
    try {
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('No access token found');
      }

      const response = await fetch(`/api/v1/super-admin/job-seekers/${jobSeekerId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      const data: JobSeekerDetails = await response.json();
      setSelectedJobSeeker(data);
      setShowDetails(true);
    } catch (err) {
      console.error('Error fetching job seeker details:', err);
      setError(err instanceof Error ? err.message : 'Failed to fetch job seeker details');
    }
  };

  const updateJobSeekerStatus = async (jobSeekerId: string, newStatus: string, reason: string = '') => {
    try {
      setActionLoading(jobSeekerId);
      
      const token = localStorage.getItem('access_token');
      if (!token) {
        throw new Error('No access token found');
      }

      const response = await fetch(`/api/v1/super-admin/job-seekers/${jobSeekerId}/status`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: newStatus,
          reason: reason
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || `HTTP error! status: ${response.status}`);
      }

      // Refresh the job seekers list
      await fetchJobSeekers();
    } catch (err) {
      console.error('Error updating job seeker status:', err);
      setError(err instanceof Error ? err.message : 'Failed to update job seeker status');
    } finally {
      setActionLoading(null);
    }
  };

  useEffect(() => {
    fetchJobSeekers();
  }, []);

  const filteredJobSeekers = jobSeekers.filter(seeker => {
    const matchesSearch = seeker.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         seeker.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         seeker.job_title.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && seeker.status === 'Active') ||
                         (statusFilter === 'inactive' && seeker.status === 'Inactive') ||
                         (statusFilter === 'email_verified' && seeker.verification.email_verified) ||
                         (statusFilter === 'id_verified' && seeker.verification.id_verified) ||
                         (statusFilter === 'bg_verified' && seeker.verification.background_verification.overall_status !== 'none');
    
    return matchesSearch && matchesStatus;
  });

  const getStatusBadge = (status: string) => {
    const isActive = status === 'Active';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        isActive 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
      }`}>
        {isActive ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
        {status}
      </span>
    );
  };

  const getTierBadge = (tier: string) => {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        {tier}
      </span>
    );
  };

  const getVerificationBadges = (verification: Verification) => {
    const emailBadge = (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        verification.email_verified 
          ? 'bg-green-100 text-green-800' 
          : 'bg-red-100 text-red-800'
      }`}>
        {verification.email_verified ? <CheckCircle className="w-3 h-3 mr-1" /> : <XCircle className="w-3 h-3 mr-1" />}
        Email
      </span>
    );

    const idBadge = (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        verification.id_verified 
          ? 'bg-green-100 text-green-800' 
          : 'bg-gray-100 text-gray-800'
      }`}>
        {verification.id_verified ? <CheckCircle className="w-3 h-3 mr-1" /> : <User className="w-3 h-3 mr-1" />}
        ID
      </span>
    );

    const bgStatus = verification.background_verification.overall_status;
    const bgBadge = (
      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
        bgStatus === 'complete' ? 'bg-green-100 text-green-800' :
        bgStatus === 'partial' ? 'bg-yellow-100 text-yellow-800' :
        'bg-gray-100 text-gray-800'
      }`}>
        {bgStatus === 'complete' ? <CheckCircle className="w-3 h-3 mr-1" /> :
         bgStatus === 'partial' ? <Clock className="w-3 h-3 mr-1" /> :
         <Shield className="w-3 h-3 mr-1" />}
        BG
      </span>
    );

    return (
      <div className="flex flex-col space-y-1">
        <div className="flex space-x-1">
          {emailBadge}
          {idBadge}
        </div>
        <div className="flex space-x-1">
          {bgBadge}
        </div>
      </div>
    );
  };

  const ActionButton: React.FC<{
    onClick: () => void;
    icon: React.ReactNode;
    tooltip: string;
    color: 'blue' | 'red';
    disabled?: boolean;
  }> = ({ onClick, icon, tooltip, color, disabled = false }) => {
    return (
      <div className="relative group">
        <button
          onClick={onClick}
          disabled={disabled}
          className={`p-1 rounded hover:bg-gray-100 transition-colors ${
            color === 'blue' ? 'text-blue-600 hover:text-blue-900' : 'text-red-600 hover:text-red-900'
          } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {icon}
        </button>
        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-10">
          {tooltip}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading job seekers...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Job Seekers ({stats.total})</h1>
        <p className="text-gray-600">Average profile completion: {stats.average_completion}%</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-blue-500">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Total</p>
              <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-green-500">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Active</p>
              <p className="text-2xl font-bold text-gray-900">{stats.active}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-purple-500">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Email ✓</p>
              <p className="text-2xl font-bold text-gray-900">{stats.email_verified}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-orange-500">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">ID ✓</p>
              <p className="text-2xl font-bold text-gray-900">{stats.id_verified}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-yellow-500">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">BG ✓</p>
              <p className="text-2xl font-bold text-gray-900">{stats.bg_verified}</p>
            </div>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow border-l-4 border-indigo-500">
          <div className="flex items-center">
            <div>
              <p className="text-sm font-medium text-gray-600">Resumes</p>
              <p className="text-2xl font-bold text-gray-900">{stats.with_resumes}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white p-4 rounded-lg shadow mb-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search job seekers..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="email_verified">Email Verified</option>
              <option value="id_verified">ID Verified</option>
              <option value="bg_verified">BG Verified</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
          <div className="flex">
            <XCircle className="h-5 w-5 text-red-400" />
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error loading job seekers</h3>
              <p className="mt-1 text-sm text-red-700">{error}</p>
              <button
                onClick={fetchJobSeekers}
                className="mt-2 text-sm bg-red-100 hover:bg-red-200 text-red-800 px-3 py-1 rounded"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Job Seekers Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Job Seeker
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tier
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Profile
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Verification
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredJobSeekers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-gray-500">
                    {loading ? 'Loading...' : 'No job seekers found'}
                  </td>
                </tr>
              ) : (
                filteredJobSeekers.map((seeker) => (
                  <tr key={seeker.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <div className="h-10 w-10 rounded-full bg-blue-500 flex items-center justify-center">
                            <span className="text-sm font-medium text-white">
                              {seeker.name.charAt(0)}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">{seeker.name}</div>
                          <div className="text-sm text-gray-500">{seeker.email}</div>
                          <div className="text-sm text-blue-600">{seeker.job_title}</div>
                          <div className="text-sm text-gray-400 flex items-center">
                            📍 {seeker.location}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col space-y-2">
                        {getStatusBadge(seeker.status)}
                        <span className="text-xs text-gray-500">
                          Joined: {seeker.joined_date}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getTierBadge(seeker.tier)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex flex-col space-y-1">
                        <div className="flex items-center">
                          <span className="text-sm font-medium text-gray-900">
                            {seeker.profile_completion}% complete
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${seeker.profile_completion}%` }}
                          ></div>
                        </div>
                        <div className="text-xs text-gray-500">
                          {seeker.resume_count} resumes • {seeker.application_count} applications
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {getVerificationBadges(seeker.verification)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <ActionButton
                          onClick={() => fetchJobSeekerDetails(seeker.id)}
                          icon={<Eye className="w-4 h-4" />}
                          tooltip="View Details"
                          color="blue"
                        />
                        <ActionButton
                          onClick={() => updateJobSeekerStatus(
                            seeker.id, 
                            seeker.status === 'Active' ? 'suspended' : 'active',
                            seeker.status === 'Active' ? 'Suspended by admin' : 'Reactivated by admin'
                          )}
                          icon={<UserX className="w-4 h-4" />}
                          tooltip={seeker.status === 'Active' ? 'Suspend User' : 'Activate User'}
                          color="red"
                          disabled={actionLoading === seeker.id}
                        />
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Job Seeker Details Modal */}
      {showDetails && selectedJobSeeker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b">
              <h2 className="text-xl font-bold text-gray-900">
                Job Seeker Details: {selectedJobSeeker.personal_info.first_name} {selectedJobSeeker.personal_info.last_name}
              </h2>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="p-6 space-y-6">
              {/* Personal Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Personal Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Email</label>
                    <p className="text-sm text-gray-900">{selectedJobSeeker.personal_info.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <p className="text-sm text-gray-900">{selectedJobSeeker.personal_info.phone || 'Not provided'}</p>
                  </div>
                </div>
              </div>

              {/* Professional Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Professional Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Current Job Title</label>
                    <p className="text-sm text-gray-900">{selectedJobSeeker.professional_info.current_job_title}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Years of Experience</label>
                    <p className="text-sm text-gray-900">{selectedJobSeeker.professional_info.years_of_experience}</p>
                  </div>
                </div>
              </div>

              {/* Verification Status */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Verification Status</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      {selectedJobSeeker.verification.email_verified ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                      <span className="font-medium">Email Verification</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {selectedJobSeeker.verification.email_verified ? 'Verified' : 'Not verified'}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      {selectedJobSeeker.verification.id_verified ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <User className="w-5 h-5 text-gray-400" />
                      )}
                      <span className="font-medium">ID Verification</span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      {selectedJobSeeker.verification.id_verified ? 'Verified' : 'Not verified'}
                    </p>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Shield className="w-5 h-5 text-blue-600" />
                      <span className="font-medium">Background Checks</span>
                    </div>
                    <div className="mt-2 space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Criminal:</span>
                        <span className={`px-2 py-1 rounded ${
                          selectedJobSeeker.verification.background_checks.criminal_check === 'completed' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {selectedJobSeeker.verification.background_checks.criminal_check || 'Not done'}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs">
                        <span>Employment:</span>
                        <span className={`px-2 py-1 rounded ${
                          selectedJobSeeker.verification.background_checks.employment_check === 'completed' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {selectedJobSeeker.verification.background_checks.employment_check || 'Not done'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Activity Summary */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-3">Activity Summary</h3>
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{selectedJobSeeker.activity.resume_count}</div>
                    <div className="text-sm text-gray-600">Resumes</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{selectedJobSeeker.activity.application_count}</div>
                    <div className="text-sm text-gray-600">Applications</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{selectedJobSeeker.account_status.profile_completion}%</div>
                    <div className="text-sm text-gray-600">Profile Complete</div>
                  </div>
                  <div className="text-center">
                    <div className={`text-2xl font-bold ${selectedJobSeeker.account_status.is_active ? 'text-green-600' : 'text-red-600'}`}>
                      {selectedJobSeeker.account_status.is_active ? 'Active' : 'Inactive'}
                    </div>
                    <div className="text-sm text-gray-600">Status</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default JobSeekers;
