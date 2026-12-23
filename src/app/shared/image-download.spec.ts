import { AttachmentData } from '../models/attachment-data';
import { downloadAttachment } from './image-download';

describe('downloadAttachment', () => {
  afterEach(() => vi.restoreAllMocks());

  it('clicks a link with the saved name and the data URL', () => {
    const CLICKED_LINKS: HTMLAnchorElement[] = [];
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      CLICKED_LINKS.push(this);
    });
    const IMAGE: AttachmentData = { name: 'Checklist.jpeg', type: 'image/jpeg', size: 3, data: '/9j/AQID' };
    downloadAttachment(IMAGE);
    expect(CLICKED_LINKS.length).toBe(1);
    expect(CLICKED_LINKS[0].download).toBe('Checklist.jpeg');
    expect(CLICKED_LINKS[0].href).toBe('data:image/jpeg;base64,/9j/AQID');
  });
});
