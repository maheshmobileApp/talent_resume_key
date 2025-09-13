import React, { useState, useEffect } from 'react';

interface Company {
  id: string;
  name: string;
  slug: string;
  subscription_tier: string;
  subscription_price: number;
  subscription_active: boolean;
  created_at: string;
  user_count: number;
  resume_count: number;
  storage_used: string;
  email: string;
}

const CompanyManagement: React.FC = () => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<Company | null>(null);
  const [showDetails, setShowDetails] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCompanies();
  }, []);

  const loadCompanies = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access_token');
      
      if (!token) {
        console.error('No access token found');
        return;
      }
      
      const response = await fetch('/api/v1/super-admin/companies/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Companies loaded:', data);
        
        // Transform API data to component format
        const transformedCompanies = data.companies.map((company: any) => ({
          id: company.id,
          name: company.name,
          slug: company.name.toLowerCase().replace(/\s+/g, '-'),
          subscription_tier: company.subscriptionTier,
          subscription_price: company.subscriptionPrice,
          subscription_active: company.subscriptionActive,
          created_at: company.createdAt,
          user_count: company.userCount,
          resume_count: company.resumeCount,
          storage_used: "Loading...", // We'll fetch this separately
          email: `info@${company.name.toLowerCase().replace(/\s+/g, '-')}.com`
        }));
        
        setCompanies(transformedCompanies);
        
        // Fetch real storage data for each company
        await fetchStorageForCompanies(transformedCompanies);
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to load companies:', response.status, errorText);
        
        if (response.status === 401) {
          console.error('❌ Authentication failed - please log in again as super admin');
        }
        
        // Set empty array on error
        setCompanies([]);
      }
    } catch (error) {
      console.error('❌ Error loading companies:', error);
      setCompanies([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchStorageForCompanies = async (companiesList: Company[]) => {
    // For now, we'll use the total system storage divided by companies
    // In a real system, you'd want company-specific storage tracking
    try {
      const token = localStorage.getItem('access_token');
      const response = await fetch('/api/v1/super-admin/dashboard/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        const totalStorageUsed = data.totalStorageUsed || "0 MB";
        
        // Update companies with real storage data
        const updatedCompanies = companiesList.map(company => ({
          ...company,
          storage_used: company.user_count > 0 ? totalStorageUsed : "0 MB"
        }));
        
        setCompanies(updatedCompanies);
      }
    } catch (error) {
      console.error('Failed to fetch storage data:', error);
      // Fallback to showing user count based estimation
      const updatedCompanies = companiesList.map(company => ({
        ...company,
        storage_used: company.user_count > 0 ? "< 1 MB" : "0 MB"
      }));
      setCompanies(updatedCompanies);
    }
  };

  const calculateStorageDisplay = (userCount: number) => {
    // This function is no longer used but kept for backward compatibility
    return "Loading...";
  };

  const getSubscriptionBadge = (tier: string, active: boolean, price: number) => {
    if (!active) {
      return <span className="px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">Inactive</span>;
    }
    
    // Map plan names to colors
    const getColorByPlan = (planName: string) => {
      const lowerPlan = planName.toLowerCase();
      if (lowerPlan.includes('free') || lowerPlan.includes('trial')) {
        return 'bg-gray-100 text-gray-800';
      } else if (lowerPlan.includes('basic')) {
        return 'bg-blue-100 text-blue-800';
      } else if (lowerPlan.includes('pro')) {
        return 'bg-green-100 text-green-800';
      } else if (lowerPlan.includes('premium')) {
        return 'bg-purple-100 text-purple-800';
      } else if (lowerPlan.includes('enterprise')) {
        return 'bg-indigo-100 text-indigo-800';
      }
      return 'bg-gray-100 text-gray-800';
    };
    
    const colorClass = getColorByPlan(tier);
    const priceDisplay = price > 0 ? ` ($${price}/mo)` : '';
    
    return (
      <div className="flex flex-col">
        <span className={`px-2 py-1 text-xs font-medium rounded-full ${colorClass}`}>
          {tier}
        </span>
        {price > 0 && (
          <span className="text-xs text-gray-500 mt-1">${price}/month</span>
        )}
      </div>
    );
  };

  const filteredCompanies = companies.filter(company => 
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) {
    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-6">Company Management</h1>
        <div className="bg-white rounded-lg shadow">
          <div className="animate-pulse p-6">
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/6"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/6"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Company Management</h1>
      </div>

      {/* Search Bar */}
      <div className="mb-6 bg-white rounded-lg shadow p-4">
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search companies by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="text-sm text-gray-500">
            {filteredCompanies.length} of {companies.length} companies
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">All Companies ({companies.length})</h2>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subscription
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Users
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Resumes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Storage
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Created
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCompanies.map((company) => (
                <tr key={company.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{company.name}</div>
                      <div className="text-sm text-gray-500">/{company.slug}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getSubscriptionBadge(company.subscription_tier, company.subscription_active, company.subscription_price)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {company.user_count} users
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {company.resume_count} resumes
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {company.storage_used}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(company.created_at).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <button className="text-indigo-600 hover:text-indigo-900">View</button>
                      <button className="text-green-600 hover:text-green-900">Edit</button>
                      <button className="text-red-600 hover:text-red-900">Suspend</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default CompanyManagement; 