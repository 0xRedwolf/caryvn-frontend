'use client';

import { useState, useEffect, useMemo, useRef } from 'react';
import Image from 'next/image';
import {
  Activity,
  AlertTriangle,
  Search,
  ExternalLink,
  Eye,
  ImagePlus,
  Inbox,
  Megaphone,
  MousePointerClick,
  Pencil,
  Plus,
  Radio,
  Trash2,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminApi, PopupCard, Announcement } from '@/lib/api';
import CustomSelect from '@/components/CustomSelect';
import PromoBannerCard from '@/components/PromoBannerCard';
import ScaledStage from '@/components/ScaledStage';
import CarouselDots from '@/components/CarouselDots';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  AdminStatCard,
  AdminTabs,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

type AnnColor = 'emerald' | 'primary' | 'amber' | 'purple' | 'rose';

const ANNOUNCEMENT_COLORS: { id: AnnColor; name: string; dot: string; chip: string }[] = [
  {
    id: 'emerald',
    name: 'Green (Live / status)',
    dot: 'bg-emerald-500 dark:bg-[#3ee6b4]',
    chip: 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]',
  },
  {
    id: 'primary',
    name: 'Blue (New feature / info)',
    dot: 'bg-primary dark:bg-[#3d6bff]',
    chip: 'border-blue-200 bg-blue-50 text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]',
  },
  {
    id: 'amber',
    name: 'Amber (Promo / notice)',
    dot: 'bg-amber-500 dark:bg-[#ffcf6b]',
    chip: 'border-amber-200 bg-amber-50 text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]',
  },
  {
    id: 'purple',
    name: 'Purple (Special offer)',
    dot: 'bg-purple-500 dark:bg-[#a07aff]',
    chip: 'border-purple-200 bg-purple-50 text-purple-700 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff]',
  },
  {
    id: 'rose',
    name: 'Red (Urgent / alert)',
    dot: 'bg-rose-500 dark:bg-[#ff5a52]',
    chip: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]',
  },
];

function getDotColor(color: string) {
  switch (color) {
    case 'emerald':
      return 'bg-emerald-500 dark:bg-[#3ee6b4]';
    case 'amber':
      return 'bg-amber-500 dark:bg-[#ffcf6b]';
    case 'purple':
      return 'bg-purple-500 dark:bg-[#a07aff]';
    case 'rose':
      return 'bg-rose-500 dark:bg-[#ff5a52]';
    case 'primary':
    default:
      return 'bg-primary dark:bg-[#3d6bff]';
  }
}

const BANNER_HEADLINE_MAX = 48;
const BANNER_DESCRIPTION_MAX = 90;
const PREVIEW_WIDTHS = { DESKTOP: 832, MOBILE: 360 } as const;

const modalPanel =
  'max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]';
const editorPanel =
  'flex max-h-[calc(100dvh-2rem)] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.45)] dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.9)]';
const cell = 'px-3 py-3 align-middle';
const headCell =
  'px-3 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';
const neutralChip =
  'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]';
const mintChip =
  'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]';
const violetChip =
  'border-purple-200 bg-purple-50 text-purple-700 dark:border-[#a07aff]/25 dark:bg-[#a07aff]/12 dark:text-[#c9b6ff]';
const roseBtn =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ff5a52] dark:hover:bg-[#ff6e67]';
const iconBtn = `${adminFocus} inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors disabled:cursor-not-allowed disabled:opacity-50`;
const iconBlue = 'text-primary hover:bg-blue-50 dark:text-[#8ab4ff] dark:hover:bg-[#3d6bff]/12';
const iconRose = 'text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-[#8a94a8] dark:hover:bg-[#ff5a52]/10 dark:hover:text-[#ff7f76]';

function Segmented<T extends string>({
  value,
  onChange,
  options,
  label,
}: {
  value: T;
  onChange: (v: T) => void;
  options: Array<{ value: T; label: string }>;
  label: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex w-fit shrink-0 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/[0.07] dark:bg-white/3"
    >
      {options.map((opt) => {
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={selected}
            onClick={() => onChange(opt.value)}
            className={`inline-flex h-7 cursor-pointer items-center rounded-lg px-2.5 text-[11px] font-semibold transition-colors ${adminFocus} ${
              selected
                ? 'bg-white text-slate-900 shadow-xs dark:bg-white/10 dark:text-white'
                : 'text-slate-500 hover:text-slate-900 dark:text-[#9aa3b5] dark:hover:text-white'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function ErrorBanner({ message, onClose }: { message: string; onClose?: () => void }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-start justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]"
    >
      <span className="min-w-0 wrap-break-word">{message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss error"
          className="shrink-0 cursor-pointer rounded-md p-0.5 opacity-70 transition-opacity hover:opacity-100"
        >
          <X size={13} strokeWidth={2.2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

function AdminTickerPreview({ announcements }: { announcements: Announcement[] }) {
  const activeAnnouncements = announcements.filter((a) => a.is_active);
  const tickerRef = useRef<HTMLDivElement>(null);
  const tickerSetRef = useRef<HTMLDivElement>(null);
  const [tickerPaused, setTickerPaused] = useState(false);

  useEffect(() => {
    if (activeAnnouncements.length === 0) return;
    let offset = 0;
    let animId: number;
    const speed = 0.5;

    const animate = () => {
      if (!tickerRef.current || !tickerSetRef.current) return;
      if (!tickerPaused) {
        const setWidth = tickerSetRef.current.offsetWidth;
        if (setWidth > 0) {
          offset -= speed;
          if (Math.abs(offset) >= setWidth) {
            offset += setWidth;
          }
          tickerRef.current.style.transform = `translateX(${offset}px)`;
        }
      }
      animId = requestAnimationFrame(animate);
    };
    animId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animId);
  }, [tickerPaused, activeAnnouncements]);

  if (activeAnnouncements.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-center dark:border-white/9 dark:bg-[#121828]/60">
        <p className="text-xs text-slate-500 dark:text-[#8a94a8]">
          No active ticker updates. Create or activate an update to see it scroll here.
        </p>
      </div>
    );
  }

  const tickerItems =
    activeAnnouncements.length < 3
      ? [...activeAnnouncements, ...activeAnnouncements, ...activeAnnouncements]
      : activeAnnouncements;

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs dark:border-white/[0.07] dark:bg-[#0d111c]">
      <div className="flex items-center">
        <div className="flex shrink-0 items-center gap-1.5 bg-primary px-3.5 py-2.5 text-white dark:bg-[#3d6bff] dark:text-[#0a0e19]">
          <Zap size={13} strokeWidth={2.4} aria-hidden="true" />
          <span className="font-mono text-[10px] font-semibold uppercase tracking-widest">Updates</span>
        </div>

        <div
          className="relative min-w-0 flex-1 overflow-hidden"
          onMouseEnter={() => setTickerPaused(true)}
          onMouseLeave={() => setTickerPaused(false)}
        >
          <div ref={tickerRef} className="flex items-center whitespace-nowrap py-2" style={{ willChange: 'transform' }}>
            {[0, 1].map((copy) => (
              <div key={copy} ref={copy === 0 ? tickerSetRef : undefined} className="flex shrink-0 items-center" aria-hidden={copy === 1 || undefined}>
                {tickerItems.map((ann, idx) => (
                  <span key={`ap${copy}-${ann.id}-${idx}`} className="mr-8 inline-flex items-center gap-2 text-xs text-slate-600 dark:text-[#c3cbdb]">
                    {ann.is_ping ? (
                      <span className="relative flex h-2 w-2 shrink-0">
                        <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${getDotColor(ann.color)}`} />
                        <span className={`relative inline-flex h-2 w-2 rounded-full ${getDotColor(ann.color)}`} />
                      </span>
                    ) : (
                      <span className={`h-2 w-2 shrink-0 rounded-full ${getDotColor(ann.color)}`} />
                    )}
                    <span>{ann.text}</span>
                    {ann.link_url && (
                      <a
                        href={ann.link_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-primary hover:underline dark:text-[#8ab4ff]"
                      >
                        {ann.link_text || 'Learn more'}
                      </a>
                    )}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminAdsPage() {
  const { token } = useAuth();
  const [activeTab, setActiveTab] = useState<'ADS' | 'TICKER'>('ADS');
  const [popups, setPopups] = useState<PopupCard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [placementFilter, setPlacementFilter] = useState<'ALL' | 'POPUP' | 'BANNER'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'ACTIVE' | 'INACTIVE'>('ALL');

  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
  const [announcementSearch, setAnnouncementSearch] = useState('');
  const [announcementModalOpen, setAnnouncementModalOpen] = useState(false);
  const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
  const [deletingAnnouncement, setDeletingAnnouncement] = useState<Announcement | null>(null);
  const [isDeletingAnnouncement, setIsDeletingAnnouncement] = useState(false);
  const [announcementSubmitting, setAnnouncementSubmitting] = useState(false);
  const [announcementError, setAnnouncementError] = useState('');

  const [annText, setAnnText] = useState('');
  const [annLinkUrl, setAnnLinkUrl] = useState('');
  const [annLinkText, setAnnLinkText] = useState('');
  const [annColor, setAnnColor] = useState<AnnColor>('primary');
  const [annIsPing, setAnnIsPing] = useState(false);
  const [annSortOrder, setAnnSortOrder] = useState(0);
  const [annIsActive, setAnnIsActive] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalError, setModalError] = useState('');
  const [editingCard, setEditingCard] = useState<PopupCard | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingCard, setDeletingCard] = useState<PopupCard | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [imageErrorIds, setImageErrorIds] = useState<Record<number, boolean>>({});

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [actionUrl, setActionUrl] = useState('');
  const [actionText, setActionText] = useState('Learn More');
  const [placementType, setPlacementType] = useState<'POPUP' | 'BANNER'>('POPUP');
  const [displayMode, setDisplayMode] = useState<'STANDARD' | 'CREATIVE'>('STANDARD');
  const [showBadge, setShowBadge] = useState(true);
  const [showDescription, setShowDescription] = useState(true);
  const [ctaStyle, setCtaStyle] = useState<'BUTTON' | 'LINK' | 'NONE'>('BUTTON');
  const [overlay, setOverlay] = useState<'NONE' | 'SOFT' | 'STRONG'>('NONE');
  const [order, setOrder] = useState(0);
  const [isActive, setIsActive] = useState(true);

  const [previewTab, setPreviewTab] = useState<'POPUP' | 'BANNER'>('POPUP');
  const [previewDevice, setPreviewDevice] = useState<'DESKTOP' | 'MOBILE'>('DESKTOP');
  const [previewScale, setPreviewScale] = useState(1);

  const loadPopups = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await adminApi.getPopups(token);
      if (res.data) {
        setPopups(res.data);
      } else {
        setError(res.error || 'Failed to load popups');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error fetching ads');
    } finally {
      setLoading(false);
    }
  };

  const loadAnnouncements = async () => {
    if (!token) return;
    setLoadingAnnouncements(true);
    try {
      const res = await adminApi.getAnnouncements(token);
      if (res.data) {
        setAnnouncements(res.data);
      }
    } catch (err: unknown) {
      console.error(err);
    } finally {
      setLoadingAnnouncements(false);
    }
  };

  useEffect(() => {
    if (token) {
      loadPopups();
      loadAnnouncements();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const metrics = useMemo(() => {
    const total = popups.length;
    const active = popups.filter((p) => p.is_active).length;
    const totalImpressions = popups.reduce((acc, p) => acc + (p.impressions_count || 0), 0);
    const totalClicks = popups.reduce((acc, p) => acc + (p.clicks_count || 0), 0);
    const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : '0.0';
    return { total, active, totalImpressions, totalClicks, ctr };
  }, [popups]);

  const filteredPopups = useMemo(() => {
    return popups.filter((p) => {
      if (placementFilter !== 'ALL' && p.placement_type !== placementFilter) return false;
      if (statusFilter === 'ACTIVE' && !p.is_active) return false;
      if (statusFilter === 'INACTIVE' && p.is_active) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = p.title?.toLowerCase().includes(q);
        const matchesDesc = p.description?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc) return false;
      }
      return true;
    });
  }, [popups, placementFilter, statusFilter, searchQuery]);

  const handleCreateNew = () => {
    setEditingCard(null);
    setTitle('');
    setDescription('');
    setImageUrl('');
    setActionUrl('');
    setActionText('Learn More');
    setPlacementType('POPUP');
    setDisplayMode('STANDARD');
    setShowBadge(true);
    setShowDescription(true);
    setCtaStyle('BUTTON');
    setOverlay('NONE');
    setPreviewTab('POPUP');
    setOrder(0);
    setIsActive(true);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleEdit = (card: PopupCard) => {
    setEditingCard(card);
    setTitle(card.title || '');
    setDescription(card.description || '');
    setImageUrl(card.image || '');
    setActionUrl(card.action_url || '');
    setActionText(card.action_text || 'Learn More');
    setPlacementType(card.placement_type || 'POPUP');
    setDisplayMode(card.display_mode || 'STANDARD');
    setShowBadge(card.show_badge ?? true);
    setShowDescription(card.show_description ?? true);
    setCtaStyle(card.cta_style || 'BUTTON');
    setOverlay(card.overlay || 'NONE');
    setPreviewTab(card.placement_type || 'POPUP');
    setOrder(card.order || 0);
    setIsActive(card.is_active ?? true);
    setModalError('');
    setIsModalOpen(true);
  };

  const handleToggleActive = async (id: number) => {
    if (!token) return;
    try {
      const res = await adminApi.togglePopupActive(id, token);
      if (res.data) {
        setPopups((prev) => prev.map((p) => (p.id === id ? { ...p, is_active: res.data!.is_active } : p)));
      } else {
        setError(res.error || 'Failed to toggle ad status');
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error toggling status');
    }
  };

  const confirmDelete = async () => {
    if (!deletingCard || !token) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      const res = await adminApi.deletePopup(deletingCard.id, token);
      if (!res.error) {
        setPopups((prev) => prev.filter((p) => p.id !== deletingCard.id));
        setDeletingCard(null);
      } else {
        setDeleteError(res.error || 'Failed to delete ad');
      }
    } catch (err: unknown) {
      setDeleteError(err instanceof Error ? err.message : 'Error deleting ad');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !token) return;

    setUploadingImage(true);
    setModalError('');
    try {
      const res = await adminApi.uploadPopupImage(file, token);
      if (res.url) {
        setImageUrl(res.url);
      } else {
        setModalError(res.error || 'Failed to upload image to Cloudinary');
      }
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : 'Image upload failed');
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;

    setSubmitting(true);
    setModalError('');
    const payload = {
      title,
      description,
      image: imageUrl,
      action_url: actionUrl,
      action_text: actionText || 'Learn More',
      placement_type: placementType,
      display_mode: displayMode,
      show_badge: showBadge,
      show_description: showDescription,
      cta_style: ctaStyle,
      overlay,
      order,
      is_active: isActive,
    };

    try {
      const res = editingCard
        ? await adminApi.updatePopup(editingCard.id, payload, token)
        : await adminApi.createPopup(payload, token);

      if (res.data) {
        setIsModalOpen(false);
        loadPopups();
      } else {
        setModalError(res.error || 'An error occurred while saving the ad');
      }
    } catch (err: unknown) {
      setModalError(err instanceof Error ? err.message : 'Error saving ad');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredAnnouncements = useMemo(() => {
    if (!announcementSearch.trim()) return announcements;
    const q = announcementSearch.toLowerCase();
    return announcements.filter(
      (a) =>
        a.text.toLowerCase().includes(q) ||
        (a.link_text && a.link_text.toLowerCase().includes(q)) ||
        (a.link_url && a.link_url.toLowerCase().includes(q))
    );
  }, [announcements, announcementSearch]);

  const handleCreateAnnouncement = () => {
    setEditingAnnouncement(null);
    setAnnText('');
    setAnnLinkUrl('');
    setAnnLinkText('');
    setAnnColor('primary');
    setAnnIsPing(false);
    setAnnSortOrder(announcements.length);
    setAnnIsActive(true);
    setAnnouncementError('');
    setAnnouncementModalOpen(true);
  };

  const handleEditAnnouncement = (ann: Announcement) => {
    setEditingAnnouncement(ann);
    setAnnText(ann.text);
    setAnnLinkUrl(ann.link_url || '');
    setAnnLinkText(ann.link_text || '');
    setAnnColor(ann.color);
    setAnnIsPing(ann.is_ping);
    setAnnSortOrder(ann.sort_order);
    setAnnIsActive(ann.is_active);
    setAnnouncementError('');
    setAnnouncementModalOpen(true);
  };

  const handleToggleAnnouncementActive = async (id: number) => {
    if (!token) return;
    try {
      const res = await adminApi.toggleAnnouncementActive(id, token);
      if (res.data) {
        setAnnouncements((prev) => prev.map((a) => (a.id === id ? { ...a, is_active: res.data!.is_active } : a)));
      }
    } catch (err: unknown) {
      console.error('Error toggling announcement:', err);
    }
  };

  const confirmDeleteAnnouncement = async () => {
    if (!deletingAnnouncement || !token) return;
    setIsDeletingAnnouncement(true);
    try {
      await adminApi.deleteAnnouncement(deletingAnnouncement.id, token);
      setAnnouncements((prev) => prev.filter((a) => a.id !== deletingAnnouncement.id));
      setDeletingAnnouncement(null);
    } catch (err: unknown) {
      setAnnouncementError(err instanceof Error ? err.message : 'Failed to delete announcement');
    } finally {
      setIsDeletingAnnouncement(false);
    }
  };

  const handleSaveAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    if (!annText.trim()) {
      setAnnouncementError('Announcement text is required.');
      return;
    }

    setAnnouncementSubmitting(true);
    setAnnouncementError('');

    const payload: Partial<Announcement> = {
      text: annText.trim(),
      link_url: annLinkUrl.trim() || null,
      link_text: annLinkText.trim() || null,
      color: annColor,
      is_ping: annIsPing,
      sort_order: annSortOrder,
      is_active: annIsActive,
    };

    try {
      const res = editingAnnouncement
        ? await adminApi.updateAnnouncement(editingAnnouncement.id, payload, token)
        : await adminApi.createAnnouncement(payload, token);

      if (res.data) {
        setAnnouncementModalOpen(false);
        loadAnnouncements();
      } else {
        setAnnouncementError(res.error || 'Failed to save announcement');
      }
    } catch (err: unknown) {
      setAnnouncementError(err instanceof Error ? err.message : 'Error saving announcement');
    } finally {
      setAnnouncementSubmitting(false);
    }
  };

  const activeAnnouncementsCount = announcements.filter((a) => a.is_active).length;

  return (
    <div className="space-y-5 pb-12">
      <AdminPageHeader
        title="Ads & popups"
        description={
          activeTab === 'ADS'
            ? 'Deploy modal popups and in-feed dashboard banners with live preview and conversion metrics.'
            : 'Manage the real-time scrolling announcement ticker displayed on user dashboards.'
        }
        actions={
          <button
            type="button"
            onClick={activeTab === 'ADS' ? handleCreateNew : handleCreateAnnouncement}
            className={`${adminPrimaryBtn} ${adminFocus}`}
          >
            <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
            {activeTab === 'ADS' ? 'New campaign' : 'New ticker update'}
          </button>
        }
      />

      <AdminTabs
        label="Ads and ticker"
        value={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'ADS', label: 'Ads & popups', icon: ImagePlus, count: popups.length },
          { id: 'TICKER', label: 'Ticker updates', icon: Radio, count: announcements.length },
        ]}
      />

      {activeTab === 'ADS' ? (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <AdminStatCard label="Total campaigns" value={metrics.total} hint="All configured ads" icon={Megaphone} tone="neutral" loading={loading && popups.length === 0} />
            <AdminStatCard label="Active campaigns" value={metrics.active} hint="Currently visible to users" icon={Activity} tone="mint" loading={loading && popups.length === 0} />
            <AdminStatCard label="Total views" value={metrics.totalImpressions.toLocaleString()} hint="Dashboard impressions" icon={Eye} tone="blue" loading={loading && popups.length === 0} />
            <AdminStatCard
              label="Clicks & CTR"
              value={
                <span className="inline-flex items-baseline gap-2">
                  {metrics.totalClicks.toLocaleString()}
                  <span className={`rounded-full border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${violetChip}`}>{metrics.ctr}%</span>
                </span>
              }
              hint="Conversions to action URL"
              icon={MousePointerClick}
              tone="violet"
              loading={loading && popups.length === 0}
            />
          </div>

          <div className={`${adminCard} flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center`}>
            <div className="relative min-w-0 flex-1">
              <Search size={14} strokeWidth={2} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search campaigns…"
                aria-label="Search campaigns"
                className={`${adminField} pl-9`}
              />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Segmented
                label="Filter by placement"
                value={placementFilter}
                onChange={setPlacementFilter}
                options={[
                  { value: 'ALL', label: 'All' },
                  { value: 'POPUP', label: 'Modal' },
                  { value: 'BANNER', label: 'Banner' },
                ]}
              />
              <Segmented
                label="Filter by status"
                value={statusFilter}
                onChange={setStatusFilter}
                options={[
                  { value: 'ALL', label: 'All' },
                  { value: 'ACTIVE', label: 'Active' },
                  { value: 'INACTIVE', label: 'Inactive' },
                ]}
              />
            </div>
          </div>

          <ErrorBanner message={error} onClose={() => setError('')} />

          {loading && popups.length === 0 ? (
            <AdminSkeleton rows={3} className="h-64" />
          ) : filteredPopups.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredPopups.map((popup) => {
                const ctr =
                  popup.impressions_count > 0
                    ? ((popup.clicks_count / popup.impressions_count) * 100).toFixed(1)
                    : '0.0';

                return (
                  <div key={popup.id} className={`${adminCard} flex flex-col overflow-hidden`}>
                    <div className={`relative overflow-hidden bg-slate-100 dark:bg-white/3 ${popup.placement_type === 'BANNER' ? 'aspect-3/1' : 'aspect-video'}`}>
                      {popup.image && !imageErrorIds[popup.id] ? (
                        <Image
                          src={popup.image}
                          alt={popup.title || 'Ad image'}
                          fill
                          className="object-cover"
                          unoptimized
                          onError={() => setImageErrorIds((prev) => ({ ...prev, [popup.id]: true }))}
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 p-4 text-center text-slate-400 dark:text-[#6b7386]">
                          <ImagePlus size={26} strokeWidth={1.5} aria-hidden="true" />
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em]">No image provided</span>
                        </div>
                      )}

                      <div className="absolute left-3 top-3 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-white/95 px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-800 shadow-xs backdrop-blur-xs">
                          {popup.placement_type === 'BANNER' ? 'In-feed banner' : 'Popup modal'}
                        </span>
                        <span className="rounded-full border border-slate-200/80 bg-white/95 px-2 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-700 shadow-xs backdrop-blur-xs">
                          Order {popup.order}
                        </span>
                      </div>

                      <div className="absolute right-3 top-3">
                        <button
                          type="button"
                          onClick={() => handleToggleActive(popup.id)}
                          aria-pressed={popup.is_active}
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.08em] shadow-xs transition-colors ${adminFocus} ${
                            popup.is_active
                              ? 'bg-emerald-500 text-white hover:bg-emerald-600 dark:bg-[#3ee6b4] dark:text-[#04140f] dark:hover:bg-[#5cecc3]'
                              : 'bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-white/12 dark:text-[#c3cbdb] dark:hover:bg-white/18'
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${popup.is_active ? 'bg-white dark:bg-[#04140f]' : 'bg-slate-400 dark:bg-[#8a94a8]'}`} />
                          {popup.is_active ? 'Active' : 'Inactive'}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div>
                        <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                          {popup.title || 'Untitled campaign'}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                          {popup.description || 'No description provided.'}
                        </p>

                        {popup.action_url && (
                          <div className="mt-2.5 flex items-center gap-1.5 text-[11px] font-medium text-primary dark:text-[#8ab4ff]">
                            <ExternalLink size={12} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                            <span className="truncate">
                              {popup.action_text || 'Learn more'} → {popup.action_url}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/6">
                        <div className="flex items-center gap-4">
                          <div>
                            <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">Views</span>
                            <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">{popup.impressions_count || 0}</span>
                          </div>
                          <div>
                            <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">Clicks</span>
                            <span className="font-mono text-xs font-semibold tabular-nums text-slate-900 dark:text-[#eef1f7]">{popup.clicks_count || 0}</span>
                          </div>
                          <div>
                            <span className="block font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]">CTR</span>
                            <span className="font-mono text-xs font-semibold tabular-nums text-purple-600 dark:text-[#c9b6ff]">{ctr}%</span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEdit(popup)}
                            className={`${iconBtn} ${iconBlue}`}
                            title="Edit ad"
                            aria-label={`Edit ${popup.title || 'campaign'}`}
                          >
                            <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setDeletingCard(popup);
                            }}
                            className={`${iconBtn} ${iconRose}`}
                            title="Delete ad"
                            aria-label={`Delete ${popup.title || 'campaign'}`}
                          >
                            <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className={`${adminCard} p-5`}>
              <AdminEmpty
                icon={Inbox}
                title="No campaigns found"
                hint={
                  searchQuery || placementFilter !== 'ALL' || statusFilter !== 'ALL'
                    ? 'No ads match your selected filters. Try clearing your search.'
                    : 'Create your first promotional popup or banner to engage users on their dashboard.'
                }
                action={
                  <button type="button" onClick={handleCreateNew} className={`${adminPrimaryBtn} ${adminFocus} mt-2`}>
                    <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                    Create campaign
                  </button>
                }
              />
            </div>
          )}
        </>
      ) : (
        <>
          <div className={`${adminCard} space-y-3 p-4 sm:p-5`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">Dashboard preview</h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
                  This is exactly how active updates appear for the user.
                </p>
              </div>
              <span className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${mintChip}`}>
                {activeAnnouncementsCount} live
              </span>
            </div>
            <AdminTickerPreview announcements={announcements} />
          </div>

          <div className={`${adminCard} flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center sm:justify-between`}>
            <div className="relative min-w-0 flex-1 sm:max-w-80">
              <Search size={14} strokeWidth={2} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]" aria-hidden="true" />
              <input
                type="text"
                value={announcementSearch}
                onChange={(e) => setAnnouncementSearch(e.target.value)}
                placeholder="Search ticker updates…"
                aria-label="Search ticker updates"
                className={`${adminField} pl-9`}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-[#8a94a8]">
              <span className={`rounded-full border px-2 py-0.5 font-mono font-semibold ${neutralChip}`}>
                Total {announcements.length}
              </span>
              <span className={`rounded-full border px-2 py-0.5 font-mono font-semibold ${mintChip}`}>
                Active {activeAnnouncementsCount}
              </span>
              <span className={`rounded-full border px-2 py-0.5 font-mono font-semibold ${neutralChip}`}>
                Hidden {announcements.length - activeAnnouncementsCount}
              </span>
            </div>
          </div>

          {loadingAnnouncements && announcements.length === 0 ? (
            <AdminSkeleton rows={4} className="h-14" />
          ) : filteredAnnouncements.length > 0 ? (
            <>
              <div className="space-y-3 sm:hidden">
                {filteredAnnouncements.map((ann) => {
                  const meta = ANNOUNCEMENT_COLORS.find((c) => c.id === ann.color);
                  return (
                    <div key={ann.id} className={`${adminCard} space-y-3 p-4`}>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-start gap-2">
                          <span className="relative mt-1 flex h-3 w-3 shrink-0" title={ann.color}>
                            {ann.is_ping && (
                              <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${getDotColor(ann.color)}`} />
                            )}
                            <span className={`relative inline-flex h-3 w-3 rounded-full ${getDotColor(ann.color)}`} />
                          </span>
                          <div className="min-w-0">
                            <p className="wrap-break-word text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">{ann.text}</p>
                            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                              Order #{ann.sort_order}{meta ? ` · ${meta.name.split(' (')[0]}` : ''}
                            </p>
                          </div>
                        </div>
                      </div>

                      {ann.link_url ? (
                        <a
                          href={ann.link_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 truncate text-xs font-medium text-primary hover:underline dark:text-[#8ab4ff]"
                        >
                          <span className="truncate">{ann.link_text || ann.link_url}</span>
                          <ExternalLink size={12} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                        </a>
                      ) : (
                        <p className="text-xs italic text-slate-400 dark:text-[#6b7386]">No link</p>
                      )}

                      <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 dark:border-white/6">
                        <button
                          type="button"
                          onClick={() => handleToggleAnnouncementActive(ann.id)}
                          aria-pressed={ann.is_active}
                          className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors ${adminFocus} ${
                            ann.is_active ? mintChip : neutralChip
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${ann.is_active ? 'bg-emerald-500 dark:bg-[#3ee6b4]' : 'bg-slate-400 dark:bg-[#8a94a8]'}`} />
                          {ann.is_active ? 'Active' : 'Hidden'}
                        </button>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleEditAnnouncement(ann)}
                            className={`${iconBtn} ${iconBlue}`}
                            title="Edit update"
                            aria-label="Edit ticker update"
                          >
                            <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletingAnnouncement(ann)}
                            className={`${iconBtn} ${iconRose}`}
                            title="Delete update"
                            aria-label="Delete ticker update"
                          >
                            <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className={`${adminCard} hidden overflow-hidden sm:block`}>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-205 text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                      <tr>
                        <th className={`${headCell} w-16 text-center`}>Order</th>
                        <th className={`${headCell} w-20 text-center`}>Indicator</th>
                        <th className={headCell}>Announcement text</th>
                        <th className={headCell}>Target link</th>
                        <th className={`${headCell} w-28 text-center`}>Status</th>
                        <th className={`${headCell} w-28 text-right`}>Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                      {filteredAnnouncements.map((ann) => (
                        <tr key={ann.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2">
                          <td className={`${cell} text-center`}>
                            <span className="inline-block rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
                              #{ann.sort_order}
                            </span>
                          </td>
                          <td className={`${cell} text-center`}>
                            <div className="flex items-center justify-center">
                              <span className="relative flex h-3 w-3 shrink-0" title={ann.color}>
                                {ann.is_ping && (
                                  <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${getDotColor(ann.color)}`} />
                                )}
                                <span className={`relative inline-flex h-3 w-3 rounded-full ${getDotColor(ann.color)}`} />
                              </span>
                            </div>
                          </td>
                          <td className={cell}>
                            <p className="line-clamp-2 max-w-md text-xs font-medium text-slate-900 dark:text-[#eef1f7]">{ann.text}</p>
                          </td>
                          <td className={cell}>
                            {ann.link_url ? (
                              <a
                                href={ann.link_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex max-w-56 items-center gap-1 text-xs font-medium text-primary hover:underline dark:text-[#8ab4ff]"
                              >
                                <span className="truncate">{ann.link_text || ann.link_url}</span>
                                <ExternalLink size={12} strokeWidth={2} className="shrink-0" aria-hidden="true" />
                              </a>
                            ) : (
                              <span className="text-xs italic text-slate-400 dark:text-[#6b7386]">No link</span>
                            )}
                          </td>
                          <td className={`${cell} text-center`}>
                            <button
                              type="button"
                              onClick={() => handleToggleAnnouncementActive(ann.id)}
                              aria-pressed={ann.is_active}
                              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors ${adminFocus} ${
                                ann.is_active ? mintChip : neutralChip
                              }`}
                            >
                              <span className={`h-1.5 w-1.5 rounded-full ${ann.is_active ? 'bg-emerald-500 dark:bg-[#3ee6b4]' : 'bg-slate-400 dark:bg-[#8a94a8]'}`} />
                              {ann.is_active ? 'Active' : 'Hidden'}
                            </button>
                          </td>
                          <td className={`${cell} text-right`}>
                            <div className="flex items-center justify-end gap-1">
                              <button
                                type="button"
                                onClick={() => handleEditAnnouncement(ann)}
                                className={`${iconBtn} ${iconBlue}`}
                                title="Edit update"
                                aria-label="Edit ticker update"
                              >
                                <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeletingAnnouncement(ann)}
                                className={`${iconBtn} ${iconRose}`}
                                title="Delete update"
                                aria-label="Delete ticker update"
                              >
                                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          ) : (
            <div className={`${adminCard} p-5`}>
              <AdminEmpty
                icon={Radio}
                title={announcementSearch ? 'No ticker updates match your search' : 'No ticker updates yet'}
                hint={
                  announcementSearch
                    ? 'Try clearing your search query to see all announcements.'
                    : 'Add news, system updates, or promo notices to broadcast at the top of every user’s dashboard.'
                }
                action={
                  <button type="button" onClick={handleCreateAnnouncement} className={`${adminPrimaryBtn} ${adminFocus} mt-2`}>
                    <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                    Create announcement
                  </button>
                }
              />
            </div>
          )}
        </>
      )}

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        labelledBy="ad-editor-title"
        panelClassName={editorPanel}
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-white/[0.07] sm:px-6">
          <div className="min-w-0">
            <h2 id="ad-editor-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
              {editingCard ? 'Edit campaign' : 'New campaign'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
              The live preview updates as you configure the ad.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsModalOpen(false)}
            aria-label="Close editor"
            className={`${adminFocus} inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-[#8a94a8] dark:hover:bg-white/6 dark:hover:text-white`}
          >
            <X size={16} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-6 overflow-y-auto p-5 lg:grid-cols-12 sm:p-6">
          <form id="popup-form" onSubmit={handleSubmit} className="space-y-4 lg:col-span-6">
            {modalError && <ErrorBanner message={modalError} />}

            <div>
              <span className={adminLabel}>Ad placement type</span>
              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { id: 'POPUP', label: 'Modal popup', desc: 'Lightbox popup. Best for high-impact promos.' },
                    { id: 'BANNER', label: 'In-feed banner', desc: 'Cinematic promo card on the user new-order page.' },
                  ] as const
                ).map((opt) => {
                  const selected = placementType === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPlacementType(opt.id);
                        setPreviewTab(opt.id);
                      }}
                      className={`cursor-pointer rounded-xl border p-3 text-left transition-colors ${adminFocus} ${
                        selected
                          ? 'border-primary bg-blue-50/60 ring-1 ring-primary/20 dark:border-[#3d6bff] dark:bg-[#3d6bff]/10 dark:ring-[#3d6bff]/30'
                          : 'border-slate-200 hover:border-slate-300 dark:border-white/9 dark:hover:border-white/18'
                      }`}
                    >
                      <span className="block text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">{opt.label}</span>
                      <span className="mt-1 block text-[11px] leading-relaxed text-slate-500 dark:text-[#8a94a8]">{opt.desc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {placementType === 'BANNER' && (
              <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
                <div>
                  <span className={adminLabel}>Banner display</span>
                  <Segmented
                    label="Banner display mode"
                    value={displayMode}
                    onChange={setDisplayMode}
                    options={[
                      { value: 'STANDARD', label: 'Standard' },
                      { value: 'CREATIVE', label: 'Creative only' },
                    ]}
                  />
                  <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                    {displayMode === 'STANDARD'
                      ? 'Headline, copy and button render in HTML over the left 55% of the creative (phones) or the bottom band (desktop).'
                      : 'No text block. The artwork carries the message and the whole card becomes the link.'}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={showBadge}
                      onChange={(e) => setShowBadge(e.target.checked)}
                      className="h-3.5 w-3.5 accent-primary dark:accent-[#3d6bff]"
                    />
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-[#c3cbdb]">Badge</span>
                  </label>

                  {displayMode === 'STANDARD' && (
                    <label className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={showDescription}
                        onChange={(e) => setShowDescription(e.target.checked)}
                        className="h-3.5 w-3.5 accent-primary dark:accent-[#3d6bff]"
                      />
                      <span className="text-[11px] font-semibold text-slate-700 dark:text-[#c3cbdb]">Description</span>
                    </label>
                  )}
                </div>

                {displayMode === 'STANDARD' ? (
                  <div>
                    <span className={adminLabel}>Call to action</span>
                    <Segmented
                      label="Call to action style"
                      value={ctaStyle}
                      onChange={setCtaStyle}
                      options={[
                        { value: 'BUTTON', label: 'Button' },
                        { value: 'LINK', label: 'Text link' },
                        { value: 'NONE', label: 'None' },
                      ]}
                    />
                  </div>
                ) : (
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="checkbox"
                      checked={ctaStyle !== 'NONE'}
                      onChange={(e) => setCtaStyle(e.target.checked ? 'BUTTON' : 'NONE')}
                      className="h-3.5 w-3.5 accent-primary dark:accent-[#3d6bff]"
                    />
                    <span className="text-[11px] font-semibold text-slate-700 dark:text-[#c3cbdb]">Corner CTA pill</span>
                  </label>
                )}

                <div>
                  <span className={adminLabel}>Image overlay</span>
                  <CustomSelect
                    value={overlay}
                    onChange={(value) => setOverlay(value as 'NONE' | 'SOFT' | 'STRONG')}
                    options={[
                      { value: 'NONE', label: 'None', sublabel: 'Full brightness — no shade at all' },
                      { value: 'SOFT', label: 'Soft', sublabel: 'Light shade behind the copy' },
                      { value: 'STRONG', label: 'Strong', sublabel: 'Heavy shade for busy artwork' },
                    ]}
                    placeholder="Choose an overlay"
                  />
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                    {overlay === 'NONE'
                      ? 'No shade at all. The glyph shadow carries legibility.'
                      : 'A shade is drawn under the copy so light artwork cannot swallow the text.'}
                  </p>
                </div>
              </div>
            )}

            {(placementType !== 'BANNER' || displayMode === 'STANDARD') && (
              <>
                <div>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <label htmlFor="ad-title" className={adminLabel}>Headline</label>
                    {placementType === 'BANNER' && (
                      <span
                        className={`font-mono text-[10px] font-semibold tabular-nums ${
                          title.length > BANNER_HEADLINE_MAX
                            ? 'text-amber-700 dark:text-[#ffcf6b]'
                            : 'text-slate-500 dark:text-[#8a94a8]'
                        }`}
                      >
                        {title.length}/{BANNER_HEADLINE_MAX}
                      </span>
                    )}
                  </div>
                  <input
                    id="ad-title"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. 50% weekend deposit bonus"
                    className={adminField}
                    required
                  />
                  {placementType === 'BANNER' && (
                    <p className="mt-1 text-[10px] leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                      Phones show one line over the creative (about {BANNER_HEADLINE_MAX} characters), desktop shows two.
                    </p>
                  )}
                </div>

                <div>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <label htmlFor="ad-desc" className={adminLabel}>Description body</label>
                    {placementType === 'BANNER' && (
                      <span
                        className={`font-mono text-[10px] font-semibold tabular-nums ${
                          description.length > BANNER_DESCRIPTION_MAX
                            ? 'text-amber-700 dark:text-[#ffcf6b]'
                            : 'text-slate-500 dark:text-[#8a94a8]'
                        }`}
                      >
                        {description.length}/{BANNER_DESCRIPTION_MAX}
                      </span>
                    )}
                  </div>
                  <textarea
                    id="ad-desc"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your promotion, terms, or announcement in detail…"
                    className={`${adminField} h-auto min-h-22.5 resize-y py-2.5 leading-relaxed`}
                  />
                  {placementType === 'BANNER' && (
                    <p className="mt-1 text-[10px] leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                      Phones show one line over the creative, desktop two. Past {BANNER_DESCRIPTION_MAX} characters the tail is cut, so lead with the offer.
                    </p>
                  )}
                </div>
              </>
            )}

            <div>
              <div className="mb-1.5 flex items-center justify-between">
                <span className={adminLabel}>Promotional image</span>
                <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em] text-primary dark:text-[#8ab4ff]">
                  Cloudinary WebP delivery
                </span>
              </div>

              {placementType === 'BANNER' && (
                <p className="mb-2 text-[10px] leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  Mobile creative: <strong className="font-semibold text-slate-700 dark:text-[#c3cbdb]">3:1 · 1200 × 400 px</strong> (~115 px tall),
                  copy on the left 55%, subject on the right. Desktop creative:{' '}
                  <strong className="font-semibold text-slate-700 dark:text-[#c3cbdb]">5:1 · 1440 × 288 px</strong> (max 1200 px wide on screen,
                  ~240 px tall). Upload a separate creative per breakpoint if one crop cannot serve both.
                </p>
              )}

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <label className={`${adminGhostBtn} ${adminFocus} cursor-pointer`}>
                    {uploadingImage ? (
                      <>
                        <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        <span>Uploading…</span>
                      </>
                    ) : (
                      <>
                        <Upload size={14} strokeWidth={2.1} aria-hidden="true" />
                        <span>Choose file</span>
                      </>
                    )}
                    <input type="file" accept="image/*" onChange={handleImageFileChange} disabled={uploadingImage} className="hidden" />
                  </label>
                  <span className="text-[11px] text-slate-400 dark:text-[#6b7386]">or paste a direct URL</span>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://res.cloudinary.com/… or image link"
                    aria-label="Image URL"
                    className={`${adminField} font-mono`}
                  />
                  {imageUrl && (
                    <button
                      type="button"
                      onClick={() => setImageUrl('')}
                      className={`${adminFocus} h-10 shrink-0 cursor-pointer rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-600 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-[#ff5a52]/10 dark:hover:text-[#ff7f76]`}
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="ad-cta" className={adminLabel}>Button text</label>
                <input
                  id="ad-cta"
                  type="text"
                  value={actionText}
                  onChange={(e) => setActionText(e.target.value)}
                  placeholder="e.g. Claim bonus, Learn more"
                  className={adminField}
                />
              </div>

              <div>
                <label htmlFor="ad-url" className={adminLabel}>Target action URL</label>
                <input
                  id="ad-url"
                  type="text"
                  value={actionUrl}
                  onChange={(e) => setActionUrl(e.target.value)}
                  placeholder="e.g. /services or https://…"
                  className={`${adminField} font-mono`}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ad-order" className={adminLabel}>Sort order</label>
                <input
                  id="ad-order"
                  type="number"
                  value={order}
                  onChange={(e) => setOrder(parseInt(e.target.value, 10) || 0)}
                  className={`${adminField} font-mono tabular-nums`}
                />
                <p className="mt-1 text-[10px] text-slate-500 dark:text-[#8a94a8]">Lower numbers appear first.</p>
              </div>

              <div className="flex items-start pt-5">
                <label className="flex cursor-pointer items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 accent-primary dark:accent-[#3d6bff]"
                  />
                  <span className="text-xs font-semibold text-slate-800 dark:text-[#eef1f7]">Active (visible to users)</span>
                </label>
              </div>
            </div>
          </form>

          <div className="flex flex-col space-y-3 lg:col-span-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 dark:bg-[#3ee6b4]" />
                <span className="font-mono text-[10px] font-semibold uppercase tracking-widest text-slate-600 dark:text-[#a6b0c3]">
                  Live user preview
                </span>
              </div>

              <Segmented
                label="Preview placement"
                value={previewTab}
                onChange={setPreviewTab}
                options={[
                  { value: 'POPUP', label: 'Modal view' },
                  { value: 'BANNER', label: 'Banner view' },
                ]}
              />
            </div>

            <div className="flex min-h-95 flex-1 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 p-4 dark:border-white/[0.07] dark:bg-[#121828]/60">
              {previewTab === 'POPUP' ? (
                <div className="w-full max-w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl dark:border-white/9 dark:bg-[#0d111c]">
                  <div className="relative flex aspect-4/3 w-full items-center justify-center overflow-hidden bg-slate-50 dark:bg-white/3">
                    {imageUrl ? (
                      <Image src={imageUrl} alt="Preview banner" fill className="object-cover" unoptimized />
                    ) : (
                      <div className="p-4 text-center text-slate-300 dark:text-[#4a5263]">
                        <ImagePlus size={36} strokeWidth={1.4} className="mx-auto mb-1.5" aria-hidden="true" />
                        <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.08em]">Image preview canvas (4:3)</span>
                      </div>
                    )}

                    <div className="absolute right-2.5 top-2.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200/80 bg-white/90 text-slate-700 shadow-xs backdrop-blur-xs dark:border-white/12 dark:bg-black/50 dark:text-[#eef1f7]">
                      <X size={12} strokeWidth={2.4} aria-hidden="true" />
                    </div>
                  </div>

                  <div className="p-3.5 text-center">
                    <h4 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                      {title || 'Your headline here'}
                    </h4>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-500 sm:line-clamp-3 dark:text-[#8a94a8]">
                      {description || 'This is how your description text will appear to visitors.'}
                    </p>

                    <div className="mt-3">
                      <span className="inline-block w-full rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-white shadow-xs dark:bg-[#3d6bff] dark:text-[#0a0e19]">
                        {actionText || 'Learn more'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="w-full">
                  <ScaledStage width={PREVIEW_WIDTHS[previewDevice]} onScaleChange={setPreviewScale}>
                    <PromoBannerCard
                      size={previewDevice === 'DESKTOP' ? 'desktop' : 'mobile'}
                      interactive={false}
                      title={title || 'Banner headline here'}
                      description={description || 'Promotional message text displayed inside the dashboard.'}
                      image={imageUrl || null}
                      actionText={actionText || 'Learn More'}
                      actionUrl={actionUrl || '/preview'}
                      isExternal={actionUrl.startsWith('http')}
                      displayMode={displayMode}
                      showBadge={showBadge}
                      showDescription={showDescription}
                      ctaStyle={ctaStyle}
                      overlay={overlay}
                      dots={<CarouselDots count={3} activeIndex={0} tone="light" />}
                      emptyState={
                        <div className="absolute inset-0 z-10 flex items-center justify-center bg-slate-900">
                          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500">
                            Upload banner creative
                          </span>
                        </div>
                      }
                    />
                  </ScaledStage>

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] tabular-nums text-slate-500 dark:text-[#8a94a8]">
                      {previewDevice === 'DESKTOP' ? 'Desktop' : 'Mobile'} · {PREVIEW_WIDTHS[previewDevice]}px · shown at {Math.round(previewScale * 100)}%
                    </span>
                    <Segmented
                      label="Preview device"
                      value={previewDevice}
                      onChange={setPreviewDevice}
                      options={[
                        { value: 'DESKTOP', label: 'Desktop' },
                        { value: 'MOBILE', label: 'Mobile' },
                      ]}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2.5 border-t border-slate-100 bg-slate-50/60 px-5 py-3.5 dark:border-white/[0.07] dark:bg-white/2 sm:px-6">
          <button type="button" onClick={() => setIsModalOpen(false)} className={`${adminGhostBtn} h-10 ${adminFocus}`}>
            Cancel
          </button>
          <button
            type="submit"
            form="popup-form"
            disabled={submitting || uploadingImage}
            className={`${adminPrimaryBtn} h-10 ${adminFocus}`}
          >
            {submitting ? 'Saving…' : editingCard ? 'Update campaign' : 'Publish campaign'}
          </button>
        </div>
      </Modal>

      <Modal
        open={deletingCard !== null}
        onClose={() => {
          setDeletingCard(null);
          setDeleteError('');
        }}
        labelledBy="delete-ad-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        {deletingCard && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="delete-ad-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Delete ad campaign?
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  <span className="font-semibold text-slate-900 dark:text-[#eef1f7]">&ldquo;{deletingCard.title || 'Untitled campaign'}&rdquo;</span> will be permanently removed.
                </p>
              </div>
            </div>
            {deleteError && (
              <div className="mb-4">
                <ErrorBanner message={deleteError} />
              </div>
            )}
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDeletingCard(null);
                  setDeleteError('');
                }}
                disabled={isDeleting}
                className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
              >
                Cancel
              </button>
              <button type="button" onClick={confirmDelete} disabled={isDeleting} className={`${roseBtn} flex-1 ${adminFocus}`}>
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                {isDeleting ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </>
        )}
      </Modal>

      <Modal
        open={announcementModalOpen}
        onClose={() => setAnnouncementModalOpen(false)}
        labelledBy="announcement-title"
        panelClassName={modalPanel}
      >
        <div className="mb-5 pr-8">
          <h2 id="announcement-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
            {editingAnnouncement ? 'Edit ticker update' : 'New ticker update'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
            Configure announcement text, link, and indicator style for the dashboard marquee.
          </p>
        </div>

        <form id="announcement-form" onSubmit={handleSaveAnnouncement} className="space-y-4">
          {announcementError && <ErrorBanner message={announcementError} />}

          <div>
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="ann-text" className={adminLabel}>
                Announcement text <span className="text-rose-500">*</span>
              </label>
              <span className="font-mono text-[10px] tabular-nums text-slate-400 dark:text-[#6b7386]">{annText.length}/300</span>
            </div>
            <input
              id="ann-text"
              type="text"
              maxLength={300}
              value={annText}
              onChange={(e) => setAnnText(e.target.value)}
              placeholder="e.g. Instant automatic order processing running 24/7"
              className={adminField}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="ann-url" className={adminLabel}>
                Link URL <span className="font-normal normal-case tracking-normal text-slate-400 dark:text-[#6b7386]">(optional)</span>
              </label>
              <input
                id="ann-url"
                type="url"
                value={annLinkUrl}
                onChange={(e) => setAnnLinkUrl(e.target.value)}
                placeholder="https://… or /dashboard/…"
                className={`${adminField} font-mono`}
              />
            </div>

            <div>
              <label htmlFor="ann-link-text" className={adminLabel}>
                Link anchor text <span className="font-normal normal-case tracking-normal text-slate-400 dark:text-[#6b7386]">(optional)</span>
              </label>
              <input
                id="ann-link-text"
                type="text"
                value={annLinkText}
                onChange={(e) => setAnnLinkText(e.target.value)}
                placeholder="e.g. zapotp.com or Learn more"
                className={adminField}
              />
            </div>
          </div>

          <div>
            <span className={adminLabel}>Indicator dot color</span>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ANNOUNCEMENT_COLORS.map((col) => {
                const selected = annColor === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => setAnnColor(col.id)}
                    aria-pressed={selected}
                    className={`flex cursor-pointer items-center gap-2 rounded-xl border p-2.5 text-left transition-colors ${adminFocus} ${
                      selected
                        ? 'border-primary bg-blue-50/60 ring-1 ring-primary/20 dark:border-[#3d6bff] dark:bg-[#3d6bff]/10 dark:ring-[#3d6bff]/30'
                        : 'border-slate-200 hover:border-slate-300 dark:border-white/9 dark:hover:border-white/18'
                    }`}
                  >
                    <span className={`h-3 w-3 shrink-0 rounded-full ${col.dot}`} />
                    <span className="line-clamp-1 text-xs font-medium text-slate-800 dark:text-[#eef1f7]">{col.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-[#121828]/60">
              <input
                type="checkbox"
                checked={annIsPing}
                onChange={(e) => setAnnIsPing(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-primary dark:accent-[#3d6bff]"
              />
              <span>
                <span className="block text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">Pulsing ping animation</span>
                <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-[#8a94a8]">Creates an animated radar pulse on the dot.</span>
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3 dark:border-white/[0.07] dark:bg-[#121828]/60">
              <input
                type="checkbox"
                checked={annIsActive}
                onChange={(e) => setAnnIsActive(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-primary dark:accent-[#3d6bff]"
              />
              <span>
                <span className="block text-xs font-semibold text-slate-900 dark:text-[#eef1f7]">Active / visible</span>
                <span className="mt-0.5 block text-[11px] text-slate-500 dark:text-[#8a94a8]">Toggle whether this item is currently displayed.</span>
              </span>
            </label>
          </div>

          <div>
            <label htmlFor="ann-order" className={adminLabel}>Display order</label>
            <input
              id="ann-order"
              type="number"
              value={annSortOrder}
              onChange={(e) => setAnnSortOrder(parseInt(e.target.value) || 0)}
              placeholder="0"
              className={`${adminField} w-32 font-mono tabular-nums`}
            />
            <p className="mt-1 text-[11px] text-slate-400 dark:text-[#6b7386]">Lower numbers scroll first in the ticker sequence.</p>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 dark:border-white/[0.07] dark:bg-[#121828]/60">
            <span className="block font-mono text-[9px] font-semibold uppercase tracking-widest text-slate-500 dark:text-[#8a94a8]">
              Live item preview
            </span>
            <div className="inline-flex max-w-full items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-700 shadow-xs dark:border-white/8 dark:bg-white/3 dark:text-[#c3cbdb]">
              {annIsPing ? (
                <span className="relative flex h-2 w-2 shrink-0">
                  <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${getDotColor(annColor)}`} />
                  <span className={`relative inline-flex h-2 w-2 rounded-full ${getDotColor(annColor)}`} />
                </span>
              ) : (
                <span className={`h-2 w-2 shrink-0 rounded-full ${getDotColor(annColor)}`} />
              )}
              <span className="truncate font-medium">{annText || 'Your announcement text preview will appear here…'}</span>
              {annLinkUrl && (
                <span className="shrink-0 font-semibold text-primary dark:text-[#8ab4ff]">{annLinkText || 'Learn more'}</span>
              )}
            </div>
          </div>
        </form>

        <div className="mt-5 flex justify-end gap-2.5 border-t border-slate-100 pt-4 dark:border-white/[0.07]">
          <button
            type="button"
            onClick={() => setAnnouncementModalOpen(false)}
            className={`${adminGhostBtn} h-10 ${adminFocus}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            form="announcement-form"
            disabled={announcementSubmitting}
            className={`${adminPrimaryBtn} h-10 ${adminFocus}`}
          >
            {announcementSubmitting ? 'Saving…' : editingAnnouncement ? 'Update announcement' : 'Add announcement'}
          </button>
        </div>
      </Modal>

      <Modal
        open={deletingAnnouncement !== null}
        onClose={() => setDeletingAnnouncement(null)}
        labelledBy="delete-announcement-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        {deletingAnnouncement && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="delete-announcement-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Delete ticker update?
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  <span className="font-semibold text-slate-900 dark:text-[#eef1f7]">
                    &ldquo;{deletingAnnouncement.text.slice(0, 48)}{deletingAnnouncement.text.length > 48 ? '…' : ''}&rdquo;
                  </span>{' '}
                  will be removed from all user dashboards.
                </p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => setDeletingAnnouncement(null)}
                disabled={isDeletingAnnouncement}
                className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteAnnouncement}
                disabled={isDeletingAnnouncement}
                className={`${roseBtn} flex-1 ${adminFocus}`}
              >
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                {isDeletingAnnouncement ? 'Deleting…' : 'Delete'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
