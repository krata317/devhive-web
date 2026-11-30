import { ShareButton } from './ShareButton';

/**
 * The share control's own column on a card. Keeping it out of the content flow means the card
 * height is set by the content alone, and the icon never floats over a thumbnail.
 */
export function ShareRail({ url, title }: { url: string; title: string }) {
  return (
    <div className="flex w-9 shrink-0 items-start justify-center pt-2.5">
      <ShareButton url={url} title={title} iconOnly />
    </div>
  );
}
