import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { AuthService, UserSession } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-stock',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>{{ user?.role === 'CLIENT' ? 'Catalogue des Câbles Chakira' : 'Gestion du Stock & Catalogue' }}</h1>
        <p class="subtitle">Consultation des références, prix unitaires (TND), stock disponible et réservations</p>
      </div>
      @if (canEdit) {
        <button (click)="openAddModal()" class="btn btn-primary">+ Nouveau Câble</button>
      }
    </div>

    <div class="card filter-bar">
      <input [(ngModel)]="search" type="text" class="form-control search-input" placeholder="🔍 Rechercher par référence ou désignation..." />
      <select [(ngModel)]="selectedCat" class="form-control cat-select">
        <option value="">Toutes les catégories</option>
        @for (cat of categories; track cat) {
          <option [value]="cat">{{ cat }}</option>
        }
      </select>
      <label class="check-pill">
        <input type="checkbox" [(ngModel)]="onlyLowStock" />
        <span>⚠️ Stock bas uniquement</span>
      </label>
    </div>

    <div class="card" style="margin-top: 16px;">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Référence</th>
              <th>Désignation</th>
              <th>Catégorie</th>
              <th>Prix / m</th>
              <th>Stock Total</th>
              <th>Réservé</th>
              <th>Disponible</th>
              <th>État</th>
              @if (canManageStock) {
                <th>Actions</th>
              }
            </tr>
          </thead>
          <tbody>
            @for (c of filteredCables; track c.id) {
              <tr>
                <td><strong>{{ c.reference }}</strong></td>
                <td>
                  <div style="font-weight: 600;">{{ c.nom }}</div>
                  <div style="font-size: 12px; color: var(--text-muted);">{{ c.description }}</div>
                </td>
                <td><span class="badge badge-gray">{{ c.categorie }}</span></td>
                <td><strong>{{ c.prixUnitaire | number:'1.2-2' }} TND</strong></td>
                <td>{{ c.stock | number }} m</td>
                <td>{{ c.reservedStock | number }} m</td>
                <td><strong>{{ c.availableStock | number }} m</strong></td>
                <td>
                  @if (c.availableStock <= 0) {
                    <span class="badge badge-red">Rupture</span>
                  } @else if (c.availableStock <= 120) {
                    <span class="badge badge-amber">Stock bas</span>
                  } @else {
                    <span class="badge badge-green">Disponible</span>
                  }
                </td>
                @if (canManageStock) {
                  <td>
                    <div class="action-row">
                      <button (click)="openStockModal(c)" class="btn btn-sm btn-outline" title="Ajuster stock">📦 Stock</button>
                      @if (canEdit) {
                        <button (click)="openEditModal(c)" class="btn btn-sm btn-outline" title="Modifier">✏️</button>
                      }
                    </div>
                  </td>
                }
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal Ajout / Edition Câble -->
    @if (showCableModal) {
      <div class="modal-backdrop" (click)="showCableModal = false">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editingCable ? 'Modifier le câble' : 'Ajouter un nouveau câble' }}</h3>
            <button class="btn btn-sm btn-outline" (click)="showCableModal = false">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-row">
              <div class="form-group">
                <label>Référence</label>
                <input [(ngModel)]="form.reference" class="form-control" placeholder="CHK-..." />
              </div>
              <div class="form-group">
                <label>Catégorie</label>
                <input [(ngModel)]="form.categorie" class="form-control" placeholder="Industriel BT" />
              </div>
            </div>
            <div class="form-group">
              <label>Désignation</label>
              <input [(ngModel)]="form.nom" class="form-control" placeholder="Câble..." />
            </div>
            <div class="form-group">
              <label>Description technique</label>
              <textarea [(ngModel)]="form.description" rows="2" class="form-control"></textarea>
            </div>
            <div class="form-row-3">
              <div class="form-group">
                <label>Prix unitaire (TND)</label>
                <input [(ngModel)]="form.prixUnitaire" type="number" step="0.05" class="form-control" />
              </div>
              <div class="form-group">
                <label>Stock initial (m)</label>
                <input [(ngModel)]="form.stock" type="number" class="form-control" />
              </div>
              <div class="form-group">
                <label>Réservé (m)</label>
                <input [(ngModel)]="form.reservedStock" type="number" class="form-control" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showCableModal = false">Annuler</button>
            <button class="btn btn-primary" (click)="saveCable()">Enregistrer</button>
          </div>
        </div>
      </div>
    }

    <!-- Modal Ajustement Rapide Stock -->
    @if (showStockModal && stockTarget) {
      <div class="modal-backdrop" (click)="showStockModal = false">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Ajuster le stock — {{ stockTarget.reference }}</h3>
            <button class="btn btn-sm btn-outline" (click)="showStockModal = false">✕</button>
          </div>
          <div class="modal-body">
            <p style="margin-bottom: 14px; font-weight: 600;">{{ stockTarget.nom }}</p>
            <div class="quick-btns">
              <button class="btn btn-sm btn-success" (click)="stockForm.stock = stockForm.stock + 200">+200 m</button>
              <button class="btn btn-sm btn-success" (click)="stockForm.stock = stockForm.stock + 500">+500 m</button>
              <button class="btn btn-sm btn-outline" (click)="stockForm.stock = Math.max(0, stockForm.stock - 100)">-100 m</button>
            </div>
            <div class="form-row" style="margin-top: 14px;">
              <div class="form-group">
                <label>Stock Total (m)</label>
                <input [(ngModel)]="stockForm.stock" type="number" class="form-control" />
              </div>
              <div class="form-group">
                <label>Stock Réservé (m)</label>
                <input [(ngModel)]="stockForm.reservedStock" type="number" class="form-control" />
              </div>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showStockModal = false">Annuler</button>
            <button class="btn btn-primary" (click)="saveStock()">Mettre à jour</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; flex-wrap: wrap; gap: 12px; }
    .page-head h1 { font-size: 23px; font-weight: 800; }
    .subtitle { color: var(--text-muted); font-size: 13.5px; }
    .filter-bar { display: flex; gap: 12px; align-items: center; flex-wrap: wrap; padding: 14px 18px; }
    .search-input { flex: 1; min-width: 240px; }
    .cat-select { width: 220px; }
    .check-pill { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; cursor: pointer; }
    .action-row { display: flex; gap: 6px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .form-row-3 { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; }
    .quick-btns { display: flex; gap: 8px; }
  `]
})
export class StockComponent implements OnInit {
  Math = Math;
  user: UserSession | null = null;
  cables: any[] = [];
  search = '';
  selectedCat = '';
  onlyLowStock = false;

  showCableModal = false;
  editingCable: any = null;
  form: any = { nom: '', reference: '', description: '', prixUnitaire: 0, categorie: '', stock: 0, reservedStock: 0 };

  showStockModal = false;
  stockTarget: any = null;
  stockForm = { stock: 0, reservedStock: 0 };

  constructor(private api: ApiService, private auth: AuthService, private toast: ToastService) {}

  get canEdit(): boolean {
    return this.auth.hasRole('ADMIN', 'COMMERCIAL');
  }
  get canManageStock(): boolean {
    return this.auth.hasRole('ADMIN', 'PRODUCTION', 'COMMERCIAL');
  }
  get categories(): string[] {
    return [...new Set(this.cables.map(c => c.categorie).filter(Boolean))];
  }
  get filteredCables(): any[] {
    return this.cables.filter(c => {
      const q = this.search.toLowerCase();
      const matchQ = !q || c.nom.toLowerCase().includes(q) || c.reference.toLowerCase().includes(q);
      const matchCat = !this.selectedCat || c.categorie === this.selectedCat;
      const matchLow = !this.onlyLowStock || c.availableStock <= 120;
      return matchQ && matchCat && matchLow;
    });
  }

  ngOnInit() {
    this.user = this.auth.getCurrentUser();
    this.load();
  }

  load() {
    this.api.getCables().subscribe(data => this.cables = data);
  }

  openAddModal() {
    this.editingCable = null;
    this.form = { nom: '', reference: '', description: '', prixUnitaire: 10, categorie: 'Industriel BT', stock: 500, reservedStock: 0, disponible: 1 };
    this.showCableModal = true;
  }

  openEditModal(c: any) {
    this.editingCable = c;
    this.form = { ...c };
    this.showCableModal = true;
  }

  saveCable() {
    const req = this.editingCable
      ? this.api.updateCable(this.editingCable.id, this.form)
      : this.api.createCable(this.form);
    req.subscribe(() => {
      this.toast.show(this.editingCable ? 'Câble mis à jour' : 'Câble ajouté au catalogue');
      this.showCableModal = false;
      this.load();
    });
  }

  openStockModal(c: any) {
    this.stockTarget = c;
    this.stockForm = { stock: c.stock, reservedStock: c.reservedStock };
    this.showStockModal = true;
  }

  saveStock() {
    this.api.updateStock(this.stockTarget.id, this.stockForm).subscribe(() => {
      this.toast.show(`Stock mis à jour pour ${this.stockTarget.reference}`);
      this.showStockModal = false;
      this.load();
    });
  }
}
