import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private baseUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  getDashboardStats(): Observable<any> {
    return this.http.get(`${this.baseUrl}/dashboard/stats`);
  }

  // Câbles & Stock
  getCables(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/cables`);
  }
  createCable(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/cables`, data);
  }
  updateCable(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/cables/${id}`, data);
  }
  updateStock(id: number, data: { stock: number; reservedStock: number }): Observable<any> {
    return this.http.patch(`${this.baseUrl}/cables/${id}/stock`, data);
  }
  deleteCable(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/cables/${id}`);
  }

  // Demandes
  getDemandes(clientId?: number): Observable<any[]> {
    const q = clientId ? `?client_id=${clientId}` : '';
    return this.http.get<any[]>(`${this.baseUrl}/demandes${q}`);
  }
  createDemande(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/demande`, data);
  }
  updateDemandeStatus(id: number, status: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/demande/${id}/status`, { status });
  }

  // Devis
  getDevis(clientId?: number): Observable<any[]> {
    const q = clientId ? `?client_id=${clientId}` : '';
    return this.http.get<any[]>(`${this.baseUrl}/devis${q}`);
  }
  createDevis(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/devis`, data);
  }
  updateDevis(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/devis/${id}`, data);
  }
  updateDevisStatus(id: number, status: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/devis/${id}/status`, { status });
  }

  // Commandes & Production
  getCommandes(clientId?: number): Observable<any[]> {
    const q = clientId ? `?client_id=${clientId}` : '';
    return this.http.get<any[]>(`${this.baseUrl}/commandes${q}`);
  }
  createCommandeFromDevis(devis_id: number): Observable<any> {
    return this.http.post(`${this.baseUrl}/commande`, { devis_id });
  }
  updateCommandeProduction(id: number, items: any[], status: string): Observable<any> {
    return this.http.patch(`${this.baseUrl}/commande/${id}/production`, { items, status });
  }

  // Utilisateurs
  getUsers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/users`);
  }
  createUser(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/users`, data);
  }
  updateUser(id: number, data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/users/${id}`, data);
  }
  toggleUser(id: number): Observable<any> {
    return this.http.patch(`${this.baseUrl}/users/${id}/toggle`, {});
  }

  // Rapports
  getRapports(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/rapports`);
  }
  generateRapport(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/rapports/generate`, data);
  }

  // Paramètres
  getParametres(): Observable<any> {
    return this.http.get(`${this.baseUrl}/parametres`);
  }
  updateParametres(data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/parametres`, data);
  }
}
