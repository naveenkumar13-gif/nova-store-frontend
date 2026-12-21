import './AuthTabs.css';

/**
 * Two-tab header ("Sign In" / "Register") with blue active underline.
 */
export default function AuthTabs({ activeTab, onSelectTab }) {
  return (
    <div className="nova-auth-tabs" role="tablist" aria-label="Authentication mode">
      <button
        type="button"
        role="tab"
        id="auth-tab-login"
        aria-selected={activeTab === 'login'}
        aria-controls="auth-panel-login"
        className={`nova-auth-tab-btn ${activeTab === 'login' ? 'is-active' : ''}`}
        onClick={() => onSelectTab('login')}
      >
        Sign In
      </button>

      <button
        type="button"
        role="tab"
        id="auth-tab-register"
        aria-selected={activeTab === 'register'}
        aria-controls="auth-panel-register"
        className={`nova-auth-tab-btn ${activeTab === 'register' ? 'is-active' : ''}`}
        onClick={() => onSelectTab('register')}
      >
        Register
      </button>
    </div>
  );
}
