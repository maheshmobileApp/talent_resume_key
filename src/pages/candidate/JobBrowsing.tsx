import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import apiService from '../../services/api';
import Alert from '../../components/Alert';
import Toast from '../../components/Toast';

interface Job {
  id: string;
  title: string;
  description: string;
  job_type: string;
  work_mode: string;
  experience_level: string;
  department: string;
  location: string;
  salary_range: string;
  application_deadline: string | null;
  is_featured: boolean;
  company: {
    id: string;
    name: string;
    logo_url: string | null;
    industry: string;
    company_size: string;
  };
  skills: Array<{
    name: string;
    is_required: boolean;
    proficiency_level: string;
  }>;
  has_applied: boolean;
  match_score: number;
  created_at: string;
  published_at: string;
}

interface JobFilters {
  query: string;
  location: string;
  job_type: string;
  work_mode: string;
  salary_min: string;
}

const JobBrowsing: React.FC = () => {
  const { user } = useAuth();
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<JobFilters>({
    query: '',
    location: '',
    job_type: '',
    work_mode: '',
    salary_min: ''
  });
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [page, setPage] = useState(0);
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [showJobModal, setShowJobModal] = useState(false);
  const [applyingToJob, setApplyingToJob] = useState<string | null>(null);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 5000);
  };

  const fetchJobs = async (resetPage = false) => {
    try {
      setLoading(true);
      setError(null);
      
      const currentPage = resetPage ? 0 : page;
      const params = new URLSearchParams();
      
      if (filters.query) params.append('query', filters.query);
      if (filters.location) params.append('location', filters.location);
      if (filters.job_type) params.append('job_type', filters.job_type);
      if (filters.work_mode) params.append('work_mode', filters.work_mode);
      if (filters.salary_min) params.append('salary_min', filters.salary_min);
      
      params.append('limit', '20');
      params.append('offset', (currentPage * 20).toString());

      const response = await fetch(`/api/v1/jobs/browse?${params}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch jobs');
      }

      const data = await response.json();
      
      if (resetPage) {
        setJobs(data.jobs);
        setPage(0);
      } else {
        setJobs(prev => [...prev, ...data.jobs]);
      }
      
      setTotal(data.total);
      setHasMore(data.has_more);
      
    } catch (err: any) {
      setError(err.message || 'Failed to fetch jobs');
      showToast('Failed to fetch jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    fetchJobs(true);
  };

  const handleFilterChange = (key: keyof JobFilters, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const loadMore = () => {
    setPage(prev => prev + 1);
  };

  const viewJobDetails = async (job: Job) => {
    try {
      const response = await fetch(`/api/v1/jobs/browse/${job.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to fetch job details');
      }

      const jobDetails = await response.json();
      setSelectedJob(jobDetails);
      setShowJobModal(true);
    } catch (err: any) {
      showToast('Failed to load job details', 'error');
    }
  };

  const applyToJob = async (jobId: string, coverLetter?: string) => {
    try {
      setApplyingToJob(jobId);
      
      const response = await fetch(`/api/v1/applications/jobs/${jobId}/apply`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          cover_letter: coverLetter,
          source: 'website'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.detail || 'Failed to apply to job');
      }

      const result = await response.json();
      showToast(result.message, 'success');
      
      // Update the job in the list to show as applied
      setJobs(prev => prev.map(job => 
        job.id === jobId ? { ...job, has_applied: true } : job
      ));
      
      setShowJobModal(false);
      
    } catch (err: any) {
      showToast(err.message, 'error');
    } finally {
      setApplyingToJob(null);
    }
  };

  useEffect(() => {
    fetchJobs(true);
  }, []);

  useEffect(() => {
    if (page > 0) {
      fetchJobs();
    }
  }, [page]);

  const JobCard: React.FC<{ job: Job }> = ({ job }) => (
    <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow border border-gray-200">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          {job.company.logo_url ? (
            <img
              src={job.company.logo_url}
              alt={job.company.name}
              className="w-12 h-12 rounded-lg object-cover"
            />
          ) : (
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <span className="text-blue-600 font-semibold text-lg">
                {job.company.name.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{job.title}</h3>
            <p className="text-gray-600">{job.company.name}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {job.is_featured && (
            <span className="bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full text-xs font-medium">
              Featured
            </span>
          )}
          <div className="text-right">
            <div className="text-sm text-gray-500">Match Score</div>
            <div className="text-lg font-semibold text-green-600">
              {Math.round(job.match_score * 100)}%
            </div>
          </div>
        </div>
      </div>

      <p className="text-gray-700 mb-4 line-clamp-3">{job.description}</p>

      <div className="flex flex-wrap gap-2 mb-4">
        <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
          {job.job_type?.replace('_', ' ')}
        </span>
        <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
          {job.work_mode?.replace('_', ' ')}
        </span>
        <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full text-xs">
          {job.experience_level}
        </span>
        {job.location && (
          <span className="bg-gray-100 text-gray-800 px-2 py-1 rounded-full text-xs">
            📍 {job.location}
          </span>
        )}
      </div>

      {job.salary_range && (
        <div className="mb-4">
          <span className="text-green-600 font-semibold">{job.salary_range}</span>
        </div>
      )}

      {job.skills.length > 0 && (
        <div className="mb-4">
          <div className="text-sm text-gray-600 mb-2">Required Skills:</div>
          <div className="flex flex-wrap gap-1">
            {job.skills.slice(0, 5).map((skill, index) => (
              <span
                key={index}
                className={`px-2 py-1 rounded text-xs ${
                  skill.is_required
                    ? 'bg-red-100 text-red-800'
                    : 'bg-gray-100 text-gray-800'
                }`}
              >
                {skill.name}
              </span>
            ))}
            {job.skills.length > 5 && (
              <span className="text-xs text-gray-500">+{job.skills.length - 5} more</span>
            )}
          </div>
        </div>
      )}

      <div className="flex items-center justify-between">
        <div className="text-sm text-gray-500">
          Posted {new Date(job.published_at).toLocaleDateString()}
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => viewJobDetails(job)}
            className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
          >
            View Details
          </button>
          {!job.has_applied ? (
            <button
              onClick={() => applyToJob(job.id)}
              disabled={applyingToJob === job.id}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {applyingToJob === job.id ? 'Applying...' : 'Quick Apply'}
            </button>
          ) : (
            <span className="px-4 py-2 bg-green-100 text-green-800 rounded-lg">
              Applied ✓
            </span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div>
      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow-md p-6 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-4">
          <div className="lg:col-span-2">
            <input
              type="text"
              placeholder="Search jobs, companies, or keywords..."
              value={filters.query}
              onChange={(e) => handleFilterChange('query', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <input
            type="text"
            placeholder="Location"
            value={filters.location}
            onChange={(e) => handleFilterChange('location', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <select
            value={filters.job_type}
            onChange={(e) => handleFilterChange('job_type', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Job Types</option>
            <option value="full_time">Full Time</option>
            <option value="part_time">Part Time</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>
          <select
            value={filters.work_mode}
            onChange={(e) => handleFilterChange('work_mode', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Work Modes</option>
            <option value="remote">Remote</option>
            <option value="hybrid">Hybrid</option>
            <option value="on_site">On Site</option>
          </select>
        </div>
        <div className="flex items-center space-x-4">
          <input
            type="number"
            placeholder="Min Salary"
            value={filters.salary_min}
            onChange={(e) => handleFilterChange('salary_min', e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Search Jobs
          </button>
        </div>
      </div>

      {/* Results Summary */}
      {!loading && (
        <div className="mb-6">
          <p className="text-gray-600">
            Found {total} jobs {filters.query && `for "${filters.query}"`}
          </p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <Alert
          type="error"
          message={`Error: ${error}`}
          onClose={() => setError(null)}
        />
      )}

      {/* Loading State */}
      {loading && jobs.length === 0 && (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      )}

      {/* Jobs Grid */}
      {jobs.length > 0 && (
        <div className="space-y-6">
          {jobs.map((job) => (
            <JobCard key={job.id} job={job} />
          ))}
        </div>
      )}

      {/* Load More */}
      {hasMore && !loading && (
        <div className="text-center mt-8">
          <button
            onClick={loadMore}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Load More Jobs
          </button>
        </div>
      )}

      {/* No Results */}
      {!loading && jobs.length === 0 && (
        <div className="text-center py-12">
          {/* Check if this is due to filters or if there are simply no jobs */}
          {Object.values(filters).some(filter => filter.trim() !== '') ? (
            // Filtered search with no results
            <>
              <div className="text-gray-400 text-6xl mb-4">🔍</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs found</h3>
              <p className="text-gray-600 mb-4">
                Try adjusting your search criteria or browse all available positions.
              </p>
              <button
                onClick={() => {
                  setFilters({
                    query: '',
                    location: '',
                    job_type: '',
                    work_mode: '',
                    salary_min: ''
                  });
                  fetchJobs(true);
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Clear Filters & View All Jobs
              </button>
            </>
          ) : (
            // No jobs in the system at all
            <>
              <div className="text-gray-400 text-6xl mb-4">💼</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No jobs posted yet</h3>
              <p className="text-gray-600 mb-4">
                Companies haven't posted any job openings yet. Check back soon for new opportunities!
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6 max-w-md mx-auto">
                <div className="flex items-center space-x-2 text-blue-800">
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-medium">Tip</span>
                </div>
                <p className="text-blue-700 text-sm mt-2">
                  Make sure your profile is complete to get notified when relevant jobs are posted!
                </p>
              </div>
            </>
          )}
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

export default JobBrowsing;
