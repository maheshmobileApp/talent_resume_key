import React, { useState, useEffect, useRef } from 'react';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon, 
  UserIcon, 
  BuildingOfficeIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  ClockIcon,
  XMarkIcon,
  EyeIcon,
  PencilIcon,
  UserPlusIcon,
  FireIcon,
  BoltIcon
} from '@heroicons/react/24/outline';

interface SupportTicket {
  id: string;
  ticket_number: string;
  contact_name: string;
  contact_email: string;
  subject: string;
  description: string;
  category: string;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT' | 'CRITICAL';
  status: 'OPEN' | 'IN_PROGRESS' | 'WAITING_FOR_CUSTOMER' | 'WAITING_FOR_INTERNAL' | 'RESOLVED' | 'CLOSED';
  source: 'LANDING_PAGE' | 'JOB_SEEKER_PORTAL' | 'COMPANY_PORTAL' | 'EMAIL' | 'PHONE' | 'CHAT' | 'INTERNAL';
  assigned_to?: string;
  created_at: string;
  updated_at: string;
  reply_count: number;
  last_reply_at?: string;
}

interface TicketStats {
  total_tickets: number;
  open_tickets: number;
  in_progress_tickets: number;
  resolved_tickets: number;
  closed_tickets: number;
  overdue_tickets: number;
  unassigned_tickets: number;
  avg_response_time_hours?: number;
  avg_resolution_time_hours?: number;
  satisfaction_rating?: number;
  tickets_by_source: Record<string, number>;
  tickets_by_category: Record<string, number>;
  tickets_by_priority: Record<string, number>;
  open_tickets_by_priority: Record<string, number>;
}

const SupportTickets: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'all' | 'landing' | 'job_seekers' | 'companies'>('all');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [assigneeSearch, setAssigneeSearch] = useState('');
  const [assigneeSuggestions, setAssigneeSuggestions] = useState<string[]>([]);
  const [showAssigneeSuggestions, setShowAssigneeSuggestions] = useState(false);
  const [selectedTickets, setSelectedTickets] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [showClosedTickets, setShowClosedTickets] = useState(false);
  
  // Edit form state
  const [editPriority, setEditPriority] = useState<string>('');
  const [editStatus, setEditStatus] = useState<string>('');
  const [editAssignee, setEditAssignee] = useState<string>('');
  const [editNotes, setEditNotes] = useState<string>('');

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('access_token');
        if (!token) {
          console.error('No access token found');
          return;
        }

        // Fetch ticket statistics
        const statsResponse = await fetch('/api/v1/support-tickets/stats', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (statsResponse.ok) {
          const statsData = await statsResponse.json();
          setStats(statsData);
        } else {
          console.error('Failed to fetch ticket stats:', statsResponse.status, statsResponse.statusText);
          // Fallback to empty stats if API fails
          setStats({
            total_tickets: 0,
            open_tickets: 0,
            in_progress_tickets: 0,
            resolved_tickets: 0,
            closed_tickets: 0,
            overdue_tickets: 0,
            unassigned_tickets: 0,
            avg_response_time_hours: 0,
            avg_resolution_time_hours: 0,
            satisfaction_rating: 0,
            tickets_by_source: {},
            tickets_by_category: {},
            tickets_by_priority: {},
            open_tickets_by_priority: {}
          });
        }

        // Fetch ticket list
        const ticketsResponse = await fetch('/api/v1/support-tickets/', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        });

        if (ticketsResponse.ok) {
          const ticketsData = await ticketsResponse.json();
          setTickets(ticketsData);
        } else {
          console.error('Failed to fetch tickets:', ticketsResponse.status, ticketsResponse.statusText);
          // Fallback to empty array if API fails
          setTickets([]);
        }

      } catch (error) {
        console.error('Error fetching support ticket data:', error);
        // Set fallback data on error
        setStats({
          total_tickets: 0,
          open_tickets: 0,
          in_progress_tickets: 0,
          resolved_tickets: 0,
          closed_tickets: 0,
          overdue_tickets: 0,
          unassigned_tickets: 0,
          avg_response_time_hours: 0,
          avg_resolution_time_hours: 0,
          satisfaction_rating: 0,
          tickets_by_source: {},
          tickets_by_category: {},
          tickets_by_priority: {},
          open_tickets_by_priority: {}
        });
        setTickets([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle ticket actions
  const handleViewTicket = async (ticket: SupportTicket) => {
    try {
      // Fetch full ticket details including description
      const response = await fetch(`/api/v1/support-tickets/${ticket.id}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const fullTicketData = await response.json();
        setSelectedTicket(fullTicketData);
      } else {
        console.error('Failed to fetch ticket details');
        // Fallback to using the list data if API fails
        setSelectedTicket(ticket);
      }
    } catch (error) {
      console.error('Error fetching ticket details:', error);
      // Fallback to using the list data if API fails
      setSelectedTicket(ticket);
    }
    
    setShowViewModal(true);
  };

  const handleEditTicket = (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setEditPriority(ticket.priority);
    setEditStatus(ticket.status);
    setEditAssignee(ticket.assigned_to || '');
    setEditNotes('');
    setShowEditModal(true);
  };

  // Handle updating ticket
  const handleUpdateTicket = async () => {
    if (!selectedTicket) return;
    
    try {
      const response = await fetch(`/api/v1/super-admin/support-tickets/${selectedTicket.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        },
        body: JSON.stringify({
          priority: editPriority,
          status: editStatus,
          assigned_to: editAssignee.trim() || null,
          internal_notes: editNotes.trim() || null
        })
      });

      if (response.ok) {
        alert('Ticket updated successfully!');
        setShowEditModal(false);
        // Refresh the data
        window.location.reload();
      } else {
        alert('Failed to update ticket');
      }
    } catch (error) {
      console.error('Error updating ticket:', error);
      alert('Error updating ticket');
    }
  };

  const getSourceIcon = (source: string) => {
    switch (source) {
      case 'LANDING_PAGE':
        return <GlobeAltIcon className="h-4 w-4" />;
      case 'COMPANY_PORTAL':
        return <BuildingOfficeIcon className="h-4 w-4" />;
      case 'JOB_SEEKER_PORTAL':
        return <UserIcon className="h-4 w-4" />;
      default:
        return <ChatBubbleLeftRightIcon className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'URGENT':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'HIGH':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'MEDIUM':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'LOW':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'CRITICAL':
        return <FireIcon className="h-4 w-4" />;
      case 'URGENT':
        return <BoltIcon className="h-4 w-4" />;
      case 'HIGH':
        return <ExclamationTriangleIcon className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'OPEN':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'IN_PROGRESS':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'WAITING_FOR_CUSTOMER':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'WAITING_FOR_INTERNAL':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'RESOLVED':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'CLOSED':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'OPEN':
        return <ExclamationTriangleIcon className="h-4 w-4" />;
      case 'IN_PROGRESS':
        return <ClockIcon className="h-4 w-4" />;
      case 'RESOLVED':
        return <CheckCircleIcon className="h-4 w-4" />;
      case 'CLOSED':
        return <XMarkIcon className="h-4 w-4" />;
      default:
        return <ClockIcon className="h-4 w-4" />;
    }
  };

  // Filter tickets based on search and filters
  const filteredTickets = tickets.filter(ticket => {
    const matchesSearch = ticket.subject.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.ticket_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.contact_email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = !statusFilter || ticket.status === statusFilter;
    const matchesPriority = !priorityFilter || ticket.priority === priorityFilter;
    const matchesSource = !sourceFilter || ticket.source === sourceFilter;
    const matchesAssignee = !assigneeSearch || 
                           (ticket.assigned_to && ticket.assigned_to.toLowerCase().includes(assigneeSearch.toLowerCase()));
    
    const matchesClosedFilter = showClosedTickets ? 
      ticket.status === 'CLOSED' || ticket.status === 'RESOLVED' :
      ticket.status !== 'CLOSED' && ticket.status !== 'RESOLVED';
    
    return matchesSearch && matchesStatus && matchesPriority && matchesSource && matchesAssignee && matchesClosedFilter;
  });

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatTimeSince = (dateString: string) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks}w ago`;
  };

  // Fetch assignee suggestions for autocomplete
  const fetchAssigneeSuggestions = async (query: string) => {
    if (!query.trim()) {
      setAssigneeSuggestions([]);
      setShowAssigneeSuggestions(false);
      return;
    }

    try {
      const response = await fetch(`/api/v1/super-admin/support-tickets/assignees?search=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`
        }
      });

      if (response.ok) {
        const data = await response.json();
        setAssigneeSuggestions(data.assignees || []);
        setShowAssigneeSuggestions(true);
      }
    } catch (error) {
      console.error('Error fetching assignee suggestions:', error);
    }
  };

  // Handle assignee search input with debouncing
  const handleAssigneeSearchChange = (value: string) => {
    setAssigneeSearch(value);
    if (value.length > 0) {
      // Debounce the API call
      if (assigneeSearchTimeout.current) {
        clearTimeout(assigneeSearchTimeout.current);
      }
      assigneeSearchTimeout.current = setTimeout(() => {
        fetchAssigneeSuggestions(value);
      }, 300);
    } else {
      setAssigneeSuggestions([]);
      setShowAssigneeSuggestions(false);
    }
  };

  // Select assignee from suggestions
  const selectAssignee = (assignee: string) => {
    setAssigneeSearch(assignee);
    setShowAssigneeSuggestions(false);
  };

  const assigneeSearchTimeout = useRef<NodeJS.Timeout | null>(null);

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading support tickets...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Support Tickets</h1>
          <div className="flex items-center mt-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={showClosedTickets}
                onChange={(e) => setShowClosedTickets(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500 mr-2"
              />
              <span className="text-sm text-gray-600">Show closed/resolved tickets</span>
            </label>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-6 rounded-lg shadow border">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 rounded-lg">
                <ChatBubbleLeftRightIcon className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Tickets</p>
                <p className="text-2xl font-bold text-gray-900">{stats.total_tickets}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 rounded-lg">
                <ExclamationTriangleIcon className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Open Tickets</p>
                <p className="text-2xl font-bold text-gray-900">{stats.open_tickets}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <ClockIcon className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Avg Response</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.avg_response_time_hours ? `${stats.avg_response_time_hours.toFixed(1)}h` : 'N/A'}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow border">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircleIcon className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Satisfaction</p>
                <p className="text-2xl font-bold text-gray-900">
                  {stats.satisfaction_rating ? `${stats.satisfaction_rating.toFixed(1)}/5` : 'N/A'}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Priority and Status Breakdown for Open Tickets */}
      {stats && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Half - Open Tickets by Priority */}
          <div className="bg-white p-6 rounded-lg shadow border">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Open Tickets by Priority</h3>
            <div className="flex flex-wrap gap-4">
              {/* Critical */}
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <FireIcon className="h-4 w-4 text-red-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">Critical</p>
                  <p className="text-lg font-bold text-red-600">{stats.open_tickets_by_priority?.CRITICAL || 0}</p>
                </div>
              </div>

              {/* Urgent */}
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <BoltIcon className="h-4 w-4 text-orange-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">Urgent</p>
                  <p className="text-lg font-bold text-orange-600">{stats.open_tickets_by_priority?.URGENT || 0}</p>
                </div>
              </div>

              {/* High */}
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <ExclamationTriangleIcon className="h-4 w-4 text-yellow-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">High</p>
                  <p className="text-lg font-bold text-yellow-600">{stats.open_tickets_by_priority?.HIGH || 0}</p>
                </div>
              </div>

              {/* Medium */}
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <ClockIcon className="h-4 w-4 text-blue-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">Medium</p>
                  <p className="text-lg font-bold text-blue-600">{stats.open_tickets_by_priority?.MEDIUM || 0}</p>
                </div>
              </div>

              {/* Low */}
              <div className="flex items-center">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <ClockIcon className="h-4 w-4 text-gray-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">Low</p>
                  <p className="text-lg font-bold text-gray-600">{stats.open_tickets_by_priority?.LOW || 0}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Half - Open Tickets by Status */}
          <div className="bg-white p-6 rounded-lg shadow border">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Open Tickets by Status</h3>
            <div className="flex flex-wrap gap-4">
              {/* Open */}
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <ExclamationTriangleIcon className="h-4 w-4 text-green-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">Open</p>
                  <p className="text-lg font-bold text-green-600">{stats.open_tickets}</p>
                </div>
              </div>

              {/* In Progress */}
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <ClockIcon className="h-4 w-4 text-blue-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">In Progress</p>
                  <p className="text-lg font-bold text-blue-600">{stats.in_progress_tickets}</p>
                </div>
              </div>

              {/* Unassigned */}
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <UserIcon className="h-4 w-4 text-red-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">Unassigned</p>
                  <p className="text-lg font-bold text-red-600">{stats.unassigned_tickets}</p>
                </div>
              </div>

              {/* Overdue */}
              <div className="flex items-center">
                <div className="p-2 bg-orange-100 rounded-lg">
                  <ExclamationTriangleIcon className="h-4 w-4 text-orange-600" />
                </div>
                <div className="ml-2">
                  <p className="text-xs text-gray-600">Overdue</p>
                  <p className="text-lg font-bold text-orange-600">{stats.overdue_tickets}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { key: 'all', label: 'All Tickets', count: tickets.length },
            { key: 'landing', label: 'Landing Page', count: tickets.filter(t => t.source === 'LANDING_PAGE').length },
            { key: 'job_seekers', label: 'Job Seekers', count: tickets.filter(t => t.source === 'JOB_SEEKER_PORTAL').length },
            { key: 'companies', label: 'Companies', count: tickets.filter(t => t.source === 'COMPANY_PORTAL').length }
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.key
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.label}
              <span className="ml-2 bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">
                {tab.count}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <div className="flex gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Status</option>
            <option value="OPEN">Open</option>
            <option value="IN_PROGRESS">In Progress</option>
            <option value="WAITING_FOR_CUSTOMER">Waiting for Customer</option>
            <option value="RESOLVED">Resolved</option>
            <option value="CLOSED">Closed</option>
          </select>

          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="">All Priority</option>
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
            <option value="URGENT">Urgent</option>
            <option value="CRITICAL">Critical</option>
          </select>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center"
          >
            <FunnelIcon className="h-4 w-4 mr-2" />
            Filters
          </button>
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="bg-gray-50 p-4 rounded-lg space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Status</option>
                <option value="OPEN">Open</option>
                <option value="IN_PROGRESS">In Progress</option>
                <option value="WAITING_FOR_CUSTOMER">Waiting for Customer</option>
                <option value="RESOLVED">Resolved</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Priority</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
                <option value="CRITICAL">Critical</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              <select
                value={sourceFilter}
                onChange={(e) => setSourceFilter(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">All Sources</option>
                <option value="LANDING_PAGE">Landing Page</option>
                <option value="JOB_SEEKER_PORTAL">Job Seeker Portal</option>
                <option value="COMPANY_PORTAL">Company Portal</option>
                <option value="EMAIL">Email</option>
                <option value="PHONE">Phone</option>
                <option value="CHAT">Chat</option>
              </select>
            </div>
            
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
              <input
                type="text"
                value={assigneeSearch}
                onChange={(e) => handleAssigneeSearchChange(e.target.value)}
                onFocus={() => assigneeSearch && setShowAssigneeSuggestions(true)}
                onBlur={() => setTimeout(() => setShowAssigneeSuggestions(false), 200)}
                placeholder="Search by assignee..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              
              {/* Autocomplete suggestions */}
              {showAssigneeSuggestions && assigneeSuggestions.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-40 overflow-y-auto">
                  {assigneeSuggestions.map((assignee, index) => (
                    <div
                      key={index}
                      onClick={() => selectAssignee(assignee)}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                    >
                      {assignee}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex justify-end">
            <button
              onClick={() => {
                setStatusFilter('');
                setPriorityFilter('');
                setSourceFilter('');
                setAssigneeSearch('');
                setAssigneeSuggestions([]);
                setShowAssigneeSuggestions(false);
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800"
            >
              Clear Filters
            </button>
          </div>
        </div>
      )}

      {/* Tickets Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedTickets(filteredTickets.map(t => t.id));
                      } else {
                        setSelectedTickets([]);
                      }
                    }}
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ticket
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Subject
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Priority
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Source
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Assignee
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Updated
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      checked={selectedTickets.includes(ticket.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedTickets([...selectedTickets, ticket.id]);
                        } else {
                          setSelectedTickets(selectedTickets.filter(id => id !== ticket.id));
                        }
                      }}
                    />
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{ticket.ticket_number}</div>
                    {ticket.reply_count > 0 && (
                      <div className="text-xs text-gray-500">
                        {ticket.reply_count} replies
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{ticket.contact_name}</div>
                    <div className="text-sm text-gray-500">{ticket.contact_email}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm text-gray-900 max-w-xs truncate" title={ticket.subject}>
                      {ticket.subject}
                    </div>
                    <div className="text-xs text-gray-500 capitalize">
                      {ticket.category.replace('_', ' ').toLowerCase()}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(ticket.priority)}`}>
                      {getPriorityIcon(ticket.priority)}
                      <span className="ml-1">{ticket.priority}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(ticket.status)}`}>
                      {getStatusIcon(ticket.status)}
                      <span className="ml-1">{ticket.status.replace('_', ' ')}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      {getSourceIcon(ticket.source)}
                      <span className="ml-2 capitalize">
                        {ticket.source.replace('_', ' ').toLowerCase()}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {ticket.assigned_to ? (
                      <div className="text-sm text-gray-900">{ticket.assigned_to}</div>
                    ) : (
                      <span className="text-sm text-gray-400 italic">Unassigned</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div>{formatTimeSince(ticket.updated_at)}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleViewTicket(ticket)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View ticket details"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleEditTicket(ticket)}
                        className="text-gray-600 hover:text-gray-900"
                        title="Edit ticket"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTickets.length === 0 && (
          <div className="text-center py-12">
            <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No tickets found</h3>
            <p className="mt-1 text-sm text-gray-500">
              Try adjusting your search or filter criteria.
            </p>
          </div>
        )}
      </div>

      {/* Bulk Actions */}
      {selectedTickets.length > 0 && (
        <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">
              {selectedTickets.length} ticket{selectedTickets.length > 1 ? 's' : ''} selected
            </span>
            <div className="flex space-x-2">
              <button 
                onClick={() => setShowEditModal(true)}
                className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
              >
                Assign
              </button>
              <button className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700">
                Close
              </button>
              <button className="bg-gray-600 text-white px-3 py-1 rounded text-sm hover:bg-gray-700">
                Archive
              </button>
            </div>
            <button
              onClick={() => setSelectedTickets([])}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* Edit Ticket Modal */}
      {showEditModal && selectedTicket && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-3/4 max-w-2xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Edit Ticket - {selectedTicket.ticket_number}
                </h3>
                <button
                  onClick={() => setShowEditModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) => setEditPriority(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM" selected={selectedTicket.priority === 'MEDIUM'}>Medium</option>
                    <option value="HIGH" selected={selectedTicket.priority === 'HIGH'}>High</option>
                    <option value="URGENT" selected={selectedTicket.priority === 'URGENT'}>Urgent</option>
                    <option value="CRITICAL" selected={selectedTicket.priority === 'CRITICAL'}>Critical</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="OPEN" selected={selectedTicket.status === 'OPEN'}>Open</option>
                    <option value="IN_PROGRESS" selected={selectedTicket.status === 'IN_PROGRESS'}>In Progress</option>
                    <option value="WAITING_FOR_CUSTOMER" selected={selectedTicket.status === 'WAITING_FOR_CUSTOMER'}>Waiting for Customer</option>
                    <option value="RESOLVED" selected={selectedTicket.status === 'RESOLVED'}>Resolved</option>
                    <option value="CLOSED" selected={selectedTicket.status === 'CLOSED'}>Closed</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                  <input
                    type="text"
                    value={editAssignee}
                    onChange={(e) => setEditAssignee(e.target.value)}
                    placeholder="Enter assignee email"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Internal Notes</label>
                  <textarea 
                    rows={3}
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Add internal notes..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => setShowEditModal(false)}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleUpdateTicket}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* View Ticket Modal */}
      {showViewModal && selectedTicket && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-10 mx-auto p-5 border w-3/4 max-w-4xl shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  Ticket Details - {selectedTicket.ticket_number}
                </h3>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Contact Information</h4>
                  <p><strong>Name:</strong> {selectedTicket.contact_name}</p>
                  <p><strong>Email:</strong> {selectedTicket.contact_email}</p>
                  <p><strong>Source:</strong> {selectedTicket.source.replace('_', ' ')}</p>
                </div>
                
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Ticket Information</h4>
                  <p><strong>Priority:</strong> 
                    <span className={`ml-2 px-2 py-1 rounded text-xs ${getPriorityColor(selectedTicket.priority)}`}>
                      {selectedTicket.priority}
                    </span>
                  </p>
                  <p><strong>Status:</strong> 
                    <span className={`ml-2 px-2 py-1 rounded text-xs ${getStatusColor(selectedTicket.status)}`}>
                      {selectedTicket.status.replace('_', ' ')}
                    </span>
                  </p>
                  <p><strong>Category:</strong> {selectedTicket.category.replace('_', ' ')}</p>
                  <p><strong>Created:</strong> {formatDate(selectedTicket.created_at)}</p>
                </div>
              </div>
              
              <div className="mt-6">
                <h4 className="font-medium text-gray-900 mb-2">Subject</h4>
                <p className="text-gray-700">{selectedTicket.subject}</p>
              </div>
              
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">Description</h4>
                <div className="bg-gray-50 p-3 rounded-md">
                  <p className="text-gray-700 whitespace-pre-wrap">{selectedTicket.description}</p>
                </div>
              </div>
              
              <div className="mt-4">
                <h4 className="font-medium text-gray-900 mb-2">Replies</h4>
                <p className="text-gray-600">
                  {selectedTicket.reply_count} replies
                  {selectedTicket.last_reply_at && (
                    <span> • Last reply: {formatDate(selectedTicket.last_reply_at)}</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SupportTickets; 