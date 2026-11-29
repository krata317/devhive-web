import { getSiteUrl } from './publicConfig';

/**
 * Sharing helpers for DevHive.
 *
 * Buzz posts share their DevHive permalink; external articles, repos, podcasts, and events
 * share the original publisher's URL alongside a short DevHive invite on its own paragraph.
 */

const INVITATION = (appUrl: string): string =>
  `Shared from DevHive — a quieter place to keep up with the work of building software. Join us: ${appUrl}`;

/** Absolute, shareable URL of a Buzz post. */
export const postShareUrl = (postId: string, base: string = getSiteUrl()): string =>
  `${base}/posts/${postId}`;

/**
 * Formats the clipboard text with the URL first, a blank line, and the DevHive invitation.
 */
export const shareTextFor = (url: string, appUrl: string = getSiteUrl()): string =>
  `${url}\n\n${INVITATION(appUrl)}`;

/** The invitation text on its own, used when the OS share sheet handles the URL separately. */
export const invitationFor = (appUrl: string = getSiteUrl()): string => INVITATION(appUrl);

/** Copies the link and, when enabled, the DevHive invitation. */
export const copyShareText = async (url: string, includeInvitation = true): Promise<void> => {
  await navigator.clipboard.writeText(includeInvitation ? shareTextFor(url) : url);
};

export const canUseNativeShare = (): boolean =>
  typeof navigator !== 'undefined' && typeof navigator.share === 'function';
