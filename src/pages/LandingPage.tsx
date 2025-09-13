import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { useBrandingContext } from '../contexts/BrandingContext';
import { useBranding } from '../hooks/useBranding';
import SupportTicketForm from '../components/SupportTicketForm';
import { 
  UserGroupIcon, 
  MagnifyingGlassIcon, 
  ChartBarIcon,
  SparklesIcon,
  CheckIcon,
  ArrowRightIcon,
  BriefcaseIcon,
  EyeIcon,
  ShieldCheckIcon,
  Bars3Icon,
  XMarkIcon
} from '@heroicons/react/24/outline';

// Define types for pricing plans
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

const LandingPage: React.FC = () => {
  const { productName, branding } = useBrandingContext();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [plans, setPlans] = useState<PricingPlan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [plansError, setPlansError] = useState<string | null>(null);
  const [showSupportForm, setShowSupportForm] = useState(false);
  
  // Fetch pricing plans from API
  useEffect(() => {
    const fetchPricingPlans = async () => {
      try {
        setPlansLoading(true);
        const response = await fetch('/api/v1/pricing/plans');
        
        if (!response.ok) {
          throw new Error('Failed to fetch pricing plans');
        }
        
        const data = await response.json();
        
        if (data.success && data.plans) {
          setPlans(data.plans);
        } else {
          throw new Error('Invalid response format');
        }
      } catch (error) {
        console.error('Error fetching pricing plans:', error);
        setPlansError(error instanceof Error ? error.message : 'Failed to load pricing plans');
        
        // Fallback to basic plans if API fails
        setPlans([
          {
            id: 'fallback-free',
            name: 'Free Trial',
            price: '$0',
            period: '/30 days',
            description: 'Full access to Basic features',
            features: [
              'Resume Management',
              'Advanced Analytics',
              'Unlimited Candidates',
              'Unlimited Users',
              'AI Resume Parser',
              'AI Resume Analytics'
            ],
            cta: 'Start Free Trial',
            popular: false,
            badge: 'Free Trial',
            disabled: false
          },
          {
            id: 'fallback-basic',
            name: 'Basic Plan',
            price: '$29',
            period: '/month',
            description: 'Essential features for small teams',
            features: [
              'All Free Features',
              'Priority Support',
              'Advanced Search Filters',
              'Export Capabilities'
            ],
            cta: 'Get Started',
            popular: true,
            disabled: false
          }
        ]);
      } finally {
        setPlansLoading(false);
      }
    };

    fetchPricingPlans();
  }, []);

  const companyFeatures = [
    {
      icon: <SparklesIcon className="h-8 w-8" />,
      title: 'AI-Powered Resume Parsing',
      description: 'Automatically extract and analyze candidate information using advanced AI technology.'
    },
    {
      icon: <MagnifyingGlassIcon className="h-8 w-8" />,
      title: 'Smart Candidate Search',
      description: 'Find the perfect candidates with our intelligent search and matching algorithms.'
    },
    {
      icon: <UserGroupIcon className="h-8 w-8" />,
      title: 'Multi-Tenant Architecture',
      description: 'Secure, scalable platform designed for companies and individual candidates.'
    },
    {
      icon: <ChartBarIcon className="h-8 w-8" />,
      title: 'Advanced Analytics',
      description: 'Get insights into your recruitment process with detailed analytics and reports.'
    }
  ];

  const candidateFeatures = [
    {
      icon: <BriefcaseIcon className="h-8 w-8" />,
      title: 'AI Profile Creation',
      description: 'Upload your resume and let AI create a comprehensive professional profile automatically.'
    },
    {
      icon: <EyeIcon className="h-8 w-8" />,
      title: 'Get Discovered',
      description: 'Be found by top companies actively searching for talent like you.'
    },
    {
      icon: <ChartBarIcon className="h-8 w-8" />,
      title: 'Profile Analytics',
      description: 'Track who viewed your profile and get insights into your job search performance.'
    },
    {
      icon: <ShieldCheckIcon className="h-8 w-8" />,
      title: 'Verification Services',
      description: 'Stand out with optional ID verification and skill assessments for premium visibility.'
    }
  ];

  const handleCompanyDemo = () => {
    // Open company demo video/file
    window.open('/demos/company-demo.mp4', '_blank');
  };

  const handleJobSeekerDemo = () => {
    // Open job seeker demo video/file
    window.open('/demos/job-seeker-demo.mp4', '_blank');
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <>
      <Helmet>
        <title>{productName} - {branding.productTagline}</title>
        <meta name="description" content="Streamline your recruitment process with AI-powered resume parsing, smart candidate search, and advanced analytics." />
      </Helmet>

      <div className="min-h-screen bg-white">
        {/* Header */}
        <header className="bg-white shadow-sm sticky top-0 z-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center py-4 lg:py-6">
              <div className="flex items-center">
                <h1 className="text-xl sm:text-2xl font-bold text-gradient">{productName}</h1>
              </div>
              
              {/* Desktop Navigation */}
              <nav className="hidden lg:flex space-x-8">
                <a href="#features" className="text-secondary-600 hover:text-primary-600 transition-colors">Features</a>
                <a href="#pricing" className="text-secondary-600 hover:text-primary-600 transition-colors">Pricing</a>
                <a href="#about" className="text-secondary-600 hover:text-primary-600 transition-colors">About</a>
                <button 
                  onClick={() => setShowSupportForm(true)}
                  className="text-secondary-600 hover:text-primary-600 transition-colors"
                >
                  Contact Us
                </button>
              </nav>
              
              {/* Desktop CTA Buttons */}
              <div className="hidden lg:flex items-center space-x-4">
                <Link to="/auth/login" className="text-secondary-600 hover:text-primary-600 transition-colors">
                  Sign In
                </Link>
                <div className="flex items-center space-x-2">
                  <Link to="/auth/company-signup" className="btn btn-sm">
                    For Companies
                  </Link>
                  <Link to="/auth/candidate-signup" className="btn btn-sm bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600">
                    For Job Seekers
                  </Link>
                </div>
              </div>

              {/* Mobile Menu Button */}
              <div className="lg:hidden">
                <button
                  onClick={toggleMobileMenu}
                  className="p-2 rounded-md text-secondary-600 hover:text-primary-600 hover:bg-secondary-100 transition-colors"
                  aria-label="Toggle mobile menu"
                >
                  {isMobileMenuOpen ? (
                    <XMarkIcon className="h-6 w-6" />
                  ) : (
                    <Bars3Icon className="h-6 w-6" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
              <div className="lg:hidden border-t border-secondary-200 py-4">
                <div className="flex flex-col space-y-4">
                  <a 
                    href="#features" 
                    className="text-secondary-600 hover:text-primary-600 transition-colors px-2 py-1"
                    onClick={closeMobileMenu}
                  >
                    Features
                  </a>
                  <a 
                    href="#pricing" 
                    className="text-secondary-600 hover:text-primary-600 transition-colors px-2 py-1"
                    onClick={closeMobileMenu}
                  >
                    Pricing
                  </a>
                  <a 
                    href="#about" 
                    className="text-secondary-600 hover:text-primary-600 transition-colors px-2 py-1"
                    onClick={closeMobileMenu}
                  >
                    About
                  </a>
                  <button 
                    onClick={() => {
                      setShowSupportForm(true);
                      closeMobileMenu();
                    }}
                    className="text-left text-secondary-600 hover:text-primary-600 transition-colors px-2 py-1"
                  >
                    Contact Us
                  </button>
                  <div className="border-t border-secondary-200 pt-4 space-y-3">
                    <Link 
                      to="/auth/login" 
                      className="block text-secondary-600 hover:text-primary-600 transition-colors px-2 py-1"
                      onClick={closeMobileMenu}
                    >
                      Sign In
                    </Link>
                    <Link 
                      to="/auth/company-signup" 
                      className="block btn btn-sm w-full text-center"
                      onClick={closeMobileMenu}
                    >
                      For Companies
                    </Link>
                    <Link 
                      to="/auth/candidate-signup" 
                      className="block btn btn-sm w-full text-center bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600"
                      onClick={closeMobileMenu}
                    >
                      For Job Seekers
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>
        </header>

        {/* Hero Section */}
        <div className="relative bg-gradient-to-br from-blue-600 via-blue-700 to-purple-800 text-white">
          <div className="absolute inset-0 bg-black opacity-10"></div>
          
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-24">
            <div className="text-center">
              <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight">
                AI-Powered Talent
                <span className="block text-emerald-400">Matching Platform</span>
              </h1>
              <p className="text-lg sm:text-xl lg:text-2xl mb-8 sm:mb-12 text-blue-100 max-w-3xl mx-auto px-4">
                Connect top talent with leading companies through intelligent matching and comprehensive recruitment tools
              </p>
              
              {/* CTA Cards */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 max-w-4xl mx-auto">
                {/* Companies Card */}
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-white/20 hover:bg-white/15 transition-all duration-300">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2-2v2m8 0V6a2 2 0 012 2v6a2 2 0 01-2 2H8a2 2 0 01-2-2V8a2 2 0 012-2V6" />
                      </svg>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold mb-3">For Companies</h3>
                    <p className="text-blue-100 mb-6 text-sm sm:text-base">
                      Find, evaluate, and hire the best talent with AI-powered recruitment tools
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <Link to="/auth/company-signup" className="w-full bg-white text-blue-700 font-semibold py-3 px-4 sm:px-6 rounded-lg hover:bg-blue-50 transition-colors duration-200 flex items-center justify-center text-sm sm:text-base">
                      Start Free Trial
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </Link>
                    <button className="w-full bg-transparent border-2 border-white/30 text-white font-semibold py-3 px-4 sm:px-6 rounded-lg hover:border-white/50 hover:bg-white/5 transition-all duration-200 text-sm sm:text-base" onClick={handleCompanyDemo}>
                      Watch Demo
                    </button>
                  </div>
                </div>

                {/* Job Seekers Card */}
                <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 sm:p-8 border border-white/20 hover:bg-white/15 transition-all duration-300">
                  <div className="text-center mb-6">
                    <div className="w-16 h-16 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold mb-3">For Job Seekers</h3>
                    <p className="text-blue-100 mb-6 text-sm sm:text-base">
                      Get discovered by top companies and take control of your career journey
                    </p>
                  </div>
                  
                  <div className="space-y-3">
                    <Link to="/auth/candidate-signup" className="w-full bg-emerald-500 text-white font-semibold py-3 px-4 sm:px-6 rounded-lg hover:bg-emerald-600 transition-colors duration-200 flex items-center justify-center text-sm sm:text-base">
                      Create Profile - Free to Start
                      <svg className="w-4 h-4 sm:w-5 sm:h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                      </svg>
                    </Link>
                    <button className="w-full bg-transparent border-2 border-white/30 text-white font-semibold py-3 px-4 sm:px-6 rounded-lg hover:border-white/50 hover:bg-white/5 transition-all duration-200 text-sm sm:text-base" onClick={handleJobSeekerDemo}>
                      Watch Demo
                    </button>
                  </div>
                  
                  <p className="text-xs text-blue-200 mt-4 text-center">
                    Free profile creation & basic features
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Job Seeker Benefits Section */}
        <section className="py-12 sm:py-16 lg:py-20 bg-emerald-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-secondary-900 mb-4">
                Why Job Seekers Love {productName}
              </h2>
              <p className="text-lg sm:text-xl text-secondary-600 max-w-2xl mx-auto">
                Join thousands of professionals who've advanced their careers with {productName}
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mb-12">
              {candidateFeatures.map((feature, index) => (
                <div key={index} className="card text-center bg-white border-emerald-200">
                  <div className="card-body p-6">
                    <div className="text-emerald-600 mb-4 flex justify-center">
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-secondary-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-secondary-600 text-sm sm:text-base">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Job Seeker Benefits List */}
            <div className="bg-white rounded-lg p-6 sm:p-8 shadow-lg border border-emerald-200">
              <div className="grid grid-cols-1 gap-8">
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-emerald-800 mb-4 flex items-center">
                    <CheckIcon className="h-6 w-6 mr-2 text-emerald-600" />
                    Free Features Included
                  </h3>
                  <ul className="space-y-3 text-secondary-700">
                    <li className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm sm:text-base">AI-powered profile creation from your resume</span>
                    </li>
                    <li className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm sm:text-base">Get discovered by companies actively hiring</span>
                    </li>
                    <li className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm sm:text-base">Track profile views and search analytics</span>
                    </li>
                    <li className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm sm:text-base">Smart skill extraction and matching</span>
                    </li>
                    <li className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm sm:text-base">Shareable public profile link</span>
                    </li>
                    <li className="flex items-start">
                      <CheckIcon className="h-5 w-5 text-emerald-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm sm:text-base">Professional resume templates & downloads</span>
                    </li>
                    <li className="flex items-start">
                      <ShieldCheckIcon className="h-5 w-5 text-amber-500 mr-3 mt-0.5 flex-shrink-0" />
                      <span className="text-sm sm:text-base">Premium verification services available*</span>
                    </li>
                  </ul>
                  <p className="text-xs text-secondary-500 mt-4">
                    *Premium services like ID verification and background checks available for additional fees
                  </p>
                  
                  <div className="mt-6">
                    <Link to="/auth/candidate-signup" className="btn w-full bg-emerald-600 text-white hover:bg-emerald-700">
                      Create Your Profile - Free to Start
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Company Features Section */}
        <section id="features" className="py-12 sm:py-16 lg:py-20 bg-secondary-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-secondary-900 mb-4">
                Powerful Features for Modern Recruitment
              </h2>
              <p className="text-lg sm:text-xl text-secondary-600 max-w-2xl mx-auto">
                Everything companies need to find, manage, and hire the best talent
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              {companyFeatures.map((feature, index) => (
                <div key={index} className="card text-center">
                  <div className="card-body p-6">
                    <div className="text-primary-600 mb-4 flex justify-center">
                      {feature.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-secondary-900 mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-secondary-600 text-sm sm:text-base">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-12 sm:py-16 lg:py-20 pt-16 sm:pt-20 lg:pt-32">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-secondary-900 mb-4">
                Simple, Transparent Pricing
              </h2>
              <p className="text-lg sm:text-xl text-secondary-600 max-w-2xl mx-auto">
                <span className="font-semibold text-emerald-600">Free for job seekers to get started.</span> Companies choose the plan that fits their needs.
              </p>
              <p className="text-sm text-secondary-500 mt-2">
                Enterprise plans and premium job seeker services available - <a href="mailto:sales@talentkey.ai" className="text-primary-600 hover:underline">contact sales</a>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 mt-12">
              {plansLoading ? (
                // Loading skeleton
                <div className="col-span-full flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
                  <span className="ml-3 text-secondary-600">Loading pricing plans...</span>
                </div>
              ) : plansError ? (
                // Error state
                <div className="col-span-full text-center py-12">
                  <div className="text-red-600 mb-4">
                    <svg className="h-12 w-12 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                    </svg>
                    <p className="text-lg font-semibold">Unable to load pricing plans</p>
                    <p className="text-sm text-secondary-600 mt-2">{plansError}</p>
                  </div>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="btn btn-primary"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                plans.map((plan, index) => (
                  <div 
                    key={plan.id || index} 
                    className={`card relative cursor-pointer transition-all duration-200 hover:shadow-lg hover:scale-105 mt-8 sm:mt-12 ${
                      plan.popular ? 'ring-2 ring-primary-500' : 'hover:ring-2 hover:ring-primary-300'
                    } ${plan.disabled ? 'opacity-75 cursor-not-allowed' : ''}`}
                    onClick={() => {
                      if (!plan.disabled) {
                        // Navigate to registration with plan pre-selected
                        window.location.href = `/auth/company-signup?plan=${plan.name.toLowerCase().replace(' ', '-')}`;
                      }
                    }}
                  >
                    {plan.popular && (
                      <div className="absolute -top-4 sm:-top-6 left-1/2 transform -translate-x-1/2 z-10">
                        <span className="badge badge-primary px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm font-medium shadow-lg">Most Popular</span>
                      </div>
                    )}
                    {plan.badge && !plan.popular && (
                      <div className="absolute -top-4 sm:-top-6 left-1/2 transform -translate-x-1/2 z-10">
                        <span className={`badge px-3 sm:px-4 py-1 sm:py-2 text-xs sm:text-sm font-medium shadow-lg ${plan.badge === 'Coming Soon' ? 'bg-yellow-100 text-yellow-800' : 'badge-secondary'}`}>
                          {plan.badge}
                        </span>
                      </div>
                    )}
                    
                    <div className="card-body text-center p-4 sm:p-6">
                      <h3 className="text-lg sm:text-xl font-semibold text-secondary-900 mb-2">
                        {plan.name}
                      </h3>
                      <div className="mb-4">
                        <span className="text-3xl sm:text-4xl font-bold text-secondary-900">{plan.price}</span>
                        <span className="text-secondary-600 text-sm sm:text-base">{plan.period}</span>
                      </div>
                      {plan.yearlyPrice && (
                        <div className="mb-2">
                          <span className="text-sm text-emerald-600 font-medium">{plan.yearlyPrice}</span>
                        </div>
                      )}
                      <p className="text-secondary-600 mb-6 text-sm sm:text-base">{plan.description}</p>
                      
                      <ul className="space-y-2 sm:space-y-3 mb-6 sm:mb-8">
                        {plan.features.map((feature, featureIndex) => (
                          <li key={featureIndex} className="flex items-center text-left">
                            <CheckIcon className="h-4 w-4 sm:h-5 sm:w-5 text-success-500 mr-2 sm:mr-3 flex-shrink-0" />
                            <span className="text-secondary-700 text-xs sm:text-sm">{feature}</span>
                          </li>
                        ))}
                      </ul>
                      
                      {plan.disabled ? (
                        <button
                          disabled
                          className="w-full py-2 sm:py-3 px-3 sm:px-4 rounded-lg bg-gray-300 text-gray-500 font-semibold opacity-50 cursor-not-allowed text-sm sm:text-base"
                        >
                          {plan.cta}
                        </button>
                      ) : (
                        <Link
                          to={`/auth/company-signup?plan=${plan.name.toLowerCase().replace(' ', '-')}`}
                          className="w-full py-2 sm:py-3 px-3 sm:px-4 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 transition-colors duration-200 flex items-center justify-center text-sm sm:text-base"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {plan.cta}
                        </Link>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-12 sm:py-16 lg:py-20 bg-gradient-primary">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mb-4">
              Ready to Transform Your Career or Hiring Process?
            </h2>
            <p className="text-lg sm:text-xl text-blue-100 mb-6 sm:mb-8 max-w-2xl mx-auto">
              Join thousands of professionals and companies already using {productName} to connect talent with opportunity.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-lg mx-auto">
              <Link to="/auth/candidate-signup" className="btn btn-lg bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600 flex items-center justify-center">
                I'm Looking for Jobs
                <ArrowRightIcon className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
              <Link to="/auth/company-signup" className="btn btn-lg bg-white text-primary-600 hover:bg-blue-50 flex items-center justify-center">
                I'm Hiring Talent
                <ArrowRightIcon className="ml-2 h-4 w-4 sm:h-5 sm:w-5" />
              </Link>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-secondary-900 text-white py-8 sm:py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8">
              <div className="sm:col-span-2 lg:col-span-1">
                <h3 className="text-lg sm:text-xl font-bold text-gradient mb-4">{productName}</h3>
                <p className="text-secondary-300 text-sm sm:text-base">
                  Modern talent acquisition and management platform built for the future of work.
                </p>
              </div>
              <div>
                <h4 className="font-semibold mb-4 text-sm sm:text-base">Product</h4>
                <ul className="space-y-2 text-secondary-300 text-sm">
                  <li><a href="#features" className="hover:text-white transition-colors">Features</a></li>
                  <li><a href="#pricing" className="hover:text-white transition-colors">Pricing</a></li>
                  <li><a href="/api/docs" className="hover:text-white transition-colors">API</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4 text-sm sm:text-base">Company</h4>
                <ul className="space-y-2 text-secondary-300 text-sm">
                  <li><a href="/about" className="hover:text-white transition-colors">About</a></li>
                  <li><a href="/careers" className="hover:text-white transition-colors">Careers</a></li>
                  <li><a href="/contact" className="hover:text-white transition-colors">Contact</a></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold mb-4 text-sm sm:text-base">Support</h4>
                <ul className="space-y-2 text-secondary-300 text-sm">
                  <li><a href="/help" className="hover:text-white transition-colors">Help Center</a></li>
                  <li><a href="/privacy" className="hover:text-white transition-colors">Privacy</a></li>
                  <li><a href="/terms" className="hover:text-white transition-colors">Terms</a></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-secondary-800 mt-6 sm:mt-8 pt-6 sm:pt-8 text-center text-secondary-400">
              <p className="text-xs sm:text-sm">&copy; 2024 {productName}. All rights reserved.</p>
            </div>
          </div>
        </footer>
      </div>
      
      {/* Support Ticket Form Modal */}
      <SupportTicketForm
        isOpen={showSupportForm}
        onClose={() => setShowSupportForm(false)}
        source="LANDING_PAGE"
      />
    </>
  );
};

export default LandingPage; 