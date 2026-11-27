import { useState, type MouseEvent } from 'react';
import { createPortal } from 'react-dom';
import { Share2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { ShareDialog } from './ShareDialog';

interface ShareButtonProps {
  /** Absolute URL that will be copied. */
  url: string;
  /** Used for the dialog heading and the accessible name. */
  title: string;
  /** Show the icon alone. Used inside dense cards where the word does not fit. */
  iconOnly?: boolean;
  className?: string;
}

export function ShareButton({ url, title, iconOnly, className }: ShareButtonProps) {
  const [open, setOpen] = useState(false);

  // Cards wrap their content in a link, so the trigger has to stop the click from opening
  // the card and the dialog at the same time.
  const trigger = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setOpen(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={trigger}
        aria-label={`Share ${title}`}
        title="Share"
        className={cn(
          'focus-ring inline-flex h-7 items-center gap-1.5 rounded-md text-[12.5px] text-muted transition-colors hover:bg-raised hover:text-ink',
          iconOnly ? 'w-7 justify-center' : 'px-2',
          className,
        )}
      >
        <Share2 size={14} aria-hidden="true" />
        {iconOnly ? null : <span className="hidden sm:inline">Share</span>}
      </button>

      {open
        ? createPortal(
            <ShareDialog open onClose={() => setOpen(false)} url={url} title={title} />,
            document.body,
          )
        : null}
    </>
  );
}
