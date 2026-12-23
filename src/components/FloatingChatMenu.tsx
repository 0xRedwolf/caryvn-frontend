'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

const WHATSAPP_NUMBER = '2348158431703';
const PREFILL_MESSAGE = encodeURIComponent(
  'Hello, I need help with my account / deposit.',
);
const WA_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${PREFILL_MESSAGE}`;

export default function FloatingChatMenu() {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const openTawkChat = useCallback(() => {
    if (window.Tawk_API?.showWidget) {
      window.Tawk_API.showWidget();
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (window.Tawk_API as any)?.maximize?.();
    }
    setIsOpen(false);
  }, []);

  // Dock "Support" slot opens the same sheet.
  useEffect(() => {
    const handler = () => setIsOpen(true);
    window.addEventListener('caryvn:open-chat', handler);
    return () => window.removeEventListener('caryvn:open-chat', handler);
  }, []);

  // Close on outside click / Escape.
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  return (
    <div
      ref={menuRef}
      className={`${
        isOpen ? 'flex' : 'hidden lg:flex'
      } fixed right-4 bottom-[calc(108px+env(safe-area-inset-bottom))] lg:right-6 lg:bottom-6 z-60 flex-col items-end gap-3`}
    >
      {/* Menu Options */}
      <div
        id="chat-sheet"
        className={`flex flex-col gap-3 transition-all duration-300 origin-bottom ${
          isOpen ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-95 translate-y-4 pointer-events-none'
        }`}
        aria-hidden={!isOpen}
      >
        {/* WhatsApp Option */}
        <a
          href={WA_URL}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={isOpen ? 0 : -1}
          className="flex items-center gap-3 group justify-end"
          onClick={() => setIsOpen(false)}
        >
          <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#0d111c] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#eef1f7] text-sm font-semibold shadow-lg">
            WhatsApp
          </span>
          <span className="w-12 h-12 rounded-full bg-[#25D366] text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 shrink-0">
            <svg viewBox="0 0 24 24" className="w-6 h-6 fill-current" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
          </span>
        </a>

        {/* Tawk.to Option */}
        <button
          onClick={openTawkChat}
          type="button"
          tabIndex={isOpen ? 0 : -1}
          className="flex items-center gap-3 group justify-end"
        >
          <span className="px-3 py-1.5 rounded-lg bg-white dark:bg-[#0d111c] border border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#eef1f7] text-sm font-semibold shadow-lg">
            Live chat
          </span>
          <span className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shadow-lg transition-transform group-hover:scale-105 shrink-0">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
          </span>
        </button>
      </div>

      {/* Main Toggle Button */}
      <div className="relative flex justify-end">
        {/* Description banner */}
        <div
          className={`absolute bottom-full right-0 mb-3 px-3.5 py-1.5 rounded-xl bg-white dark:bg-[#0d111c] shadow-xl border border-slate-200 dark:border-white/10 text-slate-900 dark:text-[#eef1f7] text-[11px] font-semibold whitespace-nowrap transition-all duration-300 origin-bottom-right ${
            isOpen ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100 scale-100'
          }`}
        >
          An admin is available to chat
        </div>

        {/* Pulsing ring when closed (respects reduced motion via CSS) */}
        {!isOpen && (
          <span className="cv-chat-ping absolute inset-0 rounded-full bg-primary animate-ping opacity-60" aria-hidden="true" />
        )}
        <button
          onClick={() => setIsOpen(!isOpen)}
          type="button"
          aria-label={isOpen ? 'Close support chat options' : 'Open support chat options'}
          aria-expanded={isOpen}
          aria-controls="chat-sheet"
          className="relative w-12 h-12 lg:w-14 lg:h-14 rounded-full bg-primary text-white flex items-center justify-center shadow-xl hover:shadow-primary/50 transition-all duration-300 hover:scale-105 z-10 cursor-pointer"
        >
          <svg
            className={`w-5 h-5 lg:w-6 lg:h-6 absolute transition-all duration-300 ${isOpen ? '-rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
          </svg>
          <svg
            className={`w-5 h-5 lg:w-6 lg:h-6 absolute transition-all duration-300 ${isOpen ? 'rotate-0 scale-100 opacity-100' : 'rotate-90 scale-0 opacity-0'}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
