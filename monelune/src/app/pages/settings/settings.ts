import { Component, inject } from '@angular/core';
import { AsyncPipe, DatePipe } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { Observable } from 'rxjs';
import { IUserResponse } from '../../core/models/auth.models';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [AsyncPipe, DatePipe],
  templateUrl: './settings.html',
  styleUrl: './settings.scss',
})
export class Settings {

  private readonly authService: AuthService = inject(AuthService);
  readonly currentUser$: Observable<IUserResponse | null> = this.authService.currentUser$;
}
