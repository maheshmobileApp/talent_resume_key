import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useBrandingContext } from '../contexts/BrandingContext';

const TermsPage: React.FC = () => {
  const { productName } = useBrandingContext();
  const [content, setContent] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTermsContent();
  }, []);

  const fetchTermsContent = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/v1/system-settings/public/terms_content');
      
      if (response.ok) {
        const data = await response.json();
        setContent(data.setting_value || getDefaultContent());
      } else {
        // If no custom content, use default
        setContent(getDefaultContent());
      }
    } catch (err) {
      console.error('Error fetching terms content:', err);
      setError('Failed to load terms content');
      setContent(getDefaultContent());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultContent = () => {
    return `
      <h2>1. Acceptance of Terms</h2>
      <p>By accessing and using ${productName}, you accept and agree to be bound by the terms and provision of this agreement. 
      If you do not agree to abide by the above, please do not use this service.</p>

      <h2>2. Description of Service</h2>
      <p>${productName} is an AI-powered talent acquisition and management platform that connects job seekers with companies. 
      Our service includes resume parsing, candidate matching, job posting, and recruitment analytics.</p>

      <h2>3. User Accounts</h2>
      <p>To access certain features of our service, you may be required to create an account. You are responsible for:</p>
      <ul>
        <li>Maintaining the confidentiality of your account credentials</li>
        <li>All activities that occur under your account</li>
        <li>Providing accurate and complete information</li>
        <li>Updating your information to keep it current</li>
      </ul>

      <h2>4. Acceptable Use</h2>
      <p>You agree not to use ${productName} to:</p>
      <ul>
        <li>Violate any applicable laws or regulations</li>
        <li>Infringe on intellectual property rights</li>
        <li>Upload malicious code or conduct security attacks</li>
        <li>Spam or send unsolicited communications</li>
        <li>Impersonate others or provide false information</li>
        <li>Interfere with the proper functioning of the service</li>
      </ul>

      <h2>5. Privacy and Data Protection</h2>
      <p>Your privacy is important to us. Please review our <a href="/privacy" class="text-primary-600 hover:text-primary-700 underline">Privacy Policy</a> to understand how we collect, use, and protect your information.</p>

      <h2>6. Intellectual Property</h2>
      <p>The ${productName} service and its original content, features, and functionality are owned by TalentKeyAI and are protected by 
      international copyright, trademark, patent, trade secret, and other intellectual property laws.</p>

      <h2>7. Subscription and Payment</h2>
      <p>Some features of ${productName} require a paid subscription. By subscribing, you agree to:</p>
      <ul>
        <li>Pay all applicable fees and charges</li>
        <li>Provide accurate billing information</li>
        <li>Automatic renewal unless cancelled</li>
        <li>Our refund policy as stated in your subscription agreement</li>
      </ul>

      <h2>8. Limitation of Liability</h2>
      <p>${productName} shall not be liable for any indirect, incidental, special, consequential, or punitive damages, 
      including without limitation, loss of profits, data, use, goodwill, or other intangible losses.</p>

      <h2>9. Termination</h2>
      <p>We may terminate or suspend your account and bar access to the service immediately, without prior notice or liability, 
      under our sole discretion, for any reason whatsoever, including without limitation if you breach the Terms.</p>

      <h2>10. Changes to Terms</h2>
      <p>We reserve the right to modify or replace these Terms at any time. If a revision is material, 
      we will provide at least 30 days notice prior to any new terms taking effect.</p>

      <h2>11. Contact Information</h2>
      <p>If you have any questions about these Terms & Conditions, please contact us at:</p>
      <div style="background-color: #f9fafb; padding: 16px; border-radius: 8px; margin: 16px 0;">
        <p><strong>Email:</strong> legal@talentkeyai.com<br />
        <strong>Address:</strong> TalentKeyAI Legal Department<br />
        <strong>Website:</strong> <a href="/" class="text-primary-600 hover:text-primary-700 underline">${productName}</a></p>
      </div>
    `;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading Terms & Conditions...</p>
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
            <p className="text-lg font-semibold">Error Loading Terms</p>
            <p className="text-sm text-gray-600 mt-2">{error}</p>
          </div>
          <button 
            onClick={fetchTermsContent}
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
          <h1 className="text-3xl font-bold text-gray-900 mb-8">Terms & Conditions</h1>
          
          <div className="prose prose-gray max-w-none">
            <p className="text-sm text-gray-500 mb-8">
              Last updated: {new Date().toLocaleDateString()}
            </p>

            <div 
              className="terms-content"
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

export default TermsPage; 