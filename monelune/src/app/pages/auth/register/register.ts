import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal, WritableSignal } from '@angular/core';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators, } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../core/services/auth.service';
import { IApiErrorResponse, AUTH_ERROR_MESSAGES, IRegisterRequest, } from '../../../core/models/auth.models';

interface IRegisterForm {
  name: FormControl<string>;
  username: FormControl<string>;
  email: FormControl<string>;
  password: FormControl<string>;
  confirmPassword: FormControl<string>;
}

const textEncoder = new TextEncoder();

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.scss',
})
export class Register {
  private readonly formBuilder: FormBuilder = inject(FormBuilder);
  private readonly authService: AuthService = inject(AuthService);
  readonly isLoading: WritableSignal<boolean> = signal(false);
  readonly isSuccess: WritableSignal<boolean> = signal(false);
  readonly formMessage: WritableSignal<string> = signal('');

  readonly registerForm: FormGroup<IRegisterForm> = this.formBuilder.nonNullable.group(
    {
      name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100), Validators.pattern(/^\p{L}+(?:[ '\-]\p{L}+)*$/u)]],
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50), Validators.pattern(/^[a-zA-Z0-9._-]+$/)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(255)]],
      password: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(72), this.passwordByteLengthValidator()]],
      confirmPassword: ['', Validators.required],
    },
    { validators: this.passwordMatchValidator() },
  );

  passwordVisible: boolean = false;
  confirmPasswordVisible: boolean = false;
  submitted: boolean = false;

  get name(): FormControl<string> {
    return this.registerForm.controls.name;
  }

  get username(): FormControl<string> {
    return this.registerForm.controls.username;
  }

  get email(): FormControl<string> {
    return this.registerForm.controls.email;
  }

  get password(): FormControl<string> {
    return this.registerForm.controls.password;
  }

  get confirmPassword(): FormControl<string> {
    return this.registerForm.controls.confirmPassword;
  }

  togglePasswordVisibility(): void {
    this.passwordVisible = !this.passwordVisible;
  }

  toggleConfirmPasswordVisibility(): void {
    this.confirmPasswordVisible = !this.confirmPasswordVisible;
  }

  onSubmit(): void {
    this.submitted = true;
    this.formMessage.set('');

    if (this.isLoading()) return;
    this.clearServerErrors();

    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }

    const request: IRegisterRequest = {
      name: this.username.value,
      username: this.username.value.trim(),
      email: this.email.value.trim(),
      password: this.password.value,
    };

    this.isLoading.set(true);
    this.authService.register(request).pipe(finalize((): void => this.isLoading.set(false))).subscribe({
      next: (): void => {
        this.registerForm.reset();
        this.submitted = false;
        this.passwordVisible = false;
        this.confirmPasswordVisible = false;
        this.isSuccess.set(true);
        this.formMessage.set('Your account has been created successfully. You can now sign in');
      },
      error: (error: HttpErrorResponse): void => this.handleRegisterError(error),
    });
  }

  private passwordMatchValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const password: any = control.get('password')?.value;
      const confirmPassword: any = control.get('confirmPassword')?.value;
      return !password || !confirmPassword || password === confirmPassword ? null : { passwordMismatch: true };
    };
  }

  private passwordByteLengthValidator(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const byteLength: number = textEncoder.encode(control.value ?? '').length;
      return byteLength > 72 ? { maxlength: { requiredLength: 72, actualLength: byteLength } } : null;
    };
  }

  private handleRegisterError(error: HttpErrorResponse): void {
    if (error.status === 0) {
      this.formMessage.set('Unable to connect to the server. Please try again later.');
      return;
    }

    const apiError = error.error as IApiErrorResponse | null;
    if (!apiError?.code) {
      this.formMessage.set(AUTH_ERROR_MESSAGES.HTTP_ERROR);
      return;
    }

    if (apiError.fieldErrors) this.applyFieldErrors(apiError.fieldErrors);
    this.formMessage.set(AUTH_ERROR_MESSAGES[apiError.code] ?? AUTH_ERROR_MESSAGES.HTTP_ERROR);
  }

  private applyFieldErrors(fieldErrors: Record<string, string>): void {
    const controls: Record<string, FormControl<string> | undefined> = {
      name: this.name,
      username: this.username,
      email: this.email,
      password: this.password,
    };

    for (const [field, message] of Object.entries(fieldErrors)) {
      const control: FormControl<string> | undefined = controls[field];

      if (!control) continue;
      control.setErrors({ ...control.errors, server: message });
      control.markAsTouched();
    }
  }

  private clearServerErrors(): void {
    const controls: FormControl<string>[] = [this.username, this.email, this.password];
    for (const control of controls) {
      if (!control.hasError('server')) continue;
      const errors = { ...control.errors };
      delete errors['server'];
      control.setErrors(Object.keys(errors).length ? errors : null);
    }
  }
}
