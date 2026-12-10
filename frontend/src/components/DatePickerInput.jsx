import React, { useRef } from 'react';
import { CalendarDays } from 'lucide-react';

export function DatePickerInput({ className = '', ...props }) {
  const inputRef = useRef(null);
  const openPicker = () => {
    const input = inputRef.current;
    if (!input) return;
    input.focus();
    if (typeof input.showPicker === 'function') {
      try { input.showPicker(); } catch { input.click(); }
    } else {
      input.click();
    }
  };

  return (
    <div className="relative min-w-0">
      <input ref={inputRef} {...props} className={`${className} [color-scheme:dark] pr-12`} />
      <button type="button" onClick={openPicker} aria-label="Abrir calendario" className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-xl text-[#D4AF37] transition-colors hover:bg-white/5 hover:text-[#F59E0B] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#D4AF37]">
        <CalendarDays className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
