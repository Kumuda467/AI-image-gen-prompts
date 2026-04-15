import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-wrapper" id="login-page">
      <div class="container login-container">
        <div class="login-card card fade-in-up">
          <div class="login-header">
            <span class="login-icon">🔑</span>
            <h1 class="login-title">Welcome Back</h1>
            <p class="login-subtitle">Sign in to create and manage prompts</p>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" id="login-form">
            <div class="form-group">
              <label class="form-label" for="username">Username</label>
              <input
                id="username"
                type="text"
                class="form-control"
                formControlName="username"
                placeholder="Enter your username"
                autocomplete="username">
              @if (form.get('username')?.invalid && form.get('username')?.touched) {
                <span class="form-error">Username is required.</span>
              }
            </div>

            <div class="form-group">
              <label class="form-label" for="password">Password</label>
              <input
                id="password"
                type="password"
                class="form-control"
                formControlName="password"
                placeholder="Enter your password"
                autocomplete="current-password">
              @if (form.get('password')?.invalid && form.get('password')?.touched) {
                <span class="form-error">Password is required.</span>
              }
            </div>

            @if (errorMessage) {
              <div class="server-error" id="login-error">{{ errorMessage }}</div>
            }

            <button
              type="submit"
              class="btn btn-primary btn-login"
              [disabled]="form.invalid || submitting"
              id="login-submit">
              @if (submitting) {
                <span class="spinner"></span> Signing in…
              } @else {
                Sign In
              }
            </button>
          </form>

          <div class="login-footer">
            <p>Don't have an account? Create one via <code>manage.py createsuperuser</code></p>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .login-container {
      max-width: 440px;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: calc(100vh - 72px);
    }

    .login-card {
      width: 100%;
      padding: var(--space-2xl);
    }

    .login-header {
      text-align: center;
      margin-bottom: var(--space-2xl);
    }

    .login-icon {
      font-size: 2.5rem;
      display: block;
      margin-bottom: var(--space-md);
    }

    .login-title {
      font-size: 1.5rem;
      font-weight: 800;
      color: var(--color-text-primary);
      margin-bottom: var(--space-xs);
    }

    .login-subtitle {
      color: var(--color-text-secondary);
      font-size: 0.9rem;
    }

    .btn-login {
      width: 100%;
      padding: 0.85rem;
      font-size: 0.95rem;
      margin-top: var(--space-sm);
    }

    .spinner {
      display: inline-block;
      width: 16px;
      height: 16px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: #fff;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .server-error {
      padding: var(--space-md);
      margin-bottom: var(--space-md);
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.25);
      border-radius: var(--radius-md);
      color: #fca5a5;
      font-size: 0.85rem;
      text-align: center;
    }

    .login-footer {
      text-align: center;
      margin-top: var(--space-xl);
      padding-top: var(--space-lg);
      border-top: 1px solid var(--color-border);
    }

    .login-footer p {
      font-size: 0.8rem;
      color: var(--color-text-muted);
    }

    .login-footer code {
      padding: 0.15em 0.45em;
      background: rgba(255, 255, 255, 0.06);
      border-radius: 4px;
      font-size: 0.78rem;
      color: var(--color-text-accent);
    }
  `],
})
export class LoginComponent {
  form: FormGroup;
  submitting = false;
  errorMessage: string | null = null;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    this.errorMessage = null;

    const { username, password } = this.form.value;

    this.authService.login(username, password).subscribe({
      next: () => {
        this.router.navigate(['/prompts']);
      },
      error: (err: any) => {
        this.submitting = false;
        this.errorMessage = err.error?.error || 'Invalid credentials. Please try again.';
      },
    });
  }
}
