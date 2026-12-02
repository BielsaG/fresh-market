import { FormControl, FormGroup } from '@angular/forms';
import { fieldsMatch, strongPassword } from './password.validators';

describe('password validators', () => {
  describe('strongPassword', () => {
    it('should accept a password with uppercase, lowercase and digit', () => {
      expect(strongPassword(new FormControl('Client123'))).toBeNull();
    });

    it.each(['client123', 'CLIENT123', 'ClientABC'])('should reject "%s"', (password) => {
      expect(strongPassword(new FormControl(password))).toEqual({ strongPassword: true });
    });

    it('should ignore an empty value (handled by required)', () => {
      expect(strongPassword(new FormControl(''))).toBeNull();
    });
  });

  describe('fieldsMatch', () => {
    const makeGroup = (password: string, confirm: string) =>
      new FormGroup(
        { password: new FormControl(password), confirm: new FormControl(confirm) },
        { validators: fieldsMatch('password', 'confirm') },
      );

    it('should be valid when both fields are equal', () => {
      expect(makeGroup('Abc12345', 'Abc12345').errors).toBeNull();
    });

    it('should flag different values', () => {
      expect(makeGroup('Abc12345', 'Abc12346').errors).toEqual({ fieldsMismatch: true });
    });

    it('should wait until the confirmation is filled', () => {
      expect(makeGroup('Abc12345', '').errors).toBeNull();
    });
  });
});
