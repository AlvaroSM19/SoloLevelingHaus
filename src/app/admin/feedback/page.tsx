"use client";
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, Trash2, CheckCircle, Clock, AlertCircle, Mail, User, Tag, Calendar, MessageSquare, Filter } from 'lucide-react';

interface Feedback {
  id: string;
  content: string;
  email: string | null;
  username: string | null;
  category: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

const statusColors: Record<string, string> = {
  pending: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  read: 'bg-sky-500/20 text-sky-300 border-sky-500/30',
  resolved: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
};

const statusIcons: Record<string, React.ReactNode> = {
  pending: <Clock className="w-3 h-3" />,
  read: <AlertCircle className="w-3 h-3" />,
  resolved: <CheckCircle className="w-3 h-3" />,
};

const categoryColors: Record<string, string> = {
  suggestion: 'bg-purple-500/20 text-purple-300',
  bug: 'bg-red-500/20 text-red-300',
  complaint: 'bg-orange-500/20 text-orange-300',
  other: 'bg-gray-500/20 text-gray-300',
};

export default function AdminFeedbackPage() {
  const router = useRouter();
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [updating, setUpdating] = useState<string | null>(null);

  const fetchFeedbacks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      params.append('limit', '100');

      const res = await fetch(`/api/admin/feedback?${params.toString()}`);
      if (res.status === 401 || res.status === 403) {
        router.push('/auth');
        return;
      }
      if (!res.ok) {
        throw new Error('Failed to fetch feedbacks');
      }
      const data = await res.json();
      setFeedbacks(data.feedbacks || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, router]);

  useEffect(() => {
    fetchFeedbacks();
  }, [fetchFeedbacks]);

  const updateStatus = async (id: string, newStatus: string) => {
    setUpdating(id);
    try {
      const res = await fetch('/api/admin/feedback', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });
      if (res.ok) {
        setFeedbacks(prev =>
          prev.map(f => (f.id === id ? { ...f, status: newStatus, updatedAt: new Date().toISOString() } : f))
        );
      }
    } catch {
      // ignore
    } finally {
      setUpdating(null);
    }
  };

  const deleteFeedback = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar este feedback?')) return;
    setUpdating(id);
    try {
      const res = await fetch(`/api/admin/feedback?id=${id}`, { method: 'DELETE' });
      if (res.ok) {
        setFeedbacks(prev => prev.filter(f => f.id !== id));
      }
    } catch {
      // ignore
    } finally {
      setUpdating(null);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a1628] via-[#0d1f2d] to-[#0a1628] p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-emerald-300 transition"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-emerald-300 flex items-center gap-3">
                <MessageSquare className="w-7 h-7" />
                Feedback Admin
              </h1>
              <p className="text-sm text-emerald-100/60 mt-1">
                {feedbacks.length} feedback{feedbacks.length !== 1 ? 's' : ''} encontrados
              </p>
            </div>
          </div>
          <button
            onClick={fetchFeedbacks}
            disabled={loading}
            className="p-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 transition disabled:opacity-50"
          >
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6 p-4 rounded-xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-emerald-300/60" />
            <span className="text-sm text-emerald-100/80">Filtros:</span>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-emerald-100/60">Status:</label>
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-emerald-100 text-sm focus:outline-none focus:border-emerald-500/50"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="read">Read</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-emerald-100/60">Category:</label>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-white/10 border border-white/20 text-emerald-100 text-sm focus:outline-none focus:border-emerald-500/50"
            >
              <option value="all">All</option>
              <option value="suggestion">Suggestion</option>
              <option value="bug">Bug</option>
              <option value="complaint">Complaint</option>
              <option value="other">Other</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300">
            {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-12">
            <RefreshCw className="w-8 h-8 text-emerald-300 animate-spin" />
          </div>
        )}

        {/* Empty State */}
        {!loading && feedbacks.length === 0 && (
          <div className="text-center py-16">
            <MessageSquare className="w-16 h-16 text-emerald-300/30 mx-auto mb-4" />
            <p className="text-emerald-100/60">No hay feedbacks que mostrar</p>
          </div>
        )}

        {/* Feedback List */}
        {!loading && feedbacks.length > 0 && (
          <div className="space-y-4">
            {feedbacks.map(feedback => (
              <div
                key={feedback.id}
                className={`p-4 md:p-6 rounded-xl bg-white/5 border border-white/10 hover:border-white/20 transition ${
                  updating === feedback.id ? 'opacity-50' : ''
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
                  {/* Meta info */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Status Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${
                        statusColors[feedback.status] || statusColors.pending
                      }`}
                    >
                      {statusIcons[feedback.status]}
                      {feedback.status.charAt(0).toUpperCase() + feedback.status.slice(1)}
                    </span>
                    {/* Category Badge */}
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                        categoryColors[feedback.category] || categoryColors.other
                      }`}
                    >
                      <Tag className="w-3 h-3" />
                      {feedback.category.charAt(0).toUpperCase() + feedback.category.slice(1)}
                    </span>
                    {/* Date */}
                    <span className="inline-flex items-center gap-1.5 text-xs text-emerald-100/50">
                      <Calendar className="w-3 h-3" />
                      {formatDate(feedback.createdAt)}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    {feedback.status === 'pending' && (
                      <button
                        onClick={() => updateStatus(feedback.id, 'read')}
                        disabled={!!updating}
                        className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 text-xs font-medium transition disabled:opacity-50"
                      >
                        Mark Read
                      </button>
                    )}
                    {feedback.status !== 'resolved' && (
                      <button
                        onClick={() => updateStatus(feedback.id, 'resolved')}
                        disabled={!!updating}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-medium transition disabled:opacity-50"
                      >
                        Resolve
                      </button>
                    )}
                    <button
                      onClick={() => deleteFeedback(feedback.id)}
                      disabled={!!updating}
                      className="p-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-300 transition disabled:opacity-50"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Contact info */}
                {(feedback.email || feedback.username) && (
                  <div className="flex flex-wrap gap-4 mb-3 text-xs text-emerald-100/60">
                    {feedback.username && (
                      <span className="inline-flex items-center gap-1.5">
                        <User className="w-3 h-3" />
                        {feedback.username}
                      </span>
                    )}
                    {feedback.email && (
                      <a
                        href={`mailto:${feedback.email}`}
                        className="inline-flex items-center gap-1.5 hover:text-emerald-300 transition"
                      >
                        <Mail className="w-3 h-3" />
                        {feedback.email}
                      </a>
                    )}
                  </div>
                )}

                {/* Content */}
                <p className="text-emerald-100/90 whitespace-pre-wrap leading-relaxed">
                  {feedback.content}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
