import { NovaBrandIcon } from '../../../../components/Icons';
import shoppingBagsImg from '../../../../assets/auth-shopping-bags.svg';
import './AuthBanner.css';

/**
 * Left-side light-blue welcome banner with NOVA STORE logo, welcome text, and shopping bag artwork.
 */
export default function AuthBanner({ activeTab }) {
  const isRegister = activeTab === 'register';

  return (
    <div className="nova-auth-banner">
      <div className="nova-auth-banner-copy">
        <div className="nova-auth-brand">
          <span className="nova-auth-brand-icon">
            <NovaBrandIcon size={26} />
          </span>
          <span>NOVA STORE</span>
        </div>

        <h1 className="nova-auth-heading">
          {isRegister ? 'Create Account' : 'Welcome Back!'}
        </h1>

        <p className="nova-auth-subtitle">
          {isRegister
            ? 'Join NOVA STORE to save your wishlist, track orders, and enjoy faster checkout.'
            : 'Sign in to your account to continue shopping, track orders and more.'}
        </p>
      </div>

      <div className="nova-auth-illustration-wrap">
        <img
          src={shoppingBagsImg}
          alt="Blue and white NOVA STORE shopping bags"
          className="nova-auth-illustration"
        />
      </div>
    </div>
  );
}
