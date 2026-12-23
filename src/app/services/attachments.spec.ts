import { TestBed } from '@angular/core/testing';
import { Attachments } from './attachments';
import { GuestStorage } from './guest-storage';
import { Supabase } from './supabase';
import { AttachmentData } from '../models/attachment-data';

const TEST_ATTACHMENT: AttachmentData = { name: 'a.png', type: 'image/png', size: 3, data: 'AQID' };

/**
 * Creates the service with a mocked database.
 * @param result - Result the database returns for the query.
 * @returns The service, the guest storage and the recorded query calls.
 */
function setupService(result: { data: object | null; error: object | null }) {
  const CALLS: unknown[][] = [];
  const QUERY = {
    select: (...args: unknown[]) => { CALLS.push(['select', ...args]); return QUERY; },
    eq: (...args: unknown[]) => { CALLS.push(['eq', ...args]); return QUERY; },
    single: () => Promise.resolve(result),
  };
  localStorage.clear();
  TestBed.configureTestingModule({ providers: [{ provide: Supabase, useValue: { client: { from: () => QUERY } } }] });
  return { SERVICE: TestBed.inject(Attachments), GUEST_STORAGE: TestBed.inject(GuestStorage), CALLS };
}

describe('Attachments', () => {
  afterEach(() => vi.restoreAllMocks());

  it('loads only the images of one task from Supabase', async () => {
    const { SERVICE, CALLS } = setupService({ data: { attachments: [TEST_ATTACHMENT] }, error: null });
    expect(await SERVICE.loadAttachments(7)).toEqual([TEST_ATTACHMENT]);
    expect(CALLS).toEqual([['select', 'attachments'], ['eq', 'id', 7]]);
  });

  it('returns null when loading from Supabase fails', async () => {
    const { SERVICE } = setupService({ data: null, error: { message: 'failed' } });
    expect(await SERVICE.loadAttachments(7)).toBeNull();
  });

  it('returns an empty list for a guest task without images', async () => {
    const { SERVICE, GUEST_STORAGE } = setupService({ data: null, error: { message: 'unused' } });
    GUEST_STORAGE.startSession();
    expect(await SERVICE.loadAttachments(-1)).toEqual([]);
  });

  it('saves, loads and removes the images of a guest task', async () => {
    const { SERVICE, GUEST_STORAGE } = setupService({ data: null, error: { message: 'unused' } });
    GUEST_STORAGE.startSession();
    expect(SERVICE.saveLocalAttachments(-1, [TEST_ATTACHMENT])).toBe(true);
    expect(await SERVICE.loadAttachments(-1)).toEqual([TEST_ATTACHMENT]);
    SERVICE.removeLocalAttachments(-1);
    expect(await SERVICE.loadAttachments(-1)).toEqual([]);
  });

  it('reports a full local storage', () => {
    const { SERVICE, GUEST_STORAGE } = setupService({ data: null, error: null });
    vi.spyOn(GUEST_STORAGE, 'saveValue').mockImplementation(() => { throw new DOMException('full', 'QuotaExceededError'); });
    expect(SERVICE.saveLocalAttachments(-1, [TEST_ATTACHMENT])).toBe(false);
  });
});
