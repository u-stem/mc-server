'use client';

import { forwardRef, type SelectHTMLAttributes, useId } from 'react';
import { CONTROL_CLASS, FormField, getFieldIds } from './FormField';
import { ChevronDown } from './Icons';

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  helperText?: string;
  options: SelectOption[];
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, helperText, options, className = '', id, required, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id || generatedId;
    const { errorId, helperId } = getFieldIds(selectId);

    const describedBy =
      [error ? errorId : null, helperText ? helperId : null].filter(Boolean).join(' ') || undefined;

    return (
      <FormField
        controlId={selectId}
        label={label}
        error={error}
        helperText={helperText}
        required={required}
      >
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            required={required}
            aria-invalid={error ? 'true' : undefined}
            aria-describedby={describedBy}
            className={`${CONTROL_CLASS} cursor-pointer appearance-none pr-9 ${error ? 'border-danger' : 'border-line-strong'} ${className}`}
            {...props}
          >
            {options.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-fg-muted"
          />
        </div>
      </FormField>
    );
  }
);

Select.displayName = 'Select';
