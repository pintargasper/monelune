import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { IApiErrorResponse, AUTH_ERROR_MESSAGES, ILoginRequest, } from '../../../core/models/auth.models';

interface ISignInForm {
  email: FormControl<string>;
  password: FormControl<string>;
  rememberMe: FormControl<boolean>;
}

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './sign-in.html',
  styleUrl: './sign-in.scss',
})
export class SignIn {

  private readonly formBuilder: FormBuilder = inject(FormBuilder);
  private readonly authService: AuthService = inject(AuthService);
  private readonly router: Router = inject(Router);
  private readonly activatedRoute: ActivatedRoute = inject(ActivatedRoute);
  readonly isLoading: WritableSignal<boolean> = signal(false);
  readonly formMessage: WritableSignal<string> = signal('');
  readonly signInForm: FormGroup<ISignInForm> = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required]],
    password: ['', [Validators.required]],
    rememberMe: [false],
  });

  passwordVisible: boolean = false;
  submitted: boolean = false;

  get email(): FormControl<string> {
    return this.signInForm.controls.email;
  }

  get password(): FormControl<string> {
    return this.signInForm.controls.password;
  }

  togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  onSubmit(): void {
    this.submitted = true;
    this.formMessage.set('');
    if (this.signInForm.invalid || this.isLoading()) {
      this.signInForm.markAllAsTouched();
      return;
    }

    const request: ILoginRequest = {
      identifier: this.email.value.trim(),
      password: this.password.value,
    };

    this.isLoading.set(true);
    this.authService.login(request).pipe(finalize((): void => {
      this.isLoading.set(false);
    })).subscribe({
      next: (): void => {
        this.formMessage.set('');
        const returnUrl: string = this.getSafeReturnUrl();
        void this.router.navigateByUrl(returnUrl);
      },
      error: (error: HttpErrorResponse): void => {
        this.handleLoginError(error);
      }
    });
  }

  onForgotPassword(): void {
    this.formMessage.set('Password recovery is not available yet');
  }

  private getSafeReturnUrl(): string {
    const returnUrl: string | null = this.activatedRoute.snapshot.queryParamMap.get('returnUrl');
    if (!returnUrl || !returnUrl.startsWith('/') || returnUrl.startsWith('//') || returnUrl.includes('\\')) {
      return '/discover';
    }
    try {
      return this.router.serializeUrl(this.router.parseUrl(returnUrl));
    } catch {
      return '/discover';
    }
  }

  private handleLoginError(error: HttpErrorResponse): void {
    if (error.status === 0) {
      this.formMessage.set('Unable to connect to the server. Please try again later');
      return;
    }

    const apiError = error.error as IApiErrorResponse | null;
    if (!apiError || !apiError.code) {
      this.formMessage.set(AUTH_ERROR_MESSAGES.HTTP_ERROR);
      return;
    }
    this.formMessage.set(AUTH_ERROR_MESSAGES[apiError.code] ?? AUTH_ERROR_MESSAGES.HTTP_ERROR);
  }
}
