import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { validateName, validateBusinessEmail, validatePhone, validateCompanyName, validateWebsite, formatPhoneNumber, ValidationResult } from '../../utils/validation';
import { apiService } from '../../services/api';

interface PricingPlan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  yearlyPrice?: string;
  features: string[];
  cta: string;
  popular: boolean;
  badge?: string;
  disabled: boolean;
  max_users?: number;
  max_candidates?: number;
}

const CompanySignupPage: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState<1 | 2>(1);
  const [pricingPlans, setPricingPlans] = useState<PricingPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  
  const [formData, setFormData] = useState<{
    email: string;
    first_name: string;
    last_name: string;
    phone: string;
    job_title: string;
    company_name: string;
    company_website: string;
    company_industry: string;
    company_size: string;
    selected_plan_id: string;
  }>({
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    job_title: '',
    company_name: '',
    company_website: '',
    company_industry: '',
    company_size: '',
    selected_plan_id: ''
  });

  // Fetch pricing plans on component mount
  useEffect(() => {
    const fetchPricingPlans = async () => {
      try {
        setPlansLoading(true);
        const response = await fetch('/api/v1/pricing/plans');
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.plans) {
            // API already returns plans in correct sort_order, so don't re-sort
            setPricingPlans(data.plans);
            // Auto-select the first free plan or first plan if no free plan
            const freePlan = data.plans.find((plan: PricingPlan) => plan.price === '$0');
            const defaultPlan = freePlan || data.plans[0];
            if (defaultPlan) {
              setFormData(prev => ({ ...prev, selected_plan_id: defaultPlan.id }));
            }
          }
        } else {
          console.error('Failed to fetch pricing plans');
          setError('Failed to load pricing plans. Please refresh the page.');
        }
      } catch (error) {
        console.error('Error fetching pricing plans:', error);
        setError('Failed to load pricing plans. Please refresh the page.');
      } finally {
        setPlansLoading(false);
      }
    };

    fetchPricingPlans();
  }, []);

  const validateField = (name: string, value: string): ValidationResult => {
    switch (name) {
      case 'first_name':
        return validateName(value, 'First name');
      case 'last_name':
        return validateName(value, 'Last name');
      case 'email':
        return validateBusinessEmail(value);
      case 'phone':
        return validatePhone(value, false);
      case 'company_name':
        return validateCompanyName(value);
      case 'company_website':
        return validateWebsite(value);
      default:
        return { isValid: true, message: '' };
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    
    // Format phone number if it's a phone field
    const formattedValue = name === 'phone' ? formatPhoneNumber(value) : value;
    
    setFormData(prev => ({ ...prev, [name]: formattedValue }));
    
    // Clear field error when user starts typing
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateStep1 = (): boolean => {
    const errors: Record<string, string> = {};
    
    const firstNameValidation = validateField('first_name', formData.first_name);
    if (!firstNameValidation.isValid) errors.first_name = firstNameValidation.message;
    
    const lastNameValidation = validateField('last_name', formData.last_name);
    if (!lastNameValidation.isValid) errors.last_name = lastNameValidation.message;
    
    const emailValidation = validateField('email', formData.email);
    if (!emailValidation.isValid) errors.email = emailValidation.message;
    
    const phoneValidation = validateField('phone', formData.phone);
    if (!phoneValidation.isValid) errors.phone = phoneValidation.message;
    
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateStep2 = (): boolean => {
    const errors: Record<string, string> = {};
    
    const companyNameValidation = validateField('company_name', formData.company_name);
    if (!companyNameValidation.isValid) errors.company_name = companyNameValidation.message;
    
    const websiteValidation = validateField('company_website', formData.company_website);
    if (!websiteValidation.isValid) errors.company_website = websiteValidation.message;
    
    // Add plan selection validation
    if (!formData.selected_plan_id) {
      errors.selected_plan_id = 'Please select a pricing plan';
    }
    
    setFieldErrors(prev => ({ ...prev, ...errors }));
    return Object.keys(errors).length === 0;
  };

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep1()) {
      setError('Please fix the errors above');
      return;
    }
    
    setError('');
    setStep(2);
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateStep2()) {
      setError('Please fix the errors above');
      return;
    }

    try {
      setError('');
      setLoading(true);
      
      // Prepare data for company user registration (no password needed)
      const registrationData = {
        email: formData.email,
        first_name: formData.first_name,
        last_name: formData.last_name,
        company_name: formData.company_name,
        phone: formData.phone,
        job_title: formData.job_title,
        company_website: formData.company_website,
        company_industry: formData.company_industry,
        company_size: formData.company_size,
        selected_plan_id: formData.selected_plan_id // Send the selected pricing plan ID
      };
      
      await apiService.registerCompanyUser(registrationData);
      
      // Redirect to email verification page with company flow
      navigate(`/auth/verify-email?email=${encodeURIComponent(formData.email)}&flow=company_user`);
    } catch (err: any) {
      console.error('Registration error:', err);
      
      // Better error message handling for domain conflicts
      let errorMessage = 'Registration failed';
      if (err.response?.data?.detail) {
        errorMessage = err.response.data.detail;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
            Create Your Company Account
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            Join thousands of companies using AI-powered recruitment
          </p>
        </div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center space-x-4 mb-8">
          <div className={`flex items-center ${step >= 1 ? 'text-indigo-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 1 ? 'bg-indigo-600 text-white' : 'bg-gray-200'
            }`}>
              1
            </div>
            <span className="ml-2 text-sm font-medium">Personal Info</span>
          </div>
          <div className="w-16 h-0.5 bg-gray-200"></div>
          <div className={`flex items-center ${step >= 2 ? 'text-indigo-600' : 'text-gray-400'}`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
              step >= 2 ? 'bg-indigo-600 text-white' : 'bg-gray-200'
            }`}>
              2
            </div>
            <span className="ml-2 text-sm font-medium">Company Details</span>
          </div>
        </div>

        <div className="bg-white shadow-xl rounded-lg p-8">
          {error && (
            <div className="mb-4 bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md">
              {error}
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="first_name" className="block text-sm font-medium text-gray-700">
                    First Name *
                  </label>
                  <input
                    id="first_name"
                    name="first_name"
                    type="text"
                    required
                    value={formData.first_name}
                    onChange={handleInputChange}
                    className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                      fieldErrors.first_name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {fieldErrors.first_name && (
                    <p className="mt-1 text-sm text-red-600">{fieldErrors.first_name}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="last_name" className="block text-sm font-medium text-gray-700">
                    Last Name *
                  </label>
                  <input
                    id="last_name"
                    name="last_name"
                    type="text"
                    required
                    value={formData.last_name}
                    onChange={handleInputChange}
                    className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                      fieldErrors.last_name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                  />
                  {fieldErrors.last_name && (
                    <p className="mt-1 text-sm text-red-600">{fieldErrors.last_name}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Work Email *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                    fieldErrors.email ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                  placeholder="you@yourcompany.com"
                />
                {fieldErrors.email && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.email}</p>
                )}
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                  <p className="text-sm text-blue-800">
                    <strong>Business Email Required:</strong> 
                    Please use your business email address. Personal email domains (Gmail, Yahoo, etc.) are not permitted for company registration.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-gray-700">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                      fieldErrors.phone ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="(555) 123-4567"
                  />
                  {fieldErrors.phone && (
                    <p className="mt-1 text-sm text-red-600">{fieldErrors.phone}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="job_title" className="block text-sm font-medium text-gray-700">
                    Job Title
                  </label>
                  <input
                    id="job_title"
                    name="job_title"
                    type="text"
                    value={formData.job_title}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                    placeholder="e.g., HR Manager"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Processing...' : 'Continue to Company Details'}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-6">
              <div>
                <label htmlFor="company_name" className="block text-sm font-medium text-gray-700">
                  Company Name *
                </label>
                <input
                  id="company_name"
                  name="company_name"
                  type="text"
                  required
                  value={formData.company_name}
                  onChange={handleInputChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                    fieldErrors.company_name ? 'border-red-300 bg-red-50' : 'border-gray-300'
                  }`}
                />
                {fieldErrors.company_name && (
                  <p className="mt-1 text-sm text-red-600">{fieldErrors.company_name}</p>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="company_website" className="block text-sm font-medium text-gray-700">
                    Company Website
                  </label>
                  <input
                    id="company_website"
                    name="company_website"
                    type="url"
                    value={formData.company_website}
                    onChange={handleInputChange}
                    className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 ${
                      fieldErrors.company_website ? 'border-red-300 bg-red-50' : 'border-gray-300'
                    }`}
                    placeholder="https://company.com"
                  />
                  {fieldErrors.company_website && (
                    <p className="mt-1 text-sm text-red-600">{fieldErrors.company_website}</p>
                  )}
                </div>
                <div>
                  <label htmlFor="company_industry" className="block text-sm font-medium text-gray-700">
                    Industry
                  </label>
                  <select
                    id="company_industry"
                    name="company_industry"
                    value={formData.company_industry}
                    onChange={handleInputChange}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                  >
                    <option value="">Select Industry</option>
                    <option value="technology">Technology</option>
                    <option value="healthcare">Healthcare</option>
                    <option value="finance">Finance</option>
                    <option value="education">Education</option>
                    <option value="retail">Retail</option>
                    <option value="manufacturing">Manufacturing</option>
                    <option value="consulting">Consulting</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="company_size" className="block text-sm font-medium text-gray-700">
                  Company Size
                </label>
                <select
                  id="company_size"
                  name="company_size"
                  value={formData.company_size}
                  onChange={handleInputChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                >
                  <option value="">Select Company Size</option>
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-200">51-200 employees</option>
                  <option value="201-1000">201-1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              </div>

              {/* Subscription Plans */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-4">
                  Choose Your Plan
                </label>
                <div className="space-y-6">
                  {plansLoading ? (
                    <div className="text-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mx-auto"></div>
                      <p className="mt-2 text-gray-600">Loading plans...</p>
                    </div>
                  ) : (
                    <>
                      {/* First row - 3 cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                        {pricingPlans.slice(0, 3).map((plan) => (
                          <div
                            key={plan.id}
                            className={`relative border rounded-lg p-4 sm:p-6 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                              formData.selected_plan_id === plan.id
                                ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                          : 'border-gray-200 hover:border-gray-300'
                            } ${plan.popular ? 'ring-2 ring-green-500 border-green-300' : ''} ${
                        plan.disabled ? 'opacity-75 cursor-not-allowed' : ''
                      }`}
                      onClick={() => {
                        if (!plan.disabled) {
                                setFormData(prev => ({ ...prev, selected_plan_id: plan.id }));
                                // Clear plan selection error
                                if (fieldErrors.selected_plan_id) {
                                  setFieldErrors(prev => ({ ...prev, selected_plan_id: '' }));
                                }
                              }
                            }}
                          >
                            {plan.popular && (
                              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                                <span className="bg-indigo-500 text-white text-xs px-3 py-1 rounded-full font-medium">
                            Recommended
                          </span>
                        </div>
                      )}
                            {plan.badge && !plan.popular && (
                              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                                <span className={`text-xs px-3 py-1 rounded-full font-medium whitespace-nowrap ${
                                  plan.badge === 'Coming Soon' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 
                                  plan.badge === 'Free Trial' ? 'bg-green-100 text-green-800 border border-green-200' :
                                  'bg-gray-100 text-gray-800 border border-gray-200'
                          }`}>
                            {plan.badge}
                          </span>
                        </div>
                      )}
                            <div className="text-center pt-6">
                              <h3 className="font-semibold text-gray-900 text-lg mb-2">{plan.name}</h3>
                              <div className="mb-4">
                                <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                                <span className="text-gray-600 text-sm">{plan.period}</span>
                              </div>
                              <div className="space-y-3 text-left">
                                {plan.features.slice(0, 4).map((feature, index) => (
                                  <div key={index} className="flex items-start">
                                    <svg className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                                    <span className="text-gray-700 text-sm">{feature}</span>
                                  </div>
                                ))}
                                {plan.features.length > 4 && (
                                  <div className="text-center">
                                    <span className="text-indigo-600 text-sm font-medium">
                                      +{plan.features.length - 4} more features
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <input
                              type="radio"
                              name="selected_plan_id"
                              value={plan.id}
                              checked={formData.selected_plan_id === plan.id}
                              onChange={handleInputChange}
                              disabled={plan.disabled}
                              className="sr-only"
                            />
                          </div>
                        ))}
                      </div>
                      
                      {/* Second row - 2 cards centered */}
                      {pricingPlans.length > 3 && (
                        <div className="flex justify-center">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 max-w-2xl">
                            {pricingPlans.slice(3).map((plan) => (
                              <div
                                key={plan.id}
                                className={`relative border rounded-lg p-4 sm:p-6 cursor-pointer transition-all duration-200 hover:shadow-lg ${
                                  formData.selected_plan_id === plan.id
                                    ? 'border-indigo-500 bg-indigo-50 ring-2 ring-indigo-200'
                                    : 'border-gray-200 hover:border-gray-300'
                                } ${plan.popular ? 'ring-2 ring-green-500 border-green-300' : ''} ${
                                  plan.disabled ? 'opacity-75 cursor-not-allowed' : ''
                                }`}
                                onClick={() => {
                                  if (!plan.disabled) {
                                    setFormData(prev => ({ ...prev, selected_plan_id: plan.id }));
                                    // Clear plan selection error
                                    if (fieldErrors.selected_plan_id) {
                                      setFieldErrors(prev => ({ ...prev, selected_plan_id: '' }));
                                    }
                                  }
                                }}
                              >
                                {plan.popular && (
                                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                                    <span className="bg-indigo-500 text-white text-xs px-3 py-1 rounded-full font-medium">
                                      Recommended
                                    </span>
                                  </div>
                                )}
                                {plan.badge && !plan.popular && (
                                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 z-10">
                                    <span className={`text-xs px-3 py-1 rounded-full font-medium whitespace-nowrap ${
                                      plan.badge === 'Coming Soon' ? 'bg-yellow-100 text-yellow-800 border border-yellow-200' : 
                                      plan.badge === 'Free Trial' ? 'bg-green-100 text-green-800 border border-green-200' :
                                      'bg-gray-100 text-gray-800 border border-gray-200'
                                    }`}>
                                      {plan.badge}
                                    </span>
                                  </div>
                                )}
                                <div className="text-center pt-6">
                                  <h3 className="font-semibold text-gray-900 text-lg mb-2">{plan.name}</h3>
                                  <div className="mb-4">
                                    <span className="text-3xl font-bold text-gray-900">{plan.price}</span>
                                    <span className="text-gray-600 text-sm">{plan.period}</span>
                                  </div>
                                  <div className="space-y-3 text-left">
                                    {plan.features.slice(0, 4).map((feature, index) => (
                                      <div key={index} className="flex items-start">
                                        <svg className="w-4 h-4 text-green-500 mr-3 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                        </svg>
                                        <span className="text-gray-700 text-sm">{feature}</span>
                                      </div>
                                    ))}
                                    {plan.features.length > 4 && (
                                      <div className="text-center">
                                        <span className="text-indigo-600 text-sm font-medium">
                                          +{plan.features.length - 4} more features
                                        </span>
                                      </div>
                                    )}
                                  </div>
                      </div>
                      <input
                        type="radio"
                                  name="selected_plan_id"
                                  value={plan.id}
                                  checked={formData.selected_plan_id === plan.id}
                        onChange={handleInputChange}
                        disabled={plan.disabled}
                        className="sr-only"
                      />
                    </div>
                  ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}
                  {fieldErrors.selected_plan_id && (
                    <p className="mt-2 text-sm text-red-600">{fieldErrors.selected_plan_id}</p>
                  )}
                </div>
              </div>

              <div className="flex space-x-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition duration-150 ease-in-out"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-150 ease-in-out"
                >
                  {loading ? 'Creating Account...' : 'Create Company Account'}
                </button>
              </div>
            </form>
          )}

          <div className="mt-6 text-center">
            <p className="text-sm text-gray-600">
              Already have an account?{' '}
              <Link to="/auth/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                Sign in
              </Link>
            </p>
            <p className="text-xs text-gray-500 mt-4">
              By creating an account, you agree to our{' '}
              <Link to="/terms" className="text-indigo-600 hover:text-indigo-500 underline">
                Terms & Conditions
              </Link>
              {' '}and{' '}
              <Link to="/privacy" className="text-indigo-600 hover:text-indigo-500 underline">
                Privacy Policy
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CompanySignupPage; 