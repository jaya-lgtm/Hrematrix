import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">H</span>
            </div>
            <span className="text-xl font-bold text-gray-900">HireMatrix</span>
          </Link>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                {user.role === 'applicant' && (
                  <>
                    <Link to="/jobs" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                      Browse Jobs
                    </Link>
                    <Link to="/dashboard" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                      My Applications
                    </Link>
                  </>
                )}
                {user.role === 'recruiter' && (
                  <Link to="/recruiter" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                    Dashboard
                  </Link>
                )}
                {user.role === 'hiring_manager' && (
                  <Link to="/hiring-manager" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                    HM Dashboard
                  </Link>
                )}
                {user.role === 'admin' && (
                  <Link to="/admin" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                    Admin Panel
                  </Link>
                )}
                <div className="flex items-center gap-2 border-l border-gray-200 pl-4">
                  {user.role === 'applicant' ? (
                    <Link
                      to="/profile"
                      id="profile-avatar-link"
                      className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                      title="View your profile"
                    >
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-700 font-semibold text-xs">{user.name?.charAt(0).toUpperCase()}</span>
                      </div>
                      <span className="text-sm text-gray-700 font-medium hidden sm:block">{user.name}</span>
                    </Link>
                  ) : (
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-blue-700 font-semibold text-xs">{user.name?.charAt(0).toUpperCase()}</span>
                      </div>
                      <span className="text-sm text-gray-700 font-medium hidden sm:block">{user.name}</span>
                    </div>
                  )}
                  <button
                    id="logout-btn"
                    onClick={handleLogout}
                    className="ml-2 text-sm bg-gray-100 text-gray-700 px-3 py-1.5 rounded-lg hover:bg-red-50 hover:text-red-600 transition-colors font-medium"
                  >
                    Logout
                  </button>
                </div>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-blue-600 transition-colors">
                  Login
                </Link>
                <Link
                  to="/register"
                  id="register-nav-btn"
                  className="btn-primary text-sm"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
