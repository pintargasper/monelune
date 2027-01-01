import { Component, DestroyRef, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, Observable } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Navbar } from './core/layout/navbar/navbar';
import { Footer } from './core/layout/footer/footer';
import { AuthService } from './core/services/auth.service';
import { IUserResponse } from './core/models/auth.models';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, RouterOutlet, Navbar, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {

  private readonly authService: AuthService = inject(AuthService);
  private readonly router: Router = inject(Router);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly footerPages: string[] = ['/', '/movies', '/tv-shows', '/not-found'];
  readonly currentUser$: Observable<IUserResponse | null> = this.authService.currentUser$;

  constructor() {
    let previousPath: string | null = null;
    this.router.events.pipe(filter((event: any): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef)).subscribe((event: NavigationEnd): void => {
        const currentPath: string = event.urlAfterRedirects.split(/[?#]/, 1)[0];
        if (previousPath === null || previousPath !== currentPath) {
          window.scrollTo({
            top: 0,
            left: 0,
            behavior: 'instant'
          });
        }
        previousPath = currentPath;
      });
  }

  showFooter(isLoggedIn: boolean): boolean {
    if (!isLoggedIn) return true;
    const currentUrl: string = this.router.url.split('?')[0].split('#')[0];
    return this.footerPages.includes(currentUrl);
  }
}
