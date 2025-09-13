import React, { useState, useEffect } from 'react';

interface FinanceData {
  financial_metrics: {
    total_revenue: number;
    monthly_recurring_revenue: number;
    average_revenue_per_user: number;
    gross_profit: number;
    profit_margin: number;
    conversion_rate: number;
    churn_rate: number;
    customer_lifetime_value: number;
  };
  operational_costs: {
    total_monthly_costs: number;
    s3_storage_cost: number;
    s3_egress_cost: number;
    openai_cost: number;
    breakdown: {
      storage_percentage: number;
      egress_percentage: number;
      ai_percentage: number;
    };
  };
  s3_metrics: {
    total_storage_gb: number;
    total_objects: number;
    monthly_storage_cost: number;
    monthly_egress_cost: number;
    estimated_monthly_egress_gb: number;
  };
  openai_metrics: {
    total_resumes_processed: number;
    total_tokens_used: number;
    monthly_cost: number;
    cost_breakdown: {
      avg_cost_per_resume: number;
    };
  };
  subscription_breakdown: {
    free: number;
    professional: number;
    enterprise: number;
  };
  top_companies: Array<{
    name: string;
    subscription_tier: string;
    monthly_revenue: number;
    candidates_processed: number;
    member_since: string;
  }>;
}

const Finance: React.FC = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [financeData, setFinanceData] = useState<FinanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadFinanceData();
  }, [timeRange]);

  const loadFinanceData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('access_token');
      if (!token) {
        setError('Authentication required');
        return;
      }

      const response = await fetch(`/api/v1/super-admin/finance/dashboard?time_range=${timeRange}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Finance data loaded:', data);
        setFinanceData(data);
      } else {
        const errorText = await response.text();
        console.error('❌ Failed to load finance data:', response.status, errorText);
        setError('Failed to load financial data');
      }
    } catch (error) {
      console.error('❌ Error loading finance data:', error);
      setError('Network error occurred');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatNumber = (num: number) => {
    return new Intl.NumberFormat('en-US').format(num);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Finance Dashboard</h1>
          <p className="text-gray-600">Loading financial data...</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-lg shadow p-6 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error || !financeData) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Finance Dashboard</h1>
          <p className="text-red-600">{error || 'Failed to load data'}</p>
        </div>
        <button 
          onClick={loadFinanceData}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Finance Dashboard</h1>
          <p className="text-gray-600">Revenue, costs, and financial metrics</p>
        </div>
        <select 
          value={timeRange} 
          onChange={(e) => setTimeRange(e.target.value)}
          className="bg-white border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="24h">Last 24 Hours</option>
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="12m">Last 12 Months</option>
        </select>
      </div>

      {/* Financial Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financeData.financial_metrics.total_revenue)}</p>
              <p className="text-sm text-gray-500">Monthly recurring revenue</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Gross Profit</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financeData.financial_metrics.gross_profit)}</p>
              <p className="text-sm text-gray-500">{financeData.financial_metrics.profit_margin.toFixed(1)}% margin</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Revenue Per User</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financeData.financial_metrics.average_revenue_per_user)}</p>
              <p className="text-sm text-gray-500">Per company</p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Operational Costs</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financeData.operational_costs.total_monthly_costs)}</p>
              <p className="text-sm text-gray-500">Monthly total</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900">{financeData.financial_metrics.conversion_rate.toFixed(1)}%</p>
              <p className="text-sm text-gray-500">Free to paid</p>
            </div>
            <div className="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v4a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Customer Lifetime Value</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(financeData.financial_metrics.customer_lifetime_value)}</p>
              <p className="text-sm text-gray-500">24 month average</p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
              <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Cost Breakdown and Infrastructure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Infrastructure Costs</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">S3 Storage</p>
                  <p className="text-sm text-gray-500">{financeData.s3_metrics.total_storage_gb.toFixed(3)} GB • {formatNumber(financeData.s3_metrics.total_objects)} files</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(financeData.s3_metrics.monthly_storage_cost)}/mo</p>
                <p className="text-sm text-gray-500">{financeData.operational_costs.breakdown.storage_percentage.toFixed(1)}%</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">S3 Egress Traffic</p>
                  <p className="text-sm text-gray-500">{financeData.s3_metrics.estimated_monthly_egress_gb.toFixed(2)} GB/month</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(financeData.s3_metrics.monthly_egress_cost)}/mo</p>
                <p className="text-sm text-gray-500">{financeData.operational_costs.breakdown.egress_percentage.toFixed(1)}%</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center mr-3">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <div>
                  <p className="font-medium text-gray-900">OpenAI Processing</p>
                  <p className="text-sm text-gray-500">{formatNumber(financeData.openai_metrics.total_resumes_processed)} resumes • {formatNumber(financeData.openai_metrics.total_tokens_used)} tokens</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">{formatCurrency(financeData.openai_metrics.monthly_cost)}/mo</p>
                <p className="text-sm text-gray-500">{financeData.operational_costs.breakdown.ai_percentage.toFixed(1)}%</p>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex items-center justify-between">
                <span className="font-medium text-gray-900">Total Infrastructure</span>
                <span className="font-bold text-lg text-gray-900">{formatCurrency(financeData.operational_costs.total_monthly_costs)}/mo</span>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                Avg cost per resume: {formatCurrency(financeData.openai_metrics.cost_breakdown.avg_cost_per_resume)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Subscription Breakdown</h2>
          <div className="space-y-4">
            {Object.entries(financeData.subscription_breakdown).map(([tier, count]) => {
              const tierLabels = {
                free: 'Free',
                professional: 'Professional', 
                enterprise: 'Enterprise'
              };
              
              const tierColors = {
                free: 'bg-gray-100 text-gray-800',
                professional: 'bg-green-100 text-green-800',
                enterprise: 'bg-red-100 text-red-800'
              };

              return (
                <div key={tier} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${tierColors[tier as keyof typeof tierColors]}`}>
                      {tierLabels[tier as keyof typeof tierLabels]}
                    </span>
                  </div>
                  <span className="font-medium text-gray-900">{count} companies</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Companies and Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Revenue Companies</h2>
          <div className="space-y-4">
            {financeData.top_companies.length > 0 ? (
              financeData.top_companies.slice(0, 5).map((company, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900">{company.name}</p>
                    <p className="text-sm text-gray-500">{company.subscription_tier} • {formatNumber(company.candidates_processed)} candidates</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{formatCurrency(company.monthly_revenue)}/mo</p>
                    <p className="text-sm text-gray-500">Since {company.member_since}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">No revenue generating companies yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Financial Health</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Profit Margin</span>
              <span className={`text-sm font-medium ${financeData.financial_metrics.profit_margin >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {financeData.financial_metrics.profit_margin.toFixed(1)}%
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Monthly Burn Rate</span>
              <span className="text-sm text-red-600">{formatCurrency(financeData.operational_costs.total_monthly_costs)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Revenue Growth</span>
              <span className="text-sm text-green-600">Tracking needed</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Churn Rate</span>
              <span className="text-sm text-yellow-600">{financeData.financial_metrics.churn_rate}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Finance; 