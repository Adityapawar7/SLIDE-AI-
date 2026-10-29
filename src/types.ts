export interface SlideImageBlock {
  type: 'image';
  url: string;
  caption?: string;
  aspectRatio?: '16:9' | '1:1' | '4:3' | '3:4' | '9:16' | string;
  prompt?: string;
  style?: string;
}

export type SlideContentItem = string | SlideImageBlock;

export function isImageBlock(item: any): item is SlideImageBlock {
  return (
    item !== null &&
    typeof item === 'object' &&
    item.type === 'image' &&
    typeof item.url === 'string'
  );
}

export function getContentText(item: SlideContentItem): string {
  if (typeof item === 'string') return item;
  if (isImageBlock(item)) return item.caption || item.prompt || 'Visual element';
  return '';
}
