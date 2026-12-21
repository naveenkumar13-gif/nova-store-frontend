import { useEffect, useMemo, useState } from 'react';
import { SUPPORTED_COUNTRIES, validateShippingForm } from '../../../../utils/checkoutValidation';
import {
  getCitiesForState,
  getStatesForCountry,
  lookupIndianPinCode,
} from '../../../../services/locationService';
import SearchableSelect from '../../../../components/ui/SearchableSelect';
import Button from '../../../../components/ui/Button';
import './ShippingForm.css';

const FIELD_ORDER = [
  'fullName',
  'email',
  'phone',
  'street',
  'country',
  'state',
  'city',
  'postalCode',
];

/**
 * Step 1: Shipping Information form with India-specific +91 phone & 6-digit PIN rules,
 * searchable State/City dropdowns, manual city fallback, and optional PIN lookup.
 */
export default function ShippingForm({ values, onChange, onNext }) {
  const [errors, setErrors] = useState({});
  const [isManualCity, setIsManualCity] = useState(false);
  const [pinLookup, setPinLookup] = useState({ status: 'idle', suggestion: null });

  const isIndia = (values.country || 'IN') === 'IN';
  const activeCountry =
    SUPPORTED_COUNTRIES.find((c) => c.code === values.country) || SUPPORTED_COUNTRIES[0];

  const stateOptions = useMemo(
    () => getStatesForCountry(values.country || 'IN'),
    [values.country]
  );

  const cityOptions = useMemo(
    () => getCitiesForState(values.country || 'IN', values.state),
    [values.country, values.state]
  );

  useEffect(() => {
    const pin = values.postalCode || '';
    if (!isIndia || !/^\d{6}$/.test(pin)) {
      return undefined;
    }

    const controller = new AbortController();
    let isActive = true;

    async function runLookup() {
      setPinLookup({ pin, status: 'loading', suggestion: null });
      try {
        const result = await lookupIndianPinCode(pin, {
          signal: controller.signal,
        });
        if (!isActive) return;
        if (result?.found) {
          setPinLookup({
            pin,
            status: 'found',
            suggestion: { state: result.state, city: result.city },
          });
        } else {
          setPinLookup({ pin, status: 'not_found', suggestion: null });
        }
      } catch {
        if (isActive) {
          setPinLookup({ pin, status: 'idle', suggestion: null });
        }
      }
    }

    runLookup();

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [isIndia, values.postalCode]);

  const activePinLookup =
    isIndia && pinLookup.pin === (values.postalCode || '') ? pinLookup : { status: 'idle', suggestion: null };

  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleFieldChange = (field, nextVal) => {
    onChange({ ...values, [field]: nextVal });
    clearError(field);
  };

  const handleCountryChange = (nextCountry) => {
    setIsManualCity(false);
    setPinLookup({ status: 'idle', suggestion: null });
    onChange({
      ...values,
      country: nextCountry,
      state: '',
      city: '',
      postalCode: '',
      phone: nextCountry === 'IN' ? (values.phone || '').replace(/\D/g, '').slice(0, 10) : values.phone,
    });
    setErrors((prev) => ({
      ...prev,
      country: '',
      state: '',
      city: '',
      postalCode: '',
      phone: '',
    }));
  };

  const handleStateChange = (nextState) => {
    setIsManualCity(false);
    onChange({ ...values, state: nextState, city: '' });
    setErrors((prev) => ({ ...prev, state: '', city: '' }));
  };

  const handlePhoneChange = (raw) => {
    const nextPhone = isIndia ? raw.replace(/\D/g, '').slice(0, 10) : raw;
    handleFieldChange('phone', nextPhone);
  };

  const handlePostalChange = (raw) => {
    const nextPostal = isIndia ? raw.replace(/\D/g, '').slice(0, 6) : raw;
    handleFieldChange('postalCode', nextPostal);
  };

  const handleApplyPinSuggestion = () => {
    if (!pinLookup.suggestion) return;
    const { state, city } = pinLookup.suggestion;
    const nextCities = getCitiesForState('IN', state);
    const cityInList = nextCities.some((c) => c.toLowerCase() === (city || '').toLowerCase());
    setIsManualCity(Boolean(city && !cityInList));
    onChange({
      ...values,
      ...(state ? { state } : {}),
      ...(city ? { city } : {}),
    });
    setErrors((prev) => ({ ...prev, state: '', city: '' }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const validationErrors = validateShippingForm(values);
    setErrors(validationErrors);

    const firstInvalid = FIELD_ORDER.find((key) => Boolean(validationErrors[key]));
    if (firstInvalid) {
      const el = document.getElementById(`shipping-${firstInvalid}`);
      if (el) {
        el.focus();
      }
      return;
    }

    onNext();
  };

  return (
    <section className="nova-checkout-card p-3 p-md-4" aria-labelledby="shipping-heading">
      <h2 id="shipping-heading" className="nova-checkout-section-title">
        Shipping Information
      </h2>
      <p className="text-secondary small mb-4">
        Enter the delivery address for your order. Information is kept in memory for this session.
      </p>

      <form onSubmit={handleSubmit} noValidate className="d-flex flex-column gap-3">
        <div>
          <label htmlFor="shipping-fullName" className="nova-checkout-label">
            Full Name <span className="text-danger">*</span>
          </label>
          <input
            id="shipping-fullName"
            type="text"
            className={`form-control nova-checkout-input ${errors.fullName ? 'is-invalid' : ''}`}
            placeholder="Enter your full name"
            autoComplete="name"
            value={values.fullName}
            onChange={(e) => handleFieldChange('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'shipping-fullName-error' : undefined}
          />
          {errors.fullName && (
            <div id="shipping-fullName-error" className="invalid-feedback d-block" role="alert">
              {errors.fullName}
            </div>
          )}
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label htmlFor="shipping-email" className="nova-checkout-label">
              Email Address <span className="text-danger">*</span>
            </label>
            <input
              id="shipping-email"
              type="email"
              className={`form-control nova-checkout-input ${errors.email ? 'is-invalid' : ''}`}
              placeholder="you@example.com"
              autoComplete="email"
              value={values.email}
              onChange={(e) => handleFieldChange('email', e.target.value)}
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'shipping-email-error' : undefined}
            />
            {errors.email && (
              <div id="shipping-email-error" className="invalid-feedback d-block" role="alert">
                {errors.email}
              </div>
            )}
          </div>

          <div className="col-12 col-md-6">
            <label htmlFor="shipping-phone" className="nova-checkout-label">
              Phone Number <span className="text-danger">*</span>
            </label>
            {isIndia ? (
              <div className={`nova-phone-group ${errors.phone ? 'has-error' : ''}`}>
                <span className="nova-phone-prefix" aria-hidden="true">
                  +91
                </span>
                <input
                  id="shipping-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  className="form-control nova-phone-input"
                  placeholder="10-digit mobile number"
                  autoComplete="tel-national"
                  value={values.phone}
                  onChange={(e) => handlePhoneChange(e.target.value)}
                  aria-invalid={Boolean(errors.phone)}
                  aria-describedby={errors.phone ? 'shipping-phone-error' : undefined}
                />
              </div>
            ) : (
              <input
                id="shipping-phone"
                type="tel"
                className={`form-control nova-checkout-input ${errors.phone ? 'is-invalid' : ''}`}
                placeholder={activeCountry.phonePlaceholder}
                autoComplete="tel"
                value={values.phone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'shipping-phone-error' : undefined}
              />
            )}
            {errors.phone && (
              <div id="shipping-phone-error" className="invalid-feedback d-block" role="alert">
                {errors.phone}
              </div>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="shipping-street" className="nova-checkout-label">
            Street Address <span className="text-danger">*</span>
          </label>
          <input
            id="shipping-street"
            type="text"
            className={`form-control nova-checkout-input ${errors.street ? 'is-invalid' : ''}`}
            placeholder="House number, street name, locality"
            autoComplete="street-address"
            value={values.street}
            onChange={(e) => handleFieldChange('street', e.target.value)}
            aria-invalid={Boolean(errors.street)}
            aria-describedby={errors.street ? 'shipping-street-error' : undefined}
          />
          {errors.street && (
            <div id="shipping-street-error" className="invalid-feedback d-block" role="alert">
              {errors.street}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="shipping-apartment" className="nova-checkout-label">
            Apartment or Landmark <span className="text-muted fw-normal">(Optional)</span>
          </label>
          <input
            id="shipping-apartment"
            type="text"
            className="form-control nova-checkout-input"
            placeholder="Apartment, suite, floor, or nearby landmark"
            autoComplete="address-line2"
            value={values.apartment}
            onChange={(e) => handleFieldChange('apartment', e.target.value)}
          />
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            <label htmlFor="shipping-country" className="nova-checkout-label">
              Country <span className="text-danger">*</span>
            </label>
            <select
              id="shipping-country"
              className={`form-select nova-checkout-input ${errors.country ? 'is-invalid' : ''}`}
              autoComplete="country"
              value={values.country}
              onChange={(e) => handleCountryChange(e.target.value)}
              aria-invalid={Boolean(errors.country)}
              aria-describedby={errors.country ? 'shipping-country-error' : undefined}
            >
              {SUPPORTED_COUNTRIES.map((country) => (
                <option key={country.code} value={country.code}>
                  {country.label}
                </option>
              ))}
            </select>
            {errors.country && (
              <div id="shipping-country-error" className="invalid-feedback d-block" role="alert">
                {errors.country}
              </div>
            )}
          </div>

          <div className="col-12 col-md-6">
            <SearchableSelect
              id="shipping-state"
              label="State"
              required
              options={stateOptions}
              value={values.state}
              onChange={handleStateChange}
              placeholder="Search and select state"
              error={errors.state}
            />
          </div>
        </div>

        <div className="row g-3">
          <div className="col-12 col-md-6">
            {isManualCity ? (
              <div>
                <div className="d-flex justify-content-between align-items-center mb-1">
                  <label htmlFor="shipping-city" className="nova-checkout-label mb-0">
                    City <span className="text-danger">*</span>
                  </label>
                  {cityOptions.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold"
                      onClick={() => {
                        setIsManualCity(false);
                        handleFieldChange('city', '');
                      }}
                    >
                      Select from list
                    </button>
                  )}
                </div>
                <input
                  id="shipping-city"
                  type="text"
                  className={`form-control nova-checkout-input ${errors.city ? 'is-invalid' : ''}`}
                  placeholder="Enter your city name"
                  autoComplete="address-level2"
                  value={values.city}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  aria-invalid={Boolean(errors.city)}
                  aria-describedby={errors.city ? 'shipping-city-error' : undefined}
                />
                {errors.city && (
                  <div id="shipping-city-error" className="invalid-feedback d-block" role="alert">
                    {errors.city}
                  </div>
                )}
              </div>
            ) : (
              <SearchableSelect
                id="shipping-city"
                label="City"
                required
                options={cityOptions}
                value={values.city}
                onChange={(nextCity) => handleFieldChange('city', nextCity)}
                disabled={!values.state}
                placeholder={values.state ? 'Search and select city' : 'Select a state first'}
                error={errors.city}
                allowManualEntry={Boolean(values.state)}
                onRequestManualEntry={(typed) => {
                  setIsManualCity(true);
                  handleFieldChange('city', typed || '');
                }}
              />
            )}
          </div>

          <div className="col-12 col-md-6">
            <label htmlFor="shipping-postalCode" className="nova-checkout-label">
              {isIndia ? 'PIN Code' : 'Postal Code'} <span className="text-danger">*</span>
            </label>
            <input
              id="shipping-postalCode"
              type="text"
              inputMode={isIndia ? 'numeric' : 'text'}
              maxLength={isIndia ? 6 : 12}
              className={`form-control nova-checkout-input ${errors.postalCode ? 'is-invalid' : ''}`}
              placeholder={isIndia ? '6-digit PIN code' : activeCountry.postalPlaceholder}
              autoComplete="postal-code"
              value={values.postalCode}
              onChange={(e) => handlePostalChange(e.target.value)}
              aria-invalid={Boolean(errors.postalCode)}
              aria-describedby={errors.postalCode ? 'shipping-postalCode-error' : undefined}
            />
            {errors.postalCode && (
              <div id="shipping-postalCode-error" className="invalid-feedback d-block" role="alert">
                {errors.postalCode}
              </div>
            )}
            {isIndia && activePinLookup.status === 'loading' && (
              <div className="small text-muted mt-1">Looking up PIN code...</div>
            )}
            {isIndia && activePinLookup.status === 'found' && activePinLookup.suggestion && (
              <div className="nova-pin-suggestion mt-1" role="status">
                <span>
                  PIN matches{' '}
                  <strong>
                    {[activePinLookup.suggestion.city, activePinLookup.suggestion.state]
                      .filter(Boolean)
                      .join(', ')}
                  </strong>
                </span>
                <button
                  type="button"
                  className="btn btn-link btn-sm p-0 text-decoration-none fw-bold"
                  onClick={handleApplyPinSuggestion}
                >
                  Apply
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="d-flex justify-content-end pt-2">
          <Button type="submit" variant="primary" className="nova-checkout-next-btn">
            Continue to Payment
          </Button>
        </div>
      </form>
    </section>
  );
}
