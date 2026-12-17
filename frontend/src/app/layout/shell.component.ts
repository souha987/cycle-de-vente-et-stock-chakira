import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule, RouterOutlet } from '@angular/router';
import { AuthService, UserSession } from '../services/auth.service';
import { ToastService, ToastMessage } from '../services/toast.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterOutlet],
  template: `
    <div class="shell-layout">
      <aside class="sidebar">
        <div class="brand">
          <div class="brand-mark">CK</div>
          <div>
            <div class="brand-title">CHAKIRA CÂBLES</div>
            <div class="brand-sub">Gestion Vente & Stock</div>
          </div>
        </div>

        <nav class="nav-list">
          <div class="nav-section">Navigation</div>
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span>Tableau de bord</span>
          </a>

          <a routerLink="/stock" routerLinkActive="active" class="nav-item">
            <span>{{ user?.role === 'CLIENT' ? 'Catalogue Câbles' : 'Stock & Catalogue' }}</span>
            @if (lowStockCount > 0 && user?.role !== 'CLIENT') {
              <span class="nav-badge">{{ lowStockCount }}</span>
            }
          </a>

          <a routerLink="/demandes" routerLinkActive="active" class="nav-item">
            <span>{{ user?.role === 'CLIENT' ? 'Mes Demandes' : 'Demandes Clients' }}</span>
          </a>

          <a routerLink="/devis" routerLinkActive="active" class="nav-item">
            <span>{{ user?.role === 'CLIENT' ? 'Mes Devis' : 'Gestion des Devis' }}</span>
          </a>

          <a routerLink="/commandes" routerLinkActive="active" class="nav-item">
            <span>{{ user?.role === 'PRODUCTION' ? 'Suivi Production' : (user?.role === 'CLIENT' ? 'Mes Commandes' : 'Commandes & Production') }}</span>
          </a>

          @if (user?.role === 'ADMIN' || user?.role === 'PRODUCTION' || user?.role === 'COMMERCIAL') {
            <a routerLink="/rapports" routerLinkActive="active" class="nav-item">
              <span>Rapports d'activité</span>
            </a>
          }

          @if (user?.role === 'ADMIN') {
            <div class="nav-section">Administration</div>
            <a routerLink="/utilisateurs" routerLinkActive="active" class="nav-item">
              <span>Utilisateurs & Rôles</span>
            </a>
            <a routerLink="/parametres" routerLinkActive="active" class="nav-item">
              <span>Paramètres Entreprise</span>
            </a>
          }
        </nav>

        <div class="sidebar-footer">
          @if (user) {
            <div class="user-card">
              <div class="user-avatar">{{ user.nom.charAt(0).toUpperCase() }}</div>
              <div class="user-meta">
                <div class="user-name">{{ user.nom }}</div>
                <div class="user-role">
                  <span class="role-dot" [ngClass]="'dot-' + user.role.toLowerCase()"></span>
                  {{ user.role }}
                </div>
              </div>
            </div>
            <button (click)="logout()" class="btn-logout">Déconnexion</button>
          }
        </div>
      </aside>

      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            <span class="company-name">Chakira Câbles</span>
            <span class="sep">/</span>
            <span class="company-loc">Zone Industrielle Ben Arous, Tunis</span>
          </div>
          <div class="topbar-right">
            @if (lowStockCount > 0 && user?.role !== 'CLIENT') {
              <a routerLink="/stock" class="alert-pill">
                <span class="alert-dot"></span>
                {{ lowStockCount }} référence(s) sous seuil
              </a>
            }
            @if (user) {
              <span class="user-pill">{{ user.role }} · {{ user.email }}</span>
            }
          </div>
        </header>

        <main class="content">
          <router-outlet></router-outlet>
        </main>
      </div>

      @if (toast) {
        <div class="toast" [ngClass]="'toast-' + toast.type">
          {{ toast.text }}
        </div>
      }
    </div>
  `,
  styles: [`
    .shell-layout { display: flex; min-height: 100vh; }
    .sidebar {
      width: 248px;
      background: var(--bg-sidebar);
      color: #cbd5e1;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
      border-right: 1px solid #1e293b;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 18px 18px;
      border-bottom: 1px solid rgba(255,255,255,0.07);
    }
    .brand-mark {
      width: 36px; height: 36px;
      border-radius: 8px;
      background: #1d4ed8;
      color: #fff;
      font-weight: 800;
      font-size: 13px;
      letter-spacing: 0.04em;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
    }
    .brand-title { font-weight: 700; font-size: 13.5px; letter-spacing: 0.04em; color: #f8fafc; }
    .brand-sub { font-size: 11px; color: #64748b; }
    .nav-list { flex: 1; padding: 12px 10px; display: flex; flex-direction: column; gap: 2px; overflow-y: auto; }
    .nav-section {
      font-size: 10.5px; text-transform: uppercase; letter-spacing: 0.08em;
      color: #64748b; padding: 14px 12px 6px; font-weight: 700;
    }
    .nav-item {
      display: flex; align-items: center; justify-content: space-between;
      padding: 9px 12px; border-radius: 7px;
      color: #94a3b8; text-decoration: none; font-size: 13.5px; font-weight: 500;
      transition: background-color 0.15s, color 0.15s;
      border-left: 2px solid transparent;
    }
    .nav-item:hover { background: var(--bg-sidebar-hover); color: #f1f5f9; }
    .nav-item.active {
      background: rgba(29, 78, 216, 0.18);
      color: #ffffff;
      font-weight: 600;
      border-left-color: #3b82f6;
    }
    .nav-badge {
      background: #dc2626; color: #fff;
      font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 999px;
    }
    .sidebar-footer { padding: 14px; border-top: 1px solid rgba(255,255,255,0.07); }
    .user-card { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .user-avatar {
      width: 34px; height: 34px; border-radius: 7px;
      background: #1e293b; border: 1px solid #334155;
      color: #f8fafc; font-weight: 700; font-size: 13px;
      display: flex; align-items: center; justify-content: center;
    }
    .user-meta { min-width: 0; }
    .user-name { font-size: 13px; font-weight: 600; color: #f1f5f9; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role { display: flex; align-items: center; gap: 6px; font-size: 11px; color: #94a3b8; font-weight: 600; }
    .role-dot { width: 7px; height: 7px; border-radius: 50%; }
    .dot-admin { background: #ef4444; }
    .dot-commercial { background: #3b82f6; }
    .dot-production { background: #f59e0b; }
    .dot-client { background: #10b981; }
    .btn-logout {
      width: 100%; padding: 7px 10px; border-radius: 7px;
      border: 1px solid rgba(255,255,255,0.12);
      background: transparent; color: #cbd5e1;
      font-size: 12.5px; font-weight: 600; cursor: pointer;
      transition: all 0.15s;
    }
    .btn-logout:hover { background: rgba(220,38,38,0.16); border-color: rgba(220,38,38,0.4); color: #fecaca; }
    .main-area { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .topbar {
      height: 56px; background: #fff; border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 28px; position: sticky; top: 0; z-index: 50;
    }
    .topbar-left { display: flex; align-items: center; gap: 8px; font-size: 13px; }
    .company-name { font-weight: 700; color: var(--text-main); }
    .sep { color: var(--border-strong); }
    .company-loc { color: var(--text-muted); }
    .topbar-right { display: flex; align-items: center; gap: 10px; }
    .alert-pill {
      display: inline-flex; align-items: center; gap: 6px;
      background: var(--amber-light); color: #92400e; border: 1px solid #fde68a;
      padding: 4px 11px; border-radius: 6px; font-size: 12px; font-weight: 600;
      text-decoration: none;
    }
    .alert-dot { width: 6px; height: 6px; border-radius: 50%; background: #d97706; }
    .user-pill {
      background: #f1f5f9; color: var(--text-secondary); border: 1px solid var(--border);
      padding: 4px 11px; border-radius: 6px; font-size: 12px; font-weight: 600;
    }
    .content { padding: 26px 28px; flex: 1; max-width: 1400px; width: 100%; }
    .toast {
      position: fixed; bottom: 24px; right: 24px; z-index: 2000;
      padding: 11px 18px; border-radius: 8px; color: #fff; font-weight: 600; font-size: 13px;
      box-shadow: var(--shadow-lg);
    }
    .toast-success { background: #0f172a; border-left: 4px solid #10b981; }
    .toast-error { background: #0f172a; border-left: 4px solid #ef4444; }
    .toast-info { background: #0f172a; border-left: 4px solid #3b82f6; }
  `]
})
export class ShellComponent implements OnInit {
  user: UserSession | null = null;
  toast: ToastMessage | null = null;
  lowStockCount = 0;

  constructor(
    private auth: AuthService,
    private router: Router,
    private toastService: ToastService,
    private api: ApiService
  ) {}

  ngOnInit() {
    this.auth.currentUser$.subscribe(u => {
      this.user = u;
      if (!u) this.router.navigate(['/login']);
    });
    this.toastService.toast$.subscribe(t => this.toast = t);
    this.api.getDashboardStats().subscribe({
      next: res => this.lowStockCount = res?.kpis?.lowStockCount || 0,
      error: () => {}
    });
  }

  logout() {
    this.auth.logout();
    this.router.navigate(['/login']);
  }
}
