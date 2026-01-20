import { useState, useEffect } from 'react';

interface Transaction {
  id: string;
  type: 'disbursement' | 'payment';
  amount: number;
  description: string;
  date: string;
  status: 'completed' | 'pending';
  transactionNumber?: string;
  bankName?: string;
  accountNumber?: string;
  relatedLoanId?: string;
  method?: string;
  balanceAfter?: number;
}

const Transactions = () => {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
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
  const transactions: Transaction[] = [
    {
      id: 'TXN-001',
      type: 'disbursement',
      amount: 75000,
      description: 'Loan Disbursement - LOAN-002',
      date: '2024-01-15',
      status: 'completed',
      transactionNumber: 'TXN-GCUF-2024-001-75000',
      bankName: 'Allied Bank Limited',
      accountNumber: '****1234',
      relatedLoanId: 'LOAN-002',
      method: 'Bank Transfer',
      balanceAfter: 75000,
    },
    {
      id: 'TXN-002',
      type: 'disbursement',
      amount: 60000,
      description: 'Loan Disbursement - LOAN-004',
      date: '2023-12-25',
      status: 'completed',
      transactionNumber: 'TXN-GCUF-2023-002-60000',
      bankName: 'Allied Bank Limited',
      accountNumber: '****1234',
      relatedLoanId: 'LOAN-004',
      method: 'Bank Transfer',
      balanceAfter: 135000,
    },
    {
      id: 'TXN-003',
      type: 'payment',
      amount: -5000,
      description: 'Monthly Payment',
      date: '2024-01-10',
      status: 'completed',
      transactionNumber: 'PAY-GCUF-2024-003-5000',
      bankName: 'Allied Bank Limited',
      accountNumber: '****1234',
      method: 'Bank Transfer',
      balanceAfter: 130000,
    },
    {
      id: 'TXN-004',
      type: 'payment',
      amount: -5000,
      description: 'Monthly Payment',
      date: '2023-12-10',
      status: 'completed',
      transactionNumber: 'PAY-GCUF-2023-004-5000',
      bankName: 'Allied Bank Limited',
      accountNumber: '****1234',
      method: 'Bank Transfer',
      balanceAfter: 80000,
    },
  ];

  const handleTransactionClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsDetailModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsDetailModalOpen(false);
    setSelectedTransaction(null);
  };

  const handleDownloadTranscript = () => {
    if (!selectedTransaction) return;
    
    // Create transcript content
    const transcriptContent = `
GCUF Student Loan Transaction Transcript
========================================

Transaction ID: ${selectedTransaction.id}
Transaction Number: ${selectedTransaction.transactionNumber || 'N/A'}
Date: ${new Date(selectedTransaction.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
Type: ${selectedTransaction.type === 'disbursement' ? 'Disbursement' : 'Payment'}
Amount: PKR ${Math.abs(selectedTransaction.amount).toLocaleString()}
Status: ${selectedTransaction.status.toUpperCase()}
Description: ${selectedTransaction.description}

${selectedTransaction.relatedLoanId ? `Related Loan: ${selectedTransaction.relatedLoanId}` : ''}
${selectedTransaction.method ? `Payment Method: ${selectedTransaction.method}` : ''}
${selectedTransaction.bankName ? `Bank: ${selectedTransaction.bankName}` : ''}
${selectedTransaction.accountNumber ? `Account: ${selectedTransaction.accountNumber}` : ''}
${selectedTransaction.balanceAfter ? `Balance After Transaction: PKR ${selectedTransaction.balanceAfter.toLocaleString()}` : ''}

Generated on: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}

This is an official transcript from GCUF Student Loan Program.
    `.trim();

    // Create and download file
    const blob = new Blob([transcriptContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `transaction-transcript-${selectedTransaction.id}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleViewTranscript = () => {
    if (!selectedTransaction) return;
    
    const transcriptContent = `
GCUF Student Loan Transaction Transcript
========================================

Transaction ID: ${selectedTransaction.id}
Transaction Number: ${selectedTransaction.transactionNumber || 'N/A'}
Date: ${new Date(selectedTransaction.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
Type: ${selectedTransaction.type === 'disbursement' ? 'Disbursement' : 'Payment'}
Amount: PKR ${Math.abs(selectedTransaction.amount).toLocaleString()}
Status: ${selectedTransaction.status.toUpperCase()}
Description: ${selectedTransaction.description}

${selectedTransaction.relatedLoanId ? `Related Loan: ${selectedTransaction.relatedLoanId}` : ''}
${selectedTransaction.method ? `Payment Method: ${selectedTransaction.method}` : ''}
${selectedTransaction.bankName ? `Bank: ${selectedTransaction.bankName}` : ''}
${selectedTransaction.accountNumber ? `Account: ${selectedTransaction.accountNumber}` : ''}
${selectedTransaction.balanceAfter ? `Balance After Transaction: PKR ${selectedTransaction.balanceAfter.toLocaleString()}` : ''}

Generated on: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
    `.trim();

    // Open in new window
    const newWindow = window.open('', '_blank');
    if (newWindow) {
      newWindow.document.write(`
        <html>
          <head>
            <title>Transaction Transcript - ${selectedTransaction.id}</title>
            <style>
              body { font-family: Arial, sans-serif; padding: 40px; line-height: 1.6; }
              pre { background: #f5f5f5; padding: 20px; border-radius: 5px; }
              @media print { body { padding: 20px; } }
            </style>
          </head>
          <body>
            <pre>${transcriptContent}</pre>
            <button onclick="window.print()" style="margin-top: 20px; padding: 10px 20px; background: #19739b; color: white; border: none; border-radius: 5px; cursor: pointer;">Print</button>
          </body>
        </html>
      `);
    }
  };

  const totalDisbursed = transactions
    .filter(t => t.type === 'disbursement' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPaid = Math.abs(transactions
    .filter(t => t.type === 'payment' && t.status === 'completed')
    .reduce((sum, t) => sum + t.amount, 0));

  const outstandingBalance = totalDisbursed - totalPaid;

  const getTransactionIcon = (type: string) => {
    if (type === 'disbursement') {
      return (
        <div className="flex-shrink-0 w-10 h-10 bg-secondary-100 rounded-full flex items-center justify-center">
          <svg className="w-6 h-6 text-secondary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
        </div>
      );
    } else {
      return (
        <div className="flex-shrink-0 w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
          <svg className="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
          </svg>
        </div>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Total Disbursed</div>
          <div className="text-3xl font-bold text-secondary-600">PKR {totalDisbursed.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Total Paid</div>
          <div className="text-3xl font-bold text-primary-600">PKR {totalPaid.toLocaleString()}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm text-gray-600 mb-1">Outstanding Balance</div>
          <div className="text-3xl font-bold text-gray-900">PKR {outstandingBalance.toLocaleString()}</div>
        </div>
      </div>

      {/* Transactions List */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900">Transaction History</h2>
        </div>
        {transactions.length === 0 ? (
          <div className="p-12 text-center">
            <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="mt-2 text-sm font-medium text-gray-900">No transactions found</h3>
            <p className="mt-1 text-sm text-gray-500">Your transaction history will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {transactions.map((transaction) => (
              <div
                key={transaction.id}
                onClick={() => handleTransactionClick(transaction)}
                className="p-6 hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  {getTransactionIcon(transaction.type)}
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-lg font-semibold text-gray-900">{transaction.id}</h3>
                      <span
                        className={`text-lg font-bold ${
                          transaction.amount > 0 ? 'text-secondary-600' : 'text-primary-600'
                        }`}
                      >
                        {transaction.amount > 0 ? '+' : ''}PKR {Math.abs(transaction.amount).toLocaleString()}
                      </span>
                    </div>
                    <p className="text-gray-600 mb-1">{transaction.description}</p>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
                      <span>{new Date(transaction.date).toLocaleDateString()}</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          transaction.status === 'completed'
                            ? 'bg-secondary-100 text-secondary-700'
                            : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {transaction.status}
                      </span>
                    </div>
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
      {isDetailModalOpen && selectedTransaction && (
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
                <h2 className="text-2xl font-bold text-gray-900">{selectedTransaction.id}</h2>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-semibold mt-2 inline-block ${
                    selectedTransaction.status === 'completed'
                      ? 'bg-secondary-100 text-secondary-700'
                      : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {selectedTransaction.status.toUpperCase()}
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
              {/* Amount Display */}
              <div className="bg-gradient-to-r from-primary-50 to-secondary-50 rounded-xl p-6 text-center">
                <div className="text-sm text-gray-600 mb-2">Transaction Amount</div>
                <div className={`text-4xl font-bold ${selectedTransaction.amount > 0 ? 'text-secondary-600' : 'text-primary-600'}`}>
                  {selectedTransaction.amount > 0 ? '+' : ''}PKR {Math.abs(selectedTransaction.amount).toLocaleString()}
                </div>
                <div className="mt-2 text-sm text-gray-600">
                  {selectedTransaction.type === 'disbursement' ? 'Disbursement' : 'Payment'}
                </div>
              </div>

              {/* Transaction Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Transaction Number</label>
                  <p className="text-gray-900">{selectedTransaction.transactionNumber || 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Date</label>
                  <p className="text-gray-900">{new Date(selectedTransaction.date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Type</label>
                  <p className="text-gray-900 capitalize">{selectedTransaction.type}</p>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Status</label>
                  <p className="text-gray-900 capitalize">{selectedTransaction.status}</p>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <p className="text-gray-900">{selectedTransaction.description}</p>
                </div>
                {selectedTransaction.relatedLoanId && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Related Loan</label>
                    <p className="text-gray-900">{selectedTransaction.relatedLoanId}</p>
                  </div>
                )}
                {selectedTransaction.method && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Payment Method</label>
                    <p className="text-gray-900">{selectedTransaction.method}</p>
                  </div>
                )}
                {selectedTransaction.bankName && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Bank Name</label>
                    <p className="text-gray-900">{selectedTransaction.bankName}</p>
                  </div>
                )}
                {selectedTransaction.accountNumber && (
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Account Number</label>
                    <p className="text-gray-900">{selectedTransaction.accountNumber}</p>
                  </div>
                )}
                {selectedTransaction.balanceAfter && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Balance After Transaction</label>
                    <p className="text-gray-900 font-semibold text-lg">PKR {selectedTransaction.balanceAfter.toLocaleString()}</p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="border-t border-gray-200 pt-6 flex gap-4">
                <button
                  onClick={handleViewTranscript}
                  className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-lg font-semibold hover:bg-primary-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                  View Transcript
                </button>
                <button
                  onClick={handleDownloadTranscript}
                  className="flex-1 px-6 py-3 bg-secondary-600 text-white rounded-lg font-semibold hover:bg-secondary-700 transition-all duration-200 hover:shadow-lg hover:scale-105 transform flex items-center justify-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download Transcript
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;
