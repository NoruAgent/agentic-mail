import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useSendEmail } from '@/hooks/useSendEmail';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import { Send, ArrowLeft, Plus, X } from 'lucide-react';

export default function Compose() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const sendEmail = useSendEmail();

  const replyTo = searchParams.get('reply');
  const forwardId = searchParams.get('forward');

  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [bcc, setBcc] = useState('');
  const [showCc, setShowCc] = useState(false);
  const [showBcc, setShowBcc] = useState(false);
  const [subject, setSubject] = useState(
    replyTo ? `Re: ` : forwardId ? `Fwd: ` : ''
  );
  const [body, setBody] = useState('');

  const handleSend = async () => {
    if (!to.trim() || !subject.trim()) return;

    const toAddresses = to
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const ccAddresses = cc
      ? cc
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;
    const bccAddresses = bcc
      ? bcc
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : undefined;

    try {
      await sendEmail.mutateAsync({
        to: toAddresses,
        cc: ccAddresses,
        bcc: bccAddresses,
        subject,
        body,
        in_reply_to: replyTo ?? undefined,
      });
      navigate('/sent');
    } catch {
      // Error handled
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate(-1)}
          icon={<ArrowLeft size={16} />}
        >
          Back
        </Button>
        <h1 className="text-xl font-bold text-zinc-100">Compose Email</h1>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-200 p-6 space-y-4">
        {/* To */}
        <Input
          label="To"
          placeholder="recipient@example.com (comma separated)"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />

        {/* CC / BCC toggles */}
        <div className="flex items-center gap-3">
          {!showCc && (
            <button
              onClick={() => setShowCc(true)}
              className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              <Plus size={12} /> Add CC
            </button>
          )}
          {!showBcc && (
            <button
              onClick={() => setShowBcc(true)}
              className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
            >
              <Plus size={12} /> Add BCC
            </button>
          )}
        </div>

        {/* CC */}
        {showCc && (
          <div className="relative">
            <Input
              label="CC"
              placeholder="cc@example.com"
              value={cc}
              onChange={(e) => setCc(e.target.value)}
            />
            <button
              onClick={() => {
                setShowCc(false);
                setCc('');
              }}
              className="absolute right-2 top-7 text-zinc-500 hover:text-zinc-300 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* BCC */}
        {showBcc && (
          <div className="relative">
            <Input
              label="BCC"
              placeholder="bcc@example.com"
              value={bcc}
              onChange={(e) => setBcc(e.target.value)}
            />
            <button
              onClick={() => {
                setShowBcc(false);
                setBcc('');
              }}
              className="absolute right-2 top-7 text-zinc-500 hover:text-zinc-300 cursor-pointer"
            >
              <X size={14} />
            </button>
          </div>
        )}

        {/* Subject */}
        <Input
          label="Subject"
          placeholder="Email subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />

        {/* Body */}
        <div className="flex flex-col gap-1.5">
          <label className="text-sm font-medium text-zinc-300">Body</label>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write your email... (Markdown supported)"
            rows={16}
            className="w-full rounded-lg bg-surface-100 border border-surface-300 text-zinc-100
              text-sm p-4 placeholder-zinc-500
              focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
              transition-colors resize-y"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-surface-200">
          <p className="text-xs text-zinc-500">
            Markdown formatting supported
          </p>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={() => navigate(-1)}>
              Discard
            </Button>
            <Button
              variant="primary"
              onClick={handleSend}
              loading={sendEmail.isPending}
              disabled={!to.trim() || !subject.trim()}
              icon={<Send size={14} />}
            >
              Send Email
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
