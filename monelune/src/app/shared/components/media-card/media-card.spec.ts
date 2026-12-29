import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaCard } from './media-card';

describe('MediaCard', (): void => {
  let component: MediaCard;
  let fixture: ComponentFixture<MediaCard>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [MediaCard],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaCard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
