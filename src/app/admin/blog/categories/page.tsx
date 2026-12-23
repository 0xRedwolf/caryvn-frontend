'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, ArrowLeft, Pencil, Plus, Tags, Trash2 } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminBlogApi, BlogCategory } from '@/lib/api';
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

export default function AdminBlogCategoriesPage() {
  const { token } = useAuth();
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<BlogCategory | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<BlogCategory | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadCategories = async () => {
    if (!token) return;
    setLoading(true);
    try {
      const res = await adminBlogApi.getCategories(token);
      if (res.data) setCategories(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) loadCategories();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const openCreateModal = () => {
    setEditingCategory(null);
    setName('');
    setSlug('');
    setDescription('');
    setError('');
    setModalOpen(true);
  };

  const openEditModal = (cat: BlogCategory) => {
    setEditingCategory(cat);
    setName(cat.name || '');
    setSlug(cat.slug || '');
    setDescription(cat.description || '');
    setError('');
    setModalOpen(true);
  };

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingCategory) {
      setSlug(
        val
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '')
      );
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !name.trim()) return;

    setSaving(true);
    setError('');
    const payload = {
      name: name.trim(),
      slug: slug.trim() || undefined,
      description: description.trim(),
    };

    try {
      if (editingCategory) {
        const res = await adminBlogApi.updateCategory(editingCategory.id, payload, token);
        if (res.data) {
          setCategories((prev) => prev.map((c) => (c.id === editingCategory.id ? res.data! : c)));
          setModalOpen(false);
        } else {
          setError('Failed to update category');
        }
      } else {
        const res = await adminBlogApi.createCategory(payload, token);
        if (res.data) {
          setCategories((prev) => [...prev, res.data!]);
          setModalOpen(false);
        } else {
          setError('Failed to create category');
        }
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Error saving category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!token || !deleteCategory) return;
    setDeleteLoading(true);
    try {
      await adminBlogApi.deleteCategory(deleteCategory.id, token);
      setCategories((prev) => prev.filter((c) => c.id !== deleteCategory.id));
      setDeleteCategory(null);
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
        title="Blog categories"
        description="Organize articles into thematic silos to improve topical authority and site indexing."
        actions={
          <button type="button" onClick={openCreateModal} className={`${adminPrimaryBtn} ${adminFocus}`}>
            <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
            New category
          </button>
        }
      />

      {loading ? (
        <AdminSkeleton rows={3} className="h-24" />
      ) : categories.length === 0 ? (
        <div className={`${adminCard} p-5`}>
          <AdminEmpty
            icon={Tags}
            title="No categories yet"
            hint="Create topic categories so readers can browse related guides and updates."
            action={
              <button type="button" onClick={openCreateModal} className={`${adminPrimaryBtn} ${adminFocus} mt-2`}>
                <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                Add category
              </button>
            }
          />
        </div>
      ) : (
        <div className={`${adminCard} overflow-hidden`}>
          <div className="divide-y divide-slate-100 dark:divide-white/5">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex flex-col justify-between gap-4 p-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center sm:p-5 dark:hover:bg-white/2"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">{cat.name}</h3>
                    <span className="rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 font-mono text-[10px] text-slate-600 dark:border-white/8 dark:bg-white/5 dark:text-[#a6b0c3]">
                      /{cat.slug}
                    </span>
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-slate-500 dark:text-[#8a94a8]">
                      {cat.posts_count || 0} article{(cat.posts_count || 0) === 1 ? '' : 's'}
                    </span>
                  </div>
                  <p className="mt-1 line-clamp-2 max-w-xl text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                    {cat.description || 'No description entered.'}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5 self-end sm:self-center">
                  <button type="button" onClick={() => openEditModal(cat)} className={`${rowBtn} ${adminFocus}`}>
                    <Pencil size={13} strokeWidth={2} aria-hidden="true" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteCategory(cat)}
                    className={`${roseGhost} ${adminFocus}`}
                    aria-label={`Delete ${cat.name}`}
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
        labelledBy="category-modal-title"
        panelClassName={`${modalPanel} max-w-md`}
      >
        <div className="mb-5 pr-8">
          <h2 id="category-modal-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
            {editingCategory ? 'Edit category' : 'New category'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-[#8a94a8]">Categories group related articles on the public blog.</p>
        </div>

        {error && (
          <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
            {error}
          </p>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label htmlFor="category-name" className={adminLabel}>Category name</label>
            <input
              id="category-name"
              type="text"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Tools, Strategy, Trends"
              className={adminField}
              required
            />
          </div>

          <div>
            <label htmlFor="category-slug" className={adminLabel}>URL slug</label>
            <input
              id="category-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="tools"
              className={`${adminField} font-mono`}
              required
            />
          </div>

          <div>
            <label htmlFor="category-desc" className={adminLabel}>Description</label>
            <textarea
              id="category-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="Short description for the category hub…"
              className={`${adminField} h-auto resize-y py-2.5 leading-relaxed`}
            />
          </div>

          <div className="flex gap-2.5 border-t border-slate-100 pt-4 dark:border-white/6">
            <button type="button" onClick={() => setModalOpen(false)} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
              Cancel
            </button>
            <button type="submit" disabled={saving} className={`${adminPrimaryBtn} h-10 flex-1 ${adminFocus}`}>
              {saving ? 'Saving…' : 'Save category'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={deleteCategory !== null}
        onClose={() => setDeleteCategory(null)}
        labelledBy="delete-category-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        {deleteCategory && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="delete-category-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Delete category?
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  <span className="font-semibold text-slate-900 dark:text-[#eef1f7]">{deleteCategory.name}</span> will be removed from the blog. Existing posts become uncategorized.
                </p>
              </div>
            </div>
            <div className="flex gap-2.5">
              <button type="button" onClick={() => setDeleteCategory(null)} disabled={deleteLoading} className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}>
                Cancel
              </button>
              <button type="button" onClick={handleDelete} disabled={deleteLoading} className={`${roseBtn} flex-1 ${adminFocus}`}>
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                {deleteLoading ? 'Deleting…' : 'Delete category'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
