import { createContext, useContext } from 'react';

export const FormContext = createContext(null);

// eslint-disable-next-line react/only-export-components
export function useFormContext() {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error('useFormContext must be used inside <AppealForm>');
  return ctx;
}
