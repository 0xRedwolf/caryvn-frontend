"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, Clock, LogIn, XCircle } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { walletApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";

const CARD =
  "w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-xs dark:border-white/8 dark:bg-[#0d111c]";

function PaymentCallbackContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { token, refreshUser, isLoading: authLoading } = useAuth();

  const [status, setStatus] = useState<"verifying" | "success" | "failed" | "error" | "need_login">("verifying");
  const [message, setMessage] = useState("");
  const [amount, setAmount] = useState("");
  const [balance, setBalance] = useState("");
  const [hasAttempted, setHasAttempted] = useState(false);

  useEffect(() => {
    if (authLoading) return;

    const reference = searchParams.get("reference") || searchParams.get("trxref") || "";

    if (reference) {
      sessionStorage.setItem("pending_payment_ref", reference);
    }

    const storedRef = reference || sessionStorage.getItem("pending_payment_ref") || "";

    if (!storedRef) {
      setStatus("error");
      setMessage("No payment reference found.");
      return;
    }

    if (token && !hasAttempted) {
      verifyPayment(storedRef);
    } else if (!token) {
      setStatus("need_login");
      setMessage("Please log in to verify your payment.");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, token, authLoading]);

  async function verifyPayment(reference: string) {
    if (!token) return;
    setHasAttempted(true);
    setStatus("verifying");

    try {
      const result = await walletApi.verifyTopup(reference, token);

      if (result.error) {
        setStatus("failed");
        setMessage(result.error);
        return;
      }

      const data = result.data as {
        status: string;
        message: string;
        balance?: string;
        amount?: string;
      };

      if (data?.status === "success") {
        setStatus("success");
        setMessage(data.message || "Payment confirmed!");
        setAmount(data.amount || "");
        setBalance(data.balance || "");
        sessionStorage.removeItem("pending_payment_ref");
        await refreshUser();
      } else {
        setStatus("failed");
        setMessage(data?.message || "Payment failed.");
      }
    } catch {
      setStatus("error");
      setMessage("An error occurred while verifying your payment.");
    }
  }

  return (
    <div className="flex min-h-[60vh] items-center justify-center text-slate-900 dark:text-[#eef1f7]">
      <div className={CARD}>
        {status === "verifying" && (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 text-slate-500 dark:border-white/8 dark:bg-white/4 dark:text-[#a6b0c3]">
              <Clock size={24} strokeWidth={1.8} className="animate-pulse" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Verifying payment</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-[#8a94a8]">
                Please wait while we confirm your payment…
              </p>
            </div>
          </div>
        )}

        {status === "need_login" && (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-200 bg-amber-50 text-amber-600 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffcf6b]">
              <LogIn size={24} strokeWidth={1.9} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Session expired</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-[#8a94a8]">
                {message || "Your session expired during payment. Log in to verify your deposit."}
              </p>
            </div>
            <Link
              href="/login"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Log in to verify payment
            </Link>
          </div>
        )}

        {status === "success" && (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-emerald-50 text-emerald-600 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#3ee6b4]">
              <CheckCircle2 size={26} strokeWidth={2} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Payment successful</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-[#8a94a8]">{message}</p>
            </div>
            {amount && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-emerald-700 dark:text-[#7ff0cd]">
                  Amount added
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums dark:text-[#3ee6b4]">
                  {formatCurrency(amount)}
                </p>
              </div>
            )}
            {balance && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.07] dark:bg-[#121828]/70">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
                  New balance
                </p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums dark:text-[#eef1f7]">
                  {formatCurrency(balance)}
                </p>
              </div>
            )}
            <Link
              href="/dashboard/wallet"
              className="flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Back to wallet
            </Link>
          </div>
        )}

        {(status === "failed" || status === "error") && (
          <div className="space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff8c84]">
              <XCircle size={26} strokeWidth={2} aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-lg font-semibold">Payment {status === "failed" ? "failed" : "error"}</h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-[#8a94a8]">{message}</p>
            </div>
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <Link
                href="/dashboard/wallet"
                className="flex h-11 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8"
              >
                Back to wallet
              </Link>
              <button
                type="button"
                onClick={() => router.back()}
                className="flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-primary text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Try again
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-primary border-t-transparent animate-spin" />
        </div>
      }
    >
      <PaymentCallbackContent />
    </Suspense>
  );
}
