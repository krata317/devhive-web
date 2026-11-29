import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Share2 } from 'lucide-react';
import { Modal } from '@/components/ui/overlay';
import { Button } from '@/components/ui/Button';
import { Input, Switch } from '@/components/ui/form';
import { useToast } from '@/providers/ToastProvider';
import {
  canUseNativeShare,
  copyShareText,
  invitationFor,
} from '@/lib/share';

interface ShareDialogProps {
  open: boolean;
  onClose: () => void;
  url: string;
  title: string;
}

export function ShareDialog({ open, onClose, url, title }: ShareDialogProps) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);
  const [includeInvitation, setIncludeInvitation] = useState(true);

  useEffect(() => {
    if (open) {
      setCopied(false);
      setIncludeInvitation(true);
    }
  }, [open]);

  const copy = async () => {
    try {
      await copyShareText(url, includeInvitation);
      setCopied(true);
      toast.push({
        title: 'Copied',
        description: includeInvitation ? 'The link and the invitation are ready to paste.' : undefined,
        tone: 'success',
      });
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      inputRef.current?.focus();
      inputRef.current?.select();
      toast.push({
        title: "Couldn't copy",
        description: 'The link is selected — press Ctrl+C or ⌘C.',
        tone: 'error',
      });
    }
  };

  const nativeShare = async () => {
    try {
      await navigator.share({
        title,
        url,
        ...(includeInvitation ? { text: invitationFor() } : {}),
      });
    } catch {
      // Share sheet was dismissed.
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Share link"
      description={title}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Done
          </Button>
          <Button
            variant="primary"
            onClick={() => void copy()}
            iconLeft={copied ? <Check size={14} /> : <Copy size={14} />}
          >
            {copied ? 'Copied' : 'Copy link'}
          </Button>
        </>
      }
    >
      <div className="space-y-3.5">
        <div>
          <label className="label" htmlFor="share-url">
            Link
          </label>
          <Input
            id="share-url"
            ref={inputRef}
            readOnly
            value={url}
            onFocus={(event) => event.currentTarget.select()}
            className="font-mono text-[12px]"
          />
        </div>

        <Switch
          checked={includeInvitation}
          onChange={setIncludeInvitation}
          label="Add an invitation"
          description="A short note inviting the reader to join DevHive."
        />

        {canUseNativeShare() ? (
          <Button
            variant="secondary"
            size="sm"
            fullWidth
            iconLeft={<Share2 size={13} />}
            onClick={() => void nativeShare()}
          >
            Share via device
          </Button>
        ) : null}
      </div>
    </Modal>
  );
}
