import { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import HowToApply from './components/HowToApply';
import Eligibility from './components/Eligibility';
import About from './components/About';
import Contact from './components/Contact';
import LoginModal from './components/LoginModal';
import SignupModal from './components/SignupModal';
import Footer from './components/Footer';
import StudentDashboard from './components/StudentDashboard';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import api from './services/api';

function App() {
  const [isLoginOpen, setIsLoginOpen] = useState(false);
  const [isSignupOpen, setIsSignupOpen] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [showAdminLogin, setShowAdminLogin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Check for stored authentication on mount
  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');
      
      if (token && user) {
        try {
          const userData = JSON.parse(user);
          const response = await api.getProfile();
          
          if (response.success && response.data) {
            setUserEmail(response.data.email);
            setIsAdmin(response.data.role === 'admin');
            setIsAuthenticated(true);
          } else {
            // Invalid token, clear storage
            api.logout();
          }
        } catch (error) {
          // Invalid token, clear storage
          api.logout();
        }
      }
      setIsLoading(false);
    };
    
    checkAuth();
  }, []);

  const handleLoginClick = () => {
    setIsSignupOpen(false);
    setIsLoginOpen(true);
  };

  const handleSignupClick = () => {
    setIsLoginOpen(false);
    setIsSignupOpen(true);
  };

  const handleApplyClick = () => {
    handleSignupClick();
  };

  const handleLearnMoreClick = () => {
    document.getElementById('how-to-apply')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleLoginSuccess = async (email: string) => {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      setUserEmail(userData.email);
      setIsAdmin(userData.role === 'admin');
    } else {
      setUserEmail(email);
    }
    setIsAuthenticated(true);
  };

  const handleSignupSuccess = async (email: string) => {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      setUserEmail(userData.email);
    } else {
      setUserEmail(email);
    }
    setIsAuthenticated(true);
  };

  const handleAdminLoginSuccess = async (email: string) => {
    const user = localStorage.getItem('user');
    if (user) {
      const userData = JSON.parse(user);
      setUserEmail(userData.email);
      setIsAdmin(userData.role === 'admin');
    } else {
      setUserEmail(email);
      setIsAdmin(true);
    }
    setIsAuthenticated(true);
    setShowAdminLogin(false);
  };

  const handleLogout = () => {
    api.logout();
    setIsAuthenticated(false);
    setIsAdmin(false);
    setUserEmail('');
    setShowAdminLogin(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show admin login if requested
  if (showAdminLogin && !isAuthenticated) {
    return <AdminLogin onLoginSuccess={handleAdminLoginSuccess} />;
  }

  // Show admin dashboard if authenticated as admin
  if (isAuthenticated && isAdmin) {
    return <AdminDashboard adminEmail={userEmail} onLogout={handleLogout} />;
  }

  // Show student dashboard if authenticated as student
  if (isAuthenticated && !isAdmin) {
    return <StudentDashboard userEmail={userEmail} onLogout={handleLogout} />;
  }

  // Show landing page if not authenticated
  return (
    <div className="min-h-screen bg-white">
      <Header
        onLoginClick={handleLoginClick}
        onSignupClick={handleSignupClick}
        onAdminClick={() => setShowAdminLogin(true)}
      />
      <Hero onApplyClick={handleApplyClick} onLearnMoreClick={handleLearnMoreClick} />
      <HowToApply />
      <Eligibility />
      <About />
      <Contact />
      <Footer />
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onSwitchToSignup={handleSignupClick}
        onLoginSuccess={handleLoginSuccess}
      />
      <SignupModal
        isOpen={isSignupOpen}
        onClose={() => setIsSignupOpen(false)}
        onSwitchToLogin={handleLoginClick}
        onSignupSuccess={handleSignupSuccess}
      />
    </div>
  );
}

export default App;
