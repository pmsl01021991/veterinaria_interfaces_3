import { TestBed } from '@angular/core/testing';

import { SecondaryAuth } from './secondary_auth';

describe('SecondaryAuth', () => {
  let service: SecondaryAuth;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SecondaryAuth);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
