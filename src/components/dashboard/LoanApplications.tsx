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
  amount: number;
  purpose: string;
  status: 'pending' | 'approved' | 'rejected';
  appliedDate: string;
  reviewedDate?: string;
  remarks?: string;
  rejectionReason?: string;
  documents?: LoanDocument[];
  requestedFor?: string;
  loanType?: string;
  repaymentTerm?: number;
  interestRate?: number;
  reviewedBy?: string;
  studentName?: string;
  studentId?: string;
  program?: string;
  semester?: string;
}

interface LoanApplicationFormData {
  loanType: string;
  amount: string;
  purpose: string;
  requestedFor: string;
  documents: File[];
  selectedDocumentNames: string[];
}

const LoanApplications = () => {
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');
  const [selectedApplication, setSelectedApplication] = useState<LoanApplication | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState<{ [key: string]: string }>({});
  
  const [formData, setFormData] = useState<LoanApplicationFormData>({
    loanType: '',
    amount: '',
    purpose: '',
    requestedFor: '',
    documents: [],
    selectedDocumentNames: [],
  });

  const [applications, setApplications] = useState<LoanApplication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Transform backend data to frontend format
  const transformApplication = (app: any): LoanApplication => {
    return {
      id: app.application_id || String(app.id),
      amount: app.amount,
      purpose: app.purpose,
      status: app.status,
      appliedDate: app.submitted_at ? new Date(app.submitted_at).toISOString().split('T')[0] : app.created_at ? new Date(app.created_at).toISOString().split('T')[0] : '',
      reviewedDate: app.reviewed_at ? new Date(app.reviewed_at).toISOString().split('T')[0] : undefined,
      remarks: app.admin_notes || undefined,
      rejectionReason: app.rejection_reason || undefined,
      reviewedBy: app.reviewed_by_name || undefined,
      loanType: app.loan_type || 'General Purpose Loan',
      repaymentTerm: app.repayment_term || 24,
      interestRate: app.interest_rate || 5.5,
      studentName: app.user?.name || 'N/A',
      studentId: app.user?.student_id || 'N/A',
      program: app.user?.program || 'N/A',
      semester: app.user?.semester || 'N/A',
      documents: (app.documents || []).map((doc: any) => ({
        name: doc.name,
        type: doc.type || 'pdf',
        size: doc.size,
        uploadedDate: doc.uploaded_at ? new Date(doc.uploaded_at).toISOString().split('T')[0] : undefined,
        url: doc.file_path,
      })),
      requestedFor: app.requested_for || undefined,
    };
  };

  // Fetch applications from API
  const fetchApplications = async () => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await api.getMyApplications();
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
  }, []);

  useEffect(() => {
    if (isDetailModalOpen || isFormModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isDetailModalOpen, isFormModalOpen]);

  const documentOptions = [
    'Student ID Card',
    'Fee Challan',
    'CNIC Copy',
    'Income Statement',
    'Guarantor Form',
    'Bank Statement',
    'Academic Transcript',
  ];

  const loanTypes = [
    'Tuition Fee Loan',
    'Semester Fee Loan',
    'Hostel Fee Loan',
    'Books & Supplies Loan',
    'General Purpose Loan',
  ];

  const handleApplicationClick = (app: LoanApplication) => {
    setSelectedApplication(app);
    setIsDetailModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDetailModalOpen(false);
    setSelectedApplication(null);
  };

  const handleOpenForm = () => {
    setIsFormModalOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormModalOpen(false);
    setFormData({
      loanType: '',
      amount: '',
      purpose: '',
      requestedFor: '',
      documents: [],
      selectedDocumentNames: [],
    });
    setFormErrors({});
  };

  const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleDocumentCheckboxChange = (docName: string, checked: boolean) => {
    setFormData((prev) => {
      if (checked) {
        return {
          ...prev,
          selectedDocumentNames: [...prev.selectedDocumentNames, docName],
        };
      } else {
        return {
          ...prev,
          selectedDocumentNames: prev.selectedDocumentNames.filter((name) => name !== docName),
        };
      }
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setFormData((prev) => ({
        ...prev,
        documents: [...prev.documents, ...files],
      }));
    }
  };

  const removeFile = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index),
    }));
  };

  const validateForm = (): boolean => {
    const errors: { [key: string]: string } = {};

    if (!formData.loanType) {
      errors.loanType = 'Please select a loan type';
    }

    if (!formData.amount) {
      errors.amount = 'Please enter loan amount';
    } else if (isNaN(Number(formData.amount)) || Number(formData.amount) <= 0) {
      errors.amount = 'Please enter a valid amount';
    }

    if (!formData.purpose) {
      errors.purpose = 'Please enter loan purpose';
    } else if (formData.purpose.length < 10) {
      errors.purpose = 'Please provide a more detailed purpose (at least 10 characters)';
    }

    if (!formData.requestedFor) {
      errors.requestedFor = 'Please enter requested period/semester';
    }

    if (formData.selectedDocumentNames.length === 0) {
      errors.documents = 'Please select at least one document type';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // Convert uploaded files to document format for API
      const documents = formData.selectedDocumentNames.map((name, index) => {
        const file = formData.documents[index];
        return {
          name,
          type: file ? file.name.split('.').pop() || 'pdf' : 'pdf',
          size: file ? `${(file.size / 1024).toFixed(0)} KB` : undefined,
          file_path: file ? file.name : undefined, // In a real app, this would be the uploaded file path
        };
      });

      // Submit to API
      const response = await api.createLoanApplication({
        amount: Number(formData.amount),
        purpose: `${formData.loanType}: ${formData.purpose}. Requested for: ${formData.requestedFor}`,
        documents: documents.length > 0 ? documents : undefined,
      });

      if (response.success) {
        // Refresh applications list
        await fetchApplications();
        handleCloseForm();
        alert('Loan application submitted successfully!');
      } else {
        setError(response.error || 'Failed to submit application');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while submitting the application');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleViewDocument = (doc: LoanDocument) => {
    // In a real application, this would open the document URL
    // For demo purposes, we'll simulate viewing by opening a new tab with a preview
    const previewWindow = window.open('', '_blank');
    if (previewWindow && previewWindow.document) {
      previewWindow.document.write(`
        <html>
          <head>
            <title>${doc.name} - Document Preview</title>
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
              <h1>${doc.name}</h1>
              <div class="file-info">
                <p><strong>File Type:</strong> ${doc.type.toUpperCase()}</p>
                <p><strong>File Size:</strong> ${doc.size || 'N/A'}</p>
                <p><strong>Uploaded:</strong> ${doc.uploadedDate ? new Date(doc.uploadedDate).toLocaleDateString() : 'N/A'}</p>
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

  const handleDownloadDocument = (doc: LoanDocument) => {
    // In a real application, this would download from the document URL
    // For demo purposes, we'll simulate downloading by creating a blob
    const fileContent = `
GCUF Student Loan Application Document
======================================

Document Name: ${doc.name}
Loan Application: ${selectedApplication?.id}
Student: ${selectedApplication?.studentName || 'N/A'}
Student ID: ${selectedApplication?.studentId || 'N/A'}

File Information:
- Type: ${doc.type.toUpperCase()}
- Size: ${doc.size || 'N/A'}
- Uploaded: ${doc.uploadedDate ? new Date(doc.uploadedDate).toLocaleDateString() : 'N/A'}

This document was submitted as part of the loan application process.

Generated on: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

GCUF Student Loan Program
    `.trim();

    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.name.replace(/\s+/g, '-').toLowerCase()}.${doc.type}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const filteredApplications = filterStatus === 'all'
    ? applications
    : applications.filter(app => app.status === filterStatus);

  const getStatusBadge = (status: string) => {
    const baseClasses = 'px-3 py-1 rounded-full text-xs font-semibold';
    switch (status) {
      case 'approved':
        return `${baseClasses} bg-secondary-100 text-secondary-700`;
      case 'rejected':
        return `${baseClasses} bg-red-100 text-red-700`;
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-700`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-700`;
    }
  };

  const stats = {
    total: applications.length,
    pending: applications.filter(app => app.status === 'pending').length,
    approved: applications.filter(app => app.status === 'approved').length,
    rejected: applications.filter(app => app.status === 'rejected').length,
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Loan Applications</h1>
          <p className="text-gray-600 mt-1">Track the status of your loan applications</p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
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

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Total Applications</div>
          <div className="text-3xl font-bold text-gray-900">{stats.total}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Pending</div>
          <div className="text-3xl font-bold text-yellow-600">{stats.pending}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Approved</div>
          <div className="text-3xl font-bold text-secondary-600">{stats.approved}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Rejected</div>
          <div className="text-3xl font-bold text-red-600">{stats.rejected}</div>
        </div>
      </div>

      {/* Apply for Loan Button and Filter Buttons */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          onClick={handleOpenForm}
          className="px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Apply for Loan
        </button>
        <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilterStatus('all')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            filterStatus === 'all'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilterStatus('pending')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            filterStatus === 'pending'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
          }`}
        >
          Pending
        </button>
        <button
          onClick={() => setFilterStatus('approved')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            filterStatus === 'approved'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
          }`}
        >
          Approved
        </button>
        <button
          onClick={() => setFilterStatus('rejected')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors duration-200 ${
            filterStatus === 'rejected'
              ? 'bg-primary-600 text-white'
              : 'bg-white text-gray-700 hover:bg-gray-50 border border-gray-300'
          }`}
        >
          Rejected
        </button>
        </div>
      </div>

      {/* Applications List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {filteredApplications.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No applications found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {filterStatus === 'all' ? 'Get started by applying for a loan.' : `No ${filterStatus} applications.`}
            </p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredApplications.map((app) => (
              <div
                key={app.id}
                onClick={() => handleApplicationClick(app)}
                className="p-6 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">{app.id}</h3>
                      <span className={getStatusBadge(app.status)}>{app.status.toUpperCase()}</span>
                    </div>
                    <p className="text-gray-600 mb-2">{app.purpose}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>Amount: <span className="font-semibold text-gray-900">PKR {app.amount.toLocaleString()}</span></span>
                      <span>Applied: {new Date(app.appliedDate).toLocaleDateString()}</span>
                      {app.reviewedDate && (
                        <span>Reviewed: {new Date(app.reviewedDate).toLocaleDateString()}</span>
                      )}
                    </div>
                    {app.remarks && app.status !== 'rejected' && (
                      <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm text-gray-700">
                          <span className="font-semibold">Remarks:</span> {app.remarks}
                        </p>
                      </div>
                    )}
                    {app.status === 'rejected' && app.rejectionReason && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-sm text-red-700">
                          <span className="font-semibold">Rejection Reason:</span> {app.rejectionReason}
                        </p>
                      </div>
                    )}
                  </div>
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Modal */}
      {isDetailModalOpen && selectedApplication && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in overflow-y-auto"
          onClick={(e) => e.target === e.currentTarget && handleCloseModal()}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8 animate-slide-up max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{selectedApplication.id}</h2>
                <span className={getStatusBadge(selectedApplication.status)}>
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
              {/* Status Alert for Rejected */}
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
                    <p className="text-gray-900">{selectedApplication.studentName || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Student ID</label>
                    <p className="text-gray-900">{selectedApplication.studentId || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Program</label>
                    <p className="text-gray-900">{selectedApplication.program || 'N/A'}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Semester</label>
                    <p className="text-gray-900">{selectedApplication.semester || 'N/A'}</p>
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
                            title="View Document"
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
                            title="Download Document"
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
            </div>
          </div>
        </div>
      )}

      {/* Loan Application Form Modal */}
      {isFormModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-fade-in overflow-y-auto"
          onClick={(e) => e.target === e.currentTarget && handleCloseForm()}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-8 animate-slide-up max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Apply for Loan</h2>
              <button
                onClick={handleCloseForm}
                className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200 rounded-lg hover:bg-gray-100"
                aria-label="Close"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleFormSubmit} className="p-6 space-y-6">
              {/* Loan Type */}
              <div>
                <label htmlFor="loanType" className="block text-sm font-semibold text-gray-700 mb-2">
                  Loan Type <span className="text-red-500">*</span>
                </label>
                <select
                  id="loanType"
                  name="loanType"
                  value={formData.loanType}
                  onChange={handleFormChange}
                  required
                  className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                    formErrors.loanType
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-primary-500'
                  } focus:ring-2 focus:border-transparent`}
                >
                  <option value="">Select Loan Type</option>
                  {loanTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                {formErrors.loanType && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.loanType}</p>
                )}
              </div>

              {/* Amount */}
              <div>
                <label htmlFor="amount" className="block text-sm font-semibold text-gray-700 mb-2">
                  Loan Amount (PKR) <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  id="amount"
                  name="amount"
                  value={formData.amount}
                  onChange={handleFormChange}
                  required
                  min="1000"
                  step="1000"
                  placeholder="e.g., 50000"
                  className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                    formErrors.amount
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-primary-500'
                  } focus:ring-2 focus:border-transparent`}
                />
                {formErrors.amount && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.amount}</p>
                )}
              </div>

              {/* Purpose */}
              <div>
                <label htmlFor="purpose" className="block text-sm font-semibold text-gray-700 mb-2">
                  Purpose <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="purpose"
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleFormChange}
                  required
                  rows={4}
                  placeholder="Describe the purpose of the loan in detail..."
                  className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 resize-none ${
                    formErrors.purpose
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-primary-500'
                  } focus:ring-2 focus:border-transparent`}
                />
                {formErrors.purpose && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.purpose}</p>
                )}
              </div>

              {/* Requested For */}
              <div>
                <label htmlFor="requestedFor" className="block text-sm font-semibold text-gray-700 mb-2">
                  Requested For (Semester/Period) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  id="requestedFor"
                  name="requestedFor"
                  value={formData.requestedFor}
                  onChange={handleFormChange}
                  required
                  placeholder="e.g., Spring 2024 Semester"
                  className={`w-full px-4 py-3 rounded-lg border transition-all duration-200 ${
                    formErrors.requestedFor
                      ? 'border-red-300 focus:ring-red-500'
                      : 'border-gray-300 focus:ring-primary-500'
                  } focus:ring-2 focus:border-transparent`}
                />
                {formErrors.requestedFor && (
                  <p className="mt-1 text-sm text-red-600">{formErrors.requestedFor}</p>
                )}
              </div>

              {/* Document Selection */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-3">
                  Required Documents <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {documentOptions.map((doc) => (
                    <label
                      key={doc}
                      className="flex items-center gap-2 p-3 border border-gray-300 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors duration-200"
                    >
                      <input
                        type="checkbox"
                        checked={formData.selectedDocumentNames.includes(doc)}
                        onChange={(e) => handleDocumentCheckboxChange(doc, e.target.checked)}
                        className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm text-gray-700">{doc}</span>
                    </label>
                  ))}
                </div>
                {formErrors.documents && (
                  <p className="mt-2 text-sm text-red-600">{formErrors.documents}</p>
                )}
              </div>

              {/* File Upload */}
              {formData.selectedDocumentNames.length > 0 && (
                <div>
                  <label htmlFor="fileUpload" className="block text-sm font-semibold text-gray-700 mb-2">
                    Upload Documents
                  </label>
                  <input
                    type="file"
                    id="fileUpload"
                    multiple
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
                  />
                  <p className="mt-2 text-xs text-gray-500">
                    Upload PDF, JPG, or PNG files. Maximum file size: 5MB per file.
                  </p>

                  {/* Uploaded Files List */}
                  {formData.documents.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {formData.documents.map((file, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <svg className="w-5 h-5 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            <div>
                              <p className="text-sm font-medium text-gray-900">{file.name}</p>
                              <p className="text-xs text-gray-500">{(file.size / 1024).toFixed(0)} KB</p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeFile(index)}
                            className="p-1 text-red-600 hover:text-red-700 transition-colors duration-200"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex gap-4 pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      Submit Application
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCloseForm}
                  className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors duration-200"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LoanApplications;
