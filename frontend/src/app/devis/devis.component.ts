import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ApiService } from '../services/api.service';
import { AuthService, UserSession } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-devis',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>{{ user?.role === 'CLIENT' ? 'Mes Devis' : 'Gestion des Devis' }}</h1>
        <p class="subtitle">Établissement des devis, validation client et conversion en commande</p>
      </div>
      @if (canCreate) {
        <button (click)="openNewModal()" class="btn btn-primary">Nouveau devis</button>
      }
    </div>

    <div class="devis-list">
      @for (d of devisList; track d.id) {
        <div class="card devis-card">
          <div class="dv-head">
            <div>
              <span class="dv-id">Devis #{{ d.id }}</span>
              <strong>{{ d.clientName }}</strong>
              <span class="dv-email">{{ d.client_email }}</span>
            </div>
            <div class="dv-right">
              <span class="dv-total">{{ d.totalAmount | number:'1.2-2' }} TND</span>
              <span class="badge" [ngClass]="statusBadge(d.status)">{{ statusLabel(d.status) }}</span>
            </div>
          </div>

          <div class="table-wrap" style="margin: 12px 0;">
            <table>
              <thead>
                <tr>
                  <th>Produit</th>
                  <th>Quantité (m)</th>
                  <th>Prix unitaire</th>
                  <th>Sous-total</th>
                </tr>
              </thead>
              <tbody>
                @for (it of d.items; track $index) {
                  <tr>
                    <td><strong>{{ it.productName }}</strong></td>
                    <td>{{ it.quantity | number }} m</td>
                    <td>{{ it.unitPrice | number:'1.2-2' }} TND</td>
                    <td><strong>{{ (it.quantity * it.unitPrice) | number:'1.2-2' }} TND</strong></td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <div class="dv-foot">
            <span class="dv-date">Créé le {{ d.date_creation | date:'dd/MM/yyyy HH:mm' }}</span>
            <div class="dv-actions">
              @if (d.status === 'pending' && (user?.role === 'CLIENT' || user?.role === 'ADMIN')) {
                <button (click)="rejectDevis(d)" class="btn btn-sm btn-outline">Refuser</button>
                <button (click)="convertToOrder(d)" class="btn btn-sm btn-success">Accepter & Commander</button>
              }
              @if (d.status === 'pending' && user?.role === 'COMMERCIAL') {
                <button (click)="acceptDevis(d)" class="btn btn-sm btn-primary">Valider le devis</button>
              }
              @if (d.status === 'accepted' && canCreate) {
                <button (click)="convertToOrder(d)" class="btn btn-sm btn-success">Transformer en commande</button>
              }
            </div>
          </div>
        </div>
      } @empty {
        <div class="card">Aucun devis disponible.</div>
      }
    </div>

    @if (showModal) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-box" style="max-width: 720px;" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Créer un Devis Commercial</h3>
            <button class="btn btn-sm btn-outline" (click)="showModal = false">Fermer</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Client destinataire</label>
              <select [(ngModel)]="selectedClientId" class="form-control">
                @for (cl of clients; track cl.id) {
                  <option [ngValue]="cl.id">{{ cl.nom }} ({{ cl.email }})</option>
                }
              </select>
            </div>

            <div class="lines-head">
              <strong>Lignes du devis</strong>
              <button type="button" class="btn btn-sm btn-outline" (click)="addLine()">Ajouter une ligne</button>
            </div>

            @for (line of lines; track $index) {
              <div class="line-row">
                <select [(ngModel)]="line.productId" (ngModelChange)="onCableChange(line)" class="form-control" style="flex:2">
                  @for (c of cables; track c.id) {
                    <option [ngValue]="c.id">{{ c.nom }} ({{ c.prixUnitaire }} TND/m)</option>
                  }
                </select>
                <input [(ngModel)]="line.quantity" type="number" class="form-control" style="width:110px" placeholder="Qté (m)" />
                <input [(ngModel)]="line.unitPrice" type="number" step="0.05" class="form-control" style="width:110px" placeholder="Prix" />
                <button type="button" class="btn btn-sm btn-outline" (click)="removeLine($index)" [disabled]="lines.length === 1">Retirer</button>
              </div>
            }

            <div class="total-bar">
              <span>Total HT estimé :</span>
              <strong>{{ calcTotal() | number:'1.2-2' }} TND</strong>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showModal = false">Annuler</button>
            <button class="btn btn-primary" (click)="saveDevis()">Enregistrer le Devis</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .page-head h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
    .subtitle { color: var(--text-muted); font-size: 13.5px; }
    .devis-list { display: grid; gap: 16px; }
    .dv-head { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .dv-id { font-weight: 700; color: var(--primary); margin-right: 10px; }
    .dv-email { font-size: 12.5px; color: var(--text-muted); margin-left: 8px; }
    .dv-right { display: flex; align-items: center; gap: 12px; }
    .dv-total { font-size: 17px; font-weight: 800; color: var(--text-main); }
    .dv-foot { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 10px; }
    .dv-date { font-size: 12px; color: var(--text-muted); }
    .dv-actions { display: flex; gap: 8px; }
    .lines-head { display: flex; justify-content: space-between; align-items: center; margin: 12px 0 8px; }
    .line-row { display: flex; gap: 8px; margin-bottom: 8px; align-items: center; }
    .total-bar {
      display: flex; justify-content: space-between; align-items: center;
      margin-top: 16px; padding: 12px 16px; background: #eff6ff; border-radius: 8px; font-size: 15px;
    }
  `]
})
export class DevisComponent implements OnInit {
  user: UserSession | null = null;
  devisList: any[] = [];
  cables: any[] = [];
  clients: any[] = [];

  showModal = false;
  selectedClientId = 6;
  demandeIdRef: number | null = null;
  lines: any[] = [];

  constructor(
    private api: ApiService,
    private auth: AuthService,
    private toast: ToastService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  get canCreate(): boolean {
    return this.auth.hasRole('ADMIN', 'COMMERCIAL');
  }

  ngOnInit() {
    this.user = this.auth.getCurrentUser();
    this.load();
    this.api.getCables().subscribe(c => {
      this.cables = c;
      if (this.lines.length === 0 && c.length > 0) this.addLine();
    });
    this.api.getUsers().subscribe(users => {
      this.clients = users.filter(u => u.role_id === 4);
    });

    this.route.queryParams.subscribe(p => {
      if (p['clientId'] && this.canCreate) {
        this.selectedClientId = Number(p['clientId']);
        this.demandeIdRef = p['demandeId'] ? Number(p['demandeId']) : null;
        this.showModal = true;
      }
    });
  }

  load() {
    const clientId = this.user?.role === 'CLIENT' ? this.user.id : undefined;
    this.api.getDevis(clientId).subscribe(d => this.devisList = d);
  }

  statusBadge(s: string) {
    if (s === 'accepted') return 'badge-green';
    if (s === 'rejected') return 'badge-red';
    return 'badge-amber';
  }

  statusLabel(s: string) {
    if (s === 'accepted') return 'Accepté';
    if (s === 'rejected') return 'Refusé';
    return 'En attente';
  }

  openNewModal() {
    this.demandeIdRef = null;
    this.lines = [];
    this.addLine();
    this.showModal = true;
  }

  addLine() {
    const first = this.cables[0];
    this.lines.push({
      productId: first?.id || 1,
      productName: first?.nom || '',
      quantity: 200,
      unitPrice: first?.prixUnitaire || 10
    });
  }

  removeLine(idx: number) {
    this.lines.splice(idx, 1);
  }

  onCableChange(line: any) {
    const c = this.cables.find(x => x.id === Number(line.productId));
    if (c) {
      line.productName = c.nom;
      line.unitPrice = c.prixUnitaire;
    }
  }

  calcTotal(): number {
    return this.lines.reduce((s, l) => s + Number(l.quantity || 0) * Number(l.unitPrice || 0), 0);
  }

  saveDevis() {
    const cl = this.clients.find(c => c.id === Number(this.selectedClientId)) || { id: 6, nom: 'STEG Industrie', email: 'client@chakira.tn' };
    const items = this.lines.map(l => {
      const c = this.cables.find(x => x.id === Number(l.productId));
      return {
        productId: String(l.productId),
        productName: c?.nom || l.productName,
        quantity: Number(l.quantity),
        unitPrice: Number(l.unitPrice)
      };
    });

    this.api.createDevis({
      client_id: cl.id,
      client_email: cl.email,
      clientName: cl.nom,
      items,
      demande_id: this.demandeIdRef
    }).subscribe(() => {
      this.toast.show('Devis créé avec succès');
      this.showModal = false;
      this.load();
    });
  }

  acceptDevis(d: any) {
    this.api.updateDevisStatus(d.id, 'accepted').subscribe(() => {
      this.toast.show(`Devis #${d.id} validé`);
      this.load();
    });
  }

  rejectDevis(d: any) {
    this.api.updateDevisStatus(d.id, 'rejected').subscribe(() => {
      this.toast.show(`Devis #${d.id} refusé`, 'info');
      this.load();
    });
  }

  convertToOrder(d: any) {
    this.api.createCommandeFromDevis(d.id).subscribe(() => {
      this.toast.show(`Commande créée depuis Devis #${d.id} · Stock réservé`);
      this.load();
      this.router.navigate(['/commandes']);
    });
  }
}
