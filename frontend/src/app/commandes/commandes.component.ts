import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService, UserSession } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-commandes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>{{ user?.role === 'PRODUCTION' ? 'Suivi de Production Atelier' : 'Commandes & Production' }}</h1>
        <p class="subtitle">Avancement de fabrication par ligne, réservation de stock et livraisons</p>
      </div>
    </div>

    <div class="card filter-row">
      <button class="tab-btn" [class.active]="filterStatus === ''" (click)="filterStatus = ''">Toutes ({{ commandes.length }})</button>
      <button class="tab-btn" [class.active]="filterStatus === 'en attente'" (click)="filterStatus = 'en attente'">En attente</button>
      <button class="tab-btn" [class.active]="filterStatus === 'en production'" (click)="filterStatus = 'en production'">En production</button>
      <button class="tab-btn" [class.active]="filterStatus === 'confirmée'" (click)="filterStatus = 'confirmée'">Confirmées</button>
      <button class="tab-btn" [class.active]="filterStatus === 'livrée'" (click)="filterStatus = 'livrée'">Livrées</button>
    </div>

    <div class="orders-grid">
      @for (cmd of filtered; track cmd.id) {
        <div class="card order-card">
          <div class="o-head">
            <div>
              <span class="o-id">Commande #{{ cmd.id }}</span>
              <strong>{{ cmd.clientName }}</strong>
              @if (cmd.devis_id) {
                <span class="badge badge-gray" style="margin-left:8px;">Devis #{{ cmd.devis_id }}</span>
              }
            </div>
            <div class="o-right">
              <strong class="o-total">{{ cmd.totalAmount | number:'1.2-2' }} TND</strong>
              <span class="badge" [ngClass]="statusBadge(cmd.status)">{{ cmd.status }}</span>
            </div>
          </div>

          <div class="items-list">
            @for (it of cmd.items; track $index) {
              <div class="item-row">
                <div class="item-info">
                  <span class="item-name">{{ it.productName }}</span>
                  <span class="item-qty">{{ it.produced || 0 }} / {{ it.quantity }} m ({{ getPct(it) }}%)</span>
                </div>
                <div class="progress-track">
                  <div class="progress-fill" [style.width.%]="getPct(it)" [style.background]="getPct(it) >= 100 ? '#059669' : '#1d4ed8'"></div>
                </div>
              </div>
            }
          </div>

          <div class="o-foot">
            <span class="o-date">Créée le {{ cmd.date_commande | date:'dd/MM/yyyy HH:mm' }}</span>
            @if (canProduce) {
              <button (click)="openProdModal(cmd)" class="btn btn-sm btn-primary">Mettre à jour Production</button>
            }
          </div>
        </div>
      } @empty {
        <div class="card">Aucune commande trouvée.</div>
      }
    </div>

    @if (showModal && selectedCmd) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Suivi Production — Commande #{{ selectedCmd.id }}</h3>
            <button class="btn btn-sm btn-outline" (click)="showModal = false">Fermer</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Statut de la commande</label>
              <select [(ngModel)]="editStatus" class="form-control">
                <option value="en attente">En attente</option>
                <option value="en production">En production</option>
                <option value="confirmée">Confirmée (Prête)</option>
                <option value="livrée">Livrée (Déduit le stock)</option>
              </select>
            </div>

            @for (it of editItems; track $index) {
              <div class="prod-edit-item">
                <div class="pe-top">
                  <strong>{{ it.productName }}</strong>
                  <span>Objectif : {{ it.quantity }} m</span>
                </div>
                <div class="pe-controls">
                  <input [(ngModel)]="it.produced" type="number" [max]="it.quantity" min="0" class="form-control" style="width: 140px;" />
                  <button type="button" class="btn btn-sm btn-outline" (click)="it.produced = Math.min(it.quantity, (it.produced || 0) + 100)">+100 m</button>
                  <button type="button" class="btn btn-sm btn-success" (click)="it.produced = it.quantity">100%</button>
                </div>
              </div>
            }
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showModal = false">Annuler</button>
            <button class="btn btn-primary" (click)="saveProduction()">Enregistrer</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .page-head h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
    .subtitle { color: var(--text-muted); font-size: 13.5px; }
    .filter-row { display: flex; gap: 8px; padding: 12px 16px; margin-bottom: 16px; flex-wrap: wrap; }
    .tab-btn {
      padding: 6px 13px; border-radius: 7px; border: 1px solid var(--border);
      background: #f8fafc; font-weight: 600; font-size: 12.5px; color: var(--text-secondary); cursor: pointer;
    }
    .tab-btn.active { background: var(--primary); color: #fff; border-color: var(--primary); }
    .orders-grid { display: grid; gap: 16px; }
    .order-card { display: flex; flex-direction: column; gap: 14px; }
    .o-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .o-id { font-weight: 700; color: var(--primary); margin-right: 10px; }
    .o-right { display: flex; align-items: center; gap: 12px; }
    .o-total { font-size: 16.5px; font-weight: 800; }
    .items-list { display: flex; flex-direction: column; gap: 10px; background: #f8fafc; padding: 12px 14px; border-radius: 8px; border: 1px solid #f1f5f9; }
    .item-info { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px; }
    .item-name { font-weight: 600; }
    .item-qty { color: var(--text-muted); font-weight: 600; }
    .o-foot { display: flex; justify-content: space-between; align-items: center; }
    .o-date { font-size: 12px; color: var(--text-muted); }
    .prod-edit-item { border: 1px solid var(--border); border-radius: 8px; padding: 12px; margin-bottom: 10px; }
    .pe-top { display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 13px; }
    .pe-controls { display: flex; gap: 8px; align-items: center; }
  `]
})
export class CommandesComponent implements OnInit {
  Math = Math;
  user: UserSession | null = null;
  commandes: any[] = [];
  filterStatus = '';

  showModal = false;
  selectedCmd: any = null;
  editStatus = '';
  editItems: any[] = [];

  constructor(private api: ApiService, private auth: AuthService, private toast: ToastService) {}

  get canProduce(): boolean {
    return this.auth.hasRole('ADMIN', 'PRODUCTION');
  }
  get filtered() {
    return this.filterStatus ? this.commandes.filter(c => c.status === this.filterStatus) : this.commandes;
  }

  ngOnInit() {
    this.user = this.auth.getCurrentUser();
    this.load();
  }

  load() {
    const clientId = this.user?.role === 'CLIENT' ? this.user.id : undefined;
    this.api.getCommandes(clientId).subscribe(c => this.commandes = c);
  }

  getPct(it: any): number {
    if (!it.quantity) return 0;
    return Math.min(100, Math.round(((it.produced || 0) / it.quantity) * 100));
  }

  statusBadge(s: string) {
    if (s === 'livrée') return 'badge-green';
    if (s === 'confirmée') return 'badge-indigo';
    if (s === 'en production') return 'badge-blue';
    return 'badge-amber';
  }

  openProdModal(cmd: any) {
    this.selectedCmd = cmd;
    this.editStatus = cmd.status;
    this.editItems = cmd.items.map((it: any) => ({ ...it }));
    this.showModal = true;
  }

  saveProduction() {
    this.api.updateCommandeProduction(this.selectedCmd.id, this.editItems, this.editStatus).subscribe(() => {
      this.toast.show(`Commande #${this.selectedCmd.id} mise à jour (${this.editStatus})`);
      this.showModal = false;
      this.load();
    });
  }
}
