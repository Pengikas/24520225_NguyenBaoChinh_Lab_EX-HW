import { useId } from 'react';
import { useFormContext } from './FormContext';

export function InputField({ name, label, type = 'text', as = 'input', placeholder }) {
  const { values, errors, touched, handleChange, handleBlur } = useFormContext();
  const id = useId();
  const errorId = `${id}-error`;
  const error = touched[name] ? errors[name] : undefined;

  const commonProps = {
    id,
    name,
    value: values[name] ?? '',
    placeholder,
    onChange: (e) => handleChange(name, e.target.value),
    onBlur: () => handleBlur(name),
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
  };

  return (
    <div className="field-group">
      <label htmlFor={id}>{label}</label>
      {as === 'textarea' ? (
        <textarea rows={4} {...commonProps} />
      ) : (
        <input type={type} {...commonProps} />
      )}
      {error && (
        <span id={errorId} role="alert" className="field-error">
          {error}
        </span>
      )}
    </div>
  );
}
