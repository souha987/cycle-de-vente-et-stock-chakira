import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService, UserSession } from '../services/auth.service';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page-head">
      <div>
        <h1>Tableau de bord — {{ roleTitle }}</h1>
        <p class="subtitle">Vue consolidée en temps réel du cycle de vente, de la production et du stock Chakira Câbles</p>
      </div>
      <div class="head-actions">
        @if (user?.role === 'CLIENT') {
          <a routerLink="/demandes" class="btn btn-primary">+ Nouvelle demande</a>
        } @else if (user?.role === 'COMMERCIAL') {
          <a routerLink="/devis" class="btn btn-primary">+ Créer un devis</a>
        } @else if (user?.role === 'PRODUCTION') {
          <a routerLink="/commandes" class="btn btn-primary">🏭 Suivi fabrication</a>
        } @else {
          <a routerLink="/rapports" class="btn btn-outline">📈 Rapports</a>
          <a routerLink="/stock" class="btn btn-primary">📦 Gérer le stock</a>
        }
      </div>
    </div>

    @if (stats) {
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-icon bg-blue">📦</div>
          <div>
            <div class="kpi-label">Stock Total / Dispo</div>
            <div class="kpi-val">{{ stats.kpis.totalStock | number }} m</div>
            <div class="kpi-sub">{{ stats.kpis.availableStock | number }} m disponibles · {{ stats.kpis.totalReserved | number }} m réservés</div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon bg-green">💰</div>
          <div>
            <div class="kpi-label">Chiffre d'Affaires</div>
            <div class="kpi-val">{{ stats.kpis.totalRevenue | number:'1.0-0' }} TND</div>
            <div class="kpi-sub">{{ stats.kpis.totalCommandes }} commandes · {{ stats.kpis.totalDevis }} devis</div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon bg-amber">🏭</div>
          <div>
            <div class="kpi-label">En Production</div>
            <div class="kpi-val">{{ stats.kpis.commandesEnProduction + stats.kpis.commandesEnAttente }}</div>
            <div class="kpi-sub">{{ stats.kpis.commandesConfirmees }} confirmées · {{ stats.kpis.commandesLivrees }} livrées</div>
          </div>
        </div>

        <div class="kpi-card">
          <div class="kpi-icon" [ngClass]="stats.kpis.lowStockCount > 0 ? 'bg-red' : 'bg-indigo'">⚠️</div>
          <div>
            <div class="kpi-label">Alertes Stock Bas</div>
            <div class="kpi-val">{{ stats.kpis.lowStockCount }}</div>
            <div class="kpi-sub">{{ stats.kpis.demandesEnAttente }} demandes en attente</div>
          </div>
        </div>
      </div>

      <div class="charts-grid">
        <!-- Chart 1: Stock par Catégorie -->
        <div class="card">
          <div class="card-head">
            <h3>Stock par Catégorie (mètres)</h3>
            <div class="legend">
              <span><i class="dot dot-blue"></i> Disponible</span>
              <span><i class="dot dot-amber"></i> Réservé</span>
            </div>
          </div>
          <div class="bar-chart">
            @for (cat of stats.stockByCategory; track cat.categorie) {
              <div class="bar-row">
                <div class="bar-label">{{ cat.categorie }}</div>
                <div class="bar-track">
                  <div class="bar-avail" [style.width.%]="getBarPct(cat.stock - cat.reserved)"></div>
                  <div class="bar-res" [style.width.%]="getBarPct(cat.reserved)"></div>
                </div>
                <div class="bar-val">{{ cat.stock | number }} m</div>
              </div>
            }
          </div>
        </div>

        <!-- Chart 2: Production Mensuelle & Cycle Commandes -->
        <div class="card">
          <div class="card-head">
            <h3>Production Mensuelle & Statut Commandes</h3>
            <span class="badge badge-indigo">Données temps réel</span>
          </div>

          <div class="prod-bars">
            @for (rep of stats.monthlyProduction; track rep.id) {
              <div class="prod-col">
                <div class="prod-value">{{ rep.totalProduced | number }} m</div>
                <div class="prod-pillar-wrap">
                  <div class="prod-pillar" [style.height.%]="getProdPct(rep.totalProduced)"></div>
                </div>
                <div class="prod-period">{{ rep.period }}</div>
                <div class="prod-orders">{{ rep.completedOrders }}/{{ rep.totalOrders }} cmd</div>
              </div>
            }
          </div>

          <div class="status-strip">
            <div class="st-item"><span class="badge badge-amber">En attente: {{ stats.kpis.commandesEnAttente }}</span></div>
            <div class="st-item"><span class="badge badge-blue">En production: {{ stats.kpis.commandesEnProduction }}</span></div>
            <div class="st-item"><span class="badge badge-indigo">Confirmée: {{ stats.kpis.commandesConfirmees }}</span></div>
            <div class="st-item"><span class="badge badge-green">Livrée: {{ stats.kpis.commandesLivrees }}</span></div>
          </div>
        </div>
      </div>

      @if (stats.lowStockCables?.length > 0 && user?.role !== 'CLIENT') {
        <div class="card" style="margin-top: 20px;">
          <div class="card-head">
            <h3>⚠️ Câbles sous le seuil d'alerte (≤ 120 m disponibles)</h3>
            <a routerLink="/stock" class="btn btn-sm btn-outline">Réapprovisionner →</a>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Désignation</th>
                  <th>Catégorie</th>
                  <th>Stock Total</th>
                  <th>Réservé</th>
                  <th>Disponible</th>
                </tr>
              </thead>
              <tbody>
                @for (c of stats.lowStockCables; track c.id) {
                  <tr>
                    <td><strong>{{ c.reference }}</strong></td>
                    <td>{{ c.nom }}</td>
                    <td><span class="badge badge-gray">{{ c.categorie }}</span></td>
                    <td>{{ c.stock }} m</td>
                    <td>{{ c.reservedStock }} m</td>
                    <td><span class="badge badge-red">{{ c.stock - c.reservedStock }} m</span></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    }
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; margin-bottom: 22px; flex-wrap: wrap; }
    .page-head h1 { font-size: 24px; font-weight: 800; }
    .subtitle { color: var(--text-muted); font-size: 14px; margin-top: 2px; }
    .head-actions { display: flex; gap: 10px; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 16px; margin-bottom: 20px; }
    .kpi-card {
      background: #fff; border: 1px solid var(--border); border-radius: var(--radius);
      padding: 18px; display: flex; align-items: center; gap: 14px; box-shadow: var(--shadow);
    }
    .kpi-icon {
      width: 48px; height: 48px; border-radius: 12px; display: flex; align-items: center;
      justify-content: center; font-size: 22px; flex-shrink: 0;
    }
    .bg-blue { background: #dbeafe; }
    .bg-green { background: #d1fae5; }
    .bg-amber { background: #fef3c7; }
    .bg-red { background: #fee2e2; }
    .bg-indigo { background: #e0e7ff; }
    .kpi-label { font-size: 12.5px; font-weight: 600; color: var(--text-muted); }
    .kpi-val { font-size: 22px; font-weight: 800; color: var(--text-main); line-height: 1.2; margin: 2px 0; }
    .kpi-sub { font-size: 12px; color: var(--text-muted); }
    .charts-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 18px; }
    .card-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 10px; }
    .card-head h3 { font-size: 16px; font-weight: 700; }
    .legend { display: flex; gap: 14px; font-size: 12.5px; color: var(--text-muted); }
    .dot { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-right: 4px; }
    .dot-blue { background: #2563eb; }
    .dot-amber { background: #f59e0b; }
    .bar-chart { display: flex; flex-direction: column; gap: 12px; }
    .bar-row { display: grid; grid-template-columns: 150px 1fr 75px; align-items: center; gap: 12px; }
    .bar-label { font-size: 13px; font-weight: 600; color: #334155; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .bar-track { height: 14px; background: #f1f5f9; border-radius: 999px; display: flex; overflow: hidden; }
    .bar-avail { background: #2563eb; height: 100%; }
    .bar-res { background: #f59e0b; height: 100%; }
    .bar-val { font-size: 12.5px; font-weight: 700; text-align: right; color: #334155; }
    .prod-bars { display: flex; align-items: flex-end; justify-content: space-around; height: 170px; padding: 10px 0; gap: 16px; border-bottom: 1px solid var(--border); }
    .prod-col { display: flex; flex-direction: column; align-items: center; flex: 1; height: 100%; }
    .prod-value { font-size: 12px; font-weight: 700; color: var(--primary-dark); margin-bottom: 6px; }
    .prod-pillar-wrap { flex: 1; width: 42px; background: #f1f5f9; border-radius: 8px 8px 0 0; display: flex; align-items: flex-end; overflow: hidden; }
    .prod-pillar { width: 100%; background: linear-gradient(180deg, #3b82f6, #1d4ed8); border-radius: 8px 8px 0 0; transition: height 0.4s; }
    .prod-period { font-size: 12px; font-weight: 600; margin-top: 6px; text-align: center; }
    .prod-orders { font-size: 11px; color: var(--text-muted); }
    .status-strip { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 14px; }
    @media (max-width: 960px) { .charts-grid { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent implements OnInit {
  user: UserSession | null = null;
  stats: any = null;
  maxStock = 1;
  maxProd = 1;

  constructor(private auth: AuthService, private api: ApiService) {}

  get roleTitle(): string {
    switch (this.user?.role) {
      case 'ADMIN': return 'Administration Générale';
      case 'COMMERCIAL': return 'Espace Commercial';
      case 'PRODUCTION': return 'Atelier & Production';
      default: return this.user?.nom || 'Espace Client';
    }
  }

  ngOnInit() {
    this.user = this.auth.getCurrentUser();
    this.api.getDashboardStats().subscribe(res => {
      this.stats = res;
      const cats = res.stockByCategory || [];
      this.maxStock = Math.max(1, ...cats.map((c: any) => Number(c.stock)));
      const reps = res.monthlyProduction || [];
      this.maxProd = Math.max(1, ...reps.map((r: any) => Number(r.totalProduced)));
    });
  }

  getBarPct(val: number): number {
    return Math.min(100, Math.round((Math.max(0, val) / this.maxStock) * 100));
  }

  getProdPct(val: number): number {
    return Math.min(100, Math.max(12, Math.round((val / this.maxProd) * 100)));
  }
}
