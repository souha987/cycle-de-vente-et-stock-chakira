import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService, UserSession } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-demandes',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>{{ user?.role === 'CLIENT' ? 'Mes Demandes de Devis' : 'Demandes Clients' }}</h1>
        <p class="subtitle">Soumission et traitement des besoins en câbles</p>
      </div>
      @if (user?.role === 'CLIENT' || user?.role === 'ADMIN') {
        <button (click)="openNewModal()" class="btn btn-primary">Nouvelle demande</button>
      }
    </div>

    <div class="card filter-row">
      <button class="tab-btn" [class.active]="filterStatus === ''" (click)="filterStatus = ''">Toutes ({{ demandes.length }})</button>
      <button class="tab-btn" [class.active]="filterStatus === 'en attente'" (click)="filterStatus = 'en attente'">En attente</button>
      <button class="tab-btn" [class.active]="filterStatus === 'en cours'" (click)="filterStatus = 'en cours'">En cours</button>
      <button class="tab-btn" [class.active]="filterStatus === 'terminée'" (click)="filterStatus = 'terminée'">Terminées</button>
    </div>

    <div class="demandes-grid">
      @for (d of filteredDemandes; track d.id) {
        <div class="card demande-card">
          <div class="d-top">
            <div>
              <span class="d-id">Demande #{{ d.id }}</span>
              <strong class="d-client">{{ d.clientName }}</strong>
              <span class="d-email">{{ d.client_email }}</span>
            </div>
            <span class="badge" [ngClass]="statusBadge(d.status)">{{ d.status }}</span>
          </div>
          <p class="d-desc">{{ d.description }}</p>
          <div class="d-foot">
            <span class="d-date">Soumise le {{ d.date_soumission | date:'dd/MM/yyyy HH:mm' }}</span>
            @if (user?.role === 'COMMERCIAL' || user?.role === 'ADMIN') {
              <div class="d-actions">
                @if (d.status === 'en attente') {
                  <button (click)="creerDevisDepuisDemande(d)" class="btn btn-sm btn-primary">Créer devis</button>
                }
                @if (d.status !== 'terminée') {
                  <button (click)="markStatus(d, 'terminée')" class="btn btn-sm btn-outline">Clôturer</button>
                }
              </div>
            }
          </div>
        </div>
      } @empty {
        <div class="card">Aucune demande trouvée.</div>
      }
    </div>

    @if (showModal) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Nouvelle Demande de Devis</h3>
            <button class="btn btn-sm btn-outline" (click)="showModal = false">Fermer</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Sélectionner un câble depuis le catalogue</label>
              <div style="display:flex; gap:8px;">
                <select [(ngModel)]="selectedCableId" class="form-control">
                  <option [ngValue]="null">-- Choisir une référence --</option>
                  @for (c of cables; track c.id) {
                    <option [ngValue]="c.id">{{ c.nom }} ({{ c.prixUnitaire }} TND/m)</option>
                  }
                </select>
                <input [(ngModel)]="qtyHelper" type="number" class="form-control" style="width:110px" placeholder="Mètres" />
                <button type="button" class="btn btn-outline" (click)="appendCableToDesc()">Ajouter</button>
              </div>
            </div>
            <div class="form-group">
              <label>Description détaillée du besoin</label>
              <textarea [(ngModel)]="newDesc" rows="4" class="form-control" placeholder="Précisez les références, longueurs (m), délais et lieu de livraison..."></textarea>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showModal = false">Annuler</button>
            <button class="btn btn-primary" (click)="submitDemande()">Soumettre la demande</button>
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
    .demandes-grid { display: grid; gap: 14px; }
    .demande-card { display: flex; flex-direction: column; gap: 12px; }
    .d-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; }
    .d-id { font-size: 12px; font-weight: 700; color: var(--primary); margin-right: 8px; }
    .d-client { font-size: 14.5px; margin-right: 8px; }
    .d-email { font-size: 12.5px; color: var(--text-muted); }
    .d-desc { font-size: 13.5px; color: var(--text-secondary); background: #f8fafc; padding: 12px 14px; border-radius: 7px; border: 1px solid #f1f5f9; }
    .d-foot { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .d-date { font-size: 12px; color: var(--text-muted); }
    .d-actions { display: flex; gap: 8px; }
  `]
})
export class DemandesComponent implements OnInit {
  user: UserSession | null = null;
  demandes: any[] = [];
  cables: any[] = [];
  filterStatus = '';

  showModal = false;
  selectedCableId: number | null = null;
  qtyHelper = 500;
  newDesc = '';

  constructor(private api: ApiService, private auth: AuthService, private toast: ToastService, private router: Router) {}

  get filteredDemandes() {
    return this.filterStatus ? this.demandes.filter(d => d.status === this.filterStatus) : this.demandes;
  }

  ngOnInit() {
    this.user = this.auth.getCurrentUser();
    this.load();
    this.api.getCables().subscribe(c => this.cables = c);
  }

  load() {
    const clientId = this.user?.role === 'CLIENT' ? this.user.id : undefined;
    this.api.getDemandes(clientId).subscribe(d => this.demandes = d);
  }

  statusBadge(s: string) {
    if (s === 'terminée') return 'badge-green';
    if (s === 'en cours') return 'badge-blue';
    return 'badge-amber';
  }

  openNewModal() {
    this.newDesc = '';
    this.showModal = true;
  }

  appendCableToDesc() {
    const c = this.cables.find(x => x.id === this.selectedCableId);
    if (!c) return;
    const line = `${this.qtyHelper || 100}m de ${c.nom} (${c.reference})`;
    this.newDesc = this.newDesc ? `${this.newDesc} + ${line}` : `Besoin de ${line}`;
  }

  submitDemande() {
    if (!this.newDesc.trim() || !this.user) return;
    this.api.createDemande({
      client_id: this.user.id,
      client_email: this.user.email,
      clientName: this.user.nom,
      description: this.newDesc.trim()
    }).subscribe(() => {
      this.toast.show('Demande envoyée au service commercial');
      this.showModal = false;
      this.load();
    });
  }

  markStatus(d: any, status: string) {
    this.api.updateDemandeStatus(d.id, status).subscribe(() => {
      this.toast.show(`Demande #${d.id} marquée ${status}`);
      this.load();
    });
  }

  creerDevisDepuisDemande(d: any) {
    this.router.navigate(['/devis'], {
      queryParams: { clientId: d.client_id, clientName: d.clientName, clientEmail: d.client_email, demandeId: d.id }
    });
  }
}
