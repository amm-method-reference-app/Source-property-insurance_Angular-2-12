"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Shared "one request at a time" state for pages: guards double submits and carries the notice text.
class ActionState {
    constructor() {
        this.busy = false;
        this.loading = false;
        this.message = '';
        this.kind = 'ok';
    }
    show(message, kind) { this.message = message; this.kind = kind; }
    // Runs a mutation unless one is already in flight. Returns false when the call was ignored.
    run(source, success, after) {
        if (this.busy) {
            return false;
        }
        this.busy = true;
        this.message = '';
        source.subscribe(r => {
            this.busy = false;
            this.show(typeof success === 'function' ? success(r) : success, 'ok');
            if (after) {
                after(r);
            }
        }, e => { this.busy = false; this.show(e.message, 'error'); });
        return true;
    }
    // Loads data for display; failures become the notice.
    load(source, into) {
        this.loading = true;
        source.subscribe(r => { this.loading = false; into(r); }, e => { this.loading = false; this.show(e.message, 'error'); });
    }
}
exports.ActionState = ActionState;
