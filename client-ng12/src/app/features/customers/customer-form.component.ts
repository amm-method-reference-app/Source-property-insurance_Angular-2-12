import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { yearValidator } from '../../core/validators';

@Component({
  selector: 'app-customer-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>New customer and property</h2>
  <form [formGroup]="form" (ngSubmit)="save()">
    <label>Full name <input formControlName="fullName"></label>
    <label>Email <input formControlName="email" type="email"></label>
    <label>Phone <input formControlName="phone"></label>
    <label>Address <input formControlName="address"></label>
    <label>Type
      <select formControlName="propertyType">
        <option value="house">House</option><option value="condo">Condo</option><option value="commercial">Commercial</option>
      </select>
    </label>
    <label>Year built <input formControlName="yearBuilt"></label>
    <div *ngIf="form.get('yearBuilt')!.invalid && form.get('yearBuilt')!.touched" class="notice error">Year must be 1800 to the current year.</div>
    <div *ngIf="form.get('email')!.invalid && form.get('email')!.touched" class="notice error">A valid email is required.</div>
    <button type="submit" [disabled]="form.invalid || busy">Save</button>
  </form>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class CustomerFormComponent {
  readonly form = new FormGroup({
    fullName: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    phone: new FormControl(''),
    address: new FormControl('', [Validators.required]),
    propertyType: new FormControl('house', [Validators.required]),
    yearBuilt: new FormControl('', [yearValidator])
  });
  busy = false;
  message = '';
  kind: 'ok' | 'error' = 'ok';

  constructor(private api: ApiService) {}

  save(): void {
    if (this.busy || this.form.invalid) { return; }
    this.busy = true;
    const v = this.form.getRawValue();
    this.api.createCustomer({ ...v, yearBuilt: Number(v.yearBuilt) }).subscribe({
      next: r => {
        this.kind = 'ok';
        this.message = `Saved. Customer ${r.customerId}, property ${r.propertyId}`;
        this.form.reset({ propertyType: 'house' });
      },
      error: (e: Error) => { this.kind = 'error'; this.message = e.message; },
      complete: () => { this.busy = false; }
    });
  }
}
