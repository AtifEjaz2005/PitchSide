import { useEffect, useState } from 'react';
import { Flag, MessageSquare, Pencil, Reply, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
  deleteCommentRequest,
  editCommentRequest,
  getMatchCommentsRequest,
  postCommentRequest,
  reportCommentRequest,
} from '../../services/commentService';

const MatchComments = ({ matchId }) => {
  const { user, isAuthenticated, hasRole } = useAuth();
  const [comments, setComments] = useState([]);
  const [text, setText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState('');
  const [feedback, setFeedback] = useState('');

  const loadComments = async () => {
    const res = await getMatchCommentsRequest(matchId);
    setComments(res.data.comments || []);
  };

  useEffect(() => {
    loadComments();
  }, [matchId]);

  const handlePost = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    await postCommentRequest(matchId, { content: text, parentCommentId: replyTo?._id || null });
    setText('');
    setReplyTo(null);
    await loadComments();
  };

  const handleSaveEdit = async (id) => {
    await editCommentRequest(id, editText);
    setEditingId(null);
    setEditText('');
    await loadComments();
  };

  const handleDelete = async (id) => {
    await deleteCommentRequest(id);
    await loadComments();
  };

  const handleReport = async (id) => {
    const reason = window.prompt('Reason for reporting this comment (e.g., Abuse, Spam):');
    if (!reason || reason.trim().length < 3) return;
    await reportCommentRequest(id, { reason: reason.trim() });
    setFeedback('Comment reported to administrators.');
  };

  const renderComment = (c, isReply = false) => {
    const isOwner = isAuthenticated && c.userId?._id === user?.id;
    const canDelete = isOwner || (isAuthenticated && hasRole('admin'));

    return (
      <div
        key={c._id}
        className={`rounded-xl border border-slate-800 bg-slate-950 p-4 ${isReply ? 'ml-6 mt-2' : ''}`}
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-white">{c.userId?.name}</span>
            <span className="text-slate-500">{new Date(c.createdAt).toLocaleString()}</span>
            {c.isEdited && <span className="text-slate-500 italic">(edited)</span>}
          </div>
          {isAuthenticated && (
            <div className="flex items-center gap-2 text-slate-400">
              {!isReply && (
                <button onClick={() => setReplyTo(c)} className="hover:text-emerald-400 cursor-pointer" title="Reply">
                  <Reply className="h-3.5 w-3.5" />
                </button>
              )}
              {isOwner && (
                <button
                  onClick={() => {
                    setEditingId(c._id);
                    setEditText(c.content);
                  }}
                  className="hover:text-sky-400 cursor-pointer"
                  title="Edit"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
              )}
              {canDelete && (
                <button onClick={() => handleDelete(c._id)} className="hover:text-red-400 cursor-pointer" title="Delete">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
              {!isOwner && (
                <button onClick={() => handleReport(c._id)} className="hover:text-amber-400 cursor-pointer" title="Report">
                  <Flag className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {editingId === c._id ? (
          <div className="mt-2 flex gap-2">
            <input
              type="text"
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="flex-1 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-white"
            />
            <button onClick={() => handleSaveEdit(c._id)} className="rounded-lg bg-emerald-500 px-3 py-1 text-xs font-semibold text-slate-950 cursor-pointer">
              Save
            </button>
          </div>
        ) : (
          <p className="mt-2 text-sm text-slate-200">{c.content}</p>
        )}

        {c.replies?.map((r) => renderComment(r, true))}
      </div>
    );
  };

  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/75 p-6 space-y-4">
      <h2 className="text-lg font-semibold text-white flex items-center gap-2">
        <MessageSquare className="h-5 w-5 text-emerald-400" /> Post-Match Comments ({comments.length})
      </h2>

      {feedback && <p className="text-xs text-emerald-300">{feedback}</p>}

      {isAuthenticated ? (
        <form onSubmit={handlePost} className="space-y-2">
          {replyTo && (
            <div className="flex items-center justify-between text-xs text-emerald-300 bg-emerald-500/10 px-3 py-1.5 rounded-lg">
              <span>Replying to {replyTo.userId?.name}</span>
              <button type="button" onClick={() => setReplyTo(null)} className="underline cursor-pointer">
                Cancel
              </button>
            </div>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Share your thoughts on the match..."
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
            <button type="submit" className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 cursor-pointer">
              Post
            </button>
          </div>
        </form>
      ) : (
        <p className="text-xs text-slate-400">Sign in to post comments or reply.</p>
      )}

      <div className="space-y-3">
        {comments.length === 0 ? (
          <p className="text-sm text-slate-400">No comments yet. Be the first to comment!</p>
        ) : (
          comments.map((c) => renderComment(c))
        )}
      </div>
    </div>
  );
};

export default MatchComments;
