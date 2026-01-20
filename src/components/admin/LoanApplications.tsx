import { useState, useEffect } from 'react';
import api from '../../services/api';

interface LoanDocument {
  name: string;
  type: string;
  size?: string;
  uploadedDate?: string;
  url?: string;
}

interface LoanApplication {
  id: string;
  numericId?: number; // Store numeric ID for API calls
  studentName: string;
  studentEmail: string;
  studentId: string;
  program: string;
  semester: string;
  amount: number;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  reviewedDate?: string;
  reviewedBy?: string;
  remarks?: string;
  rejectionReason?: string;
  loanType?: string;
  repaymentTerm?: number;
  interestRate?: number;
  requestedFor?: string;
  documents?: LoanDocument[];
  transaction?: {
    id: number;
    transaction_id: string;
    status: 'pending' | 'completed' | 'failed';
    created_at: string;
  } | null;
}

const LoanApplications = () => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedApplication, setSelectedApplication] = useState<LoanApplication | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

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

  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adminNotes, setAdminNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDispatching, setIsDispatching] = useState(false);

  // Transform backend data to frontend format
  const transformApplication = (app: any): LoanApplication => {
    return {
      id: app.application_id || String(app.id),
      numericId: app.id, // Store numeric ID for API calls
      studentName: app.user?.name || 'N/A',
      studentEmail: app.user?.email || 'N/A',
      studentId: app.user?.student_id || 'N/A',
      program: app.user?.program || 'N/A',
      semester: app.user?.semester || 'N/A',
      amount: app.amount,
      purpose: app.purpose,
      status: app.status,
      appliedDate: app.submitted_at ? new Date(app.submitted_at).toISOString().split('T')[0] : app.created_at ? new Date(app.created_at).toISOString().split('T')[0] : '',
      reviewedDate: app.reviewed_at ? new Date(app.reviewed_at).toISOString().split('T')[0] : undefined,
      reviewedBy: app.reviewed_by_name || undefined,
      remarks: app.admin_notes || undefined,
      rejectionReason: app.rejection_reason || undefined,
      loanType: app.loan_type || 'General Purpose Loan',
      repaymentTerm: app.repayment_term || 24,
      interestRate: app.interest_rate || 5.5,
      requestedFor: app.requested_for || undefined,
      documents: (app.documents || []).map((doc: any) => ({
        name: doc.name,
        type: doc.type || 'pdf',
        size: doc.size,
        uploadedDate: doc.uploaded_at ? new Date(doc.uploaded_at).toISOString().split('T')[0] : undefined,
        url: doc.file_path,
      })),
      transaction: app.transaction ? {
        id: app.transaction.id,
        transaction_id: app.transaction.transaction_id,
        status: app.transaction.status,
        created_at: app.transaction.created_at,
      } : null,
    };
  };

  // Fetch applications from API
  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const status = filterStatus === 'all' ? undefined : filterStatus;
      const response = await api.getAllApplications(status);
      if (response.success && response.data) {
        const transformed = Array.isArray(response.data) 
          ? response.data.map(transformApplication)
          : [];
        setApplications(transformed);
      } else {
        setError(response.error || 'Failed to fetch applications');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching applications');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, [filterStatus]);

  const handleApplicationClick = (app: LoanApplication) => {
    setSelectedApplication(app);
    setIsDetailModalOpen(true);
    setRejectionReason('');
    setAdminNotes('');
  };

  const handleCloseModal = () => {
    setIsDetailModalOpen(false);
    setSelectedApplication(null);
    setRejectionReason('');
    setAdminNotes('');
  };

  const handleStatusChange = async (applicationId: string, newStatus: string) => {
    if (newStatus === 'rejected' && !rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // Find the application to get its numeric ID
      const app = applications.find(a => a.id === applicationId);
      if (!app || !app.numericId) {
        setError('Application not found or invalid ID');
        return;
      }

      let response;
      if (newStatus === 'approved') {
        response = await api.approveApplication(app.numericId, adminNotes || undefined);
      } else {
        response = await api.rejectApplication(app.numericId, rejectionReason, adminNotes || undefined);
      }

      if (response.success) {
        // Refresh applications list
        await fetchApplications();
        handleCloseModal();
        setAdminNotes('');
        setRejectionReason('');
        alert(`Application ${applicationId} ${newStatus === 'approved' ? 'approved' : 'rejected'} successfully!`);
      } else {
        setError(response.error || `Failed to ${newStatus === 'approved' ? 'approve' : 'reject'} application`);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while processing the application');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDispatch = async (applicationId: string) => {
    if (!confirm('Are you sure you want to dispatch this loan amount? This will create a transaction.')) {
      return;
    }

    setIsDispatching(true);
    setError(null);

    try {
      const app = applications.find(a => a.id === applicationId);
      if (!app || !app.numericId) {
        setError('Application not found or invalid ID');
        return;
      }

      const response = await api.dispatchLoan(app.numericId);

      if (response.success) {
        // Refresh applications list
        await fetchApplications();
        alert(`Loan amount of PKR ${app.amount.toLocaleString()} dispatched successfully! Transaction created.`);
      } else {
        setError(response.error || 'Failed to dispatch loan amount');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while dispatching the loan');
    } finally {
      setIsDispatching(false);
    }
  };

  const handleViewDocument = (document: LoanDocument) => {
    const previewWindow = window.open('', '_blank');
    if (previewWindow && previewWindow.document) {
      previewWindow.document.write(`
        <html>
          <head>
            <title>${document.name} - Document Preview</title>
            <style>
              body { 
                font-family: Arial, sans-serif; 
                padding: 40px; 
                background: #f5f5f5; 
                display: flex;
                justify-content: center;
                align-items: center;
                min-height: 100vh;
                margin: 0;
              }
              .preview-container {
                background: white;
                padding: 40px;
                border-radius: 10px;
                box-shadow: 0 4px 6px rgba(0,0,0,0.1);
                text-align: center;
                max-width: 600px;
              }
              .icon {
                font-size: 64px;
                margin-bottom: 20px;
              }
              h1 { color: #333; margin-bottom: 10px; }
              .file-info {
                color: #666;
                margin: 20px 0;
                padding: 20px;
                background: #f9f9f9;
                border-radius: 5px;
              }
              .file-info p { margin: 5px 0; }
              button {
                background: #19739b;
                color: white;
                border: none;
                padding: 12px 24px;
                border-radius: 5px;
                cursor: pointer;
                font-size: 16px;
                margin-top: 20px;
              }
              button:hover { background: #145c7c; }
            </style>
          </head>
          <body>
            <div class="preview-container">
              <div class="icon">📄</div>
              <h1>${document.name}</h1>
              <div class="file-info">
                <p><strong>File Type:</strong> ${document.type.toUpperCase()}</p>
                <p><strong>File Size:</strong> ${document.size || 'N/A'}</p>
                <p><strong>Uploaded:</strong> ${document.uploadedDate ? new Date(document.uploadedDate).toLocaleDateString() : 'N/A'}</p>
              </div>
              <p style="color: #888; margin-top: 20px;">
                This is a document preview. In a production environment, this would display the actual document.
              </p>
              <button onclick="window.close()">Close Preview</button>
            </div>
          </body>
        </html>
      `);
    }
  };

  const handleDownloadDocument = (document: LoanDocument) => {
    if (!selectedApplication) return;

    const fileContent = `
GCUF Student Loan Application Document
======================================

Document Name: ${document.name}
Loan Application: ${selectedApplication.id}
Student: ${selectedApplication.studentName}
Student ID: ${selectedApplication.studentId}
Student Email: ${selectedApplication.studentEmail}

File Information:
- Type: ${document.type.toUpperCase()}
- Size: ${document.size || 'N/A'}
- Uploaded: ${document.uploadedDate ? new Date(document.uploadedDate).toLocaleDateString() : 'N/A'}

This document was submitted as part of the loan application process.

Generated on: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

GCUF Student Loan Program
    `.trim();

    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${document.name.replace(/\s+/g, '-').toLowerCase()}.${document.type}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (status: string) => {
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

  const filteredApplications = filterStatus === 'all'
    ? applications
    : applications.filter(app => app.status === filterStatus);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Loan Applications</h1>
          <p className="text-gray-600 mt-1">Review and manage all loan applications</p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Loan Applications</h1>
        <p className="text-gray-600 mt-1">Review and manage all loan applications</p>
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-500" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <div className="ml-auto pl-3">
              <button
                onClick={() => setError(null)}
                className="inline-flex text-red-700 hover:text-red-900"
              >
                <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            filterStatus === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilterStatus('pending')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            filterStatus === 'pending'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilterStatus('approved')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            filterStatus === 'approved'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setFilterStatus('rejected')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            filterStatus === 'rejected'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
          }`}
        >
          Rejected
        </button>
      </div>

      {/* Applications Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Application ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Purpose</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Applied Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredApplications.map((app) => (
                <tr key={app.id} className="hover:bg-gray-50 transition-colors duration-200 cursor-pointer" onClick={() => handleApplicationClick(app)}>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{app.id}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{app.studentName}</div>
                      <div className="text-xs text-gray-500">{app.studentEmail}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-gray-900">PKR {app.amount.toLocaleString()}</td>
                  <td className="px-6 py-4 text-sm text-gray-900 max-w-xs truncate">{app.purpose}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(app.status)}`}>
                      {app.status.toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(app.appliedDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleApplicationClick(app)}
                      className="text-primary-600 hover:text-primary-700 mr-3"
                    >
                      View
                    </button>
                    {app.status === 'pending' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedApplication(app);
                          setIsDetailModalOpen(true);
                        }}
                        className="text-secondary-600 hover:text-secondary-700 mr-3"
                      >
                        Review
                      </button>
                    )}
                    {app.status === 'approved' && !app.transaction && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDispatch(app.id);
                        }}
                        disabled={isDispatching}
                        className="text-green-600 hover:text-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isDispatching ? 'Dispatching...' : 'Dispatch'}
                      </button>
                    )}
                    {app.status === 'approved' && app.transaction && (
                      <span className="text-green-600 text-xs font-medium">
                        Dispatched
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {isDetailModalOpen && selectedApplication && (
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
                <h2 className="text-2xl font-bold text-gray-900">{selectedApplication.id}</h2>
                <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(selectedApplication.status)}`}>
                  {selectedApplication.status.toUpperCase()}
                </span>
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
              {/* Rejection Reason Alert */}
              {selectedApplication.status === 'rejected' && selectedApplication.rejectionReason && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                  <div className="flex items-start">
                    <svg className="w-6 h-6 text-red-500 mr-3 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                      <h3 className="text-lg font-semibold text-red-800 mb-2">Application Rejected</h3>
                      <p className="text-red-700 leading-relaxed">{selectedApplication.rejectionReason}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Application Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Loan Type</label>
                  <p className="text-gray-900">{selectedApplication.loanType || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Loan Amount</label>
                  <p className="text-gray-900 font-semibold text-lg">PKR {selectedApplication.amount.toLocaleString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Purpose</label>
                  <p className="text-gray-900">{selectedApplication.purpose}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Requested For</label>
                  <p className="text-gray-900">{selectedApplication.requestedFor || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Interest Rate</label>
                  <p className="text-gray-900">{selectedApplication.interestRate ? `${selectedApplication.interestRate}%` : 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Repayment Term</label>
                  <p className="text-gray-900">{selectedApplication.repaymentTerm ? `${selectedApplication.repaymentTerm} months` : 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Applied Date</label>
                  <p className="text-gray-900">{new Date(selectedApplication.appliedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                {selectedApplication.reviewedDate && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Reviewed Date</label>
                    <p className="text-gray-900">{new Date(selectedApplication.reviewedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                )}
                {selectedApplication.reviewedBy && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Reviewed By</label>
                    <p className="text-gray-900">{selectedApplication.reviewedBy}</p>
                  </div>
                )}
              </div>

              {/* Student Information */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Student Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Student Name</label>
                    <p className="text-gray-900">{selectedApplication.studentName}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Student ID</label>
                    <p className="text-gray-900">{selectedApplication.studentId}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                    <p className="text-gray-900">{selectedApplication.studentEmail}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Program</label>
                    <p className="text-gray-900">{selectedApplication.program}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Semester</label>
                    <p className="text-gray-900">{selectedApplication.semester}</p>
                  </div>
                </div>
              </div>

              {/* Documents */}
              {selectedApplication.documents && selectedApplication.documents.length > 0 && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Submitted Documents</h3>
                  <div className="space-y-3">
                    {selectedApplication.documents.map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors duration-200">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="flex-shrink-0 w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center">
                            {doc.type === 'pdf' ? (
                              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                              </svg>
                            ) : (
                              <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-gray-900 font-medium truncate">{doc.name}</p>
                            <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                              <span className="uppercase">{doc.type}</span>
                              {doc.size && <span>• {doc.size}</span>}
                              {doc.uploadedDate && (
                                <span>• Uploaded {new Date(doc.uploadedDate).toLocaleDateString()}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={() => handleViewDocument(doc)}
                            className="px-4 py-2 bg-primary-600 text-white rounded-lg text-sm font-medium hover:bg-primary-700 transition-colors duration-200 flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            View
                          </button>
                          <button
                            onClick={() => handleDownloadDocument(doc)}
                            className="px-4 py-2 bg-secondary-600 text-white rounded-lg text-sm font-medium hover:bg-secondary-700 transition-colors duration-200 flex items-center gap-2"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            Download
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Remarks */}
              {selectedApplication.remarks && selectedApplication.status !== 'rejected' && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Remarks</h3>
                  <p className="text-gray-700 bg-gray-50 p-4 rounded-lg">{selectedApplication.remarks}</p>
                </div>
              )}

              {/* Dispatch Button for Approved Applications */}
              {selectedApplication.status === 'approved' && !selectedApplication.transaction && (
                <div className="border-t border-gray-200 pt-6">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h3 className="text-lg font-semibold text-green-800">Application Approved</h3>
                    </div>
                    <p className="text-sm text-green-700 mb-4">
                      This application has been approved. You can now dispatch the loan amount to create a transaction.
                    </p>
                    <button
                      onClick={() => handleDispatch(selectedApplication.id)}
                      disabled={isDispatching}
                      className="w-full px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {isDispatching ? (
                        <>
                          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Dispatching...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                          Dispatch Amount (PKR {selectedApplication.amount.toLocaleString()})
                        </>
                      )}
                    </button>
                    {error && (
                      <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-3 rounded">
                        <p className="text-sm text-red-700">{error}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Transaction Already Exists Message */}
              {selectedApplication.status === 'approved' && selectedApplication.transaction && (
                <div className="border-t border-gray-200 pt-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <h3 className="text-lg font-semibold text-blue-800">Amount Already Dispatched</h3>
                    </div>
                    <div className="text-sm text-blue-700 space-y-1">
                      <p>
                        This loan amount has already been dispatched and a transaction has been created.
                      </p>
                      <p className="font-medium">
                        Transaction ID: <span className="font-mono">{selectedApplication.transaction.transaction_id}</span>
                      </p>
                      <p>
                        Status: <span className="font-medium capitalize">{selectedApplication.transaction.status}</span>
                      </p>
                      {selectedApplication.transaction.created_at && (
                        <p>
                          Dispatched on: {new Date(selectedApplication.transaction.created_at).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Admin Actions */}
              {selectedApplication.status === 'pending' && (
                <div className="border-t border-gray-200 pt-6 space-y-4">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Actions</h3>
                  
                  {/* Admin Notes */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Admin Notes (Optional)
                    </label>
                    <textarea
                      value={adminNotes}
                      onChange={(e) => setAdminNotes(e.target.value)}
                      rows={3}
                      placeholder="Enter any additional notes or remarks..."
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                    />
                  </div>

                  {/* Rejection Reason */}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Rejection Reason (Required if rejecting)
                    </label>
                    <textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      rows={3}
                      placeholder="Enter reason for rejection..."
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                    />
                  </div>

                  {/* Error Message */}
                  {error && (
                    <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                      <p className="text-sm text-red-700">{error}</p>
                    </div>
                  )}

                  <div className="flex gap-4">
                    <button
                      onClick={() => handleStatusChange(selectedApplication.id, 'approved')}
                      disabled={isProcessing}
                      className="flex-1 px-6 py-3 bg-secondary-600 text-white rounded-lg font-semibold hover:bg-secondary-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {isProcessing ? (
                        <>
                          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                          Approve Application
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => handleStatusChange(selectedApplication.id, 'rejected')}
                      disabled={isProcessing}
                      className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                    >
                      {isProcessing ? (
                        <>
                          <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                          </svg>
                          Processing...
                        </>
                      ) : (
                        <>
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                          </svg>
                          Reject Application
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanApplications;
