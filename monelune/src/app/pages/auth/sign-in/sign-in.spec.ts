import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SignIn } from './sign-in';

describe('SignIn', (): void => {
  let component: SignIn;
  let fixture: ComponentFixture<SignIn>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [SignIn],
    }).compileComponents();

    fixture = TestBed.createComponent(SignIn);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
