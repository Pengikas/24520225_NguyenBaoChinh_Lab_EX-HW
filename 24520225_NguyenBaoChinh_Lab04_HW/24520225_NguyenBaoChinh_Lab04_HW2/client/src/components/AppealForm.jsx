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
    errors.representative = 'Bắt buộc nhập tên người đại diện.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.contactEmail.trim())) {
    errors.contactEmail = 'Email liên hệ không hợp lệ.';
  }
  if (!/^https?:\/\/.+/.test(values.evidenceUrl.trim())) {
    errors.evidenceUrl = 'Link bằng chứng phải bắt đầu bằng http:// hoặc https://.';
  }
  if (values.justification.trim().length < 20) {
    errors.justification = 'Lập luận kháng cáo cần tối thiểu 20 ký tự.';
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
        <h3>Nộp Đơn Kháng Cáo ({playerID.toUpperCase()})</h3>
        <InputField
          name="representative"
          label="Người đại diện / Quản lý"
          placeholder="VD: Nguyễn Văn A"
        />
        <InputField
          name="contactEmail"
          label="Email liên hệ"
          type="email"
          placeholder="legal@team.gg"
        />
        <InputField
          name="evidenceUrl"
          label="Link bằng chứng (Replay / Log)"
          type="url"
          placeholder="https://..."
        />
        <InputField
          name="justification"
          label="Lập luận kháng cáo (tối thiểu 20 ký tự)"
          as="textarea"
          placeholder="Trình bày căn cứ giảm nhẹ hoặc phản bác án phạt..."
        />
        {submitError && (
          <p role="alert" className="field-error">
            {submitError}
          </p>
        )}
        <button type="submit" disabled={!isValid || disabled || submitting}>
          {disabled ? 'Hết hạn SLA' : submitting ? 'Đang gửi...' : 'Gửi Đơn Kháng Cáo'}
        </button>
      </form>

      {submittedRecord && (
        <section className="submitted-box" aria-live="polite">
          <h4>Đơn đã lưu vào MongoDB (Live Inspector)</h4>
          <ShowData data={submittedRecord} />
        </section>
      )}
    </FormContext.Provider>
  );
}
