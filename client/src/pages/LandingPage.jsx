import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '🔍', title: 'Smart Job Search', desc: 'Filter jobs by title, company, and location to find the perfect fit.' },
  { icon: '📄', title: 'Easy Applications', desc: 'Apply with your PDF resume in one click and track all your applications.' },
  { icon: '📊', title: 'Recruiter Dashboard', desc: 'Post jobs, manage applicants, and update statuses with ease.' },
  { icon: '🛡️', title: 'Secure & Reliable', desc: 'JWT-based auth ensures your data stays safe and private.' },
];

const LandingPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      if (user.role === 'applicant') navigate('/jobs');
      else if (user.role === 'recruiter') navigate('/recruiter');
      else if (user.role === 'hiring_manager') navigate('/hiring-manager');
      else if (user.role === 'admin') navigate('/admin');
    }
  }, [user, navigate]);

  const getCtaLink = () => {
    if (!user) return '/register';
    if (user.role === 'applicant') return '/jobs';
    if (user.role === 'recruiter') return '/recruiter';
    if (user.role === 'hiring_manager') return '/hiring-manager';
    if (user.role === 'admin') return '/admin';
  };

  const getCtaText = () => {
    if (!user) return 'Get Started Free';
    if (user.role === 'applicant') return 'Browse Jobs';
    if (user.role === 'recruiter') return 'Go to Dashboard';
    if (user.role === 'hiring_manager') return 'HM Dashboard';
    if (user.role === 'admin') return 'Admin Panel';
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white">
        <div className="max-w-7xl mx-auto px-4 py-24 text-center">
          <span className="inline-block bg-white/20 text-white text-sm font-semibold px-4 py-1.5 rounded-full mb-6 backdrop-blur-sm">
            🚀 Recruitment Management System
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold mb-6 leading-tight">
            Your Career Journey <br />
            <span className="text-blue-200">Starts Here</span>
          </h1>
          <p className="text-lg text-blue-100 mb-10 max-w-2xl mx-auto">
            HireMatrix connects talented applicants with great recruiters. Post jobs, apply with ease, and manage your hiring pipeline — all in one place.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              id="hero-cta-btn"
              to={getCtaLink()}
              className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors text-sm"
            >
              {getCtaText()}
            </Link>
            {!user && (
              <Link
                to="/login"
                className="border border-white/50 text-white font-semibold px-8 py-3 rounded-xl hover:bg-white/10 transition-colors text-sm"
              >
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-3 gap-8 text-center">
            {[
              { label: 'Active Jobs', value: '500+' },
              { label: 'Registered Users', value: '2,000+' },
              { label: 'Placements Made', value: '800+' },
            ].map((stat) => (
              <div key={stat.label}>
                <div className="text-2xl font-bold text-blue-600">{stat.value}</div>
                <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-900 mb-3">Everything You Need</h2>
          <p className="text-gray-500">A complete platform for applicants and recruiters alike.</p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((f) => (
            <div key={f.title} className="card text-center hover:shadow-md transition-shadow">
              <div className="text-4xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-900 mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="bg-blue-600 text-white py-16">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to find your dream job?</h2>
          <p className="text-blue-100 mb-8">Join thousands of applicants and recruiters already using HireMatrix.</p>
          {!user && (
            <Link
              to="/register"
              id="footer-cta-btn"
              className="bg-white text-blue-700 font-semibold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors text-sm inline-block"
            >
              Create Free Account
            </Link>
          )}
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 text-center py-6 text-sm">
        <p>© 2024 HireMatrix – Recruitment Management System. Built with React & Node.js.</p>
      </footer>
    </div>
  );
};

export default LandingPage;
