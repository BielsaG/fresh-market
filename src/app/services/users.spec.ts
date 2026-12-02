import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { UsersService } from './users';

describe('UsersService', () => {
  let service: UsersService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(UsersService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should search users by email', () => {
    service.getUsersByEmail('camille@mail.fr').subscribe();
    const request = httpMock.expectOne('http://localhost:3000/users?email=camille@mail.fr');
    expect(request.request.method).toBe('GET');
    request.flush([]);
  });

  it('should create a user', () => {
    const user = {
      firstName: 'Camille',
      lastName: 'Martin',
      email: 'camille@mail.fr',
      password: 'Client123!',
      role: 'client' as const,
    };
    service.createUser(user).subscribe();
    const request = httpMock.expectOne('http://localhost:3000/users');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(user);
    request.flush({ id: '4', ...user });
  });
});
