import { useState } from 'react';
import { FormContext } from './form/FormContext';
import { InputField } from './form/InputField';
import { ShowData } from './form/ShowData';

const INITIAL_VALUES = {
  representative: '',
  contactEmail: '',
  evidenceUrl: '',
  justification: '',
};

function validateAppeal(values) {
  const errors = {};
  if (!values.representative.trim()) {
    errors.representative = 'Representative or manager name is required.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail.trim())) {
    errors.contactEmail = 'Please enter a valid contact email address.';
  }
  if (!/^https?:\/\/.+/.test(values.evidenceUrl.trim())) {
    errors.evidenceUrl = 'Evidence URL must start with http:// or https://.';
  }
  if (values.justification.trim().length < 20) {
    errors.justification = 'Appeal justification must be at least 20 characters.';
  }
  return errors;
}

export default function AppealForm({ playerID, disabled, onSubmitted }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [submitError, setSubmitError] = useState(null);

  // Synchronous derived validation (ZERO useEffect!)
  const errors = validateAppeal(values);
  const isValid = Object.keys(errors).length === 0;

  const handleChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (name) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      representative: true,
      contactEmail: true,
      evidenceUrl: true,
      justification: true,
    });
    if (!isValid || disabled || submitting) return;

    try {
      setSubmitting(true);
      setSubmitError(null);
      const res = await fetch('http://localhost:4001/api/appeals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ playerID, ...values }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Submit failed');
      setSubmittedRecord(data);
      setValues(INITIAL_VALUES);
      setTouched({});
      onSubmitted?.(data);
    } catch (err) {
      setSubmitError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <FormContext.Provider value={{ values, errors, touched, handleChange, handleBlur }}>
      <form className="appeal-form" onSubmit={handleSubmit} noValidate>
        <h3>Submit Official Appeal ({playerID.toUpperCase()})</h3>
        <InputField
          name="representative"
          label="Representative / Team Manager"
          placeholder="e.g. Alex Nguyen"
        />
        <InputField
          name="contactEmail"
          label="Contact Email"
          type="email"
          placeholder="legal@team.gg"
        />
        <InputField
          name="evidenceUrl"
          label="Evidence URL (Replay / Match Log)"
          type="url"
          placeholder="https://..."
        />
        <InputField
          name="justification"
          label="Appeal Justification (min 20 characters)"
          as="textarea"
          placeholder="Provide mitigating grounds or evidence refuting the sanction..."
        />
        {submitError && (
          <p role="alert" className="field-error">
            {submitError}
          </p>
        )}
        <button type="submit" disabled={!isValid || disabled || submitting}>
          {disabled ? 'SLA Expired' : submitting ? 'Submitting...' : 'Submit Appeal'}
        </button>
      </form>

      {submittedRecord && (
        <section className="submitted-box" aria-live="polite">
          <h4>Saved Appeal Record in MongoDB (Live Inspector)</h4>
          <ShowData data={submittedRecord} />
        </section>
      )}
    </FormContext.Provider>
  );
}
