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
          <div class="brand-logo">⚡</div>
          <div>
            <div class="brand-title">CHAKIRA CÂBLES</div>
            <div class="brand-sub">Cycle de Vente & Stock</div>
          </div>
        </div>

        <nav class="nav-list">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📊</span>
            <span>Tableau de bord</span>
          </a>

          <a routerLink="/stock" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📦</span>
            <span>{{ user?.role === 'CLIENT' ? 'Catalogue Câbles' : 'Stock & Catalogue' }}</span>
            @if (lowStockCount > 0 && user?.role !== 'CLIENT') {
              <span class="nav-badge">{{ lowStockCount }}</span>
            }
          </a>

          <a routerLink="/demandes" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📝</span>
            <span>{{ user?.role === 'CLIENT' ? 'Mes Demandes' : 'Demandes Clients' }}</span>
          </a>

          <a routerLink="/devis" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">📄</span>
            <span>{{ user?.role === 'CLIENT' ? 'Mes Devis' : 'Gestion Devis' }}</span>
          </a>

          <a routerLink="/commandes" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🏭</span>
            <span>{{ user?.role === 'PRODUCTION' ? 'Suivi Production' : (user?.role === 'CLIENT' ? 'Mes Commandes' : 'Commandes & Prod.') }}</span>
          </a>

          @if (user?.role === 'ADMIN' || user?.role === 'PRODUCTION' || user?.role === 'COMMERCIAL') {
            <a routerLink="/rapports" routerLinkActive="active" class="nav-item">
              <span class="nav-icon">📈</span>
              <span>Rapports</span>
            </a>
          }

          @if (user?.role === 'ADMIN') {
            <div class="nav-section">Administration</div>
            <a routerLink="/utilisateurs" routerLinkActive="active" class="nav-item">
              <span class="nav-icon">👥</span>
              <span>Utilisateurs</span>
            </a>
            <a routerLink="/parametres" routerLinkActive="active" class="nav-item">
              <span class="nav-icon">⚙️</span>
              <span>Paramètres</span>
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
            <span class="company-pill">🏭 Chakira Câbles — Ben Arous, Tunis</span>
          </div>
          <div class="topbar-right">
            @if (lowStockCount > 0 && user?.role !== 'CLIENT') {
              <a routerLink="/stock" class="alert-pill">
                ⚠️ {{ lowStockCount }} alerte(s) stock bas
              </a>
            }
            @if (user) {
              <span class="badge badge-blue">{{ user.role }} · {{ user.email }}</span>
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
      width: 256px;
      background: var(--bg-sidebar);
      color: #e2e8f0;
      display: flex;
      flex-direction: column;
      flex-shrink: 0;
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 20px 18px;
      border-bottom: 1px solid rgba(255,255,255,0.08);
    }
    .brand-logo {
      width: 40px; height: 40px;
      border-radius: 10px;
      background: linear-gradient(135deg, #2563eb, #06b6d4);
      display: flex; align-items: center; justify-content: center;
      font-size: 20px;
    }
    .brand-title { font-weight: 800; font-size: 14px; letter-spacing: 0.04em; color: #fff; }
    .brand-sub { font-size: 11.5px; color: #94a3b8; }
    .nav-list { flex: 1; padding: 14px 10px; display: flex; flex-direction: column; gap: 4px; overflow-y: auto; }
    .nav-section {
      font-size: 11px; text-transform: uppercase; letter-spacing: 0.06em;
      color: #64748b; padding: 14px 12px 4px; font-weight: 700;
    }
    .nav-item {
      display: flex; align-items: center; gap: 10px;
      padding: 10px 12px; border-radius: 8px;
      color: #cbd5e1; text-decoration: none; font-size: 13.5px; font-weight: 500;
      transition: all 0.15s;
    }
    .nav-item:hover { background: var(--bg-sidebar-hover); color: #fff; }
    .nav-item.active { background: var(--primary); color: #fff; font-weight: 600; }
    .nav-icon { font-size: 16px; width: 20px; text-align: center; }
    .nav-badge {
      margin-left: auto; background: #ef4444; color: #fff;
      font-size: 11px; font-weight: 700; padding: 1px 7px; border-radius: 999px;
    }
    .sidebar-footer { padding: 14px; border-top: 1px solid rgba(255,255,255,0.08); }
    .user-card { display: flex; align-items: center; gap: 10px; margin-bottom: 10px; }
    .user-avatar {
      width: 36px; height: 36px; border-radius: 50%;
      background: #334155; color: #fff; font-weight: 700;
      display: flex; align-items: center; justify-content: center;
    }
    .user-meta { min-width: 0; }
    .user-name { font-size: 13px; font-weight: 600; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .user-role { display: flex; align-items: center; gap: 6px; font-size: 11.5px; color: #94a3b8; }
    .role-dot { width: 8px; height: 8px; border-radius: 50%; }
    .dot-admin { background: #ef4444; }
    .dot-commercial { background: #3b82f6; }
    .dot-production { background: #f59e0b; }
    .dot-client { background: #10b981; }
    .btn-logout {
      width: 100%; padding: 8px; border-radius: 8px;
      border: 1px solid rgba(255,255,255,0.14);
      background: rgba(255,255,255,0.05); color: #e2e8f0;
      font-size: 13px; font-weight: 600; cursor: pointer;
    }
    .btn-logout:hover { background: rgba(239,68,68,0.2); border-color: rgba(239,68,68,0.4); color: #fecaca; }
    .main-area { flex: 1; display: flex; flex-direction: column; min-width: 0; }
    .topbar {
      height: 60px; background: #fff; border-bottom: 1px solid var(--border);
      display: flex; align-items: center; justify-content: space-between;
      padding: 0 24px; position: sticky; top: 0; z-index: 50;
    }
    .company-pill { font-size: 13px; font-weight: 600; color: #475569; }
    .topbar-right { display: flex; align-items: center; gap: 12px; }
    .alert-pill {
      background: var(--amber-light); color: #b45309; border: 1px solid #fde68a;
      padding: 5px 12px; border-radius: 999px; font-size: 12.5px; font-weight: 600;
      text-decoration: none;
    }
    .content { padding: 24px; flex: 1; }
    .toast {
      position: fixed; bottom: 24px; right: 24px; z-index: 2000;
      padding: 12px 18px; border-radius: 10px; color: #fff; font-weight: 600; font-size: 13.5px;
      box-shadow: var(--shadow-lg);
    }
    .toast-success { background: #059669; }
    .toast-error { background: #dc2626; }
    .toast-info { background: #2563eb; }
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
