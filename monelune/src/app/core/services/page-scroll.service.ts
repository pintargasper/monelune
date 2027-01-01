import { DestroyRef, Injectable, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationSkipped, NavigationStart, Params, Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class PageScrollService {

  private readonly router: Router = inject(Router);
  private readonly destroyRef: DestroyRef = inject(DestroyRef);
  private readonly positions: Map<number, number> = new Map<number, number>();
  private readonly readyPages: Set<string> = new Set<string>();

  private currentEntry: number | null = null;
  private restorePosition: number | null = null;
  private frame: number | null = null;
  private navigationTop: boolean = false;
  private openDetailsAtTop: boolean = false;
  private currentPath: string = '';

  constructor() {
    if (typeof window === 'undefined') return;
    history.scrollRestoration = 'manual';

    this.router.events.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((event: any): void => {
      if (event instanceof NavigationStart) {
        this.cancelRestore();
        this.readyPages.clear();

        const path: string = event.url.split(/[?#]/, 1)[0];
        this.openDetailsAtTop = event.navigationTrigger !== 'popstate' && path !== this.currentPath && /^\/discover\/(movie|tv)\/\d+\/?$/.test(path);

        if (event.navigationTrigger !== 'popstate' && path === '/discover') {
          const next: Params = this.router.parseUrl(event.url).queryParams;
          const previous: Params = this.router.parseUrl(this.router.url).queryParams;
          if (this.currentPath !== path || (next['genreId'] ?? next['genre']) !== (previous['genreId'] ?? previous['genre'])) {
            this.openDetailsAtTop = true;
          }
        }

        if (this.currentEntry !== null) {
          this.positions.set(this.currentEntry, window.scrollY);
          if (this.positions.size > 100) this.positions.delete(this.positions.keys().next().value!);
        }

        this.restorePosition = event.navigationTrigger === 'popstate' && event.restoredState ? (this.positions.get(event.restoredState.navigationId) ?? null) : null;
      } else if (event instanceof NavigationEnd) {
        this.currentEntry = event.id;
        this.currentPath = event.urlAfterRedirects.split(/[?#]/, 1)[0];
        if (this.navigationTop || this.openDetailsAtTop) {this.navigationTop = false;window.scrollTo({ top: 0, left: 0, behavior: 'instant' });} else if (this.restorePosition !== null) {
          this.restoreWhenReady(this.restorePosition, this.currentPath);
        }
        this.openDetailsAtTop = false;
        this.restorePosition = null;
      } else if (event instanceof NavigationSkipped && this.navigationTop) {
        this.navigationTop = false;
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
      } else if (event instanceof NavigationCancel || event instanceof NavigationError) {
        this.navigationTop = false;
        this.openDetailsAtTop = false;
        this.restorePosition = null;
      }
    });

    const stop: () => void = (): void => this.cancelRestore();
    const onKey: (event: KeyboardEvent) => void = (event: KeyboardEvent): void => {
      if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) stop();
    };

    window.addEventListener('wheel', stop, {
      passive: true
    });

    window.addEventListener('touchstart', stop, {
      passive: true
    });
    window.addEventListener('keydown', onKey);

    this.destroyRef.onDestroy((): void => {
      stop();
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', onKey);
    });
  }

  requestNavigationTop(): void {
    this.cancelRestore();
    this.navigationTop = true;
  }

  markPageReady(path: string): void {
    this.readyPages.add(path);
  }

  restoreAttachedPage(scrollY: number): void {
    this.cancelRestore();
    this.restoreWhenReady(scrollY, '/discover');
  }

  private cancelRestore(): void {
    if (this.frame !== null) cancelAnimationFrame(this.frame);
    this.frame = null;
  }

  private restoreWhenReady(top: number, path: string): void {
    const started: number = performance.now();
    const waitsForData: boolean = ['/', '/movies', '/tv-shows'].includes(path);
    let reachedAt: number | null = null;

    const restore: () => void = (): void => {
      const now: number = performance.now();
      const max: number = document.documentElement.scrollHeight - window.innerHeight;
      if ((!waitsForData || this.readyPages.has(path)) && max >= top) {
        if (Math.abs(window.scrollY - top) > 1) window.scrollTo({ top, left: 0, behavior: 'instant' });
        reachedAt ??= now;
      } else reachedAt = null;

      if ((reachedAt !== null && now - reachedAt > 400) || now - started > 15000) {
        this.frame = null;
        return;
      }
      this.frame = requestAnimationFrame(restore);
    };
    this.frame = requestAnimationFrame(restore);
  }
}
