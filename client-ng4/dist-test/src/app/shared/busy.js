"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Wraps a request so a component shows a loading state and ignores repeat clicks.
// Angular 4 era: plain class, no decorators, used by composition in components.
var BusyTracker = (function () {
    function BusyTracker() {
        this.busy = false;
        this.message = '';
        this.kind = 'ok';
    }
    BusyTracker.prototype.run = function (request, onOk, okMessage) {
        var _this = this;
        if (this.busy) {
            return false;
        }
        this.busy = true;
        this.message = '';
        request().subscribe(function (v) {
            _this.busy = false;
            if (okMessage) {
                _this.ok(okMessage(v));
            }
            onOk(v);
        }, function (e) { _this.busy = false; _this.fail(e && e.message ? e.message : 'Request failed'); });
        return true;
    };
    BusyTracker.prototype.ok = function (m) { this.message = m; this.kind = 'ok'; };
    BusyTracker.prototype.fail = function (m) { this.message = m; this.kind = 'error'; };
    return BusyTracker;
}());
exports.BusyTracker = BusyTracker;
