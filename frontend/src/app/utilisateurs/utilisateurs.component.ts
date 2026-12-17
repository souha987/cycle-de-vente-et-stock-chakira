import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>Gestion des Utilisateurs & Rôles</h1>
        <p class="subtitle">Administration des comptes Administrateur, Commercial, Production et Clients</p>
      </div>
      <button (click)="openNew()" class="btn btn-primary">Nouvel utilisateur</button>
    </div>

    <div class="card" style="padding: 0;">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Nom</th>
              <th>Email</th>
              <th>Téléphone</th>
              <th>Rôle</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            @for (u of users; track u.id) {
              <tr>
                <td><strong>{{ u.nom }}</strong></td>
                <td>{{ u.email }}</td>
                <td>{{ u.phone || '—' }}</td>
                <td><span class="badge" [ngClass]="roleBadge(u.role)">{{ u.role }}</span></td>
                <td>
                  <span class="badge" [ngClass]="u.active ? 'badge-green' : 'badge-red'">
                    {{ u.active ? 'Actif' : 'Désactivé' }}
                  </span>
                </td>
                <td>
                  <div style="display:flex; gap:6px;">
                    <button (click)="openEdit(u)" class="btn btn-sm btn-outline">Modifier</button>
                    <button (click)="toggle(u)" class="btn btn-sm btn-outline">
                      {{ u.active ? 'Désactiver' : 'Activer' }}
                    </button>
                  </div>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>

    @if (showModal) {
      <div class="modal-backdrop" (click)="showModal = false">
        <div class="modal-box" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>{{ editing ? 'Modifier Utilisateur' : 'Nouvel Utilisateur' }}</h3>
            <button class="btn btn-sm btn-outline" (click)="showModal = false">Fermer</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label>Nom complet / Raison sociale</label>
              <input [(ngModel)]="form.nom" class="form-control" />
            </div>
            <div class="form-group">
              <label>Email</label>
              <input [(ngModel)]="form.email" type="email" class="form-control" />
            </div>
            <div class="form-group">
              <label>Téléphone</label>
              <input [(ngModel)]="form.phone" class="form-control" />
            </div>
            <div class="form-group">
              <label>Rôle</label>
              <select [(ngModel)]="form.role_id" class="form-control">
                <option [ngValue]="1">Administrateur</option>
                <option [ngValue]="2">Commercial</option>
                <option [ngValue]="3">Production</option>
                <option [ngValue]="4">Client</option>
              </select>
            </div>
            @if (!editing) {
              <div class="form-group">
                <label>Mot de passe initial</label>
                <input [(ngModel)]="form.mot_de_passe" type="password" class="form-control" />
              </div>
            }
          </div>
          <div class="modal-footer">
            <button class="btn btn-outline" (click)="showModal = false">Annuler</button>
            <button class="btn btn-primary" (click)="save()">Enregistrer</button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .page-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 18px; }
    .page-head h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
    .subtitle { color: var(--text-muted); font-size: 13.5px; }
  `]
})
export class UtilisateursComponent implements OnInit {
  users: any[] = [];
  showModal = false;
  editing: any = null;
  form: any = { nom: '', email: '', phone: '', role_id: 2, mot_de_passe: 'chakira123', active: 1 };

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.api.getUsers().subscribe(u => this.users = u);
  }

  roleBadge(r: string) {
    if (r === 'ADMIN') return 'badge-red';
    if (r === 'COMMERCIAL') return 'badge-blue';
    if (r === 'PRODUCTION') return 'badge-amber';
    return 'badge-green';
  }

  openNew() {
    this.editing = null;
    this.form = { nom: '', email: '', phone: '+216 71 ', role_id: 2, mot_de_passe: 'chakira123', active: 1 };
    this.showModal = true;
  }

  openEdit(u: any) {
    this.editing = u;
    this.form = { ...u };
    this.showModal = true;
  }

  save() {
    const req = this.editing ? this.api.updateUser(this.editing.id, this.form) : this.api.createUser(this.form);
    req.subscribe(() => {
      this.toast.show(this.editing ? 'Utilisateur mis à jour' : 'Utilisateur créé');
      this.showModal = false;
      this.load();
    });
  }

  toggle(u: any) {
    this.api.toggleUser(u.id).subscribe(() => {
      this.toast.show(`Statut modifié pour ${u.nom}`);
      this.load();
    });
  }
}
