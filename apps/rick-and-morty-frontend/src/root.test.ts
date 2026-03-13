import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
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
    const faviconPath = fileURLToPath(
      new URL('../public/favicon.svg', import.meta.url),
    );

    expect(existsSync(faviconPath)).toBe(true);
  });
});
