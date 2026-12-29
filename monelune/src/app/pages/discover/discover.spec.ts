import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Discover } from './discover';

describe('Discover', (): void => {
  let component: Discover;
  let fixture: ComponentFixture<Discover>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [Discover],
    }).compileComponents();

    fixture = TestBed.createComponent(Discover);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
