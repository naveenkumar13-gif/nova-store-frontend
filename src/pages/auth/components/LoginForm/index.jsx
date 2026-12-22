import { useState } from 'react';
import {
  EyeIcon,
  EyeOffIcon,
  GoogleLogoIcon,
  LockIcon,
  MailIcon,
} from '../../../../components/Icons';
import FormInput from '../../../../components/ui/FormInput';
import Button from '../../../../components/ui/Button';
import { validateLoginForm } from '../../../../utils/validation';
import {
  requestPasswordReset,
  signInWithEmail,
  signInWithGoogle,
} from '../../../../services/authService';

/**
 * Sign In form with inline validation, password visibility toggle, and demo auth feedback.
 */
export default function LoginForm({ onSwitchToRegister, onAuthSuccess }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice(null);

    const validationErrors = validateLoginForm({ email, password });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await signInWithEmail({ email, password });
      if (result.ok) {
        onAuthSuccess(result.user, result.message || 'Signed in successfully.');
      } else {
        setNotice({ type: 'danger', message: result.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    const result = await requestPasswordReset();
    setNotice({ type: 'info', message: result.message });
  };

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();
    setNotice({ type: 'info', message: result.message });
  };

  return (
    <div id="auth-panel-login" role="tabpanel" aria-labelledby="auth-tab-login">
      <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
        <FormInput
          id="login-email"
          label="Email Address"
          type="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
          }}
          placeholder="Enter your email"
          autoComplete="email"
          icon={<MailIcon size={18} />}
          error={errors.email}
        />

        <FormInput
          id="login-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          placeholder="Enter your password"
          autoComplete="current-password"
          icon={<LockIcon size={18} />}
          trailingAction={
            <button
              type="button"
              className="nova-password-toggle"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              aria-pressed={showPassword}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          }
          error={errors.password}
        />

        <div className="d-flex justify-content-end">
          <button
            type="button"
            className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold nova-auth-link"
            onClick={handleForgotPassword}
          >
            Forgot Password?
          </button>
        </div>

        <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Signing In...' : 'Sign In'}
        </Button>

        {notice && (
          <div className="alert alert-info py-2 px-3 small mb-0" role="status">
            {notice.message}
          </div>
        )}

        <div className="nova-auth-divider">
          <span>or</span>
        </div>

        <Button type="button" variant="google" fullWidth onClick={handleGoogleSignIn}>
          <GoogleLogoIcon size={18} />
          <span>Continue with Google</span>
        </Button>

        <p className="text-center small text-secondary mb-0 mt-2">
          Don&apos;t have an account?{' '}
          <button
            type="button"
            className="btn btn-link btn-sm p-0 align-baseline text-decoration-none fw-bold nova-auth-link"
            onClick={onSwitchToRegister}
          >
            Register Now
          </button>
        </p>
      </form>
    </div>
  );
}
