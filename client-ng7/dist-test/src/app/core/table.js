"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function sortRows(rows, key, dir) {
    if (dir === void 0) { dir = 'asc'; }
    var factor = dir === 'asc' ? 1 : -1;
    return rows.slice().sort(function (a, b) {
        var x = a[key];
        var y = b[key];
        if (x === y) {
            return 0;
        }
        if (x === null || x === undefined) {
            return 1;
        } // empty values always sort last
        if (y === null || y === undefined) {
            return -1;
        }
        return (x < y ? -1 : 1) * factor;
    });
}
exports.sortRows = sortRows;
function textFilter(rows, text, keys) {
    var needle = (text || '').trim().toLowerCase();
    if (!needle) {
        return rows;
    }
    return rows.filter(function (r) { return keys.some(function (k) { return String(r[k] === null || r[k] === undefined ? '' : r[k]).toLowerCase().indexOf(needle) >= 0; }); });
}
exports.textFilter = textFilter;
function paginate(rows, page, size) {
    var pages = Math.max(1, Math.ceil(rows.length / size));
    var current = Math.min(Math.max(1, page), pages);
    return { items: rows.slice((current - 1) * size, current * size), page: current, pages: pages, total: rows.length };
}
exports.paginate = paginate;
// Holds list state. view() is memoised so template bindings get a stable object between change-detection passes.
var TableView = /** @class */ (function () {
    function TableView(keys, size) {
        if (size === void 0) { size = 10; }
        this.keys = keys;
        this.size = size;
        this.rows = [];
        this.text = '';
        this.sortKey = null;
        this.dir = 'asc';
        this.page = 1;
        this.predicate = null;
        this.predicateTag = '';
        this.version = 0;
        this.lastSignature = '';
        this.lastView = { items: [], page: 1, pages: 1, total: 0 };
    }
    TableView.prototype.setRows = function (rows) {
        this.rows = rows;
        this.version++;
        this.page = 1;
    };
    TableView.prototype.setFilter = function (tag, predicate) {
        this.predicate = predicate;
        this.predicateTag = tag;
        this.page = 1;
    };
    TableView.prototype.sortBy = function (key) {
        if (this.sortKey === key) {
            this.dir = this.dir === 'asc' ? 'desc' : 'asc';
        }
        else {
            this.sortKey = key;
            this.dir = 'asc';
        }
        this.page = 1;
    };
    TableView.prototype.indicator = function (key) {
        return this.sortKey === key ? (this.dir === 'asc' ? ' (asc)' : ' (desc)') : '';
    };
    TableView.prototype.view = function () {
        var signature = [this.version, this.text, String(this.sortKey), this.dir, this.page, this.size, this.predicateTag].join('|');
        if (signature !== this.lastSignature) {
            var rows = this.predicate ? this.rows.filter(this.predicate) : this.rows;
            rows = textFilter(rows, this.text, this.keys);
            if (this.sortKey) {
                rows = sortRows(rows, this.sortKey, this.dir);
            }
            this.lastView = paginate(rows, this.page, this.size);
            this.page = this.lastView.page;
            this.lastSignature = signature;
        }
        return this.lastView;
    };
    return TableView;
}());
exports.TableView = TableView;
