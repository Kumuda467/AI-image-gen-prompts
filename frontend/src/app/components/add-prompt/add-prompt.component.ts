import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { PromptService } from '../../services/prompt.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-add-prompt',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-wrapper" id="add-prompt-page">
      <div class="container form-container">
        <div class="page-header fade-in-up">
          <h1 class="page-title">Create a Prompt</h1>
          <p class="page-subtitle">Share your best AI prompts with the community</p>
        </div>

        @if (!auth.isLoggedIn()) {
          <div class="auth-warning fade-in-up" id="auth-warning">
            <span class="warning-icon">🔒</span>
            <div>
              <strong>Authentication required</strong>
              <p>You need to <a routerLink="/login" style="color: var(--color-text-accent)">log in</a> before creating prompts.</p>
            </div>
          </div>
        }

        <form [formGroup]="form"
              (ngSubmit)="onSubmit()"
              class="card form-card fade-in-up"
              id="prompt-form">

          <!-- Title -->
          <div class="form-group">
            <label class="form-label" for="title">Title</label>
            <input
              id="title"
              type="text"
              class="form-control"
              formControlName="title"
              placeholder="e.g., Creative Story Generator">
            @if (form.get('title')?.invalid && form.get('title')?.touched) {
              <span class="form-error" id="title-error">
                @if (form.get('title')?.errors?.['required']) {
                  Title is required.
                } @else if (form.get('title')?.errors?.['minlength']) {
                  Title must be at least 3 characters.
                }
              </span>
            }
          </div>

          <!-- Content -->
          <div class="form-group">
            <label class="form-label" for="content">Prompt Content</label>
            <textarea
              id="content"
              class="form-control"
              formControlName="content"
              placeholder="Write your detailed AI prompt here…"
              rows="6"></textarea>
            @if (form.get('content')?.invalid && form.get('content')?.touched) {
              <span class="form-error" id="content-error">
                @if (form.get('content')?.errors?.['required']) {
                  Content is required.
                } @else if (form.get('content')?.errors?.['minlength']) {
                  Content must be at least 20 characters.
                }
              </span>
            }
          </div>

          <!-- Complexity -->
          <div class="form-group">
            <label class="form-label" for="complexity">Complexity (1–10)</label>
            <input
              id="complexity"
              type="number"
              class="form-control"
              formControlName="complexity"
              min="1"
              max="10"
              placeholder="5">
            @if (form.get('complexity')?.invalid && form.get('complexity')?.touched) {
              <span class="form-error" id="complexity-error">
                @if (form.get('complexity')?.errors?.['required']) {
                  Complexity is required.
                } @else if (form.get('complexity')?.errors?.['min'] || form.get('complexity')?.errors?.['max']) {
                  Must be a number between 1 and 10.
                }
              </span>
            }
          </div>

          <!-- Tags -->
          <div class="form-group">
            <label class="form-label" for="tags">Tags (comma-separated, optional)</label>
            <input
              id="tags"
              type="text"
              class="form-control"
              formControlName="tags"
              placeholder="e.g., creative, storytelling, fiction">
            <span class="form-hint">Separate multiple tags with commas</span>
          </div>

          <!-- Error message -->
          @if (serverError) {
            <div class="server-error" id="server-error">{{ serverError }}</div>
          }

          <!-- Submit -->
          <button
            type="submit"
            class="btn btn-primary btn-submit"
            [disabled]="form.invalid || submitting || !auth.isLoggedIn()"
            id="submit-btn">
            @if (submitting) {
              <span class="spinner"></span> Creating…
            } @else {
              ✨ Create Prompt
            }
          </button>
        </form>
      </div>
    </section>
  `,
  styles: [`
    .form-container {
      max-width: 680px;
    }

    .form-card {
      padding: var(--space-2xl);
    }

    .form-hint {
      display: block;
      margin-top: var(--space-xs);
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .btn-submit {
      width: 100%;
      padding: 0.9rem;
      font-size: 1rem;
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
    }

    .auth-warning {
      display: flex;
      align-items: flex-start;
      gap: var(--space-md);
      padding: var(--space-lg);
      margin-bottom: var(--space-xl);
      background: rgba(251, 191, 36, 0.08);
      border: 1px solid rgba(251, 191, 36, 0.2);
      border-radius: var(--radius-md);
      color: var(--color-text-secondary);
      font-size: 0.9rem;
    }

    .auth-warning strong {
      color: #fbbf24;
      display: block;
      margin-bottom: 0.25rem;
    }

    .warning-icon {
      font-size: 1.5rem;
    }
  `],
})
export class AddPromptComponent {
  form: FormGroup;
  submitting = false;
  serverError: string | null = null;

  constructor(
    private fb: FormBuilder,
    private promptService: PromptService,
    public auth: AuthService,
    private router: Router
  ) {
    this.form = this.fb.group({
      title: ['', [Validators.required, Validators.minLength(3)]],
      content: ['', [Validators.required, Validators.minLength(20)]],
      complexity: [null, [Validators.required, Validators.min(1), Validators.max(10)]],
      tags: [''],
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    this.serverError = null;

    const { title, content, complexity, tags } = this.form.value;

    const tagArray = tags
      ? tags.split(',').map((t: string) => t.trim().toLowerCase()).filter((t: string) => t)
      : [];

    this.promptService.createPrompt({ title, content, complexity, tags: tagArray }).subscribe({
      next: () => {
        this.router.navigate(['/prompts']);
      },
      error: (err: any) => {
        this.submitting = false;
        if (err.status === 401) {
          this.serverError = 'You must be logged in to create prompts. Please log in first.';
        } else if (err.error?.errors) {
          this.serverError = Object.values(err.error.errors).join(' ');
        } else {
          this.serverError = 'Something went wrong. Please try again.';
        }
      },
    });
  }
}
