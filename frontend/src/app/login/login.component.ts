import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="brand-panel">
        <div class="brand-badge">⚡ CHAKIRA CÂBLES · TUNISIE</div>
        <h1>Cycle de Vente, Production & Gestion de Stock</h1>
        <p class="lead">
          Plateforme industrielle unifiée pour piloter le catalogue câbles, les demandes clients,
          la création de devis, le suivi de production en temps réel et les niveaux de stock.
        </p>
        <div class="highlights">
          <div class="hl-item"><span>📦</span> Stock temps réel & alertes seuils</div>
          <div class="hl-item">📄 Cycle complet Demande → Devis → Commande</div>
          <div class="hl-item">🏭 Suivi de fabrication & livraison atelier</div>
          <div class="hl-item">📊 Tableaux de bord, graphiques & rapports KPI</div>
        </div>
      </div>

      <div class="form-panel">
        <div class="login-card">
          <h2>Connexion à l'espace</h2>
          <p class="sub">Identifiez-vous ou sélectionnez un profil de démonstration</p>

          <div class="form-group">
            <label>Adresse email</label>
            <input [(ngModel)]="email" type="email" class="form-control" placeholder="ex: admin@chakira.tn" (keyup.enter)="onLogin()" />
          </div>

          <div class="form-group">
            <label>Mot de passe</label>
            <input [(ngModel)]="password" type="password" class="form-control" placeholder="••••••••" (keyup.enter)="onLogin()" />
          </div>

          @if (error) {
            <div class="error-box">{{ error }}</div>
          }

          <button (click)="onLogin()" [disabled]="loading" class="btn btn-primary w-full">
            {{ loading ? 'Connexion...' : 'Se connecter' }}
          </button>

          <div class="demo-section">
            <div class="demo-title">Accès rapide par rôle (Comptes vérifiés)</div>
            <div class="demo-grid">
              <button type="button" class="demo-btn role-admin" (click)="quickLogin('admin@chakira.tn', 'admin123')">
                <strong>🛡️ Admin</strong>
                <span>admin&#64;chakira.tn</span>
              </button>
              <button type="button" class="demo-btn role-comm" (click)="quickLogin('commercial@chakira.tn', 'commercial123')">
                <strong>💼 Commercial</strong>
                <span>commercial&#64;chakira.tn</span>
              </button>
              <button type="button" class="demo-btn role-prod" (click)="quickLogin('production@chakira.tn', 'production123')">
                <strong>🏭 Production</strong>
                <span>production&#64;chakira.tn</span>
              </button>
              <button type="button" class="demo-btn role-client" (click)="quickLogin('client@chakira.tn', 'client123')">
                <strong>🏢 Client (STEG)</strong>
                <span>client&#64;chakira.tn</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page { display: grid; grid-template-columns: 1.15fr 1fr; min-height: 100vh; }
    .brand-panel {
      background: linear-gradient(145deg, #0f172a 0%, #1e3a8a 65%, #0284c7 100%);
      color: #fff; padding: 60px 56px; display: flex; flex-direction: column; justify-content: center;
    }
    .brand-badge {
      display: inline-block; align-self: flex-start;
      background: rgba(255,255,255,0.14); border: 1px solid rgba(255,255,255,0.25);
      padding: 6px 14px; border-radius: 999px; font-size: 12px; font-weight: 700; letter-spacing: 0.05em;
      margin-bottom: 24px;
    }
    .brand-panel h1 { font-size: 36px; line-height: 1.2; font-weight: 800; margin-bottom: 18px; }
    .lead { font-size: 16px; color: #cbd5e1; max-width: 520px; margin-bottom: 32px; }
    .highlights { display: grid; gap: 14px; max-width: 480px; }
    .hl-item {
      display: flex; align-items: center; gap: 12px;
      background: rgba(255,255,255,0.08); padding: 12px 16px; border-radius: 10px;
      font-size: 14.5px; font-weight: 500;
    }
    .form-panel { display: flex; align-items: center; justify-content: center; padding: 32px; background: #f8fafc; }
    .login-card {
      width: 100%; max-width: 440px; background: #fff; padding: 34px;
      border-radius: 16px; border: 1px solid var(--border); box-shadow: var(--shadow-lg);
    }
    .login-card h2 { font-size: 22px; font-weight: 800; margin-bottom: 4px; }
    .sub { font-size: 13.5px; color: var(--text-muted); margin-bottom: 22px; }
    .w-full { width: 100%; padding: 11px; font-size: 14.5px; margin-top: 6px; }
    .error-box {
      background: var(--rose-light); color: #b91c1c; border: 1px solid #fecaca;
      padding: 10px 12px; border-radius: 8px; font-size: 13px; margin-bottom: 12px;
    }
    .demo-section { margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border); }
    .demo-title { font-size: 12px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 10px; letter-spacing: 0.04em; }
    .demo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .demo-btn {
      display: flex; flex-direction: column; align-items: flex-start; gap: 2px;
      padding: 9px 12px; border-radius: 8px; border: 1px solid var(--border);
      background: #f8fafc; cursor: pointer; text-align: left; transition: all 0.15s;
    }
    .demo-btn:hover { background: #eff6ff; border-color: #93c5fd; transform: translateY(-1px); }
    .demo-btn strong { font-size: 13px; color: var(--text-main); }
    .demo-btn span { font-size: 11.5px; color: var(--text-muted); }
    @media (max-width: 900px) {
      .login-page { grid-template-columns: 1fr; }
      .brand-panel { display: none; }
    }
  `]
})
export class LoginComponent {
  email = '';
  password = '';
  error = '';
  loading = false;

  constructor(private auth: AuthService, private router: Router) {
    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
    }
  }

  quickLogin(email: string, pass: string) {
    this.email = email;
    this.password = pass;
    this.onLogin();
  }

  onLogin() {
    if (!this.email || !this.password) {
      this.error = 'Veuillez saisir votre email et mot de passe.';
      return;
    }
    this.loading = true;
    this.error = '';
    this.auth.login(this.email, this.password).subscribe(user => {
      this.loading = false;
      if (user) {
        this.router.navigate(['/dashboard']);
      } else {
        this.error = 'Identifiants invalides ou compte désactivé.';
      }
    });
  }
}
