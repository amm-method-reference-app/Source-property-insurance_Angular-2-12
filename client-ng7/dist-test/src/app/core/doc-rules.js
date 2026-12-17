"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MAX_DOC_CHARS = 20000;
exports.DOC_ENTITIES = ['customer', 'policy', 'claim'];
function validateDocument(title, content) {
    if (!title || !title.trim()) {
        return 'Title is required';
    }
    if (title.trim().length > 200) {
        return 'Title is too long';
    }
    if (!content || !content.length) {
        return 'Content is required';
    }
    if (content.length > exports.MAX_DOC_CHARS) {
        return 'Content is longer than ' + exports.MAX_DOC_CHARS + ' characters';
    }
    return '';
}
exports.validateDocument = validateDocument;
function preview(content, max) {
    if (max === void 0) { max = 80; }
    var flat = (content || '').replace(/\s+/g, ' ').trim();
    return flat.length > max ? flat.slice(0, max - 3) + '...' : flat;
}
exports.preview = preview;
function isDocEntity(v) {
    return exports.DOC_ENTITIES.indexOf(v) >= 0;
}
exports.isDocEntity = isDocEntity;
