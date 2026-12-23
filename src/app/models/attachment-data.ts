export const ATTACHMENT_TYPES = ['image/jpeg', 'image/png'] as const;
export type AttachmentType = (typeof ATTACHMENT_TYPES)[number];

export type AttachmentStatus = 'loading' | 'ready' | 'failed';

export interface AttachmentData {
  name: string;
  type: AttachmentType;
  size: number;
  data: string;
}

export const ATTACHMENT_LIMITS = {
  maxCount: 5,
  maxTotalDataLength: 1_048_576,
  maxFileSize: 10 * 1024 * 1024,
  maxDimension: 800,
  jpegQuality: 0.75,
} as const;
