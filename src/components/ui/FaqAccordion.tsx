'use client';

import { useState } from 'react';

export interface AccordionItem {
  q: string;
  a: string;
  category?: string;
}

interface FaqAccordionProps {
  items: AccordionItem[];
  /** Index open on first render (null = all closed). */
  defaultOpen?: number | null;
  /** Show the small mono category label above each question. */
  showCategory?: boolean;
  idPrefix?: string;
  /** Allow multiple panels open (default: single open). */
  allowMultiple?: boolean;
}

/** Accessible FAQ accordion matching the landing's Night Signal styling. */
export default function FaqAccordion({
  items,
  defaultOpen = null,
  showCategory = false,
  idPrefix = 'faq',
  allowMultiple = false,
}: FaqAccordionProps) {
  const [open, setOpen] = useState<number[]>(defaultOpen === null ? [] : [defaultOpen]);

  const toggle = (index: number) => {
    setOpen((prev) => {
      if (prev.includes(index)) return prev.filter((i) => i !== index);
      return allowMultiple ? [...prev, index] : [index];
    });
  };

  return (
    <div className="cv-faq">
      {items.map((item, index) => {
        const isOpen = open.includes(index);
        const buttonId = `${idPrefix}-btn-${index}`;
        const panelId = `${idPrefix}-panel-${index}`;
        return (
          <div className="cv-faq-item" key={`${item.q}-${index}`}>
            <button
              type="button"
              id={buttonId}
              className="cv-faq-btn"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => toggle(index)}
            >
              <span className="flex flex-col gap-1.5 text-left">
                {showCategory && item.category && (
                  <span className="cv-mono text-[10px] uppercase tracking-[0.1em] text-[var(--cv-accent-2)]">
                    {item.category}
                  </span>
                )}
                <span>{item.q}</span>
              </span>
              <span className="cv-faq-icon" aria-hidden="true" />
            </button>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              className={`cv-faq-panel ${isOpen ? 'is-open' : ''}`}
            >
              <div className="cv-faq-panel-inner">
                <p className="cv-faq-answer">{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
