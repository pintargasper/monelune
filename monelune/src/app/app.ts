import { Component, DestroyRef, inject } from '@angular/core';
import { AsyncPipe, ViewportScroller } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { Navbar } from './core/layout/navbar/navbar';
import { Footer } from './core/layout/footer/footer';
import { AuthService } from './core/services/auth.service';
import { Observable, filter } from 'rxjs';
import { IUserResponse } from './core/models/auth.models';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  imports: [AsyncPipe, RouterOutlet, Navbar, Footer],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {

  private readonly authService: AuthService = inject(AuthService);
  private readonly router: Router = inject(Router);
  private readonly viewportScroller: ViewportScroller = inject(ViewportScroller);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly footerPages: string[] = ['/', '/movies', '/tv-shows', '/not-found'];
  readonly currentUser$: Observable<IUserResponse | null> = this.authService.currentUser$;

  constructor() {
    let previousPath: string | null = null;
    this.router.events.pipe(filter((event: any): event is NavigationEnd => event instanceof NavigationEnd),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe((event: NavigationEnd): void => {
      const currentPath: string = event.urlAfterRedirects.split(/[?#]/, 1)[0];
      if (previousPath === null || previousPath !== currentPath)
      this.viewportScroller.scrollToPosition([0, 0]);
      previousPath = currentPath;
    });
  }

  showFooter(isLoggedIn: boolean): boolean {
    if (!isLoggedIn) return true;
    const currentUrl: string = this.router.url.split('?')[0].split('#')[0];
    return this.footerPages.includes(currentUrl);
  }
}
