import React, { useState, useEffect } from 'react';
import { 
  Home, Users, Clock, Calendar, DollarSign, TrendingUp, 
  UserPlus, Settings, BarChart3, FileText, Sun, Moon,
  CheckCircle, XCircle, ArrowUp, ArrowDown, Eye, Plus,
  Bell, Search, Filter, Download
} from 'lucide-react';

const HRMSDashboard = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [darkMode, setDarkMode] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  // Sample data - in real app this would come from GraphQL
  const metrics = {
    totalEmployees: { value: 142, change: 5, positive: true, period: 'vs last month' },
    presentToday: { value: 128, change: 2, positive: true, period: 'vs yesterday' },
    attendanceRate: { value: 90.1, change: 1.2, positive: true, period: 'vs last week' },
    pendingLeaves: { value: 8, change: -10, positive: false, period: 'vs last week' },
    newHires: { value: 5, change: 25, positive: true, period: 'this month' }
  };

  const recentActivity = [
    { id: 1, type: 'checkin', message: 'Clocked in', time: '9:15 AM', user: 'Current User' },
    { id: 2, type: 'leave', message: 'Sarah Johnson: Leave request approved', time: 'Yesterday', user: 'Sarah Johnson' },
    { id: 3, type: 'profile', message: 'Mike Chen: Profile updated', time: '2 days ago', user: 'Mike Chen' },
    { id: 4, type: 'training', message: 'Lisa Wang: Training completed: Safety Protocols', time: '3 days ago', user: 'Lisa Wang' },
    { id: 5, type: 'review', message: 'David Miller: Performance review submitted', time: '1 week ago', user: 'David Miller' }
  ];

  const upcomingEvents = [
    { id: 1, title: "Sarah Johnson's Birthday", date: 'Today', color: 'pink' },
    { id: 2, title: 'Team Meeting', date: 'Tomorrow, 2:00 PM', color: 'green' },
    { id: 3, title: 'Independence Day', date: 'Jul 4, 2024', color: 'blue' },
    { id: 4, title: 'Safety Training', date: 'Next Week', color: 'orange' }
  ];

  const leaveRequests = [
    { id: 1, name: 'John Doe', type: 'Vacation', startDate: '2024-08-15', endDate: '2024-08-20', days: 5 },
    { id: 2, name: 'Jane Smith', type: 'Sick Leave', startDate: '2024-08-18', endDate: '2024-08-19', days: 2 },
    { id: 3, name: 'Bob Wilson', type: 'Personal', startDate: '2024-08-22', endDate: '2024-08-22', days: 1 }
  ];

  const departmentPerformance = [
    { name: 'Engineering', score: 92, change: 5, positive: true },
    { name: 'Sales', score: 88, change: -2, positive: false },
    { name: 'Marketing', score: 90, change: 3, positive: true },
    { name: 'HR', score: 95, change: 1, positive: true }
  ];

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home, active: true },
    { id: 'employees', label: 'Employee Management', icon: Users },
    { id: 'attendance', label: 'Attendance', icon: Clock },
    { id: 'leaves', label: 'Leave Management', icon: Calendar },
    { id: 'payroll', label: 'Payroll', icon: DollarSign },
    { id: 'performance', label: 'Performance', icon: TrendingUp },
    { id: 'recruitment', label: 'Recruitment', icon: UserPlus },
    { id: 'training', label: 'Training & Development', icon: FileText },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const tabs = [
    { id: 'dashboard', label: 'Overview' },
    { id: 'employees', label: 'Employees' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'reports', label: 'Reports' }
  ];

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const MetricCard = ({ title, value, change, positive, period, icon: Icon, suffix = '' }) => (
    <div className="bg-white dark:bg-slate-800 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-slate-700 hover:shadow-md transition-all duration-300">
      <div className="flex items-center space-x-2 mb-2">
        <div className={`p-1.5 rounded-md ${
          positive 
            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400' 
            : 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400'
        }`}>
          <Icon size={16} />
        </div>
        <h3 className="text-xs font-medium text-gray-600 dark:text-gray-300 uppercase tracking-wide">{title}</h3>
      </div>
      <div className="space-y-1">
        <div className="flex items-baseline space-x-1">
          <span className="text-xl font-bold text-gray-900 dark:text-white">{value}{suffix}</span>
          <span className={`flex items-center text-xs font-medium ${
            positive ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'
          }`}>
            {positive ? <ArrowUp size={10} /> : <ArrowDown size={10} />}
            {Math.abs(change)}%
          </span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">{period}</p>
      </div>
    </div>
  );

  const ActivityItem = ({ activity }) => (
    <div className="flex items-start space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors">
      <div className={`w-2 h-2 rounded-full mt-2 ${
        activity.type === 'checkin' ? 'bg-green-500' :
        activity.type === 'leave' ? 'bg-blue-500' :
        activity.type === 'profile' ? 'bg-purple-500' :
        activity.type === 'training' ? 'bg-orange-500' :
        'bg-gray-500'
      }`} />
      <div className="flex-1 min-w-0">
        <p className="text-sm text-gray-900 dark:text-white">{activity.message}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{activity.time}</p>
      </div>
    </div>
  );

  const EventItem = ({ event }) => (
    <div className="flex items-center space-x-3 p-3 hover:bg-gray-50 dark:hover:bg-slate-700/50 rounded-lg transition-colors">
      <div className={`w-3 h-3 rounded-full ${
        event.color === 'pink' ? 'bg-pink-500' :
        event.color === 'green' ? 'bg-green-500' :
        event.color === 'blue' ? 'bg-blue-500' :
        event.color === 'orange' ? 'bg-orange-500' :
        'bg-gray-500'
      }`} />
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900 dark:text-white">{event.title}</p>
        <p className="text-xs text-gray-500 dark:text-gray-400">{event.date}</p>
      </div>
    </div>
  );

  return (
    <div className={`h-screen flex ${darkMode ? 'dark' : ''}`}>
      {/* Sidebar */}
      <div className={`${sidebarCollapsed ? 'w-20' : 'w-80'} bg-slate-900 dark:bg-slate-950 flex flex-col transition-all duration-300`}>
        {/* Sidebar Header */}
        <div className="p-6 border-b border-slate-700">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            {!sidebarCollapsed && (
              <div>
                <h1 className="text-white font-semibold text-lg">Systech HRMS</h1>
                <p className="text-slate-400 text-sm">Human Resources</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-2">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                activeTab === item.id
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              {!sidebarCollapsed && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        {/* System Info */}
        {!sidebarCollapsed && (
          <div className="p-4 border-t border-slate-700">
            <div className="bg-slate-800 rounded-lg p-3 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Version:</span>
                <span className="text-slate-300">6.9.6</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Status:</span>
                <span className="text-green-400">HEALTHY</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-slate-400">Uptime:</span>
                <span className="text-slate-300">1h 33m</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col bg-gray-50 dark:bg-slate-900">
        {/* Header */}
        <header className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors"
              >
                <div className="w-6 h-6 flex flex-col justify-center space-y-1">
                  <div className="h-0.5 bg-gray-600 dark:bg-gray-300"></div>
                  <div className="h-0.5 bg-gray-600 dark:bg-gray-300"></div>
                  <div className="h-0.5 bg-gray-600 dark:bg-gray-300"></div>
                </div>
              </button>
              <div>
                <h1 className="text-xl font-semibold text-gray-900 dark:text-white">Welcome back, Admin!</h1>
                <p className="text-sm text-gray-600 dark:text-gray-300">Here's what's happening in your organization today</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 bg-gray-100 dark:bg-slate-700 border-0 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 dark:text-white"
                />
              </div>

              {/* Theme Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="relative w-16 h-8 bg-gray-200 dark:bg-slate-600 rounded-full p-1 transition-colors duration-300"
              >
                <div className={`absolute w-6 h-6 bg-white dark:bg-slate-300 rounded-full shadow-md transform transition-transform duration-300 flex items-center justify-center ${
                  darkMode ? 'translate-x-8' : 'translate-x-0'
                }`}>
                  {darkMode ? <Moon size={14} className="text-slate-600" /> : <Sun size={14} className="text-amber-500" />}
                </div>
              </button>

              {/* Notifications */}
              <button className="relative p-2 hover:bg-gray-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                <Bell size={20} className="text-gray-600 dark:text-gray-300" />
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">3</span>
              </button>

              {/* User Profile */}
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white font-medium text-sm">AU</span>
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-gray-900 dark:text-white">Admin User</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Administrator</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Tab Navigation */}
        <div className="bg-white dark:bg-slate-800 border-b border-gray-200 dark:border-slate-700">
          <nav className="px-6">
            <div className="flex space-x-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                      : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </nav>
        </div>

        {/* Main Content Area */}
        <main className="flex-1 overflow-auto p-6">
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Metrics Row */}
              <div className="grid grid-cols-5 gap-4">
                <MetricCard
                  title="Total Employees"
                  value={metrics.totalEmployees.value}
                  change={metrics.totalEmployees.change}
                  positive={metrics.totalEmployees.positive}
                  period={metrics.totalEmployees.period}
                  icon={Users}
                />
                <MetricCard
                  title="Present Today"
                  value={metrics.presentToday.value}
                  change={metrics.presentToday.change}
                  positive={metrics.presentToday.positive}
                  period={metrics.presentToday.period}
                  icon={CheckCircle}
                />
                <MetricCard
                  title="Attendance Rate"
                  value={metrics.attendanceRate.value}
                  change={metrics.attendanceRate.change}
                  positive={metrics.attendanceRate.positive}
                  period={metrics.attendanceRate.period}
                  icon={Clock}
                  suffix="%"
                />
                <MetricCard
                  title="Pending Leaves"
                  value={metrics.pendingLeaves.value}
                  change={metrics.pendingLeaves.change}
                  positive={metrics.pendingLeaves.positive}
                  period={metrics.pendingLeaves.period}
                  icon={Calendar}
                />
                <MetricCard
                  title="New Hires"
                  value={metrics.newHires.value}
                  change={metrics.newHires.change}
                  positive={metrics.newHires.positive}
                  period={metrics.newHires.period}
                  icon={UserPlus}
                />
              </div>

              {/* Three Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Quick Actions */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-slate-700">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: 'Clock In/Out', icon: Clock, color: 'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400' },
                      { label: 'Request Leave', icon: Calendar, color: 'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400' },
                      { label: 'View Payslip', icon: DollarSign, color: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400' },
                      { label: 'Update Profile', icon: Users, color: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400' },
                      { label: 'Manage Employees', icon: UserPlus, color: 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400' },
                      { label: 'Approve Leaves', icon: CheckCircle, color: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400' },
                      { label: 'Generate Reports', icon: BarChart3, color: 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400' },
                      { label: 'System Settings', icon: Settings, color: 'bg-gray-100 text-gray-600 dark:bg-gray-900/30 dark:text-gray-400' }
                    ].map((action, index) => (
                      <button
                        key={index}
                        className="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 dark:hover:bg-slate-700/50 transition-colors group"
                      >
                        <div className={`p-3 rounded-lg mb-2 ${action.color} group-hover:scale-110 transition-transform`}>
                          <action.icon size={20} />
                        </div>
                        <span className="text-xs font-medium text-gray-700 dark:text-gray-300 text-center">{action.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Recent Activity</h3>
                      <button className="text-blue-600 dark:text-blue-400 text-sm hover:underline">View all</button>
                    </div>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {recentActivity.map((activity) => (
                      <ActivityItem key={activity.id} activity={activity} />
                    ))}
                  </div>
                </div>

                {/* Upcoming Events */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Upcoming Events</h3>
                      <button className="text-blue-600 dark:text-blue-400 text-sm hover:underline">View calendar</button>
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    {upcomingEvents.map((event) => (
                      <EventItem key={event.id} event={event} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Bottom Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pending Leave Requests */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Pending Leave Requests</h3>
                      <span className="bg-orange-100 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 px-2 py-1 rounded-full text-xs font-medium">
                        {leaveRequests.length} pending
                      </span>
                    </div>
                  </div>
                  <div className="p-6 space-y-4">
                    {leaveRequests.map((request) => (
                      <div key={request.id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-slate-700/50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center">
                              <span className="text-blue-600 dark:text-blue-400 font-medium text-sm">
                                {request.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                            <div>
                              <p className="font-medium text-gray-900 dark:text-white">{request.name}</p>
                              <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                                <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 px-2 py-1 rounded text-xs">
                                  {request.type}
                                </span>
                                <span>{request.startDate} to {request.endDate} ({request.days} days)</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="p-2 text-green-600 hover:bg-green-100 dark:hover:bg-green-900/30 rounded-lg transition-colors">
                            <CheckCircle size={16} />
                          </button>
                          <button className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors">
                            <XCircle size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Department Performance */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700">
                  <div className="p-6 border-b border-gray-200 dark:border-slate-700">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Department Performance</h3>
                  </div>
                  <div className="p-6 space-y-4">
                    {departmentPerformance.map((dept) => (
                      <div key={dept.name} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">{dept.name}</span>
                          <div className="flex items-center space-x-2">
                            <span className={`flex items-center text-sm ${
                              dept.positive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                              {dept.positive ? <ArrowUp size={14} /> : <ArrowDown size={14} />}
                              {dept.change}%
                            </span>
                            <span className="text-sm font-semibold text-gray-900 dark:text-white">{dept.score}%</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-slate-700 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
                            style={{ width: `${dept.score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Other tab content would go here */}
          {activeTab !== 'dashboard' && (
            <div className="flex items-center justify-center h-96">
              <div className="text-center">
                <div className="w-24 h-24 bg-gray-100 dark:bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FileText size={32} className="text-gray-400 dark:text-gray-500" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  {tabs.find(tab => tab.id === activeTab)?.label} Content
                </h3>
                <p className="text-gray-500 dark:text-gray-400">
                  This section will be populated with {activeTab} data via GraphQL queries.
                </p>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="bg-white dark:bg-slate-800 border-t border-gray-200 dark:border-slate-700 px-6 py-3">
          <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
            <div>© 2024 Systech HRMS. All rights reserved.</div>
            <div className="flex items-center space-x-4">
              <span>Last sync: 2 minutes ago</span>
              <div className="flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>System Healthy</span>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
};

export default HRMSDashboard;