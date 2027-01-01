import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { VideoPlayer } from './video-player';

describe('VideoPlayer', (): void => {
  let component: VideoPlayer;
  let fixture: ComponentFixture<VideoPlayer>;

  beforeEach(async (): Promise<void> => {
    vi.stubGlobal('ResizeObserver', class {
      disconnect(): void {}
    });
    await TestBed.configureTestingModule({
      imports: [VideoPlayer],
    }).compileComponents();

    fixture = TestBed.createComponent(VideoPlayer);
    fixture.componentRef.setInput('videoKey', '');
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  afterEach((): void => {
    vi.unstubAllGlobals();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
