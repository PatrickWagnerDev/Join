import { TestBed } from '@angular/core/testing';
import { AttachmentData } from '../../models/attachment-data';
import { ImageViewer } from '../../services/image-viewer';
import { AttachmentThumbnails } from './attachment-thumbnails';

const FIRST_IMAGE: AttachmentData = { name: 'a.png', type: 'image/png', size: 3, data: 'AQID' };
const SECOND_IMAGE: AttachmentData = { name: 'b.jpg', type: 'image/jpeg', size: 3, data: '/9j/AQID' };

/**
 * Creates the thumbnail list.
 * @param attachments - Images to show.
 * @param loadingCount - Number of images that are still loading.
 * @returns The fixture and the click spy.
 */
function createThumbnails(attachments: AttachmentData[], loadingCount = 0) {
  const THUMBNAILS_FIXTURE = TestBed.createComponent(AttachmentThumbnails);
  THUMBNAILS_FIXTURE.componentRef.setInput('attachments', attachments);
  THUMBNAILS_FIXTURE.componentRef.setInput('loadingCount', loadingCount);
  THUMBNAILS_FIXTURE.componentRef.setInput('actionLabel', 'Download');
  THUMBNAILS_FIXTURE.componentRef.setInput('actionIcon', 'assets/icons/download-white.svg');
  THUMBNAILS_FIXTURE.detectChanges();
  const CLICK_SPY = vi.fn();
  THUMBNAILS_FIXTURE.componentInstance.actionClicked.subscribe(CLICK_SPY);
  return { THUMBNAILS_FIXTURE, CLICK_SPY };
}

describe('AttachmentThumbnails', () => {
  const OPEN_SPY = vi.fn();

  beforeEach(() => {
    OPEN_SPY.mockClear();
    TestBed.configureTestingModule({ providers: [{ provide: ImageViewer, useValue: { open: OPEN_SPY } }] });
  });

  it('shows nothing without images and without loading images', () => {
    const { THUMBNAILS_FIXTURE } = createThumbnails([]);
    expect(THUMBNAILS_FIXTURE.nativeElement.querySelector('.thumbnail-list')).toBeNull();
  });

  it('shows every image with its name and a data URL', () => {
    const { THUMBNAILS_FIXTURE } = createThumbnails([FIRST_IMAGE, SECOND_IMAGE]);
    const IMAGES: HTMLImageElement[] = Array.from(THUMBNAILS_FIXTURE.nativeElement.querySelectorAll('.thumbnail-image'));
    expect(IMAGES.map((image) => image.alt)).toEqual(['a.png', 'b.jpg']);
    expect(IMAGES[1].src).toBe('data:image/jpeg;base64,/9j/AQID');
    expect(THUMBNAILS_FIXTURE.nativeElement.textContent).toContain('b.jpg');
  });

  it('shows one spinner for every image that is still loading', () => {
    const { THUMBNAILS_FIXTURE } = createThumbnails([FIRST_IMAGE], 2);
    expect(THUMBNAILS_FIXTURE.nativeElement.querySelectorAll('.loading-spinner').length).toBe(2);
    expect(THUMBNAILS_FIXTURE.nativeElement.querySelectorAll('.thumbnail-item').length).toBe(1);
  });

  it('reports the index of the image whose action was clicked', () => {
    const { THUMBNAILS_FIXTURE, CLICK_SPY } = createThumbnails([FIRST_IMAGE, SECOND_IMAGE]);
    const ACTIONS: HTMLButtonElement[] = Array.from(THUMBNAILS_FIXTURE.nativeElement.querySelectorAll('.thumbnail-action'));
    ACTIONS[1].click();
    expect(CLICK_SPY).toHaveBeenCalledWith(1);
    expect(ACTIONS[1].getAttribute('aria-label')).toBe('Download b.jpg');
  });

  it('opens the viewer on the clicked image with the list and all images', () => {
    const { THUMBNAILS_FIXTURE } = createThumbnails([FIRST_IMAGE, SECOND_IMAGE]);
    const OPEN_BUTTONS: HTMLButtonElement[] = Array.from(THUMBNAILS_FIXTURE.nativeElement.querySelectorAll('.thumbnail-open'));
    OPEN_BUTTONS[1].click();
    expect(OPEN_BUTTONS[1].getAttribute('aria-label')).toBe('Open b.jpg');
    expect(OPEN_SPY).toHaveBeenCalledWith(
      THUMBNAILS_FIXTURE.nativeElement.querySelector('.thumbnail-list'), [FIRST_IMAGE, SECOND_IMAGE], 1);
  });

  it('gives every image a title with name, type and size', () => {
    const { THUMBNAILS_FIXTURE } = createThumbnails([FIRST_IMAGE]);
    const IMAGE: HTMLImageElement = THUMBNAILS_FIXTURE.nativeElement.querySelector('.thumbnail-image');
    expect(IMAGE.dataset['title']).toBe('a.png · PNG · 3B');
  });
});
