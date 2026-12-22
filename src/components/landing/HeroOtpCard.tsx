'use client';

import { useEffect, useState } from 'react';
import { useMotionPreference, useElementActive } from './MotionContext';

const EXAMPLES = [
  { name: 'WhatsApp', country: 'United States', iso: 'US', phone: '+1 (646) 882-9410', code: '849204' },
  { name: 'Telegram', country: 'United Kingdom', iso: 'GB', phone: '+44 7400 112 938', code: '317650' },
  { name: 'Google', country: 'United States', iso: 'US', phone: '+1 (415) 555-0182', code: '204881' },
  { name: 'OpenAI', country: 'Germany', iso: 'DE', phone: '+49 1512 345 6789', code: '592047' },
  { name: 'Instagram', country: 'Canada', iso: 'CA', phone: '+1 (647) 555-0113', code: '785310' },
  { name: 'Discord', country: 'Netherlands', iso: 'NL', phone: '+31 6 1234 5678', code: '461928' },
];

const CHAR_MS = 28;
const WAIT_MS = 1300;
const DIGIT_MS = 95;
const HOLD_MS = 4200;

export default function HeroOtpCard() {
  const { ref, running } = useElementActive<HTMLDivElement>(0.1);
  const { reducedMotion } = useMotionPreference();
  const animating = running && !reducedMotion;
  const [state, setState] = useState({ index: 0, elapsed: 0 });

  const ex = EXAMPLES[state.index];
  const phoneLen = ex.phone.length;
  const typingEnd = phoneLen * CHAR_MS;
  const codeStart = typingEnd + WAIT_MS;
  const codeEnd = codeStart + 6 * DIGIT_MS;
  const cycle = codeEnd + HOLD_MS;

  useEffect(() => {
    if (!animating) return;
    let startedAt = performance.now();
    const id = window.setInterval(() => {
      const t = performance.now() - startedAt;
      if (t >= cycle) {
        startedAt = performance.now();
        setState((prev) => ({ index: (prev.index + 1) % EXAMPLES.length, elapsed: 0 }));
      } else {
        setState((prev) => ({ index: prev.index, elapsed: t }));
      }
    }, 40);
    return () => window.clearInterval(id);
  }, [animating, cycle]);

  const index = state.index;
  const elapsed = animating ? state.elapsed : Number.POSITIVE_INFINITY;
  const isStatic = !animating;
  const typedPhone = isStatic ? ex.phone : ex.phone.slice(0, Math.floor(elapsed / CHAR_MS));
  const isTypingPhone = !isStatic && elapsed < typingEnd;
  const digits = isStatic || elapsed >= codeEnd
    ? 6
    : elapsed < codeStart
      ? 0
      : Math.min(6, Math.floor((elapsed - codeStart) / DIGIT_MS) + 1);
  const received = isStatic || elapsed >= codeEnd;

  return (
    <div ref={ref} className="cv-glass cv-hero-card">
      <div className="cv-card-top">
        <div className="cv-traffic" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <span className="cv-card-title">OTP terminal</span>
        <span className={`cv-chip ${received ? 'cv-chip-mint' : ''}`}>
          <span
            className="cv-dot-live"
            style={{ width: 6, height: 6, animationPlayState: animating ? 'running' : 'paused' }}
          />
          {received ? 'Code received' : 'Listening'}
        </span>
      </div>

      <div>
        <div className="cv-card-field-label">
          <span>Service</span>
          <span className="cv-mono" style={{ letterSpacing: 0 }}>
            demo
          </span>
        </div>
        <div className="cv-service-swap" data-state="in" key={index}>
          <span style={{ fontWeight: 600, fontSize: '1.0625rem' }}>{ex.name}</span>
          <span className="cv-chip">
            {ex.country} ({ex.iso})
          </span>
        </div>
      </div>

      <div className="cv-card-field">
        <div className="cv-card-field-label">
          <span>Virtual number</span>
          <span className="cv-mono" style={{ letterSpacing: 0 }}>
            {isTypingPhone ? 'assigning…' : 'active'}
          </span>
        </div>
        <div className="cv-phone">
          {typedPhone}
          {!isStatic && <span className="cv-typing-cursor" />}
        </div>
      </div>

      <div className="cv-otp-box">
        <div className="cv-card-field-label" style={{ marginBottom: 0 }}>
          <span style={{ color: received ? 'var(--cv-mint)' : undefined }}>
            {received ? `${ex.name} code received` : 'Waiting for SMS…'}
          </span>
          <span className="cv-mono" style={{ letterSpacing: 0 }}>
            {received ? 'now' : ''}
          </span>
        </div>

        {received || digits > 0 ? (
          <div className="cv-otp-code" aria-label="Example verification code">
            {ex.code.split('').map((d, i) => (
              <span key={i} className={`cv-otp-digit ${i < digits ? '' : 'is-empty'}`}>
                {i < digits ? d : '·'}
              </span>
            ))}
          </div>
        ) : (
          <div className="cv-wait-row">
            <span className="cv-dot-live" style={{ animationPlayState: animating ? 'running' : 'paused' }} />
            Polling for the message
          </div>
        )}

        <p className="cv-small" style={{ textAlign: 'center', fontSize: '0.75rem' }}>
          {received
            ? 'The code appears here the moment the SMS lands.'
            : 'Your number is live. Keep this screen open.'}
        </p>
      </div>

      <div className="cv-card-foot">
        <span className="cv-demo-tag">Illustrative sample data</span>
        <span className="cv-mono cv-mint" style={{ fontSize: '0.6875rem' }}>
          100% auto-refund if no SMS
        </span>
      </div>
    </div>
  );
}
