import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Library } from './library';

describe('Library', (): void => {
  let component: Library;
  let fixture: ComponentFixture<Library>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [Library],
    }).compileComponents();

    fixture = TestBed.createComponent(Library);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
