'use client';

import Image from 'next/image';

import React, { useState, useEffect, useRef } from 'react';
import { OTPOrder, otpApi } from '@/lib/api';
import { getToken } from '@/lib/tokenStore';
import Modal from '@/components/ui/Modal';

interface OtpVerificationModalProps {
  order: OTPOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedOrder: OTPOrder) => void;
}

export default function OtpVerificationModal({
  order,
  isOpen,
  onClose,
  onUpdate,
}: OtpVerificationModalProps) {
  const [copiedNumber, setCopiedNumber] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isCanceling, setIsCanceling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const audioPlayedRef = useRef(false);

  // Sound chime upon code arrival
  const playArrivalChime = () => {
    if (audioPlayedRef.current) return;
    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(587.33, audioCtx.currentTime); // D5
      osc.frequency.setValueAtTime(880, audioCtx.currentTime + 0.1); // A5
      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.5);
      audioPlayedRef.current = true;
    } catch {
      console.warn('Audio chime playback omitted or unsupported');
    }
  };

  // Remaining time calculation
  useEffect(() => {
    if (!order?.expires_at) return;
    const calcTime = () => {
      const expiry = new Date(order.expires_at).getTime();
      const now = new Date().getTime();
      const diffSecs = Math.max(0, Math.floor((expiry - now) / 1000));
      setTimeLeft(diffSecs);
    };
    calcTime();
    const interval = setInterval(calcTime, 1000);
    return () => clearInterval(interval);
  }, [order?.expires_at]);

  // Poll SMS status
  useEffect(() => {
    if (!order?.id || !isOpen) return;
    if (order.status !== 'PENDING') return;

    const interval = setInterval(async () => {
      try {
        const token = getToken() || undefined;
        const res = await otpApi.pollSms(order.id, token);
        if (res.data?.order) {
          onUpdate(res.data.order);
          if (res.data.order.status === 'RECEIVED') {
            playArrivalChime();
          }
        }
      } catch (err) {
        console.error('Error polling SMS:', err);
      }
    }, 3500);

    return () => clearInterval(interval);
  }, [order?.id, order?.status, isOpen, onUpdate]);

  useEffect(() => {
    setShowCancelConfirm(false);
  }, [order?.id]);

  if (!isOpen || !order) return null;

  const handleCopyNumber = () => {
    navigator.clipboard.writeText(order.phone_number);
    setCopiedNumber(true);
    setTimeout(() => setCopiedNumber(false), 2000);
  };

  const handleCopyCode = () => {
    if (order.sms_code) {
      navigator.clipboard.writeText(order.sms_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  const handleCancel = () => {
    setShowCancelConfirm(true);
    setCancelError(null);
  };

  const executeCancel = async () => {
    setIsCanceling(true);
    setCancelError(null);
    try {
      const token = getToken() || undefined;
      const res = await otpApi.cancelOrder(order.id, token);
      if (res.error) {
        setCancelError(res.error);
      } else if (res.data?.order) {
        setShowCancelConfirm(false);
        onUpdate(res.data.order);
        onClose();
      }
    } catch (err) {
      setCancelError((err instanceof Error ? err.message : '') || 'Failed to cancel order');
    } finally {
      setIsCanceling(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const orderCreatedTime = new Date(order.created_at).getTime();
  const secondsElapsed = Math.floor((new Date().getTime() - orderCreatedTime) / 1000);
  const cancelUnlocked = secondsElapsed >= 120;
  const secondsUntilCancel = Math.max(0, 120 - secondsElapsed);

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      label={`${order.service_name} verification number ${order.phone_number}`}
      showClose={false}
      panelClassName="bg-white rounded-2xl border border-slate-200 shadow-2xl p-6 sm:p-8 max-w-lg w-full text-center animate-in zoom-in-95 duration-150 relative dark:bg-[#0d111c] dark:border-white/9 dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)] text-slate-900 dark:text-[#eef1f7]"
    >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close verification dialog"
          className="absolute top-4 right-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-[#8a94a8] dark:hover:bg-white/6 dark:hover:text-white"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Top Service Badge */}
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-primary dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]">
          <Image
            src={`/flags/${(order.country || '').toLowerCase()}.svg`}
            alt={order.country}
            width={16}
            height={12}
            unoptimized
            className="h-3 w-4 rounded-xs border border-slate-200/80 object-cover dark:border-white/10"
            onError={(e) => {
              (e.target as HTMLElement).style.display = 'none';
            }}
          />
          <span>{order.country}</span>
          <span>•</span>
          <span>{order.service_name}</span>
        </div>

        {/* Status Pill */}
        <div className="mb-4">
          {order.status === 'PENDING' && (
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/80 bg-amber-50 px-3.5 py-1 text-xs font-semibold text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75 animate-ping" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-amber-500" />
              </span>
              <span>Listening for incoming SMS…</span>
            </span>
          )}
          {order.status === 'RECEIVED' && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200/80 bg-emerald-50 px-3.5 py-1 text-xs font-semibold text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              <span>SMS code received</span>
            </span>
          )}
          {(order.status === 'REFUNDED' || order.status === 'CANCELED' || order.status === 'EXPIRED') && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100 px-3.5 py-1 text-xs font-medium text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
              <span>{order.formatted_status || order.status} (100% refunded)</span>
            </span>
          )}
        </div>

        {/* Assigned Number Card */}
        <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-[#121828]/70">
          <p className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
            Allocated virtual phone number
          </p>
          <p className="font-mono text-2xl font-bold tracking-tight select-all sm:text-3xl">
            {order.phone_number}
          </p>
          <button
            type="button"
            onClick={handleCopyNumber}
            className={`mt-2.5 inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-1.5 text-xs font-semibold transition-colors ${
              copiedNumber
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-100 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8'
            }`}
          >
            {copiedNumber ? (
              <>
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
                <span>Copied to clipboard</span>
              </>
            ) : (
              <>
                <svg className="h-3.5 w-3.5 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
                <span>Copy number</span>
              </>
            )}
          </button>
        </div>

        {/* Code Delivery or Listening Area */}
        {order.status === 'RECEIVED' && order.sms_code ? (
          <div className="mb-5 rounded-2xl border border-emerald-200 bg-emerald-50/80 p-5 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/8">
            <span className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-800 dark:text-[#7ff0cd]">
              Verification code
            </span>
            <span className="my-2 block font-mono text-4xl font-bold tracking-widest text-emerald-700 select-all sm:text-5xl dark:text-[#3ee6b4]">
              {order.sms_code}
            </span>

            {order.full_sms && (
              <p className="my-2 rounded-xl border border-emerald-100 bg-white/90 p-3 text-left font-mono text-xs wrap-break-word text-slate-600 dark:border-[#3ee6b4]/20 dark:bg-white/4 dark:text-[#a6b0c3]">
                {order.full_sms}
              </p>
            )}

            <button
              type="button"
              onClick={handleCopyCode}
              className={`mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl px-6 py-2.5 text-xs font-semibold transition-all ${
                copiedCode ? 'bg-emerald-700 text-white shadow-md' : 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
              }`}
            >
              {copiedCode ? 'Code copied' : 'Copy code'}
            </button>
          </div>
        ) : order.status === 'PENDING' ? (
          <div className="mb-4 py-4">
            <div className="mb-2 flex items-center justify-center gap-2 font-mono text-xs font-semibold text-slate-600 dark:text-[#a6b0c3]">
              <svg className="h-4 w-4 text-slate-400 animate-pulse dark:text-[#6b7386]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Time remaining: {formatTimer(timeLeft)}</span>
            </div>
            <p className="mx-auto max-w-sm text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
              Enter this phone number in {order.service_name}. As soon as the SMS is sent, the code appears here.
            </p>
          </div>
        ) : (
          <div className="mb-4 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-500 dark:border-white/[0.07] dark:bg-[#121828]/70 dark:text-[#8a94a8]">
            This verification session has ended. Your wallet has been 100% refunded.
          </div>
        )}

        {/* Cancellation confirmation */}
        {showCancelConfirm && (
          <div className="animate-in fade-in zoom-in-95 my-3 rounded-2xl border border-rose-200/90 bg-rose-50/90 p-4 text-left duration-150 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10">
            <div className="mb-1 flex items-center gap-2 text-xs font-semibold text-rose-800 dark:text-[#ffb3ad]">
              <svg className="h-4 w-4 shrink-0 text-rose-600 dark:text-[#ff8c84]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>Cancel number &amp; full refund</span>
            </div>
            <p className="mb-3 text-xs leading-relaxed text-rose-700 dark:text-[#ffb3ad]">
              Are you sure you want to cancel this number? Your wallet balance will be 100% refunded immediately.
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={executeCancel}
                disabled={isCanceling}
                className="cursor-pointer rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:opacity-50"
              >
                {isCanceling ? 'Canceling…' : 'Yes, cancel & refund'}
              </button>
              <button
                type="button"
                onClick={() => setShowCancelConfirm(false)}
                disabled={isCanceling}
                className="cursor-pointer rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
              >
                Keep waiting
              </button>
            </div>
          </div>
        )}

        {/* Footer actions */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs sm:flex-row dark:border-white/[0.07]">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-500 dark:text-[#8a94a8]">
            <svg className="h-3.5 w-3.5 shrink-0 text-primary dark:text-[#8ab4ff]" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span>100% auto-refund guarantee</span>
          </span>

          {order.status === 'PENDING' && !showCancelConfirm && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={!cancelUnlocked || isCanceling}
              className={`cursor-pointer rounded-xl border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                cancelUnlocked
                  ? 'border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad] dark:hover:bg-[#ff5a52]/18'
                  : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400 dark:border-white/[0.07] dark:bg-white/4 dark:text-[#6b7386]'
              }`}
            >
              {isCanceling ? 'Canceling…' : cancelUnlocked ? 'Cancel & refund' : `Cancel in ${secondsUntilCancel}s`}
            </button>
          )}
        </div>

        {cancelError && <p className="mt-2 text-xs font-medium text-rose-600 dark:text-[#ff8c84]">{cancelError}</p>}
    </Modal>
  );
}
