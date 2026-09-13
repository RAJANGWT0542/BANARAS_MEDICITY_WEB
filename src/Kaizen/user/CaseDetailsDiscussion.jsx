import React, { useEffect, useState } from 'react';
import { MessageSquare, Send, User, Loader2, Plus, X } from 'lucide-react';
import { toast } from 'react-toastify';
import { createDiscussionApi, getCaseDiscussionDetails } from '../../../Api/kaizen';
import Modal from '../../components/Modal';
import NoDataFound from '../../components/NoDataFound';

/* ---------------------------------------------------------------- */
/* Helpers                                                           */
/* ---------------------------------------------------------------- */

const formatDateTime = (value) => {
  if (!value) return '-';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const getInitials = (name) => {
  if (!name) return '?';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
};

/* ---------------------------------------------------------------- */
/* Component                                                         */
/* ---------------------------------------------------------------- */

function CaseDetailsDiscussion({ caseData }) {
  const caseId = caseData?.id ?? caseData?.caseId;

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [posting, setPosting] = useState(false);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newComment, setNewComment] = useState('');

  /* ---------------- fetch discussions ---------------- */
  useEffect(() => {
    if (!caseId) return;

    let cancelled = false;

    const loadDiscussion = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await getCaseDiscussionDetails(caseId);
        const list = Array.isArray(response) ? response : response?.data || [];

        const sorted = [...list].sort(
          (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );

        if (!cancelled) setComments(sorted);
      } catch (err) {
        console.error('case discussion error:', err);
        if (!cancelled) {
          setError('Failed to load discussion.');
          setComments([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadDiscussion();

    return () => {
      cancelled = true;
    };
  }, [caseId, isModalOpen]);

  /* ---------------- modal handlers ---------------- */
  const openModal = () => {
    setNewComment('');
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (posting) return;
    setIsModalOpen(false);
    setNewComment('');
  };

  /* ---------------- submit new comment ---------------- */
  const handleSubmit = async (e) => {
    e.preventDefault();
    const text = newComment.trim();
    if (!text) {
      toast.error('Please enter a comment');
      return;
    }

    setPosting(true);
    try {
      const payload = {
        caseId: caseId,
        comment: text,
      };

      const response = await createDiscussionApi(payload);
      console.log('create discussion:', response);
      toast.success('New Discussion Created');
      setIsModalOpen(false);
    } catch (err) {
      console.error('add comment error:', err);
      toast.error('Failed to add comment');
    } finally {
      setPosting(false);
    }
  };

  /* ---------------- no case ---------------- */
  if (!caseId) {
    return (
      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <p className="text-sm text-gray-500">Case details are unavailable.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageSquare size={18} className="text-[#294cc4]" />
          <h2 className="text-lg font-semibold text-gray-800">Discussion</h2>
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">
            {comments.length}
          </span>
        </div>

        <button
          type="button"
          onClick={openModal}
          className="inline-flex items-center gap-1.5  px-3 py-2 addButton text-white "
        >
          <Plus size={16} />
          Create Discussion
        </button>
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center rounded-lg border border-gray-200 bg-white p-8 shadow-sm">
          <Loader2 size={20} className="animate-spin text-[#294cc4]" />
          <span className="ml-2 text-sm text-gray-500">Loading discussion...</span>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && comments.length === 0 && (
        <div className="rounded-lg border border-dashed border-gray-300 bg-white p-8 text-center">
          <NoDataFound />
        </div>
      )}

      {/* Comment list */}
      {!loading && !error && comments.length > 0 && (
        <ul className="space-y-3">
          {comments.map((item) => (
            <li key={item.id} className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-[#294cc4]/10 text-xs font-bold text-[#294cc4]">
                  {getInitials(item.createdBy)}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="flex items-center gap-1 text-sm font-semibold text-gray-800">
                      <User size={12} className="text-gray-400" />
                      {item.createdBy || 'Unknown'}
                    </span>
                    <span className="text-xs text-gray-400">{formatDateTime(item.createdAt)}</span>
                    {item.updatedAt && (
                      <span className="text-xs italic text-gray-400">(edited)</span>
                    )}
                  </div>

                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">
                    {item.comment}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {/* ---------------- Create Discussion Modal ---------------- */}

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create Discussion"
        subtitle=""
      >
        <form onSubmit={handleSubmit}>
          <div className="px-6 py-5">
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
              Comment
            </label>
            <textarea
              rows={5}
              autoFocus
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Write your comment..."
              className="textarea"
            />
            <p className="mt-1 text-right text-xs text-gray-400">{newComment.length} characters</p>
          </div>

          {/* Modal footer */}
          <div className="flex justify-end gap-3 border-t border-gray-200 px-6 py-4">
            <button
              type="button"
              onClick={closeModal}
              disabled={posting}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={posting || !newComment.trim()}
              className="inline-flex items-center gap-2 rounded-md addButton px-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {posting ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
              {posting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default CaseDetailsDiscussion;
