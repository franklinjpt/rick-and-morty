import { readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';

const seedersDirectory = fileURLToPath(new URL('./', import.meta.url));

describe('seeders', () => {
  it('only includes runnable seeder modules', async () => {
    const fileNames = (await readdir(seedersDirectory))
      .filter((fileName) => fileName.endsWith('.ts'))
      .filter((fileName) => !fileName.endsWith('.test.ts'))
      .sort();

    const modules = await Promise.all(
      fileNames.map(async (fileName) => ({
        fileName,
        module: await import(
          pathToFileURL(join(seedersDirectory, fileName)).href
        ),
      })),
    );

    modules.forEach(({ fileName, module }) => {
      expect(module.up, `${fileName} must export an up function`).toBeTypeOf(
        'function',
      );
    });
  });
});
