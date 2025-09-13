import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiService from '../../services/api';

interface WorkExperience {
  id?: string;
  job_title: string;
  company_name: string;
  location?: string;
  start_date: string;
  end_date?: string;
  is_current: boolean;
  description?: string;
  key_achievements?: string[];
}

interface Education {
  id?: string;
  degree: string;
  field_of_study?: string;
  institution: string;
  graduation_year?: number;
  gpa?: number;
}

interface Skill {
  id?: string;
  skill_name: string;
  proficiency_level: string;
  years_of_experience?: number;
}

interface Project {
  id?: string;
  name: string;
  description?: string;
  role?: string;
  technologies: string[];
  url?: string;
  start_date?: string;
  end_date?: string;
  is_ongoing?: boolean;
  achievements?: string[];
}

interface Certification {
  id?: string;
  name: string;
  issuing_organization: string;
  issue_date?: string;
  expiration_date?: string;
  credential_id?: string;
  credential_url?: string;
  does_not_expire?: boolean;
}

interface Language {
  id?: string;
  language?: string;
  name?: string;
  proficiency: string;
  is_native?: boolean;
}

interface Award {
  id?: string;
  title: string;
  organization: string;
  date?: string;
  description?: string;
}

interface ProfileFormData {
  // Personal Information
  first_name: string;
  last_name: string;
  phone: string;
  location: string;
  
  // Professional Summary
  professional_summary: string;
  current_job_title: string;
  current_company: string;
  years_of_experience: number;
  
  // Work Preferences
  expected_salary: string;
  availability: string;
  preferred_work_type: string;
  willing_to_relocate: boolean;
  work_authorization: string;
  
  // Social Links
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  personal_website: string;
  
  // Comprehensive Data Arrays
  skills: Skill[];
  work_experiences: WorkExperience[];
  education: Education[];
  projects: Project[];
  certifications: Certification[];
  languages: Language[];
  awards: Award[];
}

const CandidateProfileEdit: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  
  const [formData, setFormData] = useState<ProfileFormData>({
    first_name: '',
    last_name: '',
    phone: '',
    location: '',
    professional_summary: '',
    current_job_title: '',
    current_company: '',
    years_of_experience: 0,
    expected_salary: '',
    availability: 'immediately',
    preferred_work_type: 'full-time',
    willing_to_relocate: false,
    work_authorization: 'authorized',
    skills: [],
    work_experiences: [],
    education: [],
    projects: [],
    certifications: [],
    languages: [],
    awards: [],
    linkedin_url: '',
    github_url: '',
    portfolio_url: '',
    personal_website: ''
  });

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      setLoading(true);
      setError('');

      // Try to load existing profile data
      try {
        const profile = await apiService.getCandidateProfile();
        if (profile) {
          // Map candidate profile to form data
          setFormData({
            first_name: String(profile.first_name || user?.first_name || ''),
            last_name: String(profile.last_name || user?.last_name || ''),
            phone: profile.phone || '',
            location: profile.location || '',
            professional_summary: profile.professional_summary || '',
            current_job_title: profile.current_job_title || '',
            current_company: profile.current_company || '',
            years_of_experience: profile.years_of_experience || 0,
            expected_salary: String(profile.expected_salary || ''),
            availability: profile.availability || 'immediately',
            preferred_work_type: profile.preferred_work_type || 'full-time',
            willing_to_relocate: profile.willing_to_relocate || false,
            work_authorization: profile.work_authorization || 'authorized',
            skills: profile.skills?.map(s => ({
              id: s.id,
              skill_name: s.skill_name,
              proficiency_level: s.proficiency_level,
              years_of_experience: s.years_of_experience
            })) || [],
            work_experiences: profile.work_experience?.map(exp => ({
              id: exp.id,
              job_title: exp.job_title,
              company_name: exp.company_name,
              location: exp.location,
              start_date: exp.start_date || '',
              end_date: exp.end_date,
              is_current: exp.is_current,
              description: exp.description,
              key_achievements: exp.achievements
            })) || [],
            education: profile.education?.map(edu => ({
              id: edu.id,
              degree: edu.degree_name || edu.degree_type || '',
              field_of_study: edu.field_of_study,
              institution: edu.institution_name,
              graduation_year: edu.graduation_year,
              gpa: edu.gpa
            })) || [],
            projects: profile.projects?.map((proj, index) => ({
              id: `project-${index}`, // Generate temporary ID for new items
              name: proj.name,
              description: proj.description,
              role: proj.role,
              technologies: proj.technologies || [],
              url: proj.url,
              start_date: proj.start_date,
              end_date: proj.end_date,
              is_ongoing: proj.is_ongoing,
              achievements: proj.achievements
            })) || [],
            certifications: profile.certifications?.map((cert, index) => ({
              id: `cert-${index}`, // Generate temporary ID for new items
              name: cert.name,
              issuing_organization: cert.issuing_organization,
              issue_date: cert.issue_date,
              expiration_date: cert.expiration_date,
              credential_id: cert.credential_id,
              credential_url: cert.credential_url,
              does_not_expire: cert.does_not_expire
            })) || [],
            languages: profile.languages?.map((lang: any, index: number) => ({
              id: `lang-${index}`, // Generate temporary ID for new items
              language: lang.language || lang.name || '',
              proficiency: lang.proficiency || 'intermediate',
              is_native: lang.is_native || false
            })) || [],
            awards: profile.awards?.map((award, index) => ({
              id: `award-${index}`, // Generate temporary ID for new items
              title: award.title,
              organization: award.organization,
              date: award.date,
              description: award.description
            })) || [],
            linkedin_url: profile.linkedin_url || '',
            github_url: profile.github_url || '',
            portfolio_url: profile.portfolio_url || '',
            personal_website: profile.personal_website || ''
          });
          setHasExistingProfile(true);
        }
      } catch (profileError: any) {
        // No existing profile, use user data as defaults
        if (user) {
          setFormData(prev => ({
            ...prev,
            first_name: String(user.first_name || ''),
            last_name: String(user.last_name || ''),
          }));
        }
        setHasExistingProfile(false);
        console.log('No existing profile found, starting with basic user data');
      }

    } catch (error: any) {
      console.error('Error loading profile data:', error);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof ProfileFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      // Prepare the data for submission
      const profileData = {
        ...formData,
        expected_salary: formData.expected_salary ? parseInt(formData.expected_salary) : null
      };
      
      // Update the profile
      await apiService.updateCandidateProfile(profileData);
      
      setSuccess('Profile updated successfully!');
      
      // If this was their first time creating a profile, mark it as complete
      if (!hasExistingProfile) {
        sessionStorage.setItem('profile_creation_completed', 'true');
        sessionStorage.removeItem('skip_onboarding');
      }
      
      // Redirect back to dashboard after a short delay
      setTimeout(() => {
        navigate('/candidate/dashboard');
      }, 2000);
      
    } catch (error: any) {
      console.error('Error saving profile:', error);
      setError(error.message || 'Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            {hasExistingProfile ? 'Edit Profile' : 'Complete Your Profile'}
          </h1>
          <p className="text-gray-600 mt-2">
            {hasExistingProfile 
              ? 'Update your professional information to attract the right opportunities'
              : 'Fill in your details to create your professional profile'
            }
          </p>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-md p-4">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-green-800">{success}</p>
              </div>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Personal Information Section */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Personal Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="first_name" className="block text-sm font-medium text-gray-700">
                  First Name *
                </label>
                <input
                  type="text"
                  id="first_name"
                  required
                  value={formData.first_name}
                  onChange={(e) => handleInputChange('first_name', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="last_name" className="block text-sm font-medium text-gray-700">
                  Last Name *
                </label>
                <input
                  type="text"
                  id="last_name"
                  required
                  value={formData.last_name}
                  onChange={(e) => handleInputChange('last_name', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  value={formData.phone}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                  Location
                </label>
                <input
                  type="text"
                  id="location"
                  placeholder="City, State/Country"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Professional Summary Section */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Summary</h2>
            <div className="space-y-6">
              <div>
                <label htmlFor="professional_summary" className="block text-sm font-medium text-gray-700">
                  Professional Summary
                </label>
                <textarea
                  id="professional_summary"
                  rows={4}
                  placeholder="Brief overview of your professional background, key skills, and career goals..."
                  value={formData.professional_summary}
                  onChange={(e) => handleInputChange('professional_summary', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="current_job_title" className="block text-sm font-medium text-gray-700">
                    Current Job Title
                  </label>
                  <input
                    type="text"
                    id="current_job_title"
                    value={formData.current_job_title}
                    onChange={(e) => handleInputChange('current_job_title', e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label htmlFor="current_company" className="block text-sm font-medium text-gray-700">
                    Current Company
                  </label>
                  <input
                    type="text"
                    id="current_company"
                    value={formData.current_company}
                    onChange={(e) => handleInputChange('current_company', e.target.value)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>

                <div>
                  <label htmlFor="years_of_experience" className="block text-sm font-medium text-gray-700">
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    id="years_of_experience"
                    min="0"
                    max="50"
                    value={formData.years_of_experience}
                    onChange={(e) => handleInputChange('years_of_experience', parseInt(e.target.value) || 0)}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Skills Section */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Skills</h2>
            <div className="space-y-4">
              {formData.skills.map((skill, index) => (
                <div key={skill.id || index} className="border-l-4 border-emerald-500 pl-6 pb-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold text-gray-900">{skill.skill_name}</h3>
                      <p className="text-md text-emerald-600 font-medium">{skill.proficiency_level}</p>
                      <div className="flex items-center mt-2 space-x-4">
                        {skill.years_of_experience && (
                          <span className="text-sm text-gray-500">
                            Years of Experience: {skill.years_of_experience}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Work Experience Section */}
          {formData.work_experiences.length > 0 && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Work Experience</h2>
              <div className="space-y-6">
                {formData.work_experiences.map((experience, index) => (
                  <div key={experience.id || index} className="border-l-4 border-emerald-500 pl-6 pb-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{experience.job_title}</h3>
                        <p className="text-md text-emerald-600 font-medium">{experience.company_name}</p>
                        {experience.location && (
                          <p className="text-sm text-gray-600">{experience.location}</p>
                        )}
                        <div className="flex items-center mt-2">
                          <span className="text-sm text-gray-500">
                            {experience.start_date && new Date(experience.start_date).toLocaleDateString('en-US', { 
                              year: 'numeric', month: 'short' 
                            })}
                            {' - '}
                            {experience.is_current 
                              ? 'Present' 
                              : experience.end_date 
                                ? new Date(experience.end_date).toLocaleDateString('en-US', { 
                                    year: 'numeric', month: 'short' 
                                  })
                                : 'Present'
                            }
                          </span>
                          {experience.is_current && (
                            <span className="ml-2 px-2 py-1 text-xs bg-emerald-100 text-emerald-800 rounded-full">
                              Current
                            </span>
                          )}
                        </div>
                        {experience.description && (
                          <p className="mt-3 text-sm text-gray-700">{experience.description}</p>
                        )}
                        {experience.key_achievements && experience.key_achievements.length > 0 && (
                          <div className="mt-3">
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Key Achievements:</h4>
                            <ul className="list-disc list-inside space-y-1">
                              {experience.key_achievements.map((achievement, achIndex) => (
                                <li key={achIndex} className="text-sm text-gray-700">{achievement}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education Section */}
          {formData.education.length > 0 && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Education</h2>
              <div className="space-y-4">
                {formData.education.map((edu, index) => (
                  <div key={edu.id || index} className="border-l-4 border-blue-500 pl-6 pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{edu.degree}</h3>
                        <p className="text-md text-blue-600 font-medium">{edu.institution}</p>
                        {edu.field_of_study && (
                          <p className="text-sm text-gray-600">Field of Study: {edu.field_of_study}</p>
                        )}
                        <div className="flex items-center mt-2 space-x-4">
                          {edu.graduation_year && (
                            <span className="text-sm text-gray-500">
                              Graduated: {edu.graduation_year}
                            </span>
                          )}
                          {edu.gpa && (
                            <span className="text-sm text-gray-500">
                              GPA: {edu.gpa}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Work Preferences Section */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Work Preferences</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="expected_salary" className="block text-sm font-medium text-gray-700">
                  Expected Salary (USD)
                </label>
                <input
                  type="number"
                  id="expected_salary"
                  placeholder="75000"
                  value={formData.expected_salary}
                  onChange={(e) => handleInputChange('expected_salary', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="availability" className="block text-sm font-medium text-gray-700">
                  Availability
                </label>
                <select
                  id="availability"
                  value={formData.availability}
                  onChange={(e) => handleInputChange('availability', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                >
                  <option value="immediately">Immediately</option>
                  <option value="2_weeks">2 weeks notice</option>
                  <option value="1_month">1 month notice</option>
                  <option value="2_months">2 months notice</option>
                  <option value="3_months">3+ months</option>
                </select>
              </div>

              <div>
                <label htmlFor="preferred_work_type" className="block text-sm font-medium text-gray-700">
                  Preferred Work Type
                </label>
                <select
                  id="preferred_work_type"
                  value={formData.preferred_work_type}
                  onChange={(e) => handleInputChange('preferred_work_type', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                >
                  <option value="full-time">Full-time</option>
                  <option value="part-time">Part-time</option>
                  <option value="contract">Contract</option>
                  <option value="freelance">Freelance</option>
                  <option value="remote">Remote</option>
                  <option value="hybrid">Hybrid</option>
                </select>
              </div>

              <div>
                <label htmlFor="work_authorization" className="block text-sm font-medium text-gray-700">
                  Work Authorization
                </label>
                <select
                  id="work_authorization"
                  value={formData.work_authorization}
                  onChange={(e) => handleInputChange('work_authorization', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                >
                  <option value="authorized">Authorized to work</option>
                  <option value="citizen">US Citizen</option>
                  <option value="permanent_resident">Permanent Resident</option>
                  <option value="visa_required">Visa sponsorship required</option>
                  <option value="student_visa">Student visa (F-1/OPT)</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <div className="flex items-center">
                  <input
                    id="willing_to_relocate"
                    type="checkbox"
                    checked={formData.willing_to_relocate}
                    onChange={(e) => handleInputChange('willing_to_relocate', e.target.checked)}
                    className="h-4 w-4 text-emerald-600 focus:ring-emerald-500 border-gray-300 rounded"
                  />
                  <label htmlFor="willing_to_relocate" className="ml-2 block text-sm text-gray-900">
                    Willing to relocate for the right opportunity
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Social Links Section */}
          <div className="bg-white shadow-sm rounded-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Professional Links</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="linkedin_url" className="block text-sm font-medium text-gray-700">
                  LinkedIn Profile
                </label>
                <input
                  type="url"
                  id="linkedin_url"
                  placeholder="https://linkedin.com/in/yourprofile"
                  value={formData.linkedin_url}
                  onChange={(e) => handleInputChange('linkedin_url', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="github_url" className="block text-sm font-medium text-gray-700">
                  GitHub Profile
                </label>
                <input
                  type="url"
                  id="github_url"
                  placeholder="https://github.com/yourusername"
                  value={formData.github_url}
                  onChange={(e) => handleInputChange('github_url', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="portfolio_url" className="block text-sm font-medium text-gray-700">
                  Portfolio Website
                </label>
                <input
                  type="url"
                  id="portfolio_url"
                  placeholder="https://yourportfolio.com"
                  value={formData.portfolio_url}
                  onChange={(e) => handleInputChange('portfolio_url', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label htmlFor="personal_website" className="block text-sm font-medium text-gray-700">
                  Personal Website
                </label>
                <input
                  type="url"
                  id="personal_website"
                  placeholder="https://yourwebsite.com"
                  value={formData.personal_website}
                  onChange={(e) => handleInputChange('personal_website', e.target.value)}
                  className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Projects Section */}
          {formData.projects.length > 0 && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Projects</h2>
              <div className="space-y-6">
                {formData.projects.map((project, index) => (
                  <div key={project.id || index} className="border-l-4 border-emerald-500 pl-6 pb-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>
                        <p className="text-md text-emerald-600 font-medium">{project.role}</p>
                        <div className="flex items-center mt-2">
                          <span className="text-sm text-gray-500">
                            {project.start_date && new Date(project.start_date).toLocaleDateString('en-US', { 
                              year: 'numeric', month: 'short' 
                            })}
                            {' - '}
                            {project.end_date 
                              ? new Date(project.end_date).toLocaleDateString('en-US', { 
                                  year: 'numeric', month: 'short' 
                                })
                              : 'Present'
                            }
                          </span>
                        </div>
                        {project.description && (
                          <p className="mt-3 text-sm text-gray-700">{project.description}</p>
                        )}
                        {project.technologies && project.technologies.length > 0 && (
                          <div className="mt-3">
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Technologies:</h4>
                            <ul className="list-disc list-inside space-y-1">
                              {project.technologies.map((technology, techIndex) => (
                                <li key={techIndex} className="text-sm text-gray-700">{technology}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {project.url && (
                          <div className="mt-3">
                            <a href={project.url} target="_blank" rel="noopener noreferrer" className="text-sm text-emerald-600">
                              View Project
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Certifications Section */}
          {formData.certifications.length > 0 && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Certifications</h2>
              <div className="space-y-4">
                {formData.certifications.map((cert, index) => (
                  <div key={cert.id || index} className="border-l-4 border-emerald-500 pl-6 pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{cert.name}</h3>
                        <p className="text-md text-emerald-600 font-medium">{cert.issuing_organization}</p>
                        <div className="flex items-center mt-2 space-x-4">
                          {cert.issue_date && (
                            <span className="text-sm text-gray-500">
                              Issued: {cert.issue_date}
                            </span>
                          )}
                          {cert.expiration_date && (
                            <span className="text-sm text-gray-500">
                              Expires: {cert.expiration_date}
                            </span>
                          )}
                        </div>
                        {cert.credential_id && (
                          <div className="mt-3">
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Credential ID:</h4>
                            <p className="text-sm text-gray-700">{cert.credential_id}</p>
                          </div>
                        )}
                        {cert.credential_url && (
                          <div className="mt-3">
                            <a href={cert.credential_url} target="_blank" rel="noopener noreferrer" className="text-sm text-emerald-600">
                              View Credential
                            </a>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Languages Section */}
          {formData.languages.length > 0 && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Languages</h2>
              <div className="space-y-4">
                {formData.languages.map((lang, index) => (
                  <div key={lang.id || index} className="border-l-4 border-emerald-500 pl-6 pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{lang.language}</h3>
                        <p className="text-md text-emerald-600 font-medium">{lang.proficiency}</p>
                        {lang.is_native && (
                          <div className="mt-3">
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Native Language</h4>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Awards Section */}
          {formData.awards.length > 0 && (
            <div className="bg-white shadow-sm rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Awards</h2>
              <div className="space-y-4">
                {formData.awards.map((award, index) => (
                  <div key={award.id || index} className="border-l-4 border-emerald-500 pl-6 pb-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{award.title}</h3>
                        <p className="text-md text-emerald-600 font-medium">{award.organization}</p>
                        <div className="flex items-center mt-2 space-x-4">
                          {award.date && (
                            <span className="text-sm text-gray-500">
                              Awarded: {award.date}
                            </span>
                          )}
                        </div>
                        {award.description && (
                          <div className="mt-3">
                            <h4 className="text-sm font-medium text-gray-900 mb-2">Description:</h4>
                            <p className="text-sm text-gray-700">{award.description}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={() => navigate('/candidate/dashboard')}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 disabled:bg-emerald-400"
            >
              {saving ? 'Saving...' : (hasExistingProfile ? 'Update Profile' : 'Create Profile')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CandidateProfileEdit; 