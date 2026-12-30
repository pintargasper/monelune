import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { Navbar } from './core/layout/navbar/navbar';
import { Footer } from './core/layout/footer/footer';
import { AuthService } from './core/services/auth.service';
import { Observable } from 'rxjs';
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
  readonly currentUser$: Observable<IUserResponse | null> = this.authService.currentUser$;
  private readonly footerPages: string[] = ['/', '/movies', '/tv-shows', '/privacy', '/terms'];

  get isHomePage(): boolean {
    return this.router.url === '/';
  }

  showFooter(isLoggedIn: boolean): boolean {
    if (!isLoggedIn) return true;
    const currentUrl: string = this.router.url.split('?')[0].split('#')[0];
    return this.footerPages.includes(currentUrl);
  }
}
