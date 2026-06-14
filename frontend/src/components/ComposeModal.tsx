import { useState } from 'react';
import { useSendEmail } from '@/hooks/useSendEmail';
import Modal from '@/components/common/Modal';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import { Send, X, Plus } from 'lucide-react';

interface ComposeModalProps {
  open: boolean;
  onClose: () => void;
  replyTo?: {
    to: string;
    subject: string;
    body?: string;
  };
}

export default function ComposeModal({ open, onClose, replyTo }: ComposeModalProps) {
  const sendEmail = useSendEmail();

  const [to, setTo] = useState(replyTo?.to ?? '');
  const [cc, setCc] = useState('');
  const [showCc, setShowCc] = useState(false);
  const [subject, setSubject] = useState(replyTo?.subject ?? '');
  const [body, setBody] = useState(replyTo?.body ?? '');

  const handleSend = async () => {
    if (!to.trim() || !subject.trim()) return;

    const toAddresses = to.split(',').map((s) => s.trim()).filter(Boolean);
    const ccAddresses = cc ? cc.split(',').map((s) => s.trim()).filter(Boolean) : undefined;

    try {
      await sendEmail.mutateAsync({
        to: toAddresses,
        cc: ccAddresses,
        subject,
        body,
      });
      resetForm();
      onClose();
    } catch {
      // Error handled
    }
  };

  const resetForm = () => {
    setTo(replyTo?.to ?? '');
    setCc('');
    setShowCc(false);
    setSubject(replyTo?.subject ?? '');
    setBody(replyTo?.body ?? '');
  };

  return (
    <Modal open={open} onClose={onClose} title="Compose Email" size="lg">
      <div className="p-6 space-y-4">
        {/* To */}
        <Input
          label="To"
          placeholder="recipient@example.com"
          value={to}
          onChange={(e) => setTo(e.target.value)}
        />

        {/* CC toggle */}
        {!showCc && (
          <button
            onClick={() => setShowCc(true)}
            className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
          >
            <Plus size={12} /> Add CC
          </button>
        )}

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
            rows={10}
            className="w-full rounded-lg bg-surface-100 border border-surface-300 text-zinc-100
              text-sm p-3 placeholder-zinc-500
              focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
              transition-colors resize-y"
          />
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-2">
          <p className="text-xs text-zinc-500">Markdown formatting supported</p>
          <div className="flex items-center gap-2">
            <Button variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSend}
              loading={sendEmail.isPending}
              disabled={!to.trim() || !subject.trim()}
              icon={<Send size={14} />}
            >
              Send
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
