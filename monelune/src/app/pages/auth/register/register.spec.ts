import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Register } from './register';

describe('Register', (): void => {
  let component: Register;
  let fixture: ComponentFixture<Register>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [Register],
    }).compileComponents();

    fixture = TestBed.createComponent(Register);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
