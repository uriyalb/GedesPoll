import { describe, expect, it } from 'vitest';
import { createLocalStorageStore, STORAGE_KEY } from '../src/storage/localStorageStore';
import { addVideo, moveVideo, removeVideo, updateVideo } from '../src/storage/videoOps';
import { extractEmbedUrl, formatTime, parseTime, validate, EMPTY_FORM } from '../src/manage/validate';
import type { Video } from '../src/types';

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    data,
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, val: string) => void data.set(k, val),
    removeItem: (k: string) => void data.delete(k),
  };
}

const seed: Video[] = [
  { id: 's1', pageUrl: 'https://example.org/1/', title: 'one', description: '' },
  { id: 's2', pageUrl: 'https://example.org/2/', title: 'two', description: '' },
];

describe('localStorage store', () => {
  it('starts from the seed and persists edits across a "refresh"', () => {
    const storage = memoryStorage();
    const store = createLocalStorageStore(storage, seed);
    expect(store.list()).toEqual(seed);
    store.save(addVideo(store.list(), { pageUrl: 'https://example.org/3/', title: 'three', description: 'd' }, 'n3'));
    const reloaded = createLocalStorageStore(storage, seed);
    expect(reloaded.list().map((x) => x.id)).toEqual(['s1', 's2', 'n3']);
  });

  it('falls back to the seed on corrupt data', () => {
    for (const bad of ['{not json', '{"a":1}', '[{"id":1}]']) {
      const store = createLocalStorageStore(memoryStorage({ [STORAGE_KEY]: bad }), seed);
      expect(store.list()).toEqual(seed);
    }
  });

  it('notifies subscribers and returns a stable snapshot', () => {
    const store = createLocalStorageStore(memoryStorage(), seed);
    let calls = 0;
    const off = store.subscribe(() => calls++);
    expect(store.list()).toBe(store.list());
    store.save(removeVideo(store.list(), 's1'));
    expect(calls).toBe(1);
    off();
    store.reset();
    expect(calls).toBe(1);
    expect(store.list()).toEqual(seed);
  });

  it('keeps working in memory when storage throws', () => {
    const storage = memoryStorage();
    storage.setItem = () => {
      throw new Error('quota');
    };
    const store = createLocalStorageStore(storage, seed);
    store.save([seed[1]]);
    expect(store.list()).toEqual([seed[1]]);
  });
});

describe('video operations', () => {
  it('reorders without changing ids, and ignores out-of-range moves', () => {
    expect(moveVideo(seed, 's2', -1).map((x) => x.id)).toEqual(['s2', 's1']);
    expect(moveVideo(seed, 's1', -1)).toBe(seed);
    expect(moveVideo(seed, 's2', 1)).toBe(seed);
  });
  it('update keeps the id', () => {
    const out = updateVideo(seed, 's1', { pageUrl: 'https://example.org/x/', title: 'x', description: '' });
    expect(out[0]).toEqual({ id: 's1', pageUrl: 'https://example.org/x/', title: 'x', description: '' });
  });
});

describe('form validation', () => {
  const base = { ...EMPTY_FORM, pageUrl: 'https://jfc.org.il/news_journal/27479-2/', title: 'כותרת' };

  it('extracts src from a pasted iframe snippet', () => {
    const snippet =
      '<iframe loading="lazy" width="100%" height="500px" src="https://jfc.org.il/news_journal/27479-2/?mode=iframe" allow="encrypted-media"></iframe>';
    expect(extractEmbedUrl(snippet)).toBe('https://jfc.org.il/news_journal/27479-2/?mode=iframe');
    expect(validate({ ...base, embedUrl: snippet }).input?.embedUrl).toBe(
      'https://jfc.org.il/news_journal/27479-2/?mode=iframe',
    );
  });

  it('rejects the page link used as an embed link', () => {
    expect(validate({ ...base, embedUrl: 'https://jfc.org.il/news_journal/27479-2' }).errors.embedUrl).toBeTruthy();
  });

  it('requires https page link and a title; optional fields are omitted when empty', () => {
    expect(validate({ ...EMPTY_FORM, pageUrl: 'javascript:alert(1)' }).errors).toMatchObject({
      pageUrl: expect.any(String),
      title: expect.any(String),
    });
    expect(validate(base).input).toEqual({ pageUrl: base.pageUrl, title: 'כותרת', description: '' });
  });

  it('parses and formats start times', () => {
    expect([parseTime(''), parseTime('90'), parseTime('1:00'), parseTime('1:02:03'), parseTime('1:75'), parseTime('abc')]).toEqual([
      0, 90, 60, 3723, null, null,
    ]);
    expect([formatTime(60), formatTime(95), formatTime(3723)]).toEqual(['1:00', '1:35', '1:02:03']);
    expect(validate({ ...base, startTime: '1:00' }).input?.startSeconds).toBe(60);
    expect(validate({ ...base, startTime: 'x' }).errors.startTime).toBeTruthy();
    expect(validate(base).input).not.toHaveProperty('startSeconds');
  });
});
