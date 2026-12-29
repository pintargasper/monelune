import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MediaGrid } from './media-grid';

describe('MediaGrid', (): void => {
  let component: MediaGrid;
  let fixture: ComponentFixture<MediaGrid>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [MediaGrid],
    }).compileComponents();

    fixture = TestBed.createComponent(MediaGrid);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
