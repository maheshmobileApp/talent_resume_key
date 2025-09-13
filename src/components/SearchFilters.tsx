import React, { useState, useEffect, useRef } from 'react';
import { CandidateSearchRequest } from '../types';
import apiService from '../services/api';

type SearchScope = 'company' | 'marketplace';

interface SearchFiltersProps {
  onSearch: (request: CandidateSearchRequest) => void;
  initialFilters: CandidateSearchRequest;
  searchScope: SearchScope;
}

interface AutocompleteOption {
  value: string;
  label: string;
  count?: number;
}

const SearchFilters: React.FC<SearchFiltersProps> = ({
  onSearch,
  initialFilters,
  searchScope
}) => {
  const [filters, setFilters] = useState<CandidateSearchRequest>(initialFilters);
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Autocomplete states
  const [skillSuggestions, setSkillSuggestions] = useState<AutocompleteOption[]>([]);
  const [locationSuggestions, setLocationSuggestions] = useState<AutocompleteOption[]>([]);
  const [showSkillDropdown, setShowSkillDropdown] = useState(false);
  const [showLocationDropdown, setShowLocationDropdown] = useState(false);
  const [loadingSkills, setLoadingSkills] = useState(false);
  const [loadingLocations, setLoadingLocations] = useState(false);
  
  // Refs for dropdown management
  const skillInputRef = useRef<HTMLInputElement>(null);
  const locationInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setFilters(initialFilters);
  }, [initialFilters]);

  // Fetch real skills suggestions from API
  const fetchSkillsSuggestions = async (query: string) => {
    if (loadingSkills) return;
    
    try {
      setLoadingSkills(true);
      const response = await apiService.getSkillsSuggestions(query, 8);
      const suggestions = response.suggestions.map((skill: any) => ({
        value: skill.value,
        label: skill.label,
        count: skill.count
      }));
      setSkillSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to fetch skills suggestions:', error);
      setSkillSuggestions([]);
    } finally {
      setLoadingSkills(false);
    }
  };

  // Fetch real location suggestions from API
  const fetchLocationsSuggestions = async (query: string) => {
    if (loadingLocations) return;
    
    try {
      setLoadingLocations(true);
      const response = await apiService.getLocationsSuggestions(query, 8);
      const suggestions = response.suggestions.map((location: any) => ({
        value: location.value,
        label: location.label,
        count: location.count
      }));
      setLocationSuggestions(suggestions);
    } catch (error) {
      console.error('Failed to fetch location suggestions:', error);
      setLocationSuggestions([]);
    } finally {
      setLoadingLocations(false);
    }
  };

  const handleSearch = () => {
    onSearch(filters);
  };

  const handleInputChange = (field: keyof CandidateSearchRequest, value: any) => {
    const updatedFilters = { ...filters, [field]: value, page: 1 };
    setFilters(updatedFilters);
  };

  const handleLocationChange = (value: string) => {
    handleInputChange('location', value);
    
    if (value.length > 1) {
      fetchLocationsSuggestions(value);
      setShowLocationDropdown(true);
    } else {
      setShowLocationDropdown(false);
    }
  };

  const selectSkillSuggestion = (skill: AutocompleteOption) => {
    const skillsText = filters.skills?.join(', ') || '';
    const lastCommaIndex = skillsText.lastIndexOf(',');
    
    let newSkillsText;
    if (lastCommaIndex === -1) {
      newSkillsText = skill.value;
    } else {
      newSkillsText = skillsText.substring(0, lastCommaIndex + 1) + ' ' + skill.value;
    }
    
    handleInputChange('skills', newSkillsText.split(',').map(s => s.trim()).filter(s => s.length > 0));
    setShowSkillDropdown(false);
  };

  const selectLocationSuggestion = (location: AutocompleteOption) => {
    handleInputChange('location', location.value);
    setShowLocationDropdown(false);
  };

  const clearFilters = () => {
    const clearedFilters: CandidateSearchRequest = {
      query: '',
      skills: [],
      page: 1,
      page_size: filters.page_size,
      sort_by: 'created_at',
      sort_order: 'desc'
    };
    setFilters(clearedFilters);
    onSearch(clearedFilters);
  };

  const hasActiveFilters = () => {
    return filters.query ||
           (filters.skills && filters.skills.length > 0) ||
           filters.location ||
           filters.experience_min ||
           filters.experience_max ||
           filters.salary_min ||
           filters.salary_max;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border">
      {/* Search Bar */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex space-x-4">
          <div className="flex-1">
            <div className="relative">
              <input
                type="text"
                placeholder={`Search ${searchScope === 'company' ? 'your candidates' : 'talent marketplace'}... (comma separated: css, react, node)`}
                value={filters.query || ''}
                onChange={(e) => handleInputChange('query', e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
          </div>
          
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            Search
          </button>
          
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
          >
            <div className="flex items-center">
              <svg className="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
              </svg>
              Filters
              {hasActiveFilters() && (
                <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                  Active
                </span>
              )}
            </div>
          </button>
        </div>
      </div>

      {/* Advanced Filters */}
      {isExpanded && (
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Skills with Autocomplete */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Skills
                <span className="text-xs text-gray-500 ml-1">(comma separated)</span>
              </label>
              <input
                ref={skillInputRef}
                type="text"
                placeholder="React, Python, AWS..."
                value={filters.skills?.join(', ') || ''}
                onChange={(e) => {
                  const skills = e.target.value.split(',').map(s => s.trim()).filter(s => s.length > 0);
                  handleInputChange('skills', skills);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Location with Autocomplete */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location
              </label>
              <input
                ref={locationInputRef}
                type="text"
                placeholder="Bangalore, Texas, USA (comma separated)"
                value={filters.location || ''}
                onChange={(e) => handleLocationChange(e.target.value)}
                onFocus={() => setShowLocationDropdown(true)}
                onBlur={() => setTimeout(() => setShowLocationDropdown(false), 200)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Experience Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Experience (Years)
              </label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  min="0"
                  max="50"
                  value={filters.experience_min || ''}
                  onChange={(e) => handleInputChange('experience_min', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
                <input
                  type="number"
                  placeholder="Max"
                  min="0"
                  max="50"
                  value={filters.experience_max || ''}
                  onChange={(e) => handleInputChange('experience_max', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Salary Range */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Salary Range ($)
              </label>
              <div className="flex space-x-2">
                <input
                  type="number"
                  placeholder="Min"
                  min="0"
                  step="1000"
                  value={filters.salary_min || ''}
                  onChange={(e) => handleInputChange('salary_min', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
                <input
                  type="number"
                  placeholder="Max"
                  min="0"
                  step="1000"
                  value={filters.salary_max || ''}
                  onChange={(e) => handleInputChange('salary_max', e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Job Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Job Title
                <span className="text-xs text-gray-500 ml-1">(comma separated)</span>
              </label>
              <input
                type="text"
                placeholder="Software Engineer, Product Manager, Developer..."
                value={filters.job_title || ''}
                onChange={(e) => handleInputChange('job_title', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* Company */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Current/Previous Company
                <span className="text-xs text-gray-500 ml-1">(comma separated)</span>
              </label>
              <input
                type="text"
                placeholder="Google, Microsoft, Sify, Startup..."
                value={filters.company || ''}
                onChange={(e) => handleInputChange('company', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {/* AI Match Score */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                AI Match Score (Min %)
              </label>
              <input
                type="number"
                placeholder="Minimum match score"
                min="0"
                max="100"
                value={filters.ai_score_min || ''}
                onChange={(e) => handleInputChange('ai_score_min', e.target.value ? parseInt(e.target.value) : undefined)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
          </div>

          {/* Filter Actions */}
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={clearFilters}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Clear all filters
            </button>
            
            <div className="flex space-x-2">
              <button
                onClick={() => setIsExpanded(false)}
                className="px-4 py-2 text-sm border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Collapse
              </button>
              <button
                onClick={handleSearch}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
              >
                Apply Filters
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters() && (
        <div className="p-4 bg-blue-50">
          <div className="flex flex-wrap gap-2">
            <span className="text-sm font-medium text-blue-900">Active filters:</span>
            
            {filters.query && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Search: "{filters.query}"
                <button
                  onClick={() => handleInputChange('query', '')}
                  className="ml-1 text-blue-600 hover:text-blue-800"
                >
                  ×
                </button>
              </span>
            )}
            
            {filters.skills?.map((skill: string, index: number) => (
              <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                {skill}
                <button
                  onClick={() => {
                    const newSkills = filters.skills?.filter((_: string, i: number) => i !== index) || [];
                    handleInputChange('skills', newSkills);
                  }}
                  className="ml-1 text-green-600 hover:text-green-800"
                >
                  ×
                </button>
              </span>
            ))}

            {filters.location && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Location: {filters.location}
                <button
                  onClick={() => handleInputChange('location', '')}
                  className="ml-1 text-purple-600 hover:text-purple-800"
                >
                  ×
                </button>
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchFilters; 