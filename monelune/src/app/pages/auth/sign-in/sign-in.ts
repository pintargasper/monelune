import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule, Validators, } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../../core/services/auth.service';
import { ApiErrorResponse, LoginRequest } from '../../../core/models/auth.models';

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

  passwordVisible: boolean = false;
  submitted: boolean = false;
  isLoading: boolean = false;
  formMessage: string = '';

  readonly signInForm: FormGroup<ISignInForm> = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    rememberMe: [false],
  });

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
    this.formMessage = '';

    if (this.signInForm.invalid || this.isLoading) {
      this.signInForm.markAllAsTouched();
      return;
    }

    const request: LoginRequest = {
      identifier: this.email.value.trim(),
      password: this.password.value,
    };

    this.isLoading = true;
    this.authService.login(request).subscribe({
      next: (): void => {
        this.isLoading = false;
        void this.router.navigate(['/']);
      },
      error: (error: HttpErrorResponse): void => {
        this.isLoading = false;
        this.handleLoginError(error);
      },
    });
  }

  onGoogleSignIn(): void {
    this.formMessage = 'Google authentication is not available yet.';
  }

  onForgotPassword(): void {
    this.formMessage = 'Password recovery is not available yet.';
  }

  private handleLoginError(error: HttpErrorResponse): void {
    const apiError = error.error as ApiErrorResponse | null;
    if (!apiError || typeof apiError.message !== 'string') {
      this.formMessage = 'Unable to sign in. Please check your connection and try again.';
      return;
    }

    switch (apiError.code) {
      case 'AUTH_INVALID_CREDENTIALS':
        this.formMessage = 'Invalid email, username or password.';
        break;
      case 'AUTH_RATE_LIMITED':
        this.formMessage = 'Too many login attempts. Please try again later.';
        break;
      case 'AUTH_VALIDATION_FAILED':
        this.formMessage = 'Please check the entered information and try again.';
        break;
      default:
        this.formMessage = apiError.message;
        break;
    }
  }
}
