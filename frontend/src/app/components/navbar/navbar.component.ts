import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar" id="main-navbar">
      <div class="navbar-inner container">
        <a routerLink="/prompts" class="navbar-brand" id="brand-link">
          <span class="brand-icon">⚡</span>
          <span class="brand-text">PromptLib</span>
        </a>

        <div class="navbar-links">
          <a routerLink="/prompts"
             routerLinkActive="active"
             [routerLinkActiveOptions]="{ exact: true }"
             class="nav-link"
             id="nav-prompts">
            <span class="nav-icon">📚</span>
            Browse
          </a>
          <a routerLink="/add"
             routerLinkActive="active"
             class="nav-link"
             id="nav-add">
            <span class="nav-icon">✨</span>
            Create
          </a>

          @if (auth.isLoggedIn()) {
            <div class="nav-user">
              <span class="user-badge">{{ auth.getUsername() }}</span>
              <button class="btn-logout" (click)="logout()" id="nav-logout">
                Logout
              </button>
            </div>
          } @else {
            <a routerLink="/login"
               routerLinkActive="active"
               class="nav-link nav-login"
               id="nav-login">
              <span class="nav-icon">🔑</span>
              Login
            </a>
          }
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      position: sticky;
      top: 0;
      z-index: 100;
      height: 72px;
      background: rgba(10, 10, 15, 0.85);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
    }

    .navbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      height: 100%;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1.25rem;
      font-weight: 800;
      color: var(--color-text-primary);
      text-decoration: none;
      letter-spacing: -0.02em;
    }

    .brand-icon {
      font-size: 1.4rem;
    }

    .brand-text {
      background: var(--gradient-accent);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .navbar-links {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .nav-link {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-text-secondary);
      text-decoration: none;
      border-radius: var(--radius-sm);
      transition: all var(--transition-fast);
    }

    .nav-link:hover {
      color: var(--color-text-primary);
      background: rgba(255, 255, 255, 0.06);
    }

    .nav-link.active {
      color: var(--color-text-primary);
      background: rgba(99, 102, 241, 0.15);
    }

    .nav-icon {
      font-size: 1rem;
    }

    .nav-user {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-left: 0.5rem;
    }

    .user-badge {
      padding: 0.35rem 0.85rem;
      font-size: 0.78rem;
      font-weight: 600;
      color: #c4b5fd;
      background: rgba(99, 102, 241, 0.15);
      border: 1px solid rgba(99, 102, 241, 0.25);
      border-radius: var(--radius-full);
    }

    .btn-logout {
      padding: 0.35rem 0.85rem;
      font-family: var(--font-family);
      font-size: 0.78rem;
      font-weight: 600;
      color: #fca5a5;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      border-radius: var(--radius-full);
      cursor: pointer;
      transition: all var(--transition-fast);
    }

    .btn-logout:hover {
      background: rgba(239, 68, 68, 0.2);
      border-color: rgba(239, 68, 68, 0.35);
    }

    .nav-login {
      margin-left: 0.25rem;
      background: rgba(99, 102, 241, 0.1);
      border: 1px solid rgba(99, 102, 241, 0.2);
    }

    .nav-login:hover {
      background: rgba(99, 102, 241, 0.2);
    }

    @media (max-width: 600px) {
      .navbar-links {
        gap: 0;
      }
      .nav-link {
        padding: 0.4rem 0.6rem;
        font-size: 0.8rem;
      }
      .nav-icon {
        display: none;
      }
    }
  `],
})
export class NavbarComponent {
  constructor(
    public auth: AuthService,
    private router: Router
  ) {}

  logout(): void {
    this.auth.logout();
    this.router.navigate(['/prompts']);
  }
}
