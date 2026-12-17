import { DocEntity } from './models';

export const MAX_DOC_CHARS = 20000;
export const DOC_ENTITIES: DocEntity[] = ['customer', 'policy', 'claim'];

export function validateDocument(title: string, content: string): string {
  if (!title || !title.trim()) { return 'Title is required'; }
  if (title.trim().length > 200) { return 'Title is too long'; }
  if (!content || !content.length) { return 'Content is required'; }
  if (content.length > MAX_DOC_CHARS) { return 'Content is longer than ' + MAX_DOC_CHARS + ' characters'; }
  return '';
}

export function preview(content: string, max: number = 80): string {
  const flat = (content || '').replace(/\s+/g, ' ').trim();
  return flat.length > max ? flat.slice(0, max - 3) + '...' : flat;
}

export function isDocEntity(v: string): v is DocEntity {
  return DOC_ENTITIES.indexOf(v as DocEntity) >= 0;
}
