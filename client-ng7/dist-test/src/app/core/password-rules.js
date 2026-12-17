"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Mirrors the server minimum (8 characters) and adds advisory checks for the user.
function checkPassword(password, username) {
    if (username === void 0) { username = ''; }
    var problems = [];
    if (!password || password.length < 8) {
        problems.push('Use at least 8 characters');
    }
    if (!/[A-Za-z]/.test(password || '') || !/\d/.test(password || '')) {
        problems.push('Mix letters and digits');
    }
    if (username && (password || '').toLowerCase().indexOf(username.toLowerCase()) >= 0) {
        problems.push('Do not include the username');
    }
    return problems;
}
exports.checkPassword = checkPassword;
