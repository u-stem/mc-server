'use client';

import { forwardRef, type InputHTMLAttributes, useId } from 'react';
import { CONTROL_CLASS, FormField, getFieldIds } from './FormField';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, helperText, className = '', id, required, ...props }, ref) => {
    const generatedId = useId();
    const inputId = id || generatedId;
    const { errorId, helperId } = getFieldIds(inputId);

    const describedBy =
      [error ? errorId : null, helperText ? helperId : null].filter(Boolean).join(' ') || undefined;

    return (
      <FormField
        controlId={inputId}
        label={label}
        error={error}
        helperText={helperText}
        required={required}
      >
        <input
          ref={ref}
          id={inputId}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`${CONTROL_CLASS} ${error ? 'border-danger' : 'border-line-strong'} ${className}`}
          {...props}
        />
      </FormField>
    );
  }
);

Input.displayName = 'Input';
