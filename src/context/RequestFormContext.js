import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import RequestFormModal from '../components/RequestFormModal/RequestFormModal';

const RequestFormContext = createContext(null);

export function RequestFormProvider({ children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefill, setPrefill] = useState({});

  const openRequestForm = useCallback((options = {}) => {
    setPrefill(options);
    setIsOpen(true);
  }, []);

  const closeRequestForm = useCallback(() => {
    setIsOpen(false);
    setPrefill({});
  }, []);

  const value = useMemo(
    () => ({ openRequestForm, closeRequestForm, isOpen, prefill }),
    [openRequestForm, closeRequestForm, isOpen, prefill]
  );

  return (
    <RequestFormContext.Provider value={value}>
      {children}
      <RequestFormModal />
    </RequestFormContext.Provider>
  );
}

export function useRequestForm() {
  const context = useContext(RequestFormContext);
  if (!context) {
    throw new Error('useRequestForm must be used within RequestFormProvider');
  }
  return context;
}
