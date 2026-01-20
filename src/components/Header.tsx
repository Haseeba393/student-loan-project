import { useState, useEffect } from 'react';

interface HeaderProps {
  onLoginClick: () => void;
  onSignupClick: () => void;
  onAdminClick?: () => void;
}

const Header = ({ onLoginClick, onSignupClick, onAdminClick }: HeaderProps) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('home');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      
      // Update active section based on scroll position
      const sections = ['home', 'how-to-apply', 'eligibility', 'about', 'contact'];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, sectionId: string) => {
    e.preventDefault();
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-white shadow-lg py-1.5'
          : 'bg-white/95 backdrop-blur-sm py-2'
      }`}
    >
      <nav className="container-custom px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <a
            href="#home"
            onClick={(e) => handleNavClick(e, 'home')}
            className="text-xl font-bold text-gradient hover:scale-105 transition-transform duration-200"
          >
            GCUF Student Loan
          </a>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <a
              href="#home"
              onClick={(e) => handleNavClick(e, 'home')}
              className={`nav-link ${
                activeSection === 'home'
                  ? 'text-primary-600 font-semibold'
                  : 'text-gray-700 hover:text-primary-600'
              } transition-colors duration-200`}
            >
              Home
            </a>
            <a
              href="#how-to-apply"
              onClick={(e) => handleNavClick(e, 'how-to-apply')}
              className={`nav-link ${
                activeSection === 'how-to-apply'
                  ? 'text-primary-600 font-semibold'
                  : 'text-gray-700 hover:text-primary-600'
              } transition-colors duration-200`}
            >
              How to Apply
            </a>
            <a
              href="#eligibility"
              onClick={(e) => handleNavClick(e, 'eligibility')}
              className={`nav-link ${
                activeSection === 'eligibility'
                  ? 'text-primary-600 font-semibold'
                  : 'text-gray-700 hover:text-primary-600'
              } transition-colors duration-200`}
            >
              Eligibility
            </a>
            <a
              href="#about"
              onClick={(e) => handleNavClick(e, 'about')}
              className={`nav-link ${
                activeSection === 'about'
                  ? 'text-primary-600 font-semibold'
                  : 'text-gray-700 hover:text-primary-600'
              } transition-colors duration-200`}
            >
              About
            </a>
            <a
              href="#contact"
              onClick={(e) => handleNavClick(e, 'contact')}
              className={`nav-link ${
                activeSection === 'contact'
                  ? 'text-primary-600 font-semibold'
                  : 'text-gray-700 hover:text-primary-600'
              } transition-colors duration-200`}
            >
              Contact
            </a>
          </div>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {onAdminClick && (
              <button
                onClick={onAdminClick}
                className="px-3 py-1.5 text-gray-600 hover:text-primary-600 font-medium transition-colors duration-200 text-sm border border-gray-300 rounded-lg hover:border-primary-600"
              >
                Admin
              </button>
            )}
            <button
              onClick={onLoginClick}
              className="px-3 py-1.5 text-gray-700 hover:text-primary-600 font-medium transition-colors duration-200 text-sm"
            >
              Login
            </button>
            <button
              onClick={onSignupClick}
              className="px-5 py-1.5 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium transition-all duration-200 hover:shadow-lg hover:scale-105 text-sm"
            >
              Sign Up
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="md:hidden p-2 text-gray-700 hover:text-primary-600 transition-colors duration-200"
            aria-label="Toggle menu"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="2"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              {isMobileMenuOpen ? (
                <path d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 py-4 border-t border-gray-200 animate-slideUp">
            <div className="flex flex-col space-y-4">
              <a
                href="#home"
                onClick={(e) => handleNavClick(e, 'home')}
                className="text-gray-700 hover:text-primary-600 font-medium py-2"
              >
                Home
              </a>
              <a
                href="#how-to-apply"
                onClick={(e) => handleNavClick(e, 'how-to-apply')}
                className="text-gray-700 hover:text-primary-600 font-medium py-2"
              >
                How to Apply
              </a>
              <a
                href="#eligibility"
                onClick={(e) => handleNavClick(e, 'eligibility')}
                className="text-gray-700 hover:text-primary-600 font-medium py-2"
              >
                Eligibility
              </a>
              <a
                href="#about"
                onClick={(e) => handleNavClick(e, 'about')}
                className="text-gray-700 hover:text-primary-600 font-medium py-2"
              >
                About
              </a>
              <a
                href="#contact"
                onClick={(e) => handleNavClick(e, 'contact')}
                className="text-gray-700 hover:text-primary-600 font-medium py-2"
              >
                Contact
              </a>
              <div className="pt-4 border-t border-gray-200 flex flex-col space-y-2">
                {onAdminClick && (
                  <button
                    onClick={() => {
                      onAdminClick();
                      setIsMobileMenuOpen(false);
                    }}
                    className="px-4 py-2 text-gray-700 hover:text-primary-600 font-medium text-left border border-gray-300 rounded-lg hover:border-primary-600"
                  >
                    Admin
                  </button>
                )}
                <button
                  onClick={() => {
                    onLoginClick();
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-4 py-2 text-gray-700 hover:text-primary-600 font-medium text-left"
                >
                  Login
                </button>
                <button
                  onClick={() => {
                    onSignupClick();
                    setIsMobileMenuOpen(false);
                  }}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 font-medium"
                >
                  Sign Up
                </button>
              </div>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
};

export default Header;
