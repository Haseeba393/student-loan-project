import { useState, useEffect } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  studentId: string;
  program: string;
  semester: string;
  status: 'active' | 'inactive';
  totalApplications: number;
  totalLoans: number;
  joinDate: string;
  phone?: string;
  cnic?: string;
  address?: string;
  cgpa?: number;
  pendingApplications?: number;
  approvedApplications?: number;
  rejectedApplications?: number;
  totalPaid?: number;
  outstandingBalance?: number;
  recentLoans?: Array<{
    id: string;
    amount: number;
    status: string;
    date: string;
  }>;
}

const Users = () => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    if (isDetailModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isDetailModalOpen]);

  // Sample data - in real app, this would come from API
  const users: User[] = [
    {
      id: 'STU-001',
      name: 'Test Student',
      email: 'test.student@gcuf.edu.pk',
      studentId: 'GCUF-2024-001',
      program: 'BS Computer Science',
      semester: '6',
      status: 'active',
      totalApplications: 4,
      totalLoans: 135000,
      joinDate: '2023-09-01',
      phone: '+92 300 1234567',
      cnic: '35202-1234567-1',
      address: 'GCUF Campus, Faisalabad',
      cgpa: 3.65,
      pendingApplications: 1,
      approvedApplications: 2,
      rejectedApplications: 1,
      totalPaid: 10000,
      outstandingBalance: 125000,
      recentLoans: [
        { id: 'LOAN-001', amount: 50000, status: 'pending', date: '2024-01-15' },
        { id: 'LOAN-002', amount: 75000, status: 'approved', date: '2024-01-10' },
        { id: 'LOAN-004', amount: 60000, status: 'approved', date: '2023-12-20' },
      ],
    },
    {
      id: 'STU-002',
      name: 'Ahmed Ali',
      email: 'ahmed.ali@gcuf.edu.pk',
      studentId: 'GCUF-2024-002',
      program: 'BS Software Engineering',
      semester: '4',
      status: 'active',
      totalApplications: 2,
      totalLoans: 65000,
      joinDate: '2023-10-15',
      phone: '+92 301 2345678',
      cnic: '35202-2345678-2',
      address: 'Faisalabad',
      cgpa: 3.45,
      pendingApplications: 0,
      approvedApplications: 1,
      rejectedApplications: 1,
      totalPaid: 5000,
      outstandingBalance: 60000,
      recentLoans: [
        { id: 'LOAN-005', amount: 65000, status: 'approved', date: '2024-01-08' },
      ],
    },
    {
      id: 'STU-003',
      name: 'Fatima Khan',
      email: 'fatima.khan@gcuf.edu.pk',
      studentId: 'GCUF-2024-003',
      program: 'BS Data Science',
      semester: '5',
      status: 'active',
      totalApplications: 1,
      totalLoans: 50000,
      joinDate: '2023-11-20',
      phone: '+92 302 3456789',
      cnic: '35202-3456789-3',
      address: 'Faisalabad',
      cgpa: 3.82,
      pendingApplications: 0,
      approvedApplications: 1,
      rejectedApplications: 0,
      totalPaid: 0,
      outstandingBalance: 50000,
      recentLoans: [
        { id: 'LOAN-006', amount: 50000, status: 'approved', date: '2024-01-12' },
      ],
    },
  ];

  const handleUserClick = (user: User) => {
    setSelectedUser(user);
    setIsDetailModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDetailModalOpen(false);
    setSelectedUser(null);
  };

  const getStatusBadge = (status: string) => {
    if (status === 'active') {
      return 'bg-secondary-100 text-secondary-700';
    }
    return 'bg-gray-100 text-gray-700';
  };

  const getLoanStatusBadge = (status: string) => {
    switch (status) {
      case 'approved':
        return 'bg-secondary-100 text-secondary-700';
      case 'rejected':
        return 'bg-red-100 text-red-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Users</h1>
        <p className="text-gray-600 mt-1">Manage all registered students</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Total Users</div>
          <div className="text-3xl font-bold text-gray-900">{users.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Active Users</div>
          <div className="text-3xl font-bold text-secondary-600">{users.filter(u => u.status === 'active').length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Total Loans</div>
          <div className="text-3xl font-bold text-primary-600">PKR {users.reduce((sum, u) => sum + u.totalLoans, 0).toLocaleString()}</div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Program</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applications</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Loans</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {users.map((user) => (
                <tr
                  key={user.id}
                  onClick={() => handleUserClick(user)}
                  className="hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{user.name}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                      <div className="text-xs text-gray-400">{user.studentId}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{user.program}</div>
                    <div className="text-xs text-gray-500">Semester {user.semester}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{user.totalApplications}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">PKR {user.totalLoans.toLocaleString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(user.status)}`}>
                      {user.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleUserClick(user)}
                      className="text-primary-600 hover:text-primary-700 mr-4"
                    >
                      View
                    </button>
                    <button className="text-gray-600 hover:text-gray-700">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {isDetailModalOpen && selectedUser && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in overflow-y-auto"
          onClick={(e) => e.target === e.currentTarget && handleCloseModal()}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-8 animate-slide-up max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedUser.name}</h2>
                <div className="flex items-center gap-3 mt-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(selectedUser.status)}`}>
                    {selectedUser.status.toUpperCase()}
                  </span>
                  <span className="text-sm text-gray-500">{selectedUser.studentId}</span>
                </div>
              </div>
              <button
                onClick={handleCloseModal}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200 rounded-lg hover:bg-gray-100"
                aria-label="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* User Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-primary-50 rounded-lg p-4 border border-primary-200">
                  <div className="text-xs text-primary-700 mb-1">Total Applications</div>
                  <div className="text-2xl font-bold text-primary-900">{selectedUser.totalApplications}</div>
                </div>
                <div className="bg-secondary-50 rounded-lg p-4 border border-secondary-200">
                  <div className="text-xs text-secondary-700 mb-1">Total Loans</div>
                  <div className="text-2xl font-bold text-secondary-900">PKR {selectedUser.totalLoans.toLocaleString()}</div>
                </div>
                <div className="bg-primary-50 rounded-lg p-4 border border-primary-200">
                  <div className="text-xs text-primary-700 mb-1">Total Paid</div>
                  <div className="text-2xl font-bold text-primary-900">PKR {(selectedUser.totalPaid || 0).toLocaleString()}</div>
                </div>
                <div className="bg-accent-50 rounded-lg p-4 border border-accent-200">
                  <div className="text-xs text-accent-700 mb-1">Outstanding</div>
                  <div className="text-2xl font-bold text-accent-900">PKR {(selectedUser.outstandingBalance || selectedUser.totalLoans).toLocaleString()}</div>
                </div>
              </div>

              {/* Application Stats */}
              {selectedUser.pendingApplications !== undefined && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-gray-700 mb-3">Application Status Breakdown</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-yellow-600">{selectedUser.pendingApplications || 0}</div>
                      <div className="text-xs text-gray-600 mt-1">Pending</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-secondary-600">{selectedUser.approvedApplications || 0}</div>
                      <div className="text-xs text-gray-600 mt-1">Approved</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{selectedUser.rejectedApplications || 0}</div>
                      <div className="text-xs text-gray-600 mt-1">Rejected</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Personal Information */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                    <p className="text-gray-900">{selectedUser.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Student ID</label>
                    <p className="text-gray-900">{selectedUser.studentId}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email Address</label>
                    <p className="text-gray-900">{selectedUser.email}</p>
                  </div>
                  {selectedUser.phone && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Phone Number</label>
                      <p className="text-gray-900">{selectedUser.phone}</p>
                    </div>
                  )}
                  {selectedUser.cnic && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">CNIC</label>
                      <p className="text-gray-900">{selectedUser.cnic}</p>
                    </div>
                  )}
                  {selectedUser.address && (
                    <div className="md:col-span-2">
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Address</label>
                      <p className="text-gray-900">{selectedUser.address}</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Academic Information */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Academic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Program</label>
                    <p className="text-gray-900">{selectedUser.program}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Semester</label>
                    <p className="text-gray-900">Semester {selectedUser.semester}</p>
                  </div>
                  {selectedUser.cgpa !== undefined && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">CGPA</label>
                      <p className="text-gray-900 font-semibold">{selectedUser.cgpa}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Member Since</label>
                    <p className="text-gray-900">{new Date(selectedUser.joinDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                </div>
              </div>

              {/* Recent Loan Applications */}
              {selectedUser.recentLoans && selectedUser.recentLoans.length > 0 && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Loan Applications</h3>
                  <div className="space-y-3">
                    {selectedUser.recentLoans.map((loan, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center">
                            <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                          </div>
                          <div>
                            <div className="flex items-center gap-3">
                              <p className="text-sm font-semibold text-gray-900">{loan.id}</p>
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getLoanStatusBadge(loan.status)}`}>
                                {loan.status.toUpperCase()}
                              </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-1">
                              PKR {loan.amount.toLocaleString()} • {new Date(loan.date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="border-t border-gray-200 pt-6 flex gap-4">
                <button className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Edit Profile
                </button>
                <button className="flex-1 px-6 py-3 bg-secondary-600 text-white rounded-lg font-semibold hover:bg-secondary-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  View All Applications
                </button>
                <button className="flex-1 px-6 py-3 bg-accent-600 text-white rounded-lg font-semibold hover:bg-accent-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  View Transactions
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Users;
