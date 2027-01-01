import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, RouteReuseStrategy } from '@angular/router';
import { Observable } from 'rxjs';
import { routes } from './app.routes';
import { AuthService } from './core/services/auth.service';
import { authInterceptor } from './core/interceptors/auth.interceptor';
import { DiscoverReuseStrategy } from './core/services/discover-reuse.strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: RouteReuseStrategy, useClass: DiscoverReuseStrategy },
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAppInitializer((): Observable<boolean> => inject(AuthService).initializeSession())
  ]
};
