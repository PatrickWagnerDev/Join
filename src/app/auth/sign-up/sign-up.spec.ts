import { TestBed } from '@angular/core/testing';
import { SignUp } from './sign-up';

describe('SignUp', () => {
  it('renders the sign up page', () => {
    const SIGN_UP_FIXTURE = TestBed.createComponent(SignUp);
    SIGN_UP_FIXTURE.detectChanges();
    expect(SIGN_UP_FIXTURE.nativeElement.querySelector('.sign-up-page')).not.toBeNull();
  });
});
