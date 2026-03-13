import { describe, expect, it, vi } from 'vitest';
import type { DatabaseModels } from '../db/models/index.js';
import { createNoteService } from './note-service.js';

describe('createNoteService', () => {
  it('creates a note for an existing character', async () => {
    const createdAt = new Date('2026-03-13T00:00:00.000Z');
    const findByPk = vi.fn().mockResolvedValue({
      id: 1,
    });
    const create = vi.fn().mockResolvedValue({
      id: 10,
      characterId: 1,
      content: 'Needs more portal fluid',
      createdAt,
      updatedAt: createdAt,
    });
    const models = {
      Character: {
        findByPk,
      },
      Note: {
        create,
        findAll: vi.fn(),
      },
    } as unknown as DatabaseModels;

    const service = createNoteService(models);

    await expect(
      service.addCharacterNote(1, '  Needs more portal fluid  '),
    ).resolves.toEqual({
      id: 10,
      characterId: 1,
      content: 'Needs more portal fluid',
      createdAt: '2026-03-13T00:00:00.000Z',
      updatedAt: '2026-03-13T00:00:00.000Z',
    });
    expect(findByPk).toHaveBeenCalledWith(1);
    expect(create).toHaveBeenCalledWith({
      characterId: 1,
      content: 'Needs more portal fluid',
    });
  });

  it('rejects empty note content', async () => {
    const findByPk = vi.fn();
    const create = vi.fn();
    const models = {
      Character: {
        findByPk,
      },
      Note: {
        create,
        findAll: vi.fn(),
      },
    } as unknown as DatabaseModels;

    const service = createNoteService(models);

    await expect(service.addCharacterNote(1, '   ')).rejects.toThrow(
      'Note content cannot be empty.',
    );
    expect(findByPk).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it('fails when the character does not exist', async () => {
    const findByPk = vi.fn().mockResolvedValue(null);
    const create = vi.fn();
    const models = {
      Character: {
        findByPk,
      },
      Note: {
        create,
        findAll: vi.fn(),
      },
    } as unknown as DatabaseModels;

    const service = createNoteService(models);

    await expect(
      service.addCharacterNote(999, 'A note for nobody'),
    ).rejects.toThrow('Character 999 was not found.');
    expect(create).not.toHaveBeenCalled();
  });

  it('lists notes ordered newest first', async () => {
    const findAll = vi.fn().mockResolvedValue([
      {
        id: 11,
        characterId: 1,
        content: 'Newest note',
        createdAt: new Date('2026-03-13T00:00:00.000Z'),
        updatedAt: new Date('2026-03-13T00:00:00.000Z'),
      },
      {
        id: 10,
        characterId: 1,
        content: 'Older note',
        createdAt: new Date('2026-03-12T00:00:00.000Z'),
        updatedAt: new Date('2026-03-12T00:00:00.000Z'),
      },
    ]);
    const models = {
      Character: {
        findByPk: vi.fn(),
      },
      Note: {
        create: vi.fn(),
        findAll,
      },
    } as unknown as DatabaseModels;

    const service = createNoteService(models);

    await expect(service.listCharacterNotes(1)).resolves.toEqual([
      {
        id: 11,
        characterId: 1,
        content: 'Newest note',
        createdAt: '2026-03-13T00:00:00.000Z',
        updatedAt: '2026-03-13T00:00:00.000Z',
      },
      {
        id: 10,
        characterId: 1,
        content: 'Older note',
        createdAt: '2026-03-12T00:00:00.000Z',
        updatedAt: '2026-03-12T00:00:00.000Z',
      },
    ]);
    expect(findAll).toHaveBeenCalledWith({
      where: {
        characterId: 1,
      },
      order: [
        ['createdAt', 'DESC'],
        ['id', 'DESC'],
      ],
    });
  });
});
