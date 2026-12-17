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
        <div class="brand-header">
          <div class="brand-mark">CK</div>
          <span class="brand-tag">CHAKIRA CÂBLES · ERP INDUSTRIEL</span>
        </div>
        <h1>Cycle de Vente, Production & Gestion de Stock</h1>
        <p class="lead">
          Plateforme unifiée de pilotage commercial et industriel : catalogue technique,
          demandes de devis, ordres de fabrication et suivi des stocks en temps réel.
        </p>

        <div class="feature-list">
          <div class="feature-item">
            <div class="f-title">Gestion des Stocks & Réservations</div>
            <div class="f-desc">Suivi des disponibilités par référence, seuils d'alerte et allocation automatique.</div>
          </div>
          <div class="feature-item">
            <div class="f-title">Cycle Commercial Intégré</div>
            <div class="f-desc">Transformation fluide des demandes clients en devis chiffrés puis en commandes.</div>
          </div>
          <div class="feature-item">
            <div class="f-title">Pilotage Atelier & Rapports</div>
            <div class="f-desc">Avancement de fabrication par ligne et indicateurs de performance consolidés.</div>
          </div>
        </div>
      </div>

      <div class="form-panel">
        <div class="login-card">
          <div class="card-top">
            <h2>Connexion à la plateforme</h2>
            <p class="sub">Saisissez vos identifiants professionnels pour accéder à votre espace.</p>
          </div>

          <div class="form-group">
            <label>Adresse email</label>
            <input [(ngModel)]="email" type="email" class="form-control" placeholder="nom@chakira.tn" (keyup.enter)="onLogin()" />
          </div>

          <div class="form-group">
            <label>Mot de passe</label>
            <input [(ngModel)]="password" type="password" class="form-control" placeholder="••••••••" (keyup.enter)="onLogin()" />
          </div>

          @if (error) {
            <div class="error-box">{{ error }}</div>
          }

          <button (click)="onLogin()" [disabled]="loading" class="btn btn-primary w-full">
            {{ loading ? 'Authentification...' : 'Se connecter' }}
          </button>

          <div class="demo-section">
            <div class="demo-title">Profils d'accès rapide</div>
            <div class="demo-grid">
              <button type="button" class="demo-btn role-admin" (click)="quickLogin('admin@chakira.tn', 'admin123')">
                <span class="role-pill pill-admin">Administrateur</span>
                <span class="role-email">admin&#64;chakira.tn</span>
              </button>
              <button type="button" class="demo-btn role-comm" (click)="quickLogin('commercial@chakira.tn', 'commercial123')">
                <span class="role-pill pill-comm">Commercial</span>
                <span class="role-email">commercial&#64;chakira.tn</span>
              </button>
              <button type="button" class="demo-btn role-prod" (click)="quickLogin('production@chakira.tn', 'production123')">
                <span class="role-pill pill-prod">Production</span>
                <span class="role-email">production&#64;chakira.tn</span>
              </button>
              <button type="button" class="demo-btn role-client" (click)="quickLogin('client@chakira.tn', 'client123')">
                <span class="role-pill pill-client">Client (STEG)</span>
                <span class="role-email">client&#64;chakira.tn</span>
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
      background: #0b1120;
      color: #f8fafc;
      padding: 64px 56px;
      display: flex;
      flex-direction: column;
      justify-content: center;
      border-right: 1px solid #1e293b;
    }
    .brand-header { display: flex; align-items: center; gap: 12px; margin-bottom: 28px; }
    .brand-mark {
      width: 36px; height: 36px; border-radius: 8px; background: #1d4ed8;
      display: flex; align-items: center; justify-content: center;
      font-weight: 800; font-size: 13px; letter-spacing: 0.04em;
    }
    .brand-tag { font-size: 12px; font-weight: 700; letter-spacing: 0.08em; color: #94a3b8; }
    .brand-panel h1 { font-size: 34px; line-height: 1.2; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 16px; max-width: 520px; }
    .lead { font-size: 15px; color: #94a3b8; max-width: 500px; margin-bottom: 36px; line-height: 1.6; }
    .feature-list { display: grid; gap: 14px; max-width: 480px; }
    .feature-item {
      padding: 14px 16px;
      border-left: 2px solid #1d4ed8;
      background: rgba(255,255,255,0.03);
      border-radius: 0 8px 8px 0;
    }
    .f-title { font-size: 13.5px; font-weight: 700; color: #f1f5f9; margin-bottom: 2px; }
    .f-desc { font-size: 12.5px; color: #94a3b8; }
    .form-panel { display: flex; align-items: center; justify-content: center; padding: 32px; background: #f8fafc; }
    .login-card {
      width: 100%; max-width: 430px; background: #fff; padding: 34px;
      border-radius: 12px; border: 1px solid var(--border); box-shadow: var(--shadow-lg);
    }
    .card-top { margin-bottom: 22px; }
    .login-card h2 { font-size: 21px; font-weight: 700; letter-spacing: -0.02em; margin-bottom: 4px; }
    .sub { font-size: 13px; color: var(--text-muted); }
    .w-full { width: 100%; padding: 10px; font-size: 14px; margin-top: 6px; }
    .error-box {
      background: var(--rose-light); color: #991b1b; border: 1px solid #fecaca;
      padding: 9px 12px; border-radius: 7px; font-size: 12.5px; font-weight: 500; margin-bottom: 12px;
    }
    .demo-section { margin-top: 24px; padding-top: 20px; border-top: 1px solid var(--border); }
    .demo-title { font-size: 11px; font-weight: 700; text-transform: uppercase; color: var(--text-muted); margin-bottom: 10px; letter-spacing: 0.05em; }
    .demo-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .demo-btn {
      display: flex; flex-direction: column; align-items: flex-start; gap: 4px;
      padding: 9px 11px; border-radius: 8px; border: 1px solid var(--border);
      background: #f8fafc; cursor: pointer; text-align: left; transition: all 0.15s;
    }
    .demo-btn:hover { background: #fff; border-color: var(--primary); box-shadow: var(--shadow-sm); }
    .role-pill { font-size: 12px; font-weight: 700; color: var(--text-main); }
    .role-email { font-size: 11.5px; color: var(--text-muted); }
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
