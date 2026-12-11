import { Saver } from './saver';

describe('Saver', () => {
  it('is saving while the action runs', async () => {
    const FORM_SAVER = new Saver('Failed');
    const SAVE_PROMISE = FORM_SAVER.runSave(() => Promise.resolve(true));
    expect(FORM_SAVER.isSaving()).toBe(true);
    expect(await SAVE_PROMISE).toBe(true);
    expect(FORM_SAVER.isSaving()).toBe(false);
  });

  it('shows the failure text if the action fails', async () => {
    const FORM_SAVER = new Saver('Failed');
    expect(await FORM_SAVER.runSave(() => Promise.resolve(false))).toBe(false);
    expect(FORM_SAVER.errorText()).toBe('Failed');
  });
});
