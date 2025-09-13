import React, { useState, useEffect } from 'react';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState('terms');
  const [termsContent, setTermsContent] = useState('');
  const [privacyContent, setPrivacyContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [systemSettings, setSystemSettings] = useState({
    maintenance_mode: false,
    allow_new_registrations: true,
    email_notifications: true,
    backup_frequency: 'daily'
  });

  const tabs = [
    { id: 'terms', name: 'Terms & Conditions', icon: '📄' },
    { id: 'privacy', name: 'Privacy Policy', icon: '🔒' },
    { id: 'system', name: 'System Settings', icon: '⚙️' },
    { id: 'email', name: 'Email Templates', icon: '📧' },
    { id: 'integrations', name: 'Integrations', icon: '🔗' }
  ];

  // Fetch content when component mounts or tab changes
  useEffect(() => {
    if (activeTab === 'terms' || activeTab === 'privacy') {
      fetchContent();
    }
  }, [activeTab]);

  const fetchContent = async () => {
    setLoading(true);
    try {
      const settingKey = activeTab === 'terms' ? 'terms_content' : 'privacy_content';
      
      // First try to get from admin endpoint (with auth)
      const token = localStorage.getItem('access_token');
      if (token) {
        try {
          const response = await fetch(`/api/v1/system-settings/${settingKey}`, {
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (response.ok) {
            const data = await response.json();
            if (activeTab === 'terms') {
              setTermsContent(data.setting_value || '');
            } else {
              setPrivacyContent(data.setting_value || '');
            }
            return;
          }
        } catch (error) {
          console.log('Admin endpoint failed, trying public endpoint');
        }
      }
      
      // Fallback to public endpoint
      const response = await fetch(`/api/v1/system-settings/public/${settingKey}`);
      if (response.ok) {
        const data = await response.json();
        if (activeTab === 'terms') {
          setTermsContent(data.setting_value || '');
        } else {
          setPrivacyContent(data.setting_value || '');
        }
      } else {
        // Setting doesn't exist yet, keep empty
        if (activeTab === 'terms') {
          setTermsContent('');
        } else {
          setPrivacyContent('');
        }
      }
    } catch (error) {
      console.error('Error fetching content:', error);
      setMessage({ type: 'error', text: 'Failed to load content' });
    } finally {
      setLoading(false);
    }
  };

  const saveContent = async () => {
    setSaving(true);
    setMessage(null);
    
    try {
      const content = activeTab === 'terms' ? termsContent : privacyContent;
      const endpoint = activeTab === 'terms' ? 'terms-content' : 'privacy-content';
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        throw new Error('Authentication required');
      }
      
      const response = await fetch(`/api/v1/system-settings/${endpoint}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ content })
      });

      if (response.ok) {
        const data = await response.json();
        setMessage({ 
          type: 'success', 
          text: `${activeTab === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'} updated successfully` 
        });
        
        // Clear message after 3 seconds
        setTimeout(() => setMessage(null), 3000);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save content');
      }
    } catch (error) {
      console.error('Error saving content:', error);
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'Failed to save content' 
      });
    } finally {
      setSaving(false);
    }
  };

  const previewContent = () => {
    const content = activeTab === 'terms' ? termsContent : privacyContent;
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(`
        <html>
          <head>
            <title>${activeTab === 'terms' ? 'Terms & Conditions' : 'Privacy Policy'} Preview</title>
            <style>
              body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
              h1 { color: #333; border-bottom: 2px solid #eee; padding-bottom: 10px; }
              h2 { color: #555; margin-top: 30px; }
              p { margin-bottom: 15px; }
              ul { margin-bottom: 15px; }
              li { margin-bottom: 5px; }
            </style>
          </head>
          <body>
            ${content || `<p><em>No content available. Please add ${activeTab === 'terms' ? 'terms and conditions' : 'privacy policy'} content.</em></p>`}
          </body>
        </html>
      `);
      newWindow.document.close();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage system settings, legal documents, and configurations</p>
      </div>

      {/* Message Display */}
      {message && (
        <div className={`mb-6 p-4 rounded-md ${
          message.type === 'success' 
            ? 'bg-green-50 border border-green-200 text-green-700' 
            : 'bg-red-50 border border-red-200 text-red-700'
        }`}>
          <div className="flex">
            <div className="flex-shrink-0">
              {message.type === 'success' ? (
                <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              )}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium">{message.text}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab Navigation */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-indigo-500 text-indigo-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="bg-white rounded-lg shadow p-6">
        {activeTab === 'terms' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Terms & Conditions</h2>
              {loading && <div className="text-sm text-gray-500">Loading...</div>}
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Terms & Conditions Content
                </label>
                <textarea
                  value={termsContent}
                  onChange={(e) => setTermsContent(e.target.value)}
                  rows={12}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                  placeholder="Enter your terms and conditions here... You can use HTML formatting."
                  disabled={loading}
                />
                <p className="mt-2 text-xs text-gray-500">
                  You can use HTML formatting. This content will be displayed on the public Terms & Conditions page.
                </p>
              </div>
              <div className="flex justify-end space-x-3">
                <button 
                  onClick={previewContent}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  disabled={loading || saving}
                >
                  Preview
                </button>
                <button 
                  onClick={saveContent}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                  disabled={loading || saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold text-gray-900">Privacy Policy</h2>
              {loading && <div className="text-sm text-gray-500">Loading...</div>}
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Privacy Policy Content
                </label>
                <textarea
                  value={privacyContent}
                  onChange={(e) => setPrivacyContent(e.target.value)}
                  rows={12}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono text-sm"
                  placeholder="Enter your privacy policy here... You can use HTML formatting."
                  disabled={loading}
                />
                <p className="mt-2 text-xs text-gray-500">
                  You can use HTML formatting. This content will be displayed on the public Privacy Policy page.
                </p>
              </div>
              <div className="flex justify-end space-x-3">
                <button 
                  onClick={previewContent}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                  disabled={loading || saving}
                >
                  Preview
                </button>
                <button 
                  onClick={saveContent}
                  className="px-4 py-2 bg-indigo-600 text-white rounded-md text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                  disabled={loading || saving}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">System Settings</h2>
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Maintenance Mode</h3>
                  <p className="text-sm text-gray-500">Temporarily disable user access for maintenance</p>
                </div>
                <button
                  type="button"
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                    systemSettings.maintenance_mode ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}
                  onClick={() => setSystemSettings(prev => ({ ...prev, maintenance_mode: !prev.maintenance_mode }))}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      systemSettings.maintenance_mode ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
              
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">Allow New Registrations</h3>
                  <p className="text-sm text-gray-500">Allow new users to register accounts</p>
                </div>
                <button
                  type="button"
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${
                    systemSettings.allow_new_registrations ? 'bg-indigo-600' : 'bg-gray-200'
                  }`}
                  onClick={() => setSystemSettings(prev => ({ ...prev, allow_new_registrations: !prev.allow_new_registrations }))}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      systemSettings.allow_new_registrations ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'email' && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Email Templates</h2>
            <p className="text-gray-500">Email template management coming soon...</p>
          </div>
        )}

        {activeTab === 'integrations' && (
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Integrations</h2>
            <p className="text-gray-500">Integration settings coming soon...</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Settings;
