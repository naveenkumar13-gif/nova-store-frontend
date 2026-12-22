import { useEffect, useRef, useState } from 'react';
import { GoogleLogoIcon } from '../Icons';
import Button from '../ui/Button';
import { useToast } from '../../hooks/useToast';
import { getGoogleClientId, signInWithGoogle } from '../../services/authService';
import './GoogleSignInButton.css';

let scriptPromise;
let activeCallback;
let initializedClientId;

function loadGoogleIdentity() {
  if (window.google?.accounts?.id) return Promise.resolve(window.google.accounts.id);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.onload = () => window.google?.accounts?.id
        ? resolve(window.google.accounts.id)
        : reject(new Error('Google sign-in could not be loaded'));
      script.onerror = () => reject(new Error('Google sign-in could not be loaded'));
      document.head.appendChild(script);
    }).catch((error) => {
      scriptPromise = undefined;
      throw error;
    });
  }
  return scriptPromise;
}

export default function GoogleSignInButton({ onAuthSuccess }) {
  const element = useRef(null);
  const successRef = useRef(onAuthSuccess);
  const toast = useToast();
  const toastRef = useRef(toast);
  const [ready, setReady] = useState(false);

  useEffect(() => { successRef.current = onAuthSuccess; }, [onAuthSuccess]);
  useEffect(() => { toastRef.current = toast; }, [toast]);

  useEffect(() => {
    let mounted = true;
    const callback = async (response) => {
      if (!response.credential) return;
      const result = await signInWithGoogle(response.credential);
      if (!mounted) return;
      if (result.ok) {
        toastRef.current.success(result.message);
        successRef.current(result.user, result.message);
      } else {
        toastRef.current.error(result.message);
      }
    };

    async function initialize() {
      try {
        const clientId = await getGoogleClientId();
        if (!clientId || !mounted) return;
        const identity = await loadGoogleIdentity();
        if (!mounted || !element.current) return;
        activeCallback = callback;
        if (initializedClientId !== clientId) {
          identity.initialize({ client_id: clientId, callback: (response) => activeCallback?.(response) });
          initializedClientId = clientId;
        }
        element.current.replaceChildren();
        identity.renderButton(element.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          width: Math.min(400, Math.max(200, Math.floor(element.current.clientWidth || 400))),
        });
        setReady(true);
      } catch {
        // Keep the fallback button available when Google cannot be reached.
      }
    }
    initialize();
    return () => {
      mounted = false;
      if (activeCallback === callback) activeCallback = undefined;
    };
  }, []);

  return (
    <div className="nova-google-btn-wrap">
      <Button
        type="button"
        variant="google"
        fullWidth
        onClick={
          ready
            ? undefined
            : () => toast.info('Google sign-in is currently unavailable. Please try again shortly.')
        }
      >
        <GoogleLogoIcon size={18} />
        <span>Continue with Google</span>
      </Button>
      <div
        ref={element}
        className={ready ? 'nova-google-btn-overlay' : 'd-none'}
        aria-hidden={!ready}
      />
    </div>
  );
}
