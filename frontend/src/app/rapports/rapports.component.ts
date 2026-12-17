import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ApiService } from '../services/api.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-rapports',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="page-head">
      <div>
        <h1>Rapports de Production & Ventes</h1>
        <p class="subtitle">Historique mensuel des mètres fabriqués et taux de réalisation des commandes</p>
      </div>
      <button (click)="generate()" class="btn btn-primary">+ Générer Rapport Instantané</button>
    </div>

    <div class="reports-grid">
      @for (r of rapports; track r.id) {
        <div class="card report-card">
          <div class="r-top">
            <span class="badge badge-indigo">{{ r.period }}</span>
            <span class="r-date">{{ r.generatedAt | date:'dd/MM/yyyy HH:mm' }}</span>
          </div>
          <h3>{{ r.title }}</h3>
          <div class="r-metrics">
            <div class="rm">
              <div class="rm-val">{{ r.totalProduced | number }} m</div>
              <div class="rm-lbl">Total produit</div>
            </div>
            <div class="rm">
              <div class="rm-val">{{ r.totalOrders }}</div>
              <div class="rm-lbl">Commandes</div>
            </div>
            <div class="rm">
              <div class="rm-val">{{ r.completedOrders }}</div>
              <div class="rm-lbl">Finalisées</div>
            </div>
          </div>
          <div class="progress-track" style="margin-top: 12px;">
            <div class="progress-fill" [style.width.%]="r.totalOrders ? (r.completedOrders / r.totalOrders) * 100 : 0" style="background: #10b981;"></div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .page-head h1 { font-size: 23px; font-weight: 800; }
    .subtitle { color: var(--text-muted); font-size: 13.5px; }
    .reports-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 16px; }
    .report-card h3 { font-size: 16px; margin: 10px 0 14px; }
    .r-top { display: flex; justify-content: space-between; align-items: center; }
    .r-date { font-size: 12px; color: var(--text-muted); }
    .r-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; background: #f8fafc; padding: 12px; border-radius: 8px; text-align: center; }
    .rm-val { font-size: 18px; font-weight: 800; color: var(--primary-dark); }
    .rm-lbl { font-size: 11.5px; color: var(--text-muted); }
  `]
})
export class RapportsComponent implements OnInit {
  rapports: any[] = [];

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.getRapports().subscribe(r => this.rapports = r);
  }

  generate() {
    this.api.generateRapport({}).subscribe(() => {
      this.toast.show('Nouveau rapport généré et archivé');
      this.load();
    });
  }
}
