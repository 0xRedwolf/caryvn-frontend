'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  BookOpen,
  Clock,
  ExternalLink,
  Eye,
  FileText,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Tags,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { adminBlogApi, BlogPostDetail } from '@/lib/api';
import Modal from '@/components/ui/Modal';
import {
  AdminEmpty,
  AdminPageHeader,
  AdminSkeleton,
  AdminStatCard,
  adminCard,
  adminField,
  adminFocus,
  adminGhostBtn,
  adminPrimaryBtn,
} from '@/components/admin/ui/Kit';

type StatusFilter = 'ALL' | 'PUBLISHED' | 'DRAFT';

const modalPanel =
  'max-h-[calc(100dvh-2rem)] w-full overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 text-slate-900 shadow-[0_32px_80px_-24px_rgba(15,23,42,0.4)] sm:p-6 dark:border-white/9 dark:bg-[#0d111c] dark:text-[#eef1f7] dark:shadow-[0_32px_80px_-24px_rgba(0,0,0,0.85)]';
const cell = 'px-3 py-3 align-middle';
const headCell =
  'px-3 py-3 text-left font-mono text-[10px] font-semibold uppercase tracking-[0.08em] text-slate-500 dark:text-[#8a94a8]';
const roseBtn =
  'inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl bg-rose-600 px-3.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#ff5a52] dark:hover:bg-[#ff6e67]';
const iconBtn = `${adminFocus} inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg transition-colors`;
const iconMuted = 'text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:text-[#8a94a8] dark:hover:bg-white/6 dark:hover:text-white';
const iconBlue = 'text-slate-400 hover:bg-blue-50 hover:text-primary dark:text-[#8a94a8] dark:hover:bg-[#3d6bff]/12 dark:hover:text-[#8ab4ff]';
const iconRose = 'text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:text-[#8a94a8] dark:hover:bg-[#ff5a52]/10 dark:hover:text-[#ff7f76]';
const neutralChip =
  'border-slate-200 bg-slate-100 text-slate-600 dark:border-white/9 dark:bg-white/5 dark:text-[#a6b0c3]';
const mintChip =
  'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-[#3ee6b4]/25 dark:bg-[#3ee6b4]/10 dark:text-[#7ff0cd]';
const amberChip =
  'border-amber-200 bg-amber-50 text-amber-700 dark:border-[#ffcf6b]/25 dark:bg-[#ffcf6b]/10 dark:text-[#ffd98a]';

const STATUS_FILTERS: Array<{ value: StatusFilter; label: string }> = [
  { value: 'ALL', label: 'All' },
  { value: 'PUBLISHED', label: 'Published' },
  { value: 'DRAFT', label: 'Drafts' },
];

export default function AdminBlogListPage() {
  const { token } = useAuth();
  const [posts, setPosts] = useState<BlogPostDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [deletingPost, setDeletingPost] = useState<BlogPostDetail | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const fetchPosts = async () => {
    if (!token) return;
    setLoading(true);
    setError('');
    try {
      const params: Record<string, string> = {};
      if (statusFilter !== 'ALL') params.status = statusFilter;
      if (searchQuery.trim()) params.q = searchQuery.trim();

      const res = await adminBlogApi.getPosts(token, params);
      if (res.data) {
        const list = Array.isArray(res.data) ? res.data : res.data.results || [];
        setPosts(list);
      } else {
        setError(res.error || 'Failed to load blog articles');
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error fetching blog articles');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchPosts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token, statusFilter]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPosts();
  };

  const handleToggleStatus = async (post: BlogPostDetail) => {
    if (!token) return;
    const newStatus = post.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    setTogglingId(post.id);
    try {
      const res = await adminBlogApi.updatePost(post.id, { status: newStatus }, token);
      if (res.data) {
        setPosts((prev) => prev.map((p) => (p.id === post.id ? { ...p, status: newStatus } : p)));
      }
    } catch (e) {
      console.error('Failed to toggle status:', e);
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeletePost = async () => {
    if (!token || !deletingPost) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await adminBlogApi.deletePost(deletingPost.id, token);
      setPosts((prev) => prev.filter((p) => p.id !== deletingPost.id));
      setDeletingPost(null);
    } catch (e: unknown) {
      setDeleteError(e instanceof Error ? e.message : 'Failed to delete post');
    } finally {
      setDeleteLoading(false);
    }
  };

  const totalPublished = posts.filter((p) => p.status === 'PUBLISHED').length;
  const totalDrafts = posts.filter((p) => p.status === 'DRAFT').length;
  const totalViews = posts.reduce((acc, p) => acc + (p.views_count || 0), 0);

  return (
    <div className="space-y-5 pb-12">
      <AdminPageHeader
        title="Blog CMS"
        description="Publish, edit, and optimize articles for search rankings and customer conversion."
        actions={
          <>
            <Link href="/admin/blog/authors" className={`${adminGhostBtn} ${adminFocus}`}>
              <Users size={14} strokeWidth={2.1} aria-hidden="true" />
              Authors
            </Link>
            <Link href="/admin/blog/categories" className={`${adminGhostBtn} ${adminFocus}`}>
              <Tags size={14} strokeWidth={2.1} aria-hidden="true" />
              Categories
            </Link>
            <Link href="/admin/blog/new" className={`${adminPrimaryBtn} ${adminFocus}`}>
              <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
              New article
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <AdminStatCard label="Total articles" value={posts.length} hint="Across all statuses" icon={BookOpen} tone="neutral" loading={loading && posts.length === 0} />
        <AdminStatCard label="Published" value={totalPublished} hint="Live on the blog" icon={FileText} tone="mint" loading={loading && posts.length === 0} />
        <AdminStatCard label="Drafts" value={totalDrafts} hint="Unpublished work" icon={Pencil} tone="amber" loading={loading && posts.length === 0} />
        <AdminStatCard label="Total readers" value={totalViews.toLocaleString()} hint="Cumulative views" icon={Eye} tone="blue" loading={loading && posts.length === 0} />
      </div>

      <div className={`${adminCard} flex flex-col gap-2.5 p-3.5 sm:flex-row sm:items-center`}>
        <form onSubmit={handleSearchSubmit} className="relative min-w-0 flex-1">
          <Search size={14} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-[#6b7386]" aria-hidden="true" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title or content…"
            aria-label="Search articles"
            className={`${adminField} pl-9`}
          />
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Filter by status"
            className="flex w-fit shrink-0 gap-1 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-white/[0.07] dark:bg-white/3"
          >
            {STATUS_FILTERS.map((opt) => {
              const selected = statusFilter === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setStatusFilter(opt.value)}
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
          <button type="button" onClick={fetchPosts} className={`${adminGhostBtn} ${adminFocus}`} title="Refresh articles">
            <RefreshCw size={14} strokeWidth={2.1} aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]"
        >
          <span className="min-w-0 wrap-break-word">{error}</span>
          <button type="button" onClick={fetchPosts} className={`${adminGhostBtn} h-8 ${adminFocus}`}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <AdminSkeleton rows={5} className="h-16" />
      ) : posts.length === 0 ? (
        <div className={`${adminCard} p-5`}>
          <AdminEmpty
            icon={BookOpen}
            title="No blog articles found"
            hint={
              statusFilter !== 'ALL' || searchQuery
                ? 'No articles match your filters. Try clearing the search or switching status.'
                : 'Create your first article, or run the migration command to import existing posts.'
            }
            action={
              <Link href="/admin/blog/new" className={`${adminPrimaryBtn} ${adminFocus} mt-2`}>
                <Plus size={14} strokeWidth={2.4} aria-hidden="true" />
                Create article
              </Link>
            }
          />
        </div>
      ) : (
        <>
          <div className="space-y-3 lg:hidden">
            {posts.map((post) => (
              <div key={post.id} className={`${adminCard} space-y-3 p-4`}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <Link
                      href={`/admin/blog/${post.id}/edit`}
                      className="line-clamp-2 text-sm font-semibold text-slate-900 hover:text-primary dark:text-[#eef1f7] dark:hover:text-[#8ab4ff]"
                    >
                      {post.title}
                    </Link>
                    <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400 dark:text-[#6b7386]">/blog/{post.slug}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(post)}
                    disabled={togglingId === post.id}
                    aria-label={`Toggle status for ${post.title}`}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors disabled:opacity-50 ${adminFocus} ${
                      post.status === 'PUBLISHED' ? mintChip : amberChip
                    }`}
                  >
                    <span className={`h-1.5 w-1.5 rounded-full ${post.status === 'PUBLISHED' ? 'bg-emerald-500 dark:bg-[#3ee6b4]' : 'bg-amber-500 dark:bg-[#ffcf6b]'}`} />
                    {post.status === 'PUBLISHED' ? 'Live' : 'Draft'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`inline-flex rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${neutralChip}`}>
                    {post.category?.name || post.category_name || 'General'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-[#8a94a8]">
                    <UserRound size={11} strokeWidth={2} aria-hidden="true" />
                    {post.author?.name || post.author_name || 'Admin'}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-[11px] text-slate-500 dark:border-white/6 dark:text-[#8a94a8]">
                  <span className="inline-flex items-center gap-1">
                    <Clock size={11} strokeWidth={2} aria-hidden="true" />
                    {new Date(post.published_at || post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                    <Eye size={11} strokeWidth={2} aria-hidden="true" />
                    {(post.views_count || 0).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center justify-end gap-1 border-t border-slate-100 pt-2.5 dark:border-white/6">
                  <Link href={`/blog/${post.slug}`} target="_blank" className={`${iconBtn} ${iconMuted}`} title="View live article" aria-label="View live article">
                    <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                  </Link>
                  <Link href={`/admin/blog/${post.id}/edit`} className={`${iconBtn} ${iconBlue}`} title="Edit article" aria-label="Edit article">
                    <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setDeleteError('');
                      setDeletingPost(post);
                    }}
                    className={`${iconBtn} ${iconRose}`}
                    title="Delete article"
                    aria-label="Delete article"
                  >
                    <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className={`${adminCard} hidden overflow-hidden lg:block`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-225 text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 dark:border-white/[0.07] dark:bg-white/2">
                  <tr>
                    <th className={headCell}>Article</th>
                    <th className={headCell}>Category</th>
                    <th className={headCell}>Author</th>
                    <th className={headCell}>Status</th>
                    <th className={headCell}>Views</th>
                    <th className={headCell}>Published</th>
                    <th className={`${headCell} text-right`}>Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {posts.map((post) => (
                    <tr key={post.id} className="transition-colors hover:bg-slate-50/70 dark:hover:bg-white/2">
                      <td className={`${cell} max-w-sm`}>
                        <Link
                          href={`/admin/blog/${post.id}/edit`}
                          className="line-clamp-1 text-xs font-semibold text-slate-900 hover:text-primary dark:text-[#eef1f7] dark:hover:text-[#8ab4ff]"
                        >
                          {post.title}
                        </Link>
                        <div className="mt-0.5 line-clamp-1 font-mono text-[10px] text-slate-400 dark:text-[#6b7386]">/blog/{post.slug}</div>
                      </td>

                      <td className={`${cell} whitespace-nowrap`}>
                        <span className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${neutralChip}`}>
                          {post.category?.name || post.category_name || 'General'}
                        </span>
                      </td>

                      <td className={`${cell} whitespace-nowrap`}>
                        <div className="flex items-center gap-1.5">
                          {post.author?.avatar_url && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={post.author.avatar_url}
                              alt=""
                              className="h-4 w-4 rounded-full border border-slate-200 object-cover dark:border-white/12"
                            />
                          )}
                          <span className="text-xs font-medium text-slate-700 dark:text-[#c3cbdb]">
                            {post.author?.name || post.author_name || 'Admin'}
                          </span>
                        </div>
                      </td>

                      <td className={`${cell} whitespace-nowrap`}>
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(post)}
                          disabled={togglingId === post.id}
                          title="Click to toggle status"
                          className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors disabled:opacity-50 ${adminFocus} ${
                            post.status === 'PUBLISHED' ? mintChip : amberChip
                          }`}
                        >
                          <span className={`h-1.5 w-1.5 rounded-full ${post.status === 'PUBLISHED' ? 'bg-emerald-500 dark:bg-[#3ee6b4]' : 'bg-amber-500 dark:bg-[#ffcf6b]'}`} />
                          {post.status === 'PUBLISHED' ? 'Published' : 'Draft'}
                        </button>
                      </td>

                      <td className={`${cell} whitespace-nowrap font-mono text-xs font-semibold tabular-nums text-slate-600 dark:text-[#c3cbdb]`}>
                        {(post.views_count || 0).toLocaleString()}
                      </td>

                      <td className={`${cell} whitespace-nowrap text-[11px] text-slate-500 dark:text-[#8a94a8]`}>
                        {new Date(post.published_at || post.created_at).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>

                      <td className={`${cell} whitespace-nowrap text-right`}>
                        <div className="flex items-center justify-end gap-1">
                          <Link href={`/blog/${post.slug}`} target="_blank" className={`${iconBtn} ${iconMuted}`} title="View live article" aria-label="View live article">
                            <ExternalLink size={14} strokeWidth={2} aria-hidden="true" />
                          </Link>
                          <Link href={`/admin/blog/${post.id}/edit`} className={`${iconBtn} ${iconBlue}`} title="Edit article" aria-label="Edit article">
                            <Pencil size={14} strokeWidth={2} aria-hidden="true" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteError('');
                              setDeletingPost(post);
                            }}
                            className={`${iconBtn} ${iconRose}`}
                            title="Delete article"
                            aria-label="Delete article"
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
      )}

      <Modal
        open={deletingPost !== null}
        onClose={() => {
          setDeletingPost(null);
          setDeleteError('');
        }}
        labelledBy="delete-article-title"
        showClose={false}
        panelClassName={`${modalPanel} max-w-sm`}
      >
        {deletingPost && (
          <>
            <div className="mb-5 flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ff7f76]">
                <AlertTriangle size={18} strokeWidth={2} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 id="delete-article-title" className="text-sm font-semibold text-slate-900 dark:text-[#eef1f7]">
                  Delete blog article?
                </h2>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-500 dark:text-[#8a94a8]">
                  <span className="font-semibold text-slate-900 dark:text-[#eef1f7]">&ldquo;{deletingPost.title}&rdquo;</span> will be permanently removed.
                  Any traffic to this URL will 404.
                </p>
              </div>
            </div>
            {deleteError && (
              <p className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700 dark:border-[#ff5a52]/25 dark:bg-[#ff5a52]/10 dark:text-[#ffb3ad]">
                {deleteError}
              </p>
            )}
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setDeletingPost(null);
                  setDeleteError('');
                }}
                disabled={deleteLoading}
                className={`${adminGhostBtn} h-10 flex-1 ${adminFocus}`}
              >
                Cancel
              </button>
              <button type="button" onClick={handleDeletePost} disabled={deleteLoading} className={`${roseBtn} flex-1 ${adminFocus}`}>
                <Trash2 size={14} strokeWidth={2} aria-hidden="true" />
                {deleteLoading ? 'Deleting…' : 'Delete article'}
              </button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
