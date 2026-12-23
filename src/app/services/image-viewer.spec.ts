import { TestBed } from '@angular/core/testing';
import { AttachmentData } from '../models/attachment-data';
import { ImageViewer } from './image-viewer';

const IMAGE: AttachmentData = { name: 'a.png', type: 'image/png', size: 3, data: 'iVBORw0KGgoAAAA=' };

/**
 * Creates a thumbnail list like the one of the thumbnail component.
 * @returns The list element in the document.
 */
function createList(): HTMLElement {
  const LIST = document.createElement('ul');
  LIST.innerHTML = '<li><img class="thumbnail-image" alt="a.png" data-title="a.png · PNG · 3B" src="data:image/png;base64,iVBORw0KGgoAAAA="><img class="action-icon" alt="" src="x.svg"></li>';
  document.body.appendChild(LIST);
  return LIST;
}

describe('ImageViewer', () => {
  afterEach(() => document.body.replaceChildren());

  it('opens the viewer once and ignores a second request', async () => {
    const VIEWER = TestBed.inject(ImageViewer);
    await VIEWER.open(createList(), [IMAGE], 0);
    await VIEWER.open(createList(), [IMAGE], 0);
    expect(VIEWER.isOpen()).toBe(true);
    expect(document.querySelectorAll('.viewer-container').length).toBe(1);
  });

  it('shows a toolbar with labelled buttons and a download button', async () => {
    await TestBed.inject(ImageViewer).open(createList(), [IMAGE], 0);
    expect(document.querySelector('.viewer-download')?.getAttribute('aria-label')).toBe('Download image');
    expect(document.querySelector('.viewer-zoom-in')?.getAttribute('aria-label')).toBe('Zoom in');
    expect(document.querySelectorAll('.viewer-toolbar li').length).toBe(6);
  });

  it('names the viewer as a dialog', async () => {
    await TestBed.inject(ImageViewer).open(createList(), [IMAGE], 0);
    const CONTAINER = document.querySelector('.viewer-container');
    expect(CONTAINER?.getAttribute('role')).toBe('dialog');
    expect(CONTAINER?.getAttribute('aria-label')).toBe('Image viewer');
  });
});
