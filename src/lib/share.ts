import { getSiteUrl } from './publicConfig';

/**
 * Sharing rules for the whole product.
 *
 * Every shared link travels with the same short invitation, so a link that arrives in a chat
 * or an email explains where it came from and what DevHive is. Buzz posts share the DevHive
 * permalink (reading one requires an account); everything else shares the original publisher's
 * URL, because DevHive is a way to find those things rather than a place that republishes them.
 *
 * The address comes from the backend at runtime (see publicConfig), so the site can move to a
 * new domain by changing one environment variable.
 */

const INVITATION = (appUrl: string): string =>
  `Shared from DevHive — where developers discuss, read and discover. Join the community: ${appUrl}`;

/** Absolute, shareable address of a Buzz post. */
export const postShareUrl = (postId: string, base: string = getSiteUrl()): string =>
  `${base}/posts/${postId}`;

/**
 * The exact text written to the clipboard: the link, then a blank line, then the invitation.
 * The blank line puts the invitation in its own paragraph, so it can be deleted in one go after
 * pasting without touching the link.
 */
export const shareTextFor = (url: string, appUrl: string = getSiteUrl()): string =>
  `${url}\n\n${INVITATION(appUrl)}`;

/** The invitation on its own, used when a share sheet takes the link separately. */
export const invitationFor = (appUrl: string = getSiteUrl()): string => INVITATION(appUrl);

/** Copies the link and, when asked, its invitation. Throws when the clipboard is unavailable. */
export const copyShareText = async (url: string, includeInvitation = true): Promise<void> => {
  await navigator.clipboard.writeText(includeInvitation ? shareTextFor(url) : url);
};

export const canUseNativeShare = (): boolean =>
  typeof navigator !== 'undefined' && typeof navigator.share === 'function';
