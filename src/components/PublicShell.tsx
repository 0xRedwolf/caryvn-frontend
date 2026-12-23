'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface PublicShellProps {
  children: ReactNode;
  /** Optional breadcrumb label shown in the page header. */
  eyebrow?: string;
  title?: ReactNode;
  lead?: ReactNode;
  /** Home link shown as "← Back to home" (used on auth/standalone surfaces). */
  backLink?: boolean;
  /** Hide Navbar/Footer (auth split layout brings its own chrome). */
  bare?: boolean;
  className?: string;
}

/**
 * Dark "Night Signal" shell shared by public marketing + legal pages.
 * Scopes the .cv-landing token set (always dark) and renders the shared
 * navbar/footer chrome.
 */
export default function PublicShell({
  children,
  eyebrow,
  title,
  lead,
  backLink = false,
  bare = false,
  className = '',
}: PublicShellProps) {
  return (
    <div className={`cv-landing min-h-screen flex flex-col ${className}`}>
      {!bare && <Navbar />}
      <main className="flex-1">
        {(eyebrow || title || lead || backLink) && (
          <header className="cv-page-head">
            <div className="cv-container">
              {backLink && (
                <Link href="/" className="cv-back-link">
                  <ArrowLeft size={15} strokeWidth={2} aria-hidden="true" />
                  Back to home
                </Link>
              )}
              {eyebrow && <div className="cv-eyebrow">{eyebrow}</div>}
              {title && <h1 className="cv-h1 cv-page-title">{title}</h1>}
              {lead && <p className="cv-lead">{lead}</p>}
            </div>
          </header>
        )}
        {children}
      </main>
      {!bare && <Footer />}
    </div>
  );
}
