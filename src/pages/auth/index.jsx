import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getDemoSession, signOutDemo } from '../../services/authService';
import { usePageMeta } from '../../hooks/usePageMeta';
import AuthBanner from './components/AuthBanner';
import AuthTabs from './components/AuthTabs';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import Button from '../../components/ui/Button';
import './Auth.css';

/**
 * Unified Login & Registration page matching the NOVA STORE reference design.
 */
export default function AuthPage({ initialTab = 'login' }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(initialTab);

  usePageMeta({
    title: activeTab === 'register' ? 'Create Account — NOVA STORE' : 'Sign In — NOVA STORE',
    description: 'Sign in or create a NOVA STORE demo account to manage your shopping experience.',
  });
  const [demoUser, setDemoUser] = useState(() => getDemoSession());
  const [statusMessage, setStatusMessage] = useState('');

  const handleSelectTab = (tab) => {
    setActiveTab(tab);
    setStatusMessage('');
    navigate(tab === 'register' ? '/register' : '/login', { replace: true });
  };

  const handleAuthSuccess = (user, message) => {
    setDemoUser(user);
    setStatusMessage(message);
  };

  const handleSignOut = () => {
    signOutDemo();
    setDemoUser(null);
    setStatusMessage('');
  };

  return (
    <div className="nova-auth-shell">
      <div className="nova-auth-card">
        <div className="nova-auth-left">
          <AuthBanner activeTab={activeTab} />
        </div>

        <div className="nova-auth-right d-flex flex-column justify-content-center">
          <AuthTabs activeTab={activeTab} onSelectTab={handleSelectTab} />

          {demoUser ? (
            <div className="d-flex flex-column gap-3 py-2">
              <div className="alert alert-success mb-0" role="status">
                <div className="fw-bold mb-1">
                  {statusMessage || 'Signed in (Frontend Demo)'}
                </div>
                <div className="small">
                  Signed in as <strong>{demoUser.name}</strong> ({demoUser.email}).
                </div>
                <div className="small text-secondary mt-1">
                  Frontend demo mode — no real backend session or password is stored.
                </div>
              </div>

              <div className="d-flex flex-wrap gap-2">
                <Link to="/products" className="btn btn-nova-primary">
                  Continue Shopping
                </Link>
                <Button variant="outline" onClick={handleSignOut}>
                  Sign Out
                </Button>
              </div>
            </div>
          ) : activeTab === 'login' ? (
            <LoginForm
              onSwitchToRegister={() => handleSelectTab('register')}
              onAuthSuccess={handleAuthSuccess}
            />
          ) : (
            <RegisterForm
              onSwitchToLogin={() => handleSelectTab('login')}
              onAuthSuccess={handleAuthSuccess}
            />
          )}
        </div>
      </div>
    </div>
  );
}
