import { useState, useEffect } from 'react';

interface Query {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  status: 'new' | 'in-progress' | 'resolved';
  repliedDate?: string;
  replyMessage?: string;
  phone?: string;
}

const Queries = () => {
  const [selectedQuery, setSelectedQuery] = useState<Query | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [isReplying, setIsReplying] = useState(false);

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
  const [queries, setQueries] = useState<Query[]>([
    {
      id: 'QRY-001',
      name: 'Ahmed Ali',
      email: 'ahmed.ali@gcuf.edu.pk',
      phone: '+92 300 1234567',
      subject: 'Loan Application Status',
      message: 'I submitted my loan application last week (LOAN-002). When can I expect a response? I need to pay my semester fee soon.',
      date: '2024-01-14',
      status: 'new',
    },
    {
      id: 'QRY-002',
      name: 'Fatima Khan',
      email: 'fatima.khan@gcuf.edu.pk',
      phone: '+92 301 2345678',
      subject: 'Document Upload Issue',
      message: 'I am having trouble uploading my documents. The system keeps showing an error when I try to upload PDF files larger than 2MB. Is there a file size limit?',
      date: '2024-01-13',
      status: 'in-progress',
      replyMessage: 'Thank you for contacting us. The maximum file size is 5MB per file. Please ensure your files are in PDF, JPG, or PNG format.',
      repliedDate: '2024-01-13',
    },
    {
      id: 'QRY-003',
      name: 'Hassan Malik',
      email: 'hassan.malik@gcuf.edu.pk',
      phone: '+92 302 3456789',
      subject: 'Eligibility Question',
      message: 'I want to know if I am eligible for a loan. I am currently in semester 3 of BS Computer Science program. What are the requirements?',
      date: '2024-01-12',
      status: 'resolved',
      replyMessage: 'Thank you for your inquiry. As a GCUF student, you are eligible to apply for a student loan. Please check the eligibility criteria on our website or contact the Student Financial Aid Office for more details.',
      repliedDate: '2024-01-12',
    },
  ]);

  const handleQueryClick = (query: Query) => {
    setSelectedQuery(query);
    setReplyMessage(query.replyMessage || '');
    setIsDetailModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDetailModalOpen(false);
    setSelectedQuery(null);
    setReplyMessage('');
    setIsReplying(false);
  };

  const handleStatusChange = (queryId: string, newStatus: string) => {
    setQueries((prev) =>
      prev.map((q) =>
        q.id === queryId
          ? {
              ...q,
              status: newStatus as 'new' | 'in-progress' | 'resolved',
              repliedDate: newStatus === 'resolved' ? new Date().toISOString().split('T')[0] : q.repliedDate,
            }
          : q
      )
    );
    if (selectedQuery && selectedQuery.id === queryId) {
      setSelectedQuery({
        ...selectedQuery,
        status: newStatus as 'new' | 'in-progress' | 'resolved',
        repliedDate: newStatus === 'resolved' ? new Date().toISOString().split('T')[0] : selectedQuery.repliedDate,
      });
    }
    alert(`Query ${queryId} status updated to ${newStatus}`);
  };

  const handleSendReply = async () => {
    if (!replyMessage.trim() || !selectedQuery) return;

    setIsReplying(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));

    setQueries((prev) =>
      prev.map((q) =>
        q.id === selectedQuery.id
          ? {
              ...q,
              replyMessage: replyMessage,
              repliedDate: new Date().toISOString().split('T')[0],
              status: 'resolved' as const,
            }
          : q
      )
    );

    setSelectedQuery({
      ...selectedQuery,
      replyMessage: replyMessage,
      repliedDate: new Date().toISOString().split('T')[0],
      status: 'resolved',
    });

    setIsReplying(false);
    alert('Reply sent successfully!');
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'new':
        return 'bg-primary-100 text-primary-700';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-700';
      case 'resolved':
        return 'bg-secondary-100 text-secondary-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Queries</h1>
        <p className="text-gray-600 mt-1">Manage queries from contact form</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Total Queries</div>
          <div className="text-3xl font-bold text-gray-900">{queries.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">New Queries</div>
          <div className="text-3xl font-bold text-primary-600">{queries.filter(q => q.status === 'new').length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Resolved</div>
          <div className="text-3xl font-bold text-secondary-600">{queries.filter(q => q.status === 'resolved').length}</div>
        </div>
      </div>

      {/* Queries List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">From</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Subject</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Message</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {queries.map((query) => (
                <tr
                  key={query.id}
                  onClick={() => handleQueryClick(query)}
                  className="hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{query.name}</div>
                      <div className="text-xs text-gray-500">{query.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{query.subject}</td>
                  <td className="px-6 py-4 text-sm text-gray-500 max-w-md truncate">{query.message}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(query.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(query.status)}`}>
                      {query.status.replace('-', ' ').toUpperCase()}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => handleQueryClick(query)}
                      className="text-primary-600 hover:text-primary-700 mr-3"
                    >
                      View
                    </button>
                    <button
                      onClick={() => {
                        handleQueryClick(query);
                        setIsReplying(true);
                      }}
                      className="text-secondary-600 hover:text-secondary-700"
                    >
                      Reply
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {isDetailModalOpen && selectedQuery && (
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
                <h2 className="text-2xl font-bold text-gray-900">{selectedQuery.subject}</h2>
                <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusBadge(selectedQuery.status)}`}>
                  {selectedQuery.status.replace('-', ' ').toUpperCase()}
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
              {/* Query Details */}
              <div className="bg-gray-50 rounded-xl p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">From</label>
                    <p className="text-gray-900 font-medium">{selectedQuery.name}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                    <p className="text-gray-900">{selectedQuery.email}</p>
                  </div>
                  {selectedQuery.phone && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-1">Phone</label>
                      <p className="text-gray-900">{selectedQuery.phone}</p>
                    </div>
                  )}
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Date</label>
                    <p className="text-gray-900">{new Date(selectedQuery.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Message</label>
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{selectedQuery.message}</p>
                  </div>
                </div>
              </div>

              {/* Existing Reply */}
              {selectedQuery.replyMessage && (
                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Admin Reply</h3>
                  <div className="bg-primary-50 rounded-xl p-6 border-l-4 border-primary-600">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-primary-900">Admin</span>
                      {selectedQuery.repliedDate && (
                        <span className="text-xs text-primary-700">
                          {new Date(selectedQuery.repliedDate).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                        </span>
                      )}
                    </div>
                    <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{selectedQuery.replyMessage}</p>
                  </div>
                </div>
              )}

              {/* Reply Form */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {selectedQuery.replyMessage ? 'Update Reply' : 'Reply to Query'}
                </h3>
                <textarea
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  rows={6}
                  placeholder="Type your reply here..."
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200 resize-none"
                />
                <div className="mt-4 flex gap-4">
                  <button
                    onClick={handleSendReply}
                    disabled={!replyMessage.trim() || isReplying}
                    className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2"
                  >
                    {isReplying ? (
                      <>
                        <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        Sending...
                      </>
                    ) : (
                      <>
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                        </svg>
                        {selectedQuery.replyMessage ? 'Update Reply' : 'Send Reply'}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Status Actions */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Status Actions</h3>
                <div className="flex gap-4">
                  <button
                    onClick={() => handleStatusChange(selectedQuery.id, 'in-progress')}
                    disabled={selectedQuery.status === 'in-progress' || selectedQuery.status === 'resolved'}
                    className="px-6 py-2 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Mark In Progress
                  </button>
                  <button
                    onClick={() => handleStatusChange(selectedQuery.id, 'resolved')}
                    disabled={selectedQuery.status === 'resolved'}
                    className="px-6 py-2 bg-secondary-600 text-white rounded-lg font-semibold hover:bg-secondary-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Mark Resolved
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Queries;
