import { useState } from 'react';
import {
  EyeIcon,
  EyeOffIcon,
  GoogleLogoIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from '../../../../components/Icons';
import FormInput from '../../../../components/ui/FormInput';
import Button from '../../../../components/ui/Button';
import { validateRegisterForm } from '../../../../utils/validation';
import { registerWithEmail, signInWithGoogle } from '../../../../services/authService';

/**
 * Registration form with name, email, password, confirm password, and inline validation.
 */
export default function RegisterForm({ onSwitchToLogin, onAuthSuccess }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setNotice(null);

    const validationErrors = validateRegisterForm({
      name,
      email,
      password,
      confirmPassword,
    });
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await registerWithEmail({ name, email, password });
      if (result.ok) {
        onAuthSuccess(result.user, result.message || 'Account created successfully.');
      } else {
        setNotice({ type: 'danger', message: result.message });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    const result = await signInWithGoogle();
    setNotice({ type: 'info', message: result.message });
  };

  return (
    <div id="auth-panel-register" role="tabpanel" aria-labelledby="auth-tab-register">
      <form className="d-flex flex-column gap-3" onSubmit={handleSubmit} noValidate>
        <FormInput
          id="register-name"
          label="Full Name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
          }}
          placeholder="Enter your full name"
          autoComplete="name"
          icon={<UserIcon size={18} />}
          error={errors.name}
        />

        <FormInput
          id="register-email"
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
          id="register-password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
          }}
          placeholder="Create a password (min. 6 characters)"
          autoComplete="new-password"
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

        <FormInput
          id="register-confirm-password"
          label="Confirm Password"
          type={showConfirmPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (errors.confirmPassword) {
              setErrors((prev) => ({ ...prev, confirmPassword: '' }));
            }
          }}
          placeholder="Re-enter your password"
          autoComplete="new-password"
          icon={<LockIcon size={18} />}
          trailingAction={
            <button
              type="button"
              className="nova-password-toggle"
              aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
              aria-pressed={showConfirmPassword}
              onClick={() => setShowConfirmPassword((prev) => !prev)}
            >
              {showConfirmPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
            </button>
          }
          error={errors.confirmPassword}
        />

        <Button type="submit" variant="primary" fullWidth disabled={isSubmitting}>
          {isSubmitting ? 'Creating Account...' : 'Create Account'}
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
          Already have an account?{' '}
          <button
            type="button"
            className="btn btn-link btn-sm p-0 align-baseline text-decoration-none fw-bold nova-auth-link"
            onClick={onSwitchToLogin}
          >
            Sign In
          </button>
        </p>
      </form>
    </div>
  );
}
