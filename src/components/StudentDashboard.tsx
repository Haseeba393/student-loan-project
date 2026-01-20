import { useState } from 'react';
import LoanApplications from './dashboard/LoanApplications';
import Transactions from './dashboard/Transactions';
import Profile from './dashboard/Profile';

interface StudentDashboardProps {
  userEmail: string;
  onLogout: () => void;
}

const StudentDashboard = ({ userEmail, onLogout }: StudentDashboardProps) => {
  const [activeTab, setActiveTab] = useState<'applications' | 'transactions' | 'profile'>('applications');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Dashboard Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="container-custom px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">GCUF Student Loan Portal</h1>
              <p className="text-sm text-gray-600 mt-1">{userEmail}</p>
            </div>
            <button
              onClick={onLogout}
              className="px-4 py-2 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200 border border-gray-300 rounded-lg hover:border-primary-600"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="container-custom px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8" aria-label="Tabs">
            <button
              onClick={() => setActiveTab('applications')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'applications'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Loan Applications
            </button>
            <button
              onClick={() => setActiveTab('transactions')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'transactions'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Transactions
            </button>
            <button
              onClick={() => setActiveTab('profile')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                activeTab === 'profile'
                  ? 'border-primary-600 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Profile
            </button>
          </nav>
        </div>
      </div>

      {/* Dashboard Content */}
      <main className="container-custom px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'applications' && <LoanApplications />}
        {activeTab === 'transactions' && <Transactions />}
        {activeTab === 'profile' && <Profile userEmail={userEmail} />}
      </main>
    </div>
  );
};

export default StudentDashboard;
