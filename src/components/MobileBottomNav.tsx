'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

interface NavItem {
  name: string;
  href: string;
  icon: React.ReactNode;
  /** Renders as the raised centre FAB. */
  fab?: boolean;
  /** Dispatches the shared chat-sheet event instead of navigating. */
  action?: 'chat';
  /** Allow the dock label to wrap onto a second line (long route names). */
  wrapLabel?: boolean;
}

interface MobileBottomNavProps {
  isAdmin?: boolean;
  /** Pending manual deposits for the admin centre FAB badge. */
  badgeCount?: number;
}

function Icon({ d, fill = false }: { d: string; fill?: boolean }) {
  return (
    <svg
      className="w-5 h-5"
      viewBox="0 0 24 24"
      fill={fill ? 'currentColor' : 'none'}
      stroke={fill ? 'none' : 'currentColor'}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={d} />
    </svg>
  );
}

const ICONS = {
  grid: 'M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z',
  orders: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9h6m-6 4h6',
  layers: 'M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5',
  wallet: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z',
  headset: 'M3 18v-6a9 9 0 0118 0v6M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3zM3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z',
  plus: 'M12 5v14M5 12h14',
  users: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
  settings:
    'M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z',
  deposits: 'M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z',
  phone: 'M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z',
};

/** Fire the shared chat-sheet event listened to by FloatingChatMenu. */
export function openChatSheet() {
  window.dispatchEvent(new CustomEvent('caryvn:open-chat'));
}

export default function MobileBottomNav({ isAdmin = false, badgeCount = 0 }: MobileBottomNavProps) {
  const pathname = usePathname();

  const userItems: NavItem[] = [
    {
      name: 'Virtual Numbers',
      href: '/dashboard/virtual-numbers',
      icon: <Icon d={ICONS.phone} />,
      wrapLabel: true,
    },
    { name: 'Orders', href: '/dashboard/orders', icon: <Icon d={ICONS.layers} /> },
    { name: 'New Order', href: '/dashboard/new-order', icon: <Icon d={ICONS.plus} />, fab: true },
    { name: 'Add Funds', href: '/dashboard/wallet', icon: <Icon d={ICONS.wallet} /> },
    { name: 'Support', href: '#', icon: <Icon d={ICONS.headset} />, action: 'chat' },
  ];

  const adminItems: NavItem[] = [
    { name: 'Overview', href: '/admin', icon: <Icon d={ICONS.grid} /> },
    { name: 'Orders', href: '/admin/orders', icon: <Icon d={ICONS.layers} /> },
    { name: 'Deposits', href: '/admin/deposits', icon: <Icon d={ICONS.deposits} />, fab: true },
    { name: 'Users', href: '/admin/users', icon: <Icon d={ICONS.users} /> },
    { name: 'Settings', href: '/admin/settings', icon: <Icon d={ICONS.settings} /> },
  ];

  const items = isAdmin ? adminItems : userItems;

  const isActive = (href: string) => {
    if (href === '/admin') return pathname === '/admin';
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <nav className="cv-dock lg:hidden" aria-label={isAdmin ? 'Admin quick navigation' : 'Quick navigation'}>
      <div className="cv-dock-pill">
        {items.map((item) => {
          const active = isActive(item.href);
          const showBadge = isAdmin && item.name === 'Deposits' && badgeCount > 0;

          if (item.fab) {
            return (
              <Link
                key={item.name}
                href={item.href}
                className="cv-dock-slot cv-dock-fab-slot"
                aria-label={item.name}
                aria-current={active ? 'page' : undefined}
              >
                <span className={`cv-dock-fab ${active ? 'is-active' : ''}`}>
                  {item.icon}
                  {showBadge && (
                    <span className="cv-dock-badge" aria-label={`${badgeCount} pending`}>
                      {badgeCount > 99 ? '99+' : badgeCount}
                    </span>
                  )}
                </span>
                <span className={`cv-dock-label cv-dock-fab-label ${active ? 'is-active' : ''}`}>{item.name}</span>
              </Link>
            );
          }

          if (item.action === 'chat') {
            return (
              <button
                key={item.name}
                type="button"
                onClick={openChatSheet}
                className="cv-dock-slot"
                aria-label="Open support chat"
              >
                <span className="cv-dock-icon">{item.icon}</span>
                <span className="cv-dock-label">{item.name}</span>
              </button>
            );
          }

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`cv-dock-slot ${active ? 'is-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <span className="cv-dock-icon">{item.icon}</span>
              <span className={`cv-dock-label ${item.wrapLabel ? 'is-wrap' : ''}`}>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
