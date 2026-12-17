import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { yearValidator } from '../../core/validators';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "../../core/api.service";
import * as i3 from "@angular/common";
import * as i4 from "../../shared/notice.component";
function CustomerFormComponent_div_27_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 13);
    i0.ɵɵtext(1, "Year must be 1800 to the current year.");
    i0.ɵɵelementEnd();
} }
function CustomerFormComponent_div_28_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 13);
    i0.ɵɵtext(1, "A valid email is required.");
    i0.ɵɵelementEnd();
} }
export class CustomerFormComponent {
    constructor(fb, api) {
        this.api = api;
        this.busy = false;
        this.message = '';
        this.kind = 'ok';
        this.form = fb.group({
            fullName: ['', Validators.required],
            email: ['', [Validators.required, Validators.pattern(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)]],
            phone: [''],
            address: ['', Validators.required],
            propertyType: ['house', Validators.required],
            yearBuilt: ['', yearValidator]
        });
    }
    save() {
        if (this.busy || this.form.invalid) {
            return;
        }
        this.busy = true;
        const v = this.form.value;
        this.api.createCustomer(Object.assign(Object.assign({}, v), { yearBuilt: Number(v.yearBuilt) })).subscribe(r => { this.kind = 'ok'; this.message = 'Saved. Customer ' + r.customerId + ', property ' + r.propertyId; this.busy = false; this.form.reset({ propertyType: 'house' }); }, e => { this.kind = 'error'; this.message = e.message; this.busy = false; });
    }
}
CustomerFormComponent.ɵfac = function CustomerFormComponent_Factory(t) { return new (t || CustomerFormComponent)(i0.ɵɵdirectiveInject(i1.FormBuilder), i0.ɵɵdirectiveInject(i2.ApiService)); };
CustomerFormComponent.ɵcmp = i0.ɵɵdefineComponent({ type: CustomerFormComponent, selectors: [["app-customer-form"]], decls: 32, vars: 6, consts: [[3, "formGroup", "ngSubmit"], ["formControlName", "fullName"], ["formControlName", "email", "type", "email"], ["formControlName", "phone"], ["formControlName", "address"], ["formControlName", "propertyType"], ["value", "house"], ["value", "condo"], ["value", "commercial"], ["formControlName", "yearBuilt"], ["class", "notice error", 4, "ngIf"], [3, "disabled"], [3, "message", "kind"], [1, "notice", "error"]], template: function CustomerFormComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "New customer and property");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "form", 0);
        i0.ɵɵlistener("ngSubmit", function CustomerFormComponent_Template_form_ngSubmit_2_listener() { return ctx.save(); });
        i0.ɵɵelementStart(3, "label");
        i0.ɵɵtext(4, "Full name ");
        i0.ɵɵelement(5, "input", 1);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(6, "label");
        i0.ɵɵtext(7, "Email ");
        i0.ɵɵelement(8, "input", 2);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(9, "label");
        i0.ɵɵtext(10, "Phone ");
        i0.ɵɵelement(11, "input", 3);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(12, "label");
        i0.ɵɵtext(13, "Address ");
        i0.ɵɵelement(14, "input", 4);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(15, "label");
        i0.ɵɵtext(16, "Type ");
        i0.ɵɵelementStart(17, "select", 5);
        i0.ɵɵelementStart(18, "option", 6);
        i0.ɵɵtext(19, "House");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(20, "option", 7);
        i0.ɵɵtext(21, "Condo");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(22, "option", 8);
        i0.ɵɵtext(23, "Commercial");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(24, "label");
        i0.ɵɵtext(25, "Year built ");
        i0.ɵɵelement(26, "input", 9);
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(27, CustomerFormComponent_div_27_Template, 2, 0, "div", 10);
        i0.ɵɵtemplate(28, CustomerFormComponent_div_28_Template, 2, 0, "div", 10);
        i0.ɵɵelementStart(29, "button", 11);
        i0.ɵɵtext(30, "Save");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelement(31, "app-notice", 12);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("formGroup", ctx.form);
        i0.ɵɵadvance(25);
        i0.ɵɵproperty("ngIf", ctx.form.get("yearBuilt").invalid && ctx.form.get("yearBuilt").touched);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.form.get("email").invalid && ctx.form.get("email").touched);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("disabled", ctx.form.invalid || ctx.busy);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("message", ctx.message)("kind", ctx.kind);
    } }, directives: [i1.ɵangular_packages_forms_forms_y, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.DefaultValueAccessor, i1.NgControlStatus, i1.FormControlName, i1.SelectControlValueAccessor, i1.NgSelectOption, i1.ɵangular_packages_forms_forms_x, i3.NgIf, i4.NoticeComponent], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(CustomerFormComponent, [{
        type: Component,
        args: [{
                selector: 'app-customer-form',
                template: `
  <h2>New customer and property</h2>
  <form [formGroup]="form" (ngSubmit)="save()">
    <label>Full name <input formControlName="fullName"></label>
    <label>Email <input formControlName="email" type="email"></label>
    <label>Phone <input formControlName="phone"></label>
    <label>Address <input formControlName="address"></label>
    <label>Type <select formControlName="propertyType">
      <option value="house">House</option><option value="condo">Condo</option><option value="commercial">Commercial</option></select></label>
    <label>Year built <input formControlName="yearBuilt"></label>
    <div *ngIf="form.get('yearBuilt').invalid && form.get('yearBuilt').touched" class="notice error">Year must be 1800 to the current year.</div>
    <div *ngIf="form.get('email').invalid && form.get('email').touched" class="notice error">A valid email is required.</div>
    <button [disabled]="form.invalid || busy">Save</button>
  </form>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.FormBuilder }, { type: i2.ApiService }]; }, null); })();
