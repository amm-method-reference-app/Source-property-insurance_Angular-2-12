"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
function messageOf(e) {
    return e && e.message ? String(e.message) : 'Unexpected error';
}
exports.messageOf = messageOf;
// Loading, busy and message state for one screen. submit() refuses a second call while one is in flight,
// which is the duplicate-submission guard used by every mutating control.
var ViewState = /** @class */ (function () {
    function ViewState() {
        this.loading = false;
        this.busy = false;
        this.error = '';
        this.ok = '';
    }
    ViewState.prototype.load = function (source, onData) {
        var _this = this;
        this.loading = true;
        this.error = '';
        source.subscribe(function (data) { _this.loading = false; onData(data); }, function (e) { _this.loading = false; _this.error = messageOf(e); });
    };
    ViewState.prototype.submit = function (source, okMessage, onDone) {
        var _this = this;
        if (this.busy) {
            return false;
        }
        this.busy = true;
        this.error = '';
        this.ok = '';
        source.subscribe(function (r) {
            _this.busy = false;
            _this.ok = typeof okMessage === 'function' ? okMessage(r) : okMessage;
            if (onDone) {
                onDone(r);
            }
        }, function (e) { _this.busy = false; _this.error = messageOf(e); });
        return true;
    };
    ViewState.prototype.fail = function (message) {
        this.error = message;
        this.ok = '';
    };
    return ViewState;
}());
exports.ViewState = ViewState;
