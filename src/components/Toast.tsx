import React from 'react';
import { useFinance } from '../context/FinanceContext';

export const Toast: React.FC = () => {
  const { toastMsg } = useFinance();

  return (
    <div
      className={`fixed bottom-8 right-8 bg-inverse-surface text-inverse-on-surface px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3 transition-all duration-300 z-[100] pointer-events-none ${
        toastMsg ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'
      }`}
      role="status"
      aria-live="polite"
    >
      <span className="material-symbols-outlined material-symbols-filled text-secondary-fixed text-[20px]">
        check_circle
      </span>
      <span className="font-label-md font-medium">{toastMsg}</span>
    </div>
  );
};
