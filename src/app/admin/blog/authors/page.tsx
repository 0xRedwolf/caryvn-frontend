'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, Pencil, Plus, Trash2, UserRound } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminBlogApi, BlogAuthor } from '@/lib/api';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminLabel,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

const modalPanel =
  'max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]';
const roseBtn =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ff5a52] dark:hover:bg-[#ff6e67]';
const roseGhost =
  'inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad] dark:hover:bg-[#ff5a52]/18';
const rowBtn =
  'inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/9 dark:bg-white/4 dark:text-[#c3cbdb] dark:hover:bg-white/8 dark:hover:text-white';
const roleChip =
  'border-blue-200 bg-blue-50 text-blue-700 dark:border-[#3d6bff]/25 dark:bg-[#3d6bff]/12 dark:text-[#9cc2ff]';

export default function AdminBlogAuthorsPage() {
  const { token } = useAuth();
  const [authors, setAuthors] = useState<BlogAuthor[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAuthor, setEditingAuthor] = useState<BlogAuthor | null>(null);
  const [deleteAuthor, setDeleteAuthor] = useState<BlogAuthor | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState('Editor In Chief');
  const [bio, setBio] = useState('');
  const [socialX, setSocialX] = useState('');
  const [socialLinkedin, setSocialLinkedin] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadAuthors = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await adminBlogApi.getAuthors(token);
      if (res.data) setAuthors(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadAuthors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const openCreateModal = () => {
    setEditingAuthor(null);
    setName('');
    setRole('Editor In Chief');
    setBio('');
    setSocialX('');
    setSocialLinkedin('');
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (author: BlogAuthor) => {
    setEditingAuthor(author);
    setName(author.name || '');
    setRole(author.role || 'Editor In Chief');
    setBio(author.bio || '');
    setSocialX(author.social_x || '');
    setSocialLinkedin(author.social_linkedin || '');
    setError('');
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !name.trim()) return;

    setSaving(true);
    setError('');
    const payload = {
      name: name.trim(),
      role: role.trim(),
      bio: bio.trim(),
      avatar_url: editingAuthor?.avatar_url ?? null,
      social_x: socialX.trim() || null,
      social_linkedin: socialLinkedin.trim() || null,
    };

    try {
      if (editingAuthor) {
        const res = await adminBlogApi.updateAuthor(editingAuthor.id, payload, token);
        if (res.data) {
          setAuthors((prev) => prev.map((a) => (a.id === editingAuthor.id ? res.data! : a)));
          setModalOpen(false);
        } else {
          setError('Failed to update author');
        }
      } else {
        const res = await adminBlogApi.createAuthor(payload, token);
        if (res.data) {
          setAuthors((prev) => [...prev, res.data!]);
          setModalOpen(false);
        } else {
          setError('Failed to create author');
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error saving author');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !deleteAuthor) return;
    setDeleteLoading(true);
    try {
      await adminBlogApi.deleteAuthor(deleteAuthor.id, token);
      setAuthors((prev) => prev.filter((a) => a.id !== deleteAuthor.id));
      setDeleteAuthor(null);
    } catch (err) {
      console.error(err);
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-5 pb-12">
      <Link
        href="/admin/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 transition-colors hover:text-primary dark:text-[#8a94a8] dark:hover:text-[#8ab4ff]"
      >
        <ArrowLeft size={13} strokeWidth={2.1} aria-hidden="true" />
        Back to articles
      </Link>

      <AdminPageHeader
        title="Blog authors"
        description="Manage author profiles, roles, and social proof links to strengthen search authority signals."
        actions={
          <button type="button" onClick={openCreateModal} className={`${adminPrimaryBtn} ${adminFocus}`}>
            <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
            New author
          </button>
        }
      />

      {loading ? (
        <AdminSkeleton rows={3} className="h-24" />
      ) : authors.length === 0 ? (
        <div className={`${adminCard} p-5`}>
          <AdminEmpty
            icon={UserRound}
            title="No authors yet"
            hint="Create an author profile so articles carry a verified byline, role, and social links."
            action={
              <button type="button" onClick={openCreateModal} className={`${adminPrimaryBtn} ${adminFocus} mt-2`}>
                <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                Add author
              </button>
            }
          />
        </div>
      ) : (
        <div className={`${adminCard} overflow-hidden`}>
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {authors.map((author) => (
              <div
                key={author.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:p-5 dark:hover:bg-white/2"
              >
                <div className="flex min-w-0 items-start gap-3.5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-base font-semibold text-slate-700 dark:border-white/8 dark:bg-white/5 dark:text-[#c3cbdb]">
                    {author.name ? author.name[0].toUpperCase() : 'A'}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">{author.name}</h3>
                      <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] ${roleChip}`}>
                        {author.role || 'Author'}
                      </span>
                    </div>
                    <p className="mt-1 line-clamp-2 max-w-xl text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                      {author.bio || 'No biography entered.'}
                    </p>
                    {(author.social_x || author.social_linkedin) && (
                      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px] text-slate-400 dark:text-[#6b7386]">
                        {author.social_x && <span className="max-w-60 truncate">X: {author.social_x}</span>}
                        {author.social_linkedin && <span className="max-w-60 truncate">LinkedIn: {author.social_linkedin}</span>}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  <button type="button" onClick={() => openEditModal(author)} className={`${rowBtn} ${adminFocus}`}>
                    <Pencil size={13} strokeWidth={2} aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteAuthor(author)}
                    className={`${roseGhost} ${adminFocus}`}
                    aria-label={`Delete ${author.name}`}
                  >
                    <Trash2 size={13} strokeWidth={2} aria-hidden="true" />
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        labelledBy="author-modal-title"
        panelClassName={`${modalPanel} max-w-md`}
      >
        <div className="mb-5 pr-8">
          <h2 id="author-modal-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
            {editingAuthor ? 'Edit author profile' : 'New author'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">
            Profile details appear on every article byline.
          </p>
        </div>

        {error && (
          <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
            {error}
          </p>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="author-name" className={adminLabel}>Author name</label>
            <input
              id="author-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alexander Sterling"
              className={adminField}
              required
            />
          </div>

          <div>
            <label htmlFor="author-role" className={adminLabel}>Role / title</label>
            <input
              id="author-role"
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              placeholder="e.g. Editor in chief, social media strategist"
              className={adminField}
            />
          </div>

          <div>
            <label htmlFor="author-bio" className={adminLabel}>Bio</label>
            <textarea
              id="author-bio"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              placeholder="Short author background explaining experience…"
              className={`${adminField} h-auto resize-y py-2.5 leading-relaxed`}
            />
          </div>

          <div>
            <label htmlFor="author-x" className={adminLabel}>X (Twitter) profile URL</label>
            <input
              id="author-x"
              type="url"
              value={socialX}
              onChange={(e) => setSocialX(e.target.value)}
              placeholder="https://x.com/username"
              className={`${adminField} font-mono`}
            />
          </div>

          <div>
            <label htmlFor="author-li" className={adminLabel}>LinkedIn profile URL</label>
            <input
              id="author-li"
              type="url"
              value={socialLinkedin}
              onChange={(e) => setSocialLinkedin(e.target.value)}
              placeholder="https://linkedin.com/in/username"
              className={`${adminField} font-mono`}
            />
          </div>

          <div className="flex gap-2.5 border-t border-slate-100 pt-4 dark:border-white/6">
            <button type="button" onClick={() => setModalOpen(false)} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={`${adminPrimaryBtn} h-10 flex-1 ${adminFocus}`}>
              {saving ? 'Saving…' : 'Save author'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={deleteAuthor !== null}
        onClose={() => setDeleteAuthor(null)}
        labelledBy="delete-author-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        {deleteAuthor && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="delete-author-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Delete author?
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  <span className="font-semibold text-slate-900 dark:text-[#eef1f7]">{deleteAuthor.name}</span> will be removed. Articles keep their text but lose the byline.
                </p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => setDeleteAuthor(null)} disabled={deleteLoading} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
                Cancel
              </button>
              <button type="button" onClick={handleDelete} disabled={deleteLoading} className={`${roseBtn} flex-1 ${adminFocus}`}>
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                {deleteLoading ? 'Deleting…' : 'Delete author'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
