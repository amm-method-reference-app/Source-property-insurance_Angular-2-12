import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { SessionService } from './session.service';
import { ApiError } from './api-error';
import { API_BASE } from './config';

// Attaches the bearer token to API calls, maps errors to ApiError, and drops the session on 401.
@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  constructor(private session: SessionService) {}

  intercept(req: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    const isApi = req.url.startsWith(API_BASE);
    const authed = isApi && this.session.token
      ? req.clone({ setHeaders: { Authorization: 'Bearer ' + this.session.token } })
      : req;
    return next.handle(authed).pipe(
      catchError((err: unknown) => {
        if (!(err instanceof HttpErrorResponse)) { return throwError(err); }
        const message = this.messageFrom(err);
        if (err.status === 401) { this.session.clear(); }
        return throwError(new ApiError(err.status, message));
      })
    );
  }

  private messageFrom(err: HttpErrorResponse): string {
    if (err.status === 0) { return 'Cannot reach the server'; }
    const body = err.error as { error?: unknown } | null;
    return body && typeof body.error === 'string' ? body.error : 'Unexpected server response';
  }
}
