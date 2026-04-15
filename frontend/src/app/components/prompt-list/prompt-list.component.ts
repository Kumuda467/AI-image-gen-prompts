import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PromptService, Prompt } from '../../services/prompt.service';

@Component({
  selector: 'app-prompt-list',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="page-wrapper" id="prompt-list-page">
      <div class="container">
        <!-- Header -->
        <div class="page-header fade-in-up">
          <h1 class="page-title">Prompt Library</h1>
          <p class="page-subtitle">Discover and explore curated AI prompts for every use case</p>
        </div>

        <!-- Tag Filter Bar -->
        @if (allTags.length > 0) {
          <div class="filter-bar fade-in-up" id="tag-filter-bar">
            <span class="filter-label">Filter by tag:</span>
            <button
              class="tag-chip"
              [class.active]="!activeTag"
              (click)="filterByTag(null)"
              id="filter-all">
              All
            </button>
            @for (tag of allTags; track tag) {
              <button
                class="tag-chip"
                [class.active]="activeTag === tag"
                (click)="filterByTag(tag)"
                [id]="'filter-' + tag">
                {{ tag }}
              </button>
            }
          </div>
        }

        <!-- Loading State -->
        @if (loading) {
          <div class="card-grid">
            @for (i of [1,2,3,4,5,6]; track i) {
              <div class="card skeleton-card">
                <div class="skeleton" style="height: 22px; width: 70%; margin-bottom: 12px"></div>
                <div class="skeleton" style="height: 14px; width: 40%; margin-bottom: 20px"></div>
                <div class="skeleton" style="height: 14px; width: 90%"></div>
              </div>
            }
          </div>
        }

        <!-- Prompt Grid -->
        @if (!loading && prompts.length > 0) {
          <div class="card-grid" id="prompts-grid">
            @for (prompt of prompts; track prompt.id) {
              <a [routerLink]="['/prompts', prompt.id]"
                 class="card prompt-card fade-in-up"
                 [id]="'prompt-card-' + prompt.id">

                <div class="card-top">
                  <span class="complexity-badge"
                        [style.background]="getComplexityColor(prompt.complexity)">
                    {{ prompt.complexity }}
                  </span>
                  <span class="view-count" title="Views">
                    👁️ {{ prompt.view_count }}
                  </span>
                </div>

                <h3 class="card-title">{{ prompt.title }}</h3>

                <p class="card-excerpt">
                  {{ prompt.content.length > 120 ? prompt.content.substring(0, 120) + '…' : prompt.content }}
                </p>

                @if (prompt.tags && prompt.tags.length > 0) {
                  <div class="card-tags">
                    @for (tag of prompt.tags; track tag) {
                      <span class="tag-chip-small">{{ tag }}</span>
                    }
                  </div>
                }

                <div class="card-footer">
                  <span class="card-date">{{ prompt.created_at | date:'mediumDate' }}</span>
                  <span class="card-link-arrow">→</span>
                </div>
              </a>
            }
          </div>
        }

        <!-- Empty State -->
        @if (!loading && prompts.length === 0) {
          <div class="empty-state fade-in-up" id="empty-state">
            <div class="empty-icon">📝</div>
            <h2>No prompts yet</h2>
            <p>Be the first to add a prompt to the library!</p>
            <a routerLink="/add" class="btn btn-primary">Create Prompt</a>
          </div>
        }
      </div>
    </section>
  `,
  styles: [`
    .filter-bar {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: var(--space-xl);
      flex-wrap: wrap;
    }

    .filter-label {
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-text-muted);
      text-transform: uppercase;
      letter-spacing: 0.05em;
      margin-right: 0.25rem;
    }

    .prompt-card {
      display: flex;
      flex-direction: column;
      cursor: pointer;
      text-decoration: none;
      color: inherit;
    }

    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: var(--space-md);
    }

    .complexity-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 30px;
      height: 30px;
      font-size: 0.75rem;
      font-weight: 800;
      color: #fff;
      border-radius: 8px;
    }

    .view-count {
      font-size: 0.78rem;
      color: var(--color-text-muted);
    }

    .card-title {
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--color-text-primary);
      margin-bottom: var(--space-sm);
      line-height: 1.35;
    }

    .card-excerpt {
      font-size: 0.85rem;
      color: var(--color-text-secondary);
      line-height: 1.55;
      flex: 1;
      margin-bottom: var(--space-md);
    }

    .card-tags {
      display: flex;
      gap: 0.35rem;
      flex-wrap: wrap;
      margin-bottom: var(--space-md);
    }

    .tag-chip-small {
      padding: 0.15em 0.55em;
      font-size: 0.68rem;
      font-weight: 600;
      border-radius: var(--radius-full);
      background: rgba(99, 102, 241, 0.12);
      color: #a5b4fc;
      border: 1px solid rgba(99, 102, 241, 0.2);
    }

    .card-footer {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-top: var(--space-md);
      border-top: 1px solid var(--color-border);
    }

    .card-date {
      font-size: 0.75rem;
      color: var(--color-text-muted);
    }

    .card-link-arrow {
      font-size: 1.1rem;
      color: var(--color-text-muted);
      transition: all var(--transition-fast);
    }

    .prompt-card:hover .card-link-arrow {
      color: var(--color-text-accent);
      transform: translateX(4px);
    }

    .skeleton-card {
      padding: var(--space-xl);
      min-height: 180px;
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
      color: var(--color-text-primary);
    }

    .empty-state p {
      color: var(--color-text-secondary);
      margin-bottom: var(--space-xl);
    }
  `],
})
export class PromptListComponent implements OnInit {
  prompts: Prompt[] = [];
  allTags: string[] = [];
  activeTag: string | null = null;
  loading = true;

  private complexityColors: Record<number, string> = {
    1: '#10b981', 2: '#34d399', 3: '#6ee7b7', 4: '#a3e635', 5: '#facc15',
    6: '#fbbf24', 7: '#f97316', 8: '#ef4444', 9: '#dc2626', 10: '#b91c1c',
  };

  constructor(private promptService: PromptService) {}

  ngOnInit(): void {
    this.loadPrompts();
  }

  loadPrompts(): void {
    this.loading = true;
    this.promptService.getPrompts(this.activeTag ?? undefined).subscribe({
      next: (data) => {
        this.prompts = data;
        if (!this.activeTag) {
          this.extractTags(data);
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      },
    });
  }

  filterByTag(tag: string | null): void {
    this.activeTag = tag;
    this.loadPrompts();
  }

  getComplexityColor(level: number): string {
    return this.complexityColors[level] ?? '#6366f1';
  }

  private extractTags(prompts: Prompt[]): void {
    const tagSet = new Set<string>();
    prompts.forEach((p) => p.tags?.forEach((t) => tagSet.add(t)));
    this.allTags = Array.from(tagSet).sort();
  }
}
