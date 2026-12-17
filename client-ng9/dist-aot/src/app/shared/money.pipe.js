import { Pipe } from '@angular/core';
import { formatCents } from '../core/money';
import * as i0 from "@angular/core";
export class CentsPipe {
    transform(value) { return value === null || value === undefined ? '' : formatCents(value); }
}
CentsPipe.ɵfac = function CentsPipe_Factory(t) { return new (t || CentsPipe)(); };
CentsPipe.ɵpipe = i0.ɵɵdefinePipe({ name: "cents", type: CentsPipe, pure: true });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(CentsPipe, [{
        type: Pipe,
        args: [{ name: 'cents' }]
    }], null, null); })();
