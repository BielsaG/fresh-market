import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideLogIn } from '@lucide/angular';
import { AuthCard } from '../../components/auth-card/auth-card';
import { FieldError } from '../../components/field-error/field-error';
import { AuthService, getAuthErrorMessage } from '../../services/auth';

@Component({
  imports: [ReactiveFormsModule, RouterLink, LucideLogIn, AuthCard, FieldError],
  selector: 'app-login',
  styleUrls: ['../../shared/styles/forms.css', '../../shared/styles/buttons.css'],
  templateUrl: './login.html',
})
export class Login {
  private auth = inject(AuthService);

  private route = inject(ActivatedRoute);

  form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  submitting = signal(false);

  errorMessage = signal<string | null>(null);

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // affiche les erreurs de tous les champs
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    const { email, password } = this.form.getRawValue();

    this.auth.login(email, password).subscribe({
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
