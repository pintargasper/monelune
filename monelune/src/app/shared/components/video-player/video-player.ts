import { AfterViewInit, Component, ElementRef, HostListener, OnDestroy, computed, inject, input, output, viewChild, OutputEmitterRef, InputSignal, Signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

type YouTubeWindow = Window & {
  YT?: IYouTubeApi;
  onYouTubeIframeAPIReady?: () => void;
};

interface IYouTubePlayer {
  destroy(): void;
  setSize(width: number, height: number): void;
  mute(): void;
  playVideo(): void;
}

interface IYouTubeApi {
  Player: new (
    frame: HTMLIFrameElement,
    options: {
      events: {
        onError: () => void;
        onReady?: (event: { target: IYouTubePlayer }) => void;
        onStateChange?: (event: { data: number }) => void;
      };
    }
  ) => IYouTubePlayer;
}

let apiPromise: Promise<IYouTubeApi> | undefined;

function loadYouTubeApi(): Promise<IYouTubeApi> {
  const youtubeWindow = window as YouTubeWindow;
  if (youtubeWindow.YT?.Player) return Promise.resolve(youtubeWindow.YT);

  if (!apiPromise) {
    apiPromise = new Promise((resolve: any, reject: (reason?: any) => void): void => {
      const previousReady: (() => void) | undefined = youtubeWindow.onYouTubeIframeAPIReady;
      youtubeWindow.onYouTubeIframeAPIReady = (): void => {
        previousReady?.();
        if (youtubeWindow.YT?.Player) resolve(youtubeWindow.YT);
        else reject(new Error('YouTube player unavailable'));
      };

      const script: HTMLScriptElement = document.createElement('script');
      script.src = 'https://www.youtube.com/iframe_api';
      script.async = true;
      script.onerror = (): void => {
        script.remove();
        apiPromise = undefined;
        reject(new Error('YouTube player unavailable'));
      };
      document.head.appendChild(script);
    });
  }
  return apiPromise;
}

@Component({
  selector: 'app-video-player',
  standalone: true,
  templateUrl: './video-player.html',
  styleUrl: './video-player.scss',
})
export class VideoPlayer implements AfterViewInit, OnDestroy {

  private readonly host: ElementRef<HTMLElement> = inject<ElementRef<HTMLElement>>(ElementRef);
  private resizeObserver?: ResizeObserver;
  private readonly sanitizer: DomSanitizer = inject(DomSanitizer);
  private readonly frame: any = viewChild<ElementRef<HTMLIFrameElement>>('frame');
  readonly videoKey: InputSignal<string> = input.required<string>();
  readonly site: InputSignal<string> = input('YouTube');
  readonly title: InputSignal<string> = input('Video player');
  readonly autoplay: InputSignal<boolean> = input(false);
  readonly unavailable: OutputEmitterRef<void> = output<void>();

  private player?: IYouTubePlayer;
  private destroyed: boolean = false;

  readonly source: Signal<SafeResourceUrl | null> = computed((): SafeResourceUrl | null => {
    const key: string = this.videoKey();
    if (this.site() === 'Vimeo') {
      if (!/^\d+$/.test(key)) return null;
      return this.sanitizer.bypassSecurityTrustResourceUrl(
        `https://player.vimeo.com/video/${key}?autoplay=${this.autoplay() ? 1 : 0}`,
      );
    }

    if (!/^[\w-]{11}$/.test(key)) return null;
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube-nocookie.com/embed/${key}?enablejsapi=1&origin=${encodeURIComponent(window.location.origin)}&autoplay=${this.autoplay() ? 1 : 0}`,
    );
  });

  ngAfterViewInit(): void {
    this.resizeObserver = new ResizeObserver(() => this.resizePlayer());
    this.resizeObserver.observe(this.host.nativeElement);
    if (this.site() !== 'YouTube') return;
    const frame: any = this.frame()?.nativeElement;
    if (!frame) return;
    loadYouTubeApi().then((api: IYouTubeApi) : void=> {
      if (this.destroyed) return;
      this.player = new api.Player(frame, {
        events: {
          onReady: (): void => this.resizePlayer(),
          onError: (): void => {
            if (!this.destroyed) this.unavailable.emit();
          }
        }
      });
    }).catch((): void => {});
  }

  private resizePlayer(): void {
    const { width, height } = this.host.nativeElement.getBoundingClientRect();
    if (width > 0 && height > 0) this.player?.setSize(Math.round(width), Math.round(height));
  }

  subscribeToVimeoErrors(): void {
    if (this.site() === 'Vimeo') {
      this.frame()?.nativeElement.contentWindow?.postMessage(
        { method: 'addEventListener', value: 'error' },
        'https://player.vimeo.com'
      );
    }
  }

  @HostListener('window:message', ['$event'])
  onPlayerMessage(event: MessageEvent): void {
    if (this.site() !== 'Vimeo' || event.origin !== 'https://player.vimeo.com' || event.source !== this.frame()?.nativeElement.contentWindow) return;
    let data: any = event.data;
    if (typeof data === 'string') {
      try {
        data = JSON.parse(data);
      } catch {
        return;
      }
    }
    if (data?.event === 'error') this.unavailable.emit();
  }

  ngOnDestroy(): void {
    this.destroyed = true;
    this.resizeObserver?.disconnect();
    this.player?.destroy();
  }
}
