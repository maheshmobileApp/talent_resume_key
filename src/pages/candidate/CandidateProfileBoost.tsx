import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const CandidateProfileBoost: React.FC = () => {
  const { user } = useAuth();

  const verificationServices = [
    {
      id: 'id-verification',
      icon: '🆔',
      title: 'Identity Verification',
      description: 'Verify your identity with government-issued ID and phone number validation',
      benefits: [
        'Build trust with recruiters instantly',
        'Stand out from unverified profiles',
        'Reduce hiring friction',
        'Priority in search results'
      ],
      badge: 'ID Verified',
      badgeColor: 'bg-blue-100 text-blue-800 border-blue-200'
    },
    {
      id: 'background-check',
      icon: '🛡️',
      title: 'Background Verification',
      description: 'Comprehensive background check including employment, education, and criminal history',
      benefits: [
        'Fast-track hiring process',
        'Enhanced profile visibility',
        'Build recruiter confidence',
        'Access to exclusive opportunities'
      ],
      badge: 'Background Verified',
      badgeColor: 'bg-green-100 text-green-800 border-green-200',
      subServices: [
        'Employment History Verification',
        'Education Credentials Check',
        'Professional References',
        'Criminal Background Check',
        'Credit Check (optional)',
        'Social Media Screening'
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-12">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full p-2 sm:p-3">
              <span className="text-xl sm:text-2xl">✨</span>
            </div>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-3 sm:mb-4 px-2">
            Profile Boost
          </h1>
          <p className="text-lg sm:text-xl text-gray-600 mb-2 px-2">
            Stand Out to Recruiters with Verified Credentials
          </p>
          <p className="text-sm sm:text-base text-gray-500 max-w-2xl mx-auto px-4">
            Elevate your profile with professional verification services that build trust, 
            increase visibility, and unlock premium job opportunities.
          </p>
        </div>

        {/* Coming Soon Banner */}
        <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-lg p-4 sm:p-6 mb-6 sm:mb-8 text-white text-center mx-2 sm:mx-0">
          <div className="flex items-center justify-center mb-3">
            <span className="text-2xl sm:text-3xl mr-2 sm:mr-3">🚀</span>
            <h2 className="text-xl sm:text-2xl font-bold">Coming Soon!</h2>
          </div>
          <p className="text-base sm:text-lg opacity-90 mb-3 sm:mb-4 px-2">
            We're working hard to bring you premium verification services
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-2 sm:space-y-0 sm:space-x-4 text-xs sm:text-sm opacity-80">
            <div className="flex items-center">
              <span className="w-2 h-2 bg-white rounded-full mr-2"></span>
              Expected Launch: Q4 2025
            </div>
            <div className="flex items-center">
              <span className="w-2 h-2 bg-white rounded-full mr-2"></span>
              Early Bird Discounts Available
            </div>
          </div>
        </div>

        {/* Verification Services */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 sm:gap-8 mb-8 sm:mb-12 px-2 sm:px-0">
          {verificationServices.map((service) => (
            <div key={service.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              {/* Service Header */}
              <div className="p-4 sm:p-6 border-b border-gray-100">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start sm:items-center flex-col sm:flex-row">
                    <div className="bg-gray-100 rounded-lg p-2 sm:p-3 mb-3 sm:mb-0 sm:mr-4 self-start">
                      <span className="text-xl sm:text-2xl">{service.icon}</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-1">{service.title}</h3>
                      <p className="text-gray-600 text-sm sm:text-base">{service.description}</p>
                    </div>
                  </div>
                </div>
                
                {/* Badge Preview */}
                <div className="flex items-center">
                  <span className={`inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm font-medium border ${service.badgeColor}`}>
                    <span className="mr-1">✓</span>
                    {service.badge}
                  </span>
                </div>
              </div>

              {/* Benefits */}
              <div className="p-4 sm:p-6">
                <h4 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Key Benefits:</h4>
                <ul className="space-y-2 mb-4 sm:mb-6">
                  {service.benefits.map((benefit, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-emerald-500 mr-2 mt-0.5 flex-shrink-0">✓</span>
                      <span className="text-gray-600 text-xs sm:text-sm">{benefit}</span>
                    </li>
                  ))}
                </ul>

                {/* Sub-services for Background Check */}
                {service.subServices && (
                  <div className="mb-4 sm:mb-6">
                    <h4 className="font-medium text-gray-900 mb-3 text-sm sm:text-base">Verification Includes:</h4>
                    <div className="grid grid-cols-1 gap-2">
                      {service.subServices.map((subService, index) => (
                        <div key={index} className="flex items-center text-xs sm:text-sm text-gray-600">
                          <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2 flex-shrink-0"></span>
                          {subService}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Button */}
                <button
                  disabled
                  className="w-full bg-gray-100 text-gray-400 py-2 sm:py-3 px-4 rounded-lg font-medium cursor-not-allowed text-sm sm:text-base"
                >
                  Coming Soon
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Why Verification Matters */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 lg:p-8 mx-2 sm:mx-0">
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6 text-center px-2">
            Why Verification Matters in Today's Job Market
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            <div className="text-center px-2">
              <div className="bg-blue-100 rounded-full p-3 sm:p-4 w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 flex items-center justify-center">
                <span className="text-xl sm:text-2xl">🎯</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">3x Higher Response Rate</h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                Verified profiles receive significantly more recruiter responses and interview invitations
              </p>
            </div>
            <div className="text-center px-2">
              <div className="bg-green-100 rounded-full p-3 sm:p-4 w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 flex items-center justify-center">
                <span className="text-xl sm:text-2xl">⚡</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">Faster Hiring Process</h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                Skip lengthy background checks and move directly to final interview rounds
              </p>
            </div>
            <div className="text-center px-2">
              <div className="bg-purple-100 rounded-full p-3 sm:p-4 w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 flex items-center justify-center">
                <span className="text-xl sm:text-2xl">💼</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">Professional Credibility</h3>
              <p className="text-gray-600 text-xs sm:text-sm">
                Build trust and showcase your commitment to transparency and professionalism
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateProfileBoost; 