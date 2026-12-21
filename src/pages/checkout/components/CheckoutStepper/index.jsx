import { CheckIcon } from '../../../../components/Icons';
import './CheckoutStepper.css';

const STEPS = [
  { number: 1, label: 'Shipping' },
  { number: 2, label: 'Payment' },
  { number: 3, label: 'Review' },
];

/**
 * Three-step checkout progress indicator with completed checkmarks, active blue state, and pending gray state.
 */
export default function CheckoutStepper({ currentStep }) {
  return (
    <nav aria-label="Checkout progress" className="nova-checkout-stepper">
      <ol className="nova-stepper-list">
        {STEPS.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;
          const statusClass = isCompleted
            ? 'is-completed'
            : isActive
              ? 'is-active'
              : 'is-pending';

          return (
            <li
              key={step.number}
              className={`nova-stepper-item ${statusClass}`}
              aria-current={isActive ? 'step' : undefined}
            >
              <span className="nova-stepper-circle">
                {isCompleted ? <CheckIcon size={15} /> : step.number}
              </span>
              <span className="nova-stepper-label">{step.label}</span>
              {index < STEPS.length - 1 && (
                <span
                  className={`nova-stepper-line ${isCompleted ? 'is-completed' : ''}`}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
