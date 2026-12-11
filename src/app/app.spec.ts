import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
    })
      .compileComponents();
  });

  it('should create the app', () => {
    const APP_FIXTURE = TestBed.createComponent(App);
    const APP_INSTANCE = APP_FIXTURE.componentInstance;
    expect(APP_INSTANCE).toBeTruthy();
  });
});
