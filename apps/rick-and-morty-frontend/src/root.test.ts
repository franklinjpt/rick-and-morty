import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { links } from './root';

describe('root links', () => {
  it('includes the favicon link in the document head', () => {
    expect(links()).toContainEqual({
      rel: 'icon',
      href: '/favicon.svg',
      type: 'image/svg+xml',
    });
  });

  it('ships the favicon asset referenced by the document head', () => {
    const faviconPath = resolve(process.cwd(), 'public/favicon.svg');

    expect(existsSync(faviconPath)).toBe(true);
  });
});
