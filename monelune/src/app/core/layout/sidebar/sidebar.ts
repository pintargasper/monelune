import { AsyncPipe } from '@angular/common';
import { Component, inject, signal, WritableSignal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { Observable, finalize } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { IUserResponse } from '../../models/auth.models';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, AsyncPipe],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {

  private readonly authService: AuthService = inject(AuthService);
  private readonly router: Router = inject(Router);
  readonly currentUser$: Observable<IUserResponse | null> = this.authService.currentUser$;
  readonly isLoggingOut: WritableSignal<boolean> = signal(false);
  readonly logoutError: WritableSignal<string> = signal('');
  readonly isMobileOpen: WritableSignal<boolean> = signal(false);

  toggleMobileSidebar(): void {
    this.isMobileOpen.update((open: boolean): boolean => !open);
  }

  closeSidebar(): void {
    this.isMobileOpen.set(false);
  }

  onLogout(): void {
    if (this.isLoggingOut()) return;

    this.logoutError.set('');
    this.isLoggingOut.set(true);
    this.closeSidebar();

    this.authService.logout().pipe(finalize((): void => this.isLoggingOut.set(false))).subscribe({
      next: (): void => {
        void this.router.navigate(['/discover']);
      },
      error: (): void => {
        this.logoutError.set('Unable to sign out. Please try again.');
      }
    });
  }
}
