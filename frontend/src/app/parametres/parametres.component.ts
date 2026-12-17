import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../services/api.service';
import { ToastService } from '../services/toast.service';

@Component({
  selector: 'app-parametres',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-head">
      <div>
        <h1>Paramètres de l'Entreprise</h1>
        <p class="subtitle">Configuration générale de la plateforme Chakira Câbles</p>
      </div>
    </div>

    <div class="card" style="max-width: 680px;">
      <div class="form-group">
        <label>Nom de l'entreprise</label>
        <input [(ngModel)]="form.companyName" class="form-control" />
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Email de contact</label>
          <input [(ngModel)]="form.emailContact" class="form-control" />
        </div>
        <div class="form-group">
          <label>Téléphone</label>
          <input [(ngModel)]="form.phone" class="form-control" />
        </div>
      </div>
      <div class="form-group">
        <label>Adresse du site industriel</label>
        <input [(ngModel)]="form.address" class="form-control" />
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>Devise</label>
          <select [(ngModel)]="form.currency" class="form-control">
            <option value="TND">TND (Dinar Tunisien)</option>
            <option value="EUR">EUR (Euro)</option>
            <option value="USD">USD (Dollar)</option>
          </select>
        </div>
        <div class="form-group">
          <label>Fuseau horaire</label>
          <input [(ngModel)]="form.timezone" class="form-control" />
        </div>
      </div>
      <div style="margin-top: 14px;">
        <button (click)="save()" class="btn btn-primary">Enregistrer les paramètres</button>
      </div>
    </div>
  `,
  styles: [`
    .page-head { margin-bottom: 18px; }
    .page-head h1 { font-size: 22px; font-weight: 700; letter-spacing: -0.02em; }
    .subtitle { color: var(--text-muted); font-size: 13.5px; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
  `]
})
export class ParametresComponent implements OnInit {
  form: any = { companyName: '', emailContact: '', address: '', phone: '', currency: 'TND', timezone: 'Africa/Tunis' };

  constructor(private api: ApiService, private toast: ToastService) {}

  ngOnInit() {
    this.api.getParametres().subscribe(p => { if (p) this.form = p; });
  }

  save() {
    this.api.updateParametres(this.form).subscribe(() => {
      this.toast.show('Paramètres enregistrés avec succès');
    });
  }
}
