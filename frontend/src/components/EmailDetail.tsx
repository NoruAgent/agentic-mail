import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEmail, useUpdateEmailStatus, useDeleteEmail, useAnalyzeEmail, useDraftReply, useSendDraft, useExtractEmail } from '@/hooks/useEmails';
import { formatAddressFull, getInitials } from '@/utils/formatAddress';
import { formatDateTime } from '@/utils/formatDate';
import Badge, { getPriorityVariant, getCategoryVariant, getStatusVariant } from '@/components/common/Badge';
import Button from '@/components/common/Button';
import Modal from '@/components/common/Modal';
import ThreadView from './ThreadView';
import ReactMarkdown from 'react-markdown';
import {
  Reply,
  Forward,
  Archive,
  Trash2,
  Sparkles,
  PenSquare,
  Send,
  Loader2,
  Brain,
  Paperclip,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  FileText,
} from 'lucide-react';

interface EmailDetailProps {
  emailId: string;
}

export default function EmailDetail({ emailId }: EmailDetailProps) {
  const navigate = useNavigate();
  const { data: email, isLoading, error } = useEmail(emailId);
  const updateStatus = useUpdateEmailStatus();
  const deleteEmail = useDeleteEmail();
  const analyzeEmail = useAnalyzeEmail();
  const draftReply = useDraftReply();
  const sendDraft = useSendDraft();
  const extractEmail = useExtractEmail();

  const [showHeaders, setShowHeaders] = useState(false);
  const [showDraftModal, setShowDraftModal] = useState(false);
  const [draftBody, setDraftBody] = useState('');

  // Mark as read
  if (email?.status === 'unread') {
    updateStatus.mutate({ id: emailId, status: 'read' });
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={24} className="animate-spin text-zinc-500" />
      </div>
    );
  }

  if (error || !email) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
        <p className="text-sm">Email not found</p>
        <Button variant="ghost" onClick={() => navigate(-1)} className="mt-3">
          Go back
        </Button>
      </div>
    );
  }

  const handleDraftReply = async () => {
    try {
      const result = await draftReply.mutateAsync(emailId);
      setDraftBody(result.draft ?? '');
      setShowDraftModal(true);
    } catch {
      // Error handled by interceptor
    }
  };

  const handleSendDraft = async () => {
    try {
      await sendDraft.mutateAsync({ id: emailId, body: draftBody });
      setShowDraftModal(false);
      setDraftBody('');
    } catch {
      // Error handled by interceptor
    }
  };

  return (
    <div className="space-y-4">
      {/* Back button + actions bar */}
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          icon={<ArrowLeft size={16} />}
        >
          Back
        </Button>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => analyzeEmail.mutate(emailId)}
            loading={analyzeEmail.isPending}
            icon={<Brain size={14} />}
          >
            Analyze
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => extractEmail.mutate(emailId)}
            loading={extractEmail.isPending}
            icon={<FileText size={14} />}
          >
            Extract
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={handleDraftReply}
            loading={draftReply.isPending}
            icon={<Sparkles size={14} />}
          >
            AI Draft
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => navigate(`/compose?reply=${emailId}`)}
            icon={<Reply size={14} />}
          >
            Reply
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={<Forward size={14} />}
            onClick={() => navigate(`/compose?forward=${emailId}`)}
          >
            Forward
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => updateStatus.mutate({ id: emailId, status: 'archived' })}
            icon={<Archive size={14} />}
          >
            Archive
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => {
              deleteEmail.mutate(emailId);
              navigate('/inbox');
            }}
            icon={<Trash2 size={14} />}
          >
            Delete
          </Button>
        </div>
      </div>

      {/* Email content */}
      <div className="bg-surface-50 rounded-xl border border-surface-200 overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-surface-200">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-brand-600/20 text-brand-400 flex items-center justify-center text-sm font-semibold flex-shrink-0">
              {getInitials(email.from)}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-1">
                <h1 className="text-lg font-semibold text-zinc-100">
                  {email.subject}
                </h1>
                <Badge variant={getPriorityVariant(email.priority)}>
                  {email.priority}
                </Badge>
                <Badge variant={getCategoryVariant(email.category)}>
                  {email.category}
                </Badge>
                <Badge variant={getStatusVariant(email.status)}>
                  {email.status}
                </Badge>
              </div>
              <div className="text-sm text-zinc-400">
                <span className="text-zinc-300 font-medium">
                  {formatAddressFull(email.from)}
                </span>
                <span className="mx-2">→</span>
                <span>
                  {email.to.map(formatAddressFull).join(', ')}
                </span>
              </div>
              {email.cc && email.cc.length > 0 && (
                <div className="text-xs text-zinc-500 mt-1">
                  CC: {email.cc.map(formatAddressFull).join(', ')}
                </div>
              )}
              <div className="text-xs text-zinc-500 mt-1">
                {formatDateTime(email.date)}
              </div>
            </div>
          </div>

          {/* Toggle headers */}
          <button
            onClick={() => setShowHeaders(!showHeaders)}
            className="flex items-center gap-1 mt-3 text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
          >
            {showHeaders ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            {showHeaders ? 'Hide' : 'Show'} headers
          </button>

          {/* Headers */}
          {showHeaders && (
            <div className="mt-3 p-3 rounded-lg bg-surface-100 text-xs font-mono text-zinc-400 space-y-1">
              <p>Message-ID: {email.message_id}</p>
              {email.in_reply_to && <p>In-Reply-To: {email.in_reply_to}</p>}
              {email.thread_id && <p>Thread-ID: {email.thread_id}</p>}
              {email.labels && email.labels.length > 0 && (
                <p>Labels: {email.labels.join(', ')}</p>
              )}
            </div>
          )}
        </div>

        {/* AI Analysis panel */}
        {(email.ai_summary || email.ai_action_items?.length || email.ai_sentiment) && (
          <div className="px-6 py-4 bg-brand-600/5 border-b border-surface-200">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles size={14} className="text-brand-400" />
              <span className="text-sm font-medium text-brand-400">AI Analysis</span>
              {email.ai_confidence !== undefined && (
                <span className="text-xs text-zinc-500">
                  ({Math.round(email.ai_confidence * 100)}% confidence)
                </span>
              )}
            </div>
            {email.ai_summary && (
              <p className="text-sm text-zinc-300 mb-2">{email.ai_summary}</p>
            )}
            {email.ai_sentiment && (
              <div className="text-xs text-zinc-400 mb-1">
                Sentiment:{' '}
                <span className="text-zinc-300">{email.ai_sentiment}</span>
              </div>
            )}
            {email.ai_action_items && email.ai_action_items.length > 0 && (
              <div className="mt-2">
                <span className="text-xs text-zinc-400 block mb-1">Action Items:</span>
                <ul className="space-y-1">
                  {email.ai_action_items.map((item, i) => (
                    <li
                      key={i}
                      className="text-sm text-zinc-300 flex items-start gap-2"
                    >
                      <span className="text-brand-400 mt-0.5">•</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Attachments */}
        {email.attachments && email.attachments.length > 0 && (
          <div className="px-6 py-3 border-b border-surface-200">
            <div className="flex items-center gap-2 mb-2">
              <Paperclip size={14} className="text-zinc-500" />
              <span className="text-xs text-zinc-400 font-medium">
                {email.attachments.length} attachment{email.attachments.length > 1 ? 's' : ''}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {email.attachments.map((att, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface-100 border border-surface-200 text-xs"
                >
                  <FileText size={14} className="text-zinc-500" />
                  <span className="text-zinc-300">{att.filename}</span>
                  <span className="text-zinc-500">
                    {(att.size / 1024).toFixed(1)} KB
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Body */}
        <div className="p-6">
          {email.body_html ? (
            <div
              className="email-html-content text-sm text-zinc-300"
              dangerouslySetInnerHTML={{ __html: email.body_html }}
            />
          ) : (
            <pre className="whitespace-pre-wrap text-sm text-zinc-300 font-sans">
              {email.body_text}
            </pre>
          )}
        </div>
      </div>

      {/* Thread */}
      {email.thread_id && (
        <div>
          <h2 className="text-sm font-medium text-zinc-400 mb-3">Thread</h2>
          <ThreadView threadId={email.thread_id} currentEmailId={emailId} />
        </div>
      )}

      {/* Draft modal */}
      <Modal
        open={showDraftModal}
        onClose={() => setShowDraftModal(false)}
        title="AI Draft Reply"
        size="lg"
      >
        <div className="p-6 space-y-4">
          <p className="text-xs text-zinc-500">
            AI-generated draft. Edit as needed before sending.
          </p>
          <textarea
            value={draftBody}
            onChange={(e) => setDraftBody(e.target.value)}
            rows={12}
            className="w-full rounded-lg bg-surface-100 border border-surface-300 text-zinc-100
              text-sm p-4 focus:outline-none focus:ring-2 focus:ring-brand-500 resize-y"
          />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setShowDraftModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSendDraft}
              loading={sendDraft.isPending}
              icon={<Send size={14} />}
            >
              Send Reply
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
