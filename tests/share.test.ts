import { describe, expect, it } from 'vitest';
import { invitationFor, postShareUrl, shareTextFor } from '@/lib/share';

const SITE = 'https://devhive.example';

describe('share text', () => {
  it('builds a post link from the configured site address', () => {
    expect(postShareUrl('abc123', SITE)).toBe('https://devhive.example/posts/abc123');
  });

  it('puts the link first, then a blank line and the invitation', () => {
    const text = shareTextFor('https://example.com/story', SITE);
    const [link, blank, invitation] = text.split('\n');

    expect(link).toBe('https://example.com/story');
    expect(blank).toBe('');
    expect(invitation).toBe(invitationFor(SITE));
  });

  it('uses the same invitation for every kind of link', () => {
    const post = shareTextFor('https://devhive.example/posts/abc', SITE);
    const news = shareTextFor('https://publisher.example/article', SITE);
    const repo = shareTextFor('https://github.com/owner/repo', SITE);

    const invitationOf = (text: string) => text.split('\n\n')[1];

    expect(invitationOf(post)).toBe(invitationOf(news));
    expect(invitationOf(news)).toBe(invitationOf(repo));
  });

  it('keeps the original url untouched', () => {
    const url = 'https://publisher.example/a?b=c#d';
    expect(shareTextFor(url, SITE).startsWith(`${url}\n\n`)).toBe(true);
  });
});
