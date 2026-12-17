import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { yearValidator } from '../../core/validators';

@Component({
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
})
export class CustomerFormComponent {
  form: FormGroup;
  busy = false;
  message = '';
  kind: 'ok' | 'error' = 'ok';

  constructor(fb: FormBuilder, private api: ApiService) {
    this.form = fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.pattern(/^[^@\s]+@[^@\s]+\.[^@\s]+$/)]],
      phone: [''],
      address: ['', Validators.required],
      propertyType: ['house', Validators.required],
      yearBuilt: ['', yearValidator]
    });
  }

  save(): void {
    if (this.busy || this.form.invalid) { return; }
    this.busy = true;
    const v = this.form.value;
    this.api.createCustomer({ ...v, yearBuilt: Number(v.yearBuilt) }).subscribe(
      r => { this.kind = 'ok'; this.message = 'Saved. Customer ' + r.customerId + ', property ' + r.propertyId; this.busy = false; this.form.reset({ propertyType: 'house' }); },
      e => { this.kind = 'error'; this.message = e.message; this.busy = false; });
  }
}
