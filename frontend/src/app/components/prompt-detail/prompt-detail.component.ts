import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { PromptService, Prompt } from '../../services/prompt.service';

@Component({
  selector: 'app-prompt-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-wrapper" id="prompt-detail-page">
      <div class="container detail-container">

        @if (loading) {
          <div class="detail-card card">
            <div class="skeleton" style="height: 32px; width: 60%; margin-bottom: 20px"></div>
            <div class="skeleton" style="height: 16px; width: 30%; margin-bottom: 32px"></div>
            <div class="skeleton" style="height: 16px; width: 100%; margin-bottom: 8px"></div>
            <div class="skeleton" style="height: 16px; width: 95%; margin-bottom: 8px"></div>
            <div class="skeleton" style="height: 16px; width: 80%"></div>
          </div>
        }

        @if (!loading && prompt) {
          <div class="detail-card card fade-in-up">
            <!-- Back button -->
            <a routerLink="/prompts" class="back-link" id="back-to-list">
              ← Back to Library
            </a>

            <!-- Header -->
            <div class="detail-header">
              <h1 class="detail-title" id="prompt-title">{{ prompt.title }}</h1>
              <div class="detail-meta">
                <span class="complexity-badge-lg"
                      [style.background]="getComplexityColor(prompt.complexity)">
                  Complexity: {{ prompt.complexity }}/10
                </span>
                <span class="view-badge" id="view-count">
                  👁️ {{ prompt.view_count }} views
                </span>
                <span class="date-badge">
                  📅 {{ prompt.created_at | date:'fullDate' }}
                </span>
              </div>
            </div>

            <!-- Tags -->
            @if (prompt.tags && prompt.tags.length > 0) {
              <div class="detail-tags" id="prompt-tags">
                @for (tag of prompt.tags; track tag) {
                  <span class="tag-chip">{{ tag }}</span>
                }
              </div>
            }

            <!-- Content -->
            <div class="detail-content" id="prompt-content">
              <h2 class="section-label">Prompt Content</h2>
              <div class="content-block">{{ prompt.content }}</div>
            </div>
          </div>
        }

        @if (!loading && !prompt) {
          <div class="empty-state fade-in-up">
            <div class="empty-icon">🔍</div>
            <h2>Prompt not found</h2>
            <p>The prompt you're looking for doesn't exist.</p>
            <a routerLink="/prompts" class="btn btn-primary">Back to Library</a>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .detail-container {
      max-width: 820px;
    }

    .detail-card {
      padding: var(--space-2xl);
    }

    .back-link {
      display: inline-flex;
      align-items: center;
      font-size: 0.85rem;
      font-weight: 500;
      color: var(--color-text-muted);
      text-decoration: none;
      margin-bottom: var(--space-xl);
      transition: color var(--transition-fast);
    }

    .back-link:hover {
      color: var(--color-text-accent);
    }

    .detail-header {
      margin-bottom: var(--space-xl);
    }

    .detail-title {
      font-size: 1.85rem;
      font-weight: 800;
      color: var(--color-text-primary);
      line-height: 1.3;
      margin-bottom: var(--space-md);
      letter-spacing: -0.02em;
    }

    .detail-meta {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      align-items: center;
    }

    .complexity-badge-lg {
      display: inline-flex;
      align-items: center;
      padding: 0.35em 0.9em;
      font-size: 0.78rem;
      font-weight: 700;
      color: #fff;
      border-radius: var(--radius-full);
    }

    .view-badge,
    .date-badge {
      font-size: 0.8rem;
      color: var(--color-text-secondary);
      display: inline-flex;
      align-items: center;
      gap: 0.3rem;
    }

    .detail-tags {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
      margin-bottom: var(--space-xl);
      padding-bottom: var(--space-xl);
      border-bottom: 1px solid var(--color-border);
    }

    .section-label {
      font-size: 0.78rem;
      font-weight: 700;
      color: var(--color-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.08em;
      margin-bottom: var(--space-md);
    }

    .content-block {
      padding: var(--space-lg);
      background: rgba(255, 255, 255, 0.03);
      border: 1px solid var(--color-border);
      border-radius: var(--radius-md);
      font-size: 0.95rem;
      line-height: 1.75;
      color: var(--color-text-secondary);
      white-space: pre-wrap;
      word-break: break-word;
    }

    .empty-state {
      text-align: center;
      padding: var(--space-3xl) var(--space-xl);
    }

    .empty-icon {
      font-size: 3.5rem;
      margin-bottom: var(--space-lg);
    }

    .empty-state h2 {
      font-size: 1.4rem;
      font-weight: 700;
      margin-bottom: var(--space-sm);
    }

    .empty-state p {
      color: var(--color-text-secondary);
      margin-bottom: var(--space-xl);
    }

    @media (max-width: 600px) {
      .detail-card {
        padding: var(--space-lg);
      }
      .detail-title {
        font-size: 1.35rem;
      }
    }
  `],
})
export class PromptDetailComponent implements OnInit {
  prompt: Prompt | null = null;
  loading = true;

  private complexityColors: Record<number, string> = {
    1: '#10b981', 2: '#34d399', 3: '#6ee7b7', 4: '#a3e635', 5: '#facc15',
    6: '#fbbf24', 7: '#f97316', 8: '#ef4444', 9: '#dc2626', 10: '#b91c1c',
  };

  constructor(
    private route: ActivatedRoute,
    private promptService: PromptService
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.promptService.getPrompt(id).subscribe({
        next: (data) => {
          this.prompt = data;
          this.loading = false;
        },
        error: () => {
          this.loading = false;
        },
      });
    } else {
      this.loading = false;
    }
  }

  getComplexityColor(level: number): string {
    return this.complexityColors[level] ?? '#6366f1';
  }
}
