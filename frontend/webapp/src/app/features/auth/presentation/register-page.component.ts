import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../application/auth.service';

@Component({
  imports: [ReactiveFormsModule, RouterLink],
  selector: 'app-register-page',
  templateUrl: './register-page.component.html',
  styleUrl: './login-page.component.css',
})
export class RegisterPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly submitting = signal(false);
  readonly error = signal('');
  readonly success = signal('');
  readonly form = new FormGroup({
    name: new FormControl('', [Validators.required]),
    email: new FormControl('', [Validators.required, Validators.email]),
    password: new FormControl('', [Validators.required, Validators.minLength(8)]),
  });

  async submit(): Promise<void> {
    this.error.set('');
    this.success.set('');
    if (this.form.invalid) {
      this.error.set('Completa nombre, correo válido y una contraseña de al menos 8 caracteres.');
      return;
    }

    this.submitting.set(true);
    try {
      await this.auth.register({
        name: this.form.controls.name.value!,
        email: this.form.controls.email.value!,
        password: this.form.controls.password.value!,
      });
      this.success.set('Registro completado. Ya puedes iniciar sesión.');
      await this.router.navigateByUrl('/login');
    } catch (error) {
      this.error.set(this.auth.errorMessage(error));
    } finally {
      this.submitting.set(false);
    }
  }
}
