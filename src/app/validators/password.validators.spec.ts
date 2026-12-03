import { FormControl, FormGroup } from '@angular/forms';
import { fieldsMatch, strongPassword } from './password.validators';

describe('Password validators', () => {
  describe('strongPassword', () => {
    const check = (value: string) => strongPassword(new FormControl(value));

    it('should accept an uppercase, a lowercase and a digit', () => {
      expect(check('Client123')).toBeNull();
    });

    it('should reject a password missing one of them', () => {
      expect(check('client123')).toEqual({ strongPassword: true });
      expect(check('CLIENT123')).toEqual({ strongPassword: true });
      expect(check('ClientSans')).toEqual({ strongPassword: true });
    });

    it('should leave an empty field to Validators.required', () => {
      expect(check('')).toBeNull();
    });
  });

  describe('fieldsMatch', () => {
    const group = (password: string, confirm: string) =>
      new FormGroup(
        { password: new FormControl(password), confirm: new FormControl(confirm) },
        { validators: fieldsMatch('password', 'confirm') },
      );

    it('should accept two identical values', () => {
      expect(group('Client123', 'Client123').errors).toBeNull();
    });

    it('should flag two different values', () => {
      expect(group('Client123', 'Client124').errors).toEqual({ fieldsMismatch: true });
    });

    it('should wait until the confirmation is typed', () => {
      expect(group('Client123', '').errors).toBeNull();
    });
  });
});
