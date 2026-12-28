import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';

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

  passwordVisible: boolean = false;
  submitted: boolean = false;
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

    if (this.signInForm.invalid) {
      this.signInForm.markAllAsTouched();
      return;
    }

    this.formMessage =
      'Your sign-in form is valid. Authentication will be available once the backend is connected.';
  }

  onGoogleSignIn(): void {
    this.formMessage = 'Google authentication will be available once the backend is connected.';
  }

  onForgotPassword(): void {
    this.formMessage = 'Password recovery will be available once the backend is connected.';
  }
}
