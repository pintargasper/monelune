import { Injectable, Injector, inject } from '@angular/core';
import { ActivatedRouteSnapshot, BaseRouteReuseStrategy, DetachedRouteHandle, NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, destroyDetachedRouteHandle } from '@angular/router';
import { filter, take } from 'rxjs';
import { PageScrollService } from './page-scroll.service';

interface ICache {
  key: string;
  handle: DetachedRouteHandle;
  scrollY: number;
}

@Injectable()
export class DiscoverReuseStrategy extends BaseRouteReuseStrategy {

  private readonly injector: Injector = inject(Injector);
  private cached: ICache | null = null;
  private detachedScrollY: number = 0;

  override shouldDetach(route: ActivatedRouteSnapshot): boolean {
    if (route.routeConfig?.path !== 'discover') return false;
    const target: string = this.injector.get(Router).currentNavigation()?.finalUrl?.toString() ?? '';
    const detach: boolean = /^\/discover\/(movie|tv)\/\d+(?:[/?#]|$)/.test(target);
    if (detach) this.detachedScrollY = window.scrollY;
    return detach;
  }

  override store(route: ActivatedRouteSnapshot, handle: DetachedRouteHandle | null): void {
    if (!handle) return;
    if (this.cached) destroyDetachedRouteHandle(this.cached.handle);

    this.cached = { key: this.routeKey(route), handle, scrollY: this.detachedScrollY };
    const cached: ICache = this.cached;

    this.injector.get(Router).events.pipe(filter((event: any): event is NavigationStart => event instanceof NavigationStart),
      take(1)).subscribe((event: NavigationStart): void => {
      if (this.cached !== cached) return;
      const path: string = event.url.split(/[?#]/, 1)[0];
      if (event.navigationTrigger === 'popstate' && path === '/discover') return;
      destroyDetachedRouteHandle(cached.handle);
      this.cached = null;
    });
  }

  override shouldAttach(route: ActivatedRouteSnapshot): boolean {
    if (route.routeConfig?.path !== 'discover' || !this.cached) return false;
    return (this.injector.get(Router).currentNavigation()?.trigger === 'popstate' && this.cached.key === this.routeKey(route));
  }

  override retrieve(route: ActivatedRouteSnapshot): DetachedRouteHandle | null {
    if (!this.shouldAttach(route) || !this.cached) return null;
    const cached: any = this.cached;
    this.injector.get(Router).events.pipe(filter((event: any): any =>
        event instanceof NavigationEnd ||
        event instanceof NavigationCancel ||
        event instanceof NavigationError,
      ), take(1)
    ).subscribe((event: any): any => {
      if (event instanceof NavigationEnd)
      this.injector.get(PageScrollService).restoreAttachedPage(cached.scrollY);
    });

    queueMicrotask((): void => {
      if (this.cached === cached) this.cached = null;
    });
    return cached.handle;
  }

  private routeKey(route: ActivatedRouteSnapshot): string {
    return JSON.stringify(route.queryParamMap.keys.sort().map((key: string): (string | string[])[] => [key, route.queryParamMap.getAll(key)]));
  }
}
