import { useEffect } from 'react';
import './Privacy.css';

export default function PrivacyPage() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = 'Privacy Policy | NOVA STORE';
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <article className="privacy-page container py-5">
      <h1>Privacy Policy</h1>
      <p>This policy explains how NOVA STORE handles information when you use the store and sign in.</p>

      <h2>Information we collect</h2>
      <p>When you create an account, we collect your name, email address and password. You may also provide a phone number. Passwords are stored as hashes.</p>
      <p>If you choose Google Sign-In, Google provides an account identifier, name, email address and, when available, a profile picture. We use this information to create or identify your store account.</p>
      <p>When you place an order, we collect your shipping name, phone number and address, along with your order details, selected payment method and any order notes you provide.</p>

      <h2>How we use information</h2>
      <p>We use this information to authenticate you, maintain your account, manage your cart and orders, and provide the store’s services. We use session cookies to keep you signed in.</p>

      <h2>Service providers</h2>
      <p>Google handles the sign-in interaction when you choose Google Sign-In. Store infrastructure is hosted using Vercel and Railway. These providers process information as needed to deliver their services.</p>
      <p>Google’s handling of your information is described in the <a href="https://policies.google.com/privacy">Google Privacy Policy</a>.</p>

      <h2>Retention and questions</h2>
      <p>Account and order information is stored to operate the store and maintain order records. For questions or to request access, correction or deletion of your information, contact <a href="mailto:nk11934414@gmail.com">nk11934414@gmail.com</a>.</p>
    </article>
  );
}
