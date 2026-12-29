import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Layout } from './layout';

describe('Layout', (): void => {
  let component: Layout;
  let fixture: ComponentFixture<Layout>;

  beforeEach(async (): Promise<void> => {
    await TestBed.configureTestingModule({
      imports: [Layout],
    }).compileComponents();

    fixture = TestBed.createComponent(Layout);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', (): void => {
    expect(component).toBeTruthy();
  });
});
