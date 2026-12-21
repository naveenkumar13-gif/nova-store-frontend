import { validateEmail } from './validation';

export const SUPPORTED_COUNTRIES = [
  { code: 'IN', label: 'India', postalPlaceholder: 'e.g. 560001', phonePlaceholder: 'e.g. 9876543210' },
  { code: 'US', label: 'United States', postalPlaceholder: 'e.g. 94107', phonePlaceholder: 'e.g. 4155550199' },
  { code: 'GB', label: 'United Kingdom', postalPlaceholder: 'e.g. SW1A 1AA', phonePlaceholder: 'e.g. 07911123456' },
  { code: 'CA', label: 'Canada', postalPlaceholder: 'e.g. M5V 2T6', phonePlaceholder: 'e.g. 4165550199' },
  { code: 'AU', label: 'Australia', postalPlaceholder: 'e.g. 2000', phonePlaceholder: 'e.g. 0412345678' },
];

const POSTAL_RULES = {
  IN: {
    regex: /^\d{6}$/,
    message: 'Enter a valid 6-digit Indian PIN code.',
  },
  US: {
    regex: /^\d{5}(-\d{4})?$/,
    message: 'Enter a valid 5-digit US ZIP code (or ZIP+4).',
  },
  GB: {
    regex: /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i,
    message: 'Enter a valid UK postcode (e.g. SW1A 1AA).',
  },
  CA: {
    regex: /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z]\s?\d[ABCEGHJ-NPRSTV-Z]\d$/i,
    message: 'Enter a valid Canadian postal code (e.g. M5V 2T6).',
  },
  AU: {
    regex: /^\d{4}$/,
    message: 'Enter a valid 4-digit Australian postcode.',
  },
};

const PHONE_RULES = {
  IN: {
    regex: /^\d{10}$/,
    message: 'Enter a valid 10-digit Indian mobile number.',
  },
  US: {
    regex: /^(?:\+1|1)?\d{10}$/,
    message: 'Enter a valid 10-digit US phone number.',
  },
  CA: {
    regex: /^(?:\+1|1)?\d{10}$/,
    message: 'Enter a valid 10-digit Canadian phone number.',
  },
  GB: {
    regex: /^(?:\+44|0)\d{9,10}$/,
    message: 'Enter a valid UK phone number.',
  },
  AU: {
    regex: /^(?:\+61|0)\d{9}$/,
    message: 'Enter a valid Australian phone number.',
  },
};

export function validateShippingForm(values) {
  const errors = {};

  if (!values.fullName?.trim() || values.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name (at least 2 characters).';
  }

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const country = values.country || 'IN';
  const rawPhone = (values.phone || '').trim();
  const normalizedPhone =
    country === 'IN' ? rawPhone.replace(/\D/g, '') : rawPhone.replace(/[\s\-()]/g, '');

  if (!normalizedPhone) {
    errors.phone = 'Phone number is required.';
  } else {
    const phoneRule = PHONE_RULES[country] || {
      regex: /^\+?\d{7,15}$/,
      message: 'Please enter a valid phone number.',
    };
    if (!phoneRule.regex.test(normalizedPhone)) {
      errors.phone = phoneRule.message;
    }
  }

  if (!values.street?.trim() || values.street.trim().length < 4) {
    errors.street = 'Please enter your street address.';
  }

  if (!country) {
    errors.country = 'Please select a country.';
  }

  if (!values.state?.trim()) {
    errors.state = 'State / Province is required.';
  }

  if (!values.city?.trim()) {
    errors.city = 'City is required.';
  }

  const postal = (values.postalCode || '').trim();
  if (!postal) {
    errors.postalCode = country === 'IN' ? 'PIN code is required.' : 'Postal code is required.';
  } else {
    const postalRule = POSTAL_RULES[country] || {
      regex: /^[A-Za-z0-9\s-]{3,10}$/,
      message: 'Please enter a valid postal code.',
    };
    if (!postalRule.regex.test(postal)) {
      errors.postalCode = postalRule.message;
    }
  }

  return errors;
}
