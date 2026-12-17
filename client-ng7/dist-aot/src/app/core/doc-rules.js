export var MAX_DOC_CHARS = 20000;
export var DOC_ENTITIES = ['customer', 'policy', 'claim'];
export function validateDocument(title, content) {
    if (!title || !title.trim()) {
        return 'Title is required';
    }
    if (title.trim().length > 200) {
        return 'Title is too long';
    }
    if (!content || !content.length) {
        return 'Content is required';
    }
    if (content.length > MAX_DOC_CHARS) {
        return 'Content is longer than ' + MAX_DOC_CHARS + ' characters';
    }
    return '';
}
export function preview(content, max) {
    if (max === void 0) { max = 80; }
    var flat = (content || '').replace(/\s+/g, ' ').trim();
    return flat.length > max ? flat.slice(0, max - 3) + '...' : flat;
}
export function isDocEntity(v) {
    return DOC_ENTITIES.indexOf(v) >= 0;
}
