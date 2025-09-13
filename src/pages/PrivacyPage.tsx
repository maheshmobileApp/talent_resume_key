import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useBrandingContext } from '../contexts/BrandingContext';

const PrivacyPage: React.FC = () => {
  const { productName } = useBrandingContext();
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPrivacyContent();
  }, []);

  const fetchPrivacyContent = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/v1/system-settings/public/privacy_content');
      
      if (response.ok) {
        const data = await response.json();
        setContent(data.setting_value || getDefaultContent());
      } else {
        // If no custom content, use default
        setContent(getDefaultContent());
      }
    } catch (err) {
      console.error('Error fetching privacy content:', err);
      setError('Failed to load privacy content');
      setContent(getDefaultContent());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultContent = () => {
    return `
      <h2>1. Information We Collect</h2>
      <p>At ${productName}, we collect information to provide better services to our users. We collect information in the following ways:</p>
      
      <h3>Personal Information</h3>
      <ul>
        <li>Name, email address, and phone number</li>
        <li>Professional information (job title, company, experience)</li>
        <li>Resume and CV data</li>
        <li>Location information</li>
        <li>Account credentials and preferences</li>
      </ul>

      <h3>Usage Information</h3>
      <ul>
        <li>How you interact with our platform</li>
        <li>Search queries and filters used</li>
        <li>Pages visited and time spent</li>
        <li>Device and browser information</li>
        <li>IP address and location data</li>
      </ul>

      <h2>2. How We Use Your Information</h2>
      <p>We use the information we collect to:</p>
      <ul>
        <li>Provide, maintain, and improve our services</li>
        <li>Process and facilitate job matching</li>
        <li>Parse and analyze resumes using AI technology</li>
        <li>Send you relevant job opportunities and updates</li>
        <li>Provide customer support and respond to inquiries</li>
        <li>Prevent fraud and ensure platform security</li>
        <li>Comply with legal obligations</li>
        <li>Analyze usage patterns to improve user experience</li>
      </ul>

      <h2>3. Information Sharing</h2>
      <p>We do not sell, trade, or rent your personal information to third parties. We may share your information in the following circumstances:</p>
      <ul>
        <li><strong>With Companies:</strong> When you apply to jobs or make your profile visible to employers</li>
        <li><strong>Service Providers:</strong> With trusted third-party service providers who assist in our operations</li>
        <li><strong>Legal Requirements:</strong> When required by law or to protect our rights and safety</li>
        <li><strong>Business Transfers:</strong> In connection with a merger, acquisition, or sale of assets</li>
        <li><strong>With Consent:</strong> When you explicitly consent to sharing your information</li>
      </ul>

      <h2>4. Data Security</h2>
      <p>We implement appropriate security measures to protect your personal information against unauthorized access, 
      alteration, disclosure, or destruction. These measures include:</p>
      <ul>
        <li>Encryption of data in transit and at rest</li>
        <li>Regular security assessments and updates</li>
        <li>Access controls and authentication mechanisms</li>
        <li>Employee training on data protection</li>
        <li>Secure data centers and infrastructure</li>
      </ul>

      <h2>5. Your Rights and Choices</h2>
      <p>You have the following rights regarding your personal information:</p>
      <ul>
        <li><strong>Access:</strong> Request access to your personal information</li>
        <li><strong>Correction:</strong> Request correction of inaccurate information</li>
        <li><strong>Deletion:</strong> Request deletion of your personal information</li>
        <li><strong>Portability:</strong> Request a copy of your data in a portable format</li>
        <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
        <li><strong>Restriction:</strong> Request limitation of processing in certain circumstances</li>
      </ul>

      <h2>6. Contact Us</h2>
      <p>If you have any questions about this Privacy Policy or our data practices, please contact us at:</p>
      <div style="background-color: #f9fafb; padding: 16px; border-radius: 8px; margin: 16px 0;">
        <p><strong>Email:</strong> privacy@talentkeyai.com<br />
        <strong>Address:</strong> TalentKeyAI Privacy Team<br />
        <strong>Website:</strong> <a href="/" class="text-primary-600 hover:text-primary-700 underline">${productName}</a></p>
      </div>
    `;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Privacy Policy...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-600 mb-4">
            <svg className="h-12 w-12 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
            <p className="text-lg font-semibold">Error Loading Privacy Policy</p>
            <p className="text-sm text-gray-600 mt-2">{error}</p>
          </div>
          <button 
            onClick={fetchPrivacyContent}
            className="btn btn-primary"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-xl font-bold text-gradient">
              {productName}
            </Link>
            <Link 
              to="/" 
              className="text-sm text-gray-600 hover:text-primary-600 transition-colors"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Privacy Policy</h1>
          
          <div className="prose prose-gray max-w-none">
            <p className="text-sm text-gray-500 mb-8">
              Last updated: {new Date().toLocaleDateString()}
            </p>

            <div 
              className="privacy-content"
              dangerouslySetInnerHTML={{ __html: content }}
              style={{
                lineHeight: '1.6',
                color: '#374151'
              }}
            />
          </div>
        </div>
      </main>
    </div>
  );
};

export default PrivacyPage; 