import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { UserMenu } from './user-menu';
import { AuthUser } from '../../models/user';

describe('UserMenu', () => {
  let fixture: ComponentFixture<UserMenu>;

  const client: AuthUser = { id: '2', firstName: 'Camille', lastName: 'Martin', email: 'c@mail.fr', role: 'client' };

  /** Crée le menu avec une session déjà ouverte (lue dans le localStorage par AuthService) */
  const renderAs = async (user: AuthUser | null) => {
    localStorage.clear();
    if (user) {
      localStorage.setItem('fresh-market-user', JSON.stringify(user));
    }
    await TestBed.configureTestingModule({
      imports: [UserMenu],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    fixture = TestBed.createComponent(UserMenu);
    await fixture.whenStable();
  };

  const query = <T extends Element>(selector: string) => fixture.nativeElement.querySelector(selector) as T | null;

  afterEach(() => localStorage.clear());

  it('should render nothing for a visitor', async () => {
    await renderAs(null);
    expect(query('details')).toBeNull();
  });

  describe('for a client', () => {
    beforeEach(() => renderAs(client));

    it('should be closed by default and show the first name', () => {
      expect(query<HTMLDetailsElement>('details')!.open).toBe(false);
      expect(query('.user-trigger-name')!.textContent?.trim()).toBe('Camille');
      expect(query('.role-badge')).toBeNull();
    });

    it('should show the full name and email in the panel', () => {
      expect(query('.user-fullname')!.textContent).toContain('Camille Martin');
      expect(query('.user-email')!.textContent).toContain('c@mail.fr');
    });

    it('should link to the catalogue but not to the admin', () => {
      expect(query('a[href="/"]')).not.toBeNull();
      expect(query('a[href="/admin"]')).toBeNull();
    });

    it('should close when clicking outside', () => {
      const details = query<HTMLDetailsElement>('details')!;
      details.open = true;
      document.body.click();
      expect(details.open).toBe(false);
    });

    it('should close when pressing Escape', () => {
      const details = query<HTMLDetailsElement>('details')!;
      details.open = true;
      details.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
      expect(details.open).toBe(false);
    });

    it('should close after choosing a link', () => {
      const details = query<HTMLDetailsElement>('details')!;
      details.open = true;
      query<HTMLAnchorElement>('a[href="/"]')!.click();
      expect(details.open).toBe(false);
    });

    it('should log out and go back to the catalogue', async () => {
      const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
      query<HTMLButtonElement>('.user-logout')!.click();
      await fixture.whenStable();

      expect(localStorage.getItem('fresh-market-user')).toBeNull();
      expect(navigate).toHaveBeenCalledWith('/');
      expect(query('details')).toBeNull();
    });
  });

  it('should show the admin badge and link to an admin', async () => {
    await renderAs({ ...client, role: 'admin' });
    expect(query('.role-badge')).not.toBeNull();
    expect(query('a[href="/admin"]')).not.toBeNull();
  });
});
