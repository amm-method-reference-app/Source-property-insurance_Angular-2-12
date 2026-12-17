var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { yearValidator } from '../../core/validators';
var CustomerFormComponent = /** @class */ (function () {
    function CustomerFormComponent(fb, api) {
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
    CustomerFormComponent.prototype.save = function () {
        var _this = this;
        if (this.busy || this.form.invalid) {
            return;
        }
        this.busy = true;
        var v = this.form.value;
        this.api.createCustomer(__assign({}, v, { yearBuilt: Number(v.yearBuilt) })).subscribe(function (r) { _this.kind = 'ok'; _this.message = 'Saved. Customer ' + r.customerId + ', property ' + r.propertyId; _this.busy = false; _this.form.reset({ propertyType: 'house' }); }, function (e) { _this.kind = 'error'; _this.message = e.message; _this.busy = false; });
    };
    CustomerFormComponent = __decorate([
        Component({
            selector: 'app-customer-form',
            template: "\n  <h2>New customer and property</h2>\n  <form [formGroup]=\"form\" (ngSubmit)=\"save()\">\n    <label>Full name <input formControlName=\"fullName\"></label>\n    <label>Email <input formControlName=\"email\" type=\"email\"></label>\n    <label>Phone <input formControlName=\"phone\"></label>\n    <label>Address <input formControlName=\"address\"></label>\n    <label>Type <select formControlName=\"propertyType\">\n      <option value=\"house\">House</option><option value=\"condo\">Condo</option><option value=\"commercial\">Commercial</option></select></label>\n    <label>Year built <input formControlName=\"yearBuilt\"></label>\n    <div *ngIf=\"form.get('yearBuilt').invalid && form.get('yearBuilt').touched\" class=\"notice error\">Year must be 1800 to the current year.</div>\n    <div *ngIf=\"form.get('email').invalid && form.get('email').touched\" class=\"notice error\">A valid email is required.</div>\n    <button [disabled]=\"form.invalid || busy\">Save</button>\n  </form>\n  <app-notice [message]=\"message\" [kind]=\"kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [FormBuilder, ApiService])
    ], CustomerFormComponent);
    return CustomerFormComponent;
}());
export { CustomerFormComponent };
