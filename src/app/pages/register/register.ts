import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideUserPlus } from '@lucide/angular';
import { AuthCard } from '../../components/auth-card/auth-card';
import { FieldError } from '../../components/field-error/field-error';
import { AuthService, getAuthErrorMessage } from '../../services/auth';
import { fieldsMatch, strongPassword } from '../../shared/validators/password.validators';

@Component({
  imports: [ReactiveFormsModule, RouterLink, LucideUserPlus, AuthCard, FieldError],
  selector: 'app-register',
  styleUrls: ['../../shared/styles/forms.css', '../../shared/styles/buttons.css'],
  templateUrl: './register.html',
})
export class Register {
  private auth = inject(AuthService);

  private route = inject(ActivatedRoute);

  form = new FormGroup(
    {
      firstName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
      lastName: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
      email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
      password: new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(8), strongPassword],
      }),
      confirmPassword: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    },
    { validators: fieldsMatch('password', 'confirmPassword') },
  );

  submitting = signal(false);

  errorMessage = signal<string | null>(null);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const { confirmPassword, ...data } = this.form.getRawValue();

    this.auth.register(data).subscribe({
      next: (user) => {
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
        this.auth.redirectAfterLogin(user, returnUrl);
      },
      error: (error) => {
        this.submitting.set(false);
        this.errorMessage.set(getAuthErrorMessage(error));
      },
    });
  }
}
