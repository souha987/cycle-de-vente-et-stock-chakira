const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const db = require('./config/db');

const app = express();
app.use(cors());
app.use(express.json());

const ROLE_MAP = {
  1: 'ADMIN',
  2: 'COMMERCIAL',
  3: 'PRODUCTION',
  4: 'CLIENT'
};

function parseJsonSafe(raw, fallback = []) {
  if (!raw) return fallback;
  if (typeof raw !== 'string') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

app.get('/', (req, res) => {
  res.json({ status: 'ok', message: 'API Chakira Câbles - Cycle de Vente & Stock' });
});

// ==================== AUTHENTIFICATION ====================
app.post('/api/login', async (req, res) => {
  try {
    const { email, mot_de_passe } = req.body;
    if (!email || !mot_de_passe) {
      return res.status(400).json({ error: 'Email et mot de passe requis' });
    }

    const cleanEmail = email.trim();
    const cleanPassword = mot_de_passe.trim();

    const [rows] = await db.query(
      'SELECT id, nom, email, mot_de_passe, role_id, phone, active, created_at FROM utilisateur WHERE email = ? AND active = 1',
      [cleanEmail]
    );

    if (rows.length === 0) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    const user = rows[0];
    let isValid = false;

    if (user.mot_de_passe && (user.mot_de_passe.startsWith('$2a$') || user.mot_de_passe.startsWith('$2b$'))) {
      isValid = await bcrypt.compare(cleanPassword, user.mot_de_passe);
    } else {
      isValid = cleanPassword === user.mot_de_passe;
    }

    if (!isValid) {
      return res.status(401).json({ error: 'Email ou mot de passe incorrect' });
    }

    res.json({
      id: user.id,
      nom: user.nom,
      email: user.email,
      role_id: user.role_id,
      role: ROLE_MAP[user.role_id] || 'CLIENT',
      phone: user.phone,
      active: user.active
    });
  } catch (err) {
    console.error('Erreur login:', err);
    res.status(500).json({ error: 'Erreur interne du serveur' });
  }
});

// ==================== DASHBOARD STATS ====================
app.get('/api/dashboard/stats', async (req, res) => {
  try {
    const [cables] = await db.query('SELECT * FROM cable ORDER BY id ASC');
    const [demandes] = await db.query('SELECT * FROM demande ORDER BY date_soumission DESC');
    const [devis] = await db.query('SELECT * FROM devis ORDER BY date_creation DESC');
    const [commandes] = await db.query('SELECT * FROM commande ORDER BY date_commande DESC');
    const [rapports] = await db.query('SELECT * FROM rapport ORDER BY id ASC');
    const [users] = await db.query('SELECT id, role_id, active FROM utilisateur');

    const totalStock = cables.reduce((s, c) => s + Number(c.stock || 0), 0);
    const totalReserved = cables.reduce((s, c) => s + Number(c.reservedStock || 0), 0);
    const lowStockCables = cables.filter(c => (Number(c.stock) - Number(c.reservedStock)) <= 120);

    const catMap = {};
    for (const c of cables) {
      const cat = c.categorie || 'Autre';
      if (!catMap[cat]) catMap[cat] = { categorie: cat, stock: 0, reserved: 0, count: 0 };
      catMap[cat].stock += Number(c.stock || 0);
      catMap[cat].reserved += Number(c.reservedStock || 0);
      catMap[cat].count += 1;
    }

    const totalRevenue = commandes.reduce((s, cmd) => s + Number(cmd.totalAmount || 0), 0);
    const totalDevisAmount = devis.reduce((s, d) => s + Number(d.totalAmount || 0), 0);

    res.json({
      kpis: {
        totalCables: cables.length,
        totalStock,
        totalReserved,
        availableStock: totalStock - totalReserved,
        lowStockCount: lowStockCables.length,
        totalDemandes: demandes.length,
        demandesEnAttente: demandes.filter(d => d.status === 'en attente').length,
        demandesEnCours: demandes.filter(d => d.status === 'en cours').length,
        demandesTerminees: demandes.filter(d => d.status === 'terminée').length,
        totalDevis: devis.length,
        devisPending: devis.filter(d => d.status === 'pending').length,
        devisAccepted: devis.filter(d => d.status === 'accepted').length,
        devisRejected: devis.filter(d => d.status === 'rejected').length,
        totalDevisAmount,
        totalCommandes: commandes.length,
        commandesEnAttente: commandes.filter(c => c.status === 'en attente').length,
        commandesEnProduction: commandes.filter(c => c.status === 'en production').length,
        commandesConfirmees: commandes.filter(c => c.status === 'confirmée').length,
        commandesLivrees: commandes.filter(c => c.status === 'livrée').length,
        totalRevenue,
        totalUsers: users.length,
        activeUsers: users.filter(u => u.active === 1).length
      },
      stockByCategory: Object.values(catMap),
      lowStockCables,
      monthlyProduction: rapports
    });
  } catch (err) {
    console.error('Erreur dashboard stats:', err);
    res.status(500).json({ error: 'Erreur chargement statistiques' });
  }
});

// ==================== CÂBLES & STOCK ====================
app.get('/api/cables', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM cable ORDER BY id ASC');
    res.json(rows.map(c => ({
      ...c,
      prixUnitaire: Number(c.prixUnitaire),
      availableStock: Number(c.stock) - Number(c.reservedStock)
    })));
  } catch (err) {
    console.error('Erreur GET cables:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/cables', async (req, res) => {
  try {
    const { nom, reference, description, prixUnitaire, categorie, disponible = 1, stock = 0, reservedStock = 0 } = req.body;
    if (!nom || !reference || prixUnitaire === undefined) {
      return res.status(400).json({ error: 'Nom, référence et prix unitaire requis' });
    }
    const [result] = await db.query(
      'INSERT INTO cable (nom, reference, description, prixUnitaire, categorie, disponible, stock, reservedStock) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [nom, reference, description || '', Number(prixUnitaire), categorie || 'Général', disponible ? 1 : 0, Number(stock), Number(reservedStock)]
    );
    res.status(201).json({ id: result.insertId, message: 'Câble ajouté au catalogue' });
  } catch (err) {
    console.error('Erreur POST cable:', err);
    res.status(500).json({ error: 'Erreur ajout câble' });
  }
});

app.put('/api/cables/:id', async (req, res) => {
  try {
    const { nom, reference, description, prixUnitaire, categorie, disponible, stock, reservedStock } = req.body;
    await db.query(
      'UPDATE cable SET nom=?, reference=?, description=?, prixUnitaire=?, categorie=?, disponible=?, stock=?, reservedStock=? WHERE id=?',
      [nom, reference, description || '', Number(prixUnitaire), categorie, disponible ? 1 : 0, Number(stock), Number(reservedStock), req.params.id]
    );
    res.json({ message: 'Câble mis à jour' });
  } catch (err) {
    console.error('Erreur PUT cable:', err);
    res.status(500).json({ error: 'Erreur mise à jour câble' });
  }
});

app.patch('/api/cables/:id/stock', async (req, res) => {
  try {
    const { stock, reservedStock } = req.body;
    await db.query(
      'UPDATE cable SET stock=?, reservedStock=?, disponible=? WHERE id=?',
      [Number(stock), Number(reservedStock), Number(stock) > 0 ? 1 : 0, req.params.id]
    );
    res.json({ message: 'Stock mis à jour' });
  } catch (err) {
    console.error('Erreur PATCH stock:', err);
    res.status(500).json({ error: 'Erreur mise à jour stock' });
  }
});

app.delete('/api/cables/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM cable WHERE id = ?', [req.params.id]);
    res.json({ message: 'Câble supprimé' });
  } catch (err) {
    console.error('Erreur DELETE cable:', err);
    res.status(500).json({ error: 'Erreur suppression câble' });
  }
});

// ==================== DEMANDES ====================
app.get('/api/demandes', async (req, res) => {
  try {
    const { client_id, status } = req.query;
    let sql = 'SELECT * FROM demande WHERE 1=1';
    const params = [];
    if (client_id) {
      sql += ' AND client_id = ?';
      params.push(client_id);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    sql += ' ORDER BY date_soumission DESC, id DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows);
  } catch (err) {
    console.error('Erreur GET demandes:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/demande', async (req, res) => {
  try {
    const { client_id, client_email, clientName, description } = req.body;
    if (!client_id || !description) {
      return res.status(400).json({ error: 'Client et description requis' });
    }
    const [result] = await db.query(
      'INSERT INTO demande (client_id, client_email, clientName, description, status) VALUES (?, ?, ?, ?, ?)',
      [client_id, client_email || '', clientName || 'Client', description, 'en attente']
    );
    res.status(201).json({ id: result.insertId, message: 'Demande soumise avec succès' });
  } catch (err) {
    console.error('Erreur POST demande:', err);
    res.status(500).json({ error: 'Erreur création demande' });
  }
});

app.patch('/api/demande/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    await db.query('UPDATE demande SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Statut demande mis à jour' });
  } catch (err) {
    console.error('Erreur PATCH demande:', err);
    res.status(500).json({ error: 'Erreur mise à jour demande' });
  }
});

// ==================== DEVIS ====================
app.get('/api/devis', async (req, res) => {
  try {
    const { client_id } = req.query;
    let sql = 'SELECT * FROM devis';
    const params = [];
    if (client_id) {
      sql += ' WHERE client_id = ?';
      params.push(client_id);
    }
    sql += ' ORDER BY date_creation DESC, id DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows.map(d => ({
      ...d,
      totalAmount: Number(d.totalAmount),
      items: parseJsonSafe(d.items, [])
    })));
  } catch (err) {
    console.error('Erreur GET devis:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/devis', async (req, res) => {
  try {
    const { client_id, client_email, clientName, items, demande_id } = req.body;
    if (!client_id || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Client et lignes de devis requis' });
    }
    const totalAmount = items.reduce((s, it) => s + Number(it.quantity) * Number(it.unitPrice), 0);
    const [result] = await db.query(
      'INSERT INTO devis (client_id, client_email, clientName, status, totalAmount, items) VALUES (?, ?, ?, ?, ?, ?)',
      [client_id, client_email || '', clientName || 'Client', 'pending', totalAmount, JSON.stringify(items)]
    );
    if (demande_id) {
      await db.query('UPDATE demande SET status = ? WHERE id = ?', ['en cours', demande_id]);
    }
    res.status(201).json({ id: result.insertId, totalAmount, message: 'Devis créé avec succès' });
  } catch (err) {
    console.error('Erreur POST devis:', err);
    res.status(500).json({ error: 'Erreur création devis' });
  }
});

app.put('/api/devis/:id', async (req, res) => {
  try {
    const { items, status } = req.body;
    const totalAmount = Array.isArray(items)
      ? items.reduce((s, it) => s + Number(it.quantity) * Number(it.unitPrice), 0)
      : undefined;
    if (totalAmount !== undefined) {
      await db.query(
        'UPDATE devis SET items = ?, totalAmount = ?, status = COALESCE(?, status) WHERE id = ?',
        [JSON.stringify(items), totalAmount, status || null, req.params.id]
      );
    } else if (status) {
      await db.query('UPDATE devis SET status = ? WHERE id = ?', [status, req.params.id]);
    }
    res.json({ message: 'Devis mis à jour' });
  } catch (err) {
    console.error('Erreur PUT devis:', err);
    res.status(500).json({ error: 'Erreur mise à jour devis' });
  }
});

app.patch('/api/devis/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    await db.query('UPDATE devis SET status = ? WHERE id = ?', [status, req.params.id]);
    res.json({ message: 'Statut devis mis à jour' });
  } catch (err) {
    console.error('Erreur PATCH devis status:', err);
    res.status(500).json({ error: 'Erreur mise à jour statut devis' });
  }
});

// ==================== COMMANDES & PRODUCTION ====================
app.get('/api/commandes', async (req, res) => {
  try {
    const { client_id, status } = req.query;
    let sql = 'SELECT * FROM commande WHERE 1=1';
    const params = [];
    if (client_id) {
      sql += ' AND client_id = ?';
      params.push(client_id);
    }
    if (status) {
      sql += ' AND status = ?';
      params.push(status);
    }
    sql += ' ORDER BY date_commande DESC, id DESC';
    const [rows] = await db.query(sql, params);
    res.json(rows.map(cmd => ({
      ...cmd,
      totalAmount: Number(cmd.totalAmount),
      items: parseJsonSafe(cmd.items, [])
    })));
  } catch (err) {
    console.error('Erreur GET commandes:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/commande', async (req, res) => {
  try {
    const { devis_id } = req.body;
    if (!devis_id) {
      return res.status(400).json({ error: 'devis_id requis' });
    }
    const [devisRows] = await db.query('SELECT * FROM devis WHERE id = ?', [devis_id]);
    if (devisRows.length === 0) {
      return res.status(404).json({ error: 'Devis introuvable' });
    }
    const devis = devisRows[0];
    const items = parseJsonSafe(devis.items, []).map(it => ({
      ...it,
      produced: 0
    }));

    // Accepter le devis s'il était en attente
    await db.query('UPDATE devis SET status = ? WHERE id = ?', ['accepted', devis_id]);

    // Réserver le stock pour chaque produit
    for (const item of items) {
      if (item.productId) {
        await db.query(
          'UPDATE cable SET reservedStock = reservedStock + ? WHERE id = ?',
          [Number(item.quantity || 0), item.productId]
        );
      }
    }

    const [result] = await db.query(
      'INSERT INTO commande (client_id, client_email, clientName, devis_id, status, totalAmount, items) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [devis.client_id, devis.client_email, devis.clientName, devis_id, 'en attente', devis.totalAmount, JSON.stringify(items)]
    );

    res.status(201).json({ id: result.insertId, message: 'Commande créée et stock réservé' });
  } catch (err) {
    console.error('Erreur POST commande:', err);
    res.status(500).json({ error: 'Erreur création commande' });
  }
});

app.patch('/api/commande/:id/production', async (req, res) => {
  try {
    const { items, status } = req.body;
    const [existingRows] = await db.query('SELECT * FROM commande WHERE id = ?', [req.params.id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Commande introuvable' });
    }
    const prevCmd = existingRows[0];
    const prevStatus = prevCmd.status;

    await db.query(
      'UPDATE commande SET items = ?, status = ? WHERE id = ?',
      [JSON.stringify(items), status, req.params.id]
    );

    // Si la commande passe à 'livrée', déduire du stock et libérer la réservation
    if (status === 'livrée' && prevStatus !== 'livrée') {
      for (const item of items) {
        if (item.productId) {
          const qty = Number(item.quantity || 0);
          await db.query(
            'UPDATE cable SET stock = GREATEST(0, stock - ?), reservedStock = GREATEST(0, reservedStock - ?) WHERE id = ?',
            [qty, qty, item.productId]
          );
        }
      }
    }

    res.json({ message: 'Production mise à jour' });
  } catch (err) {
    console.error('Erreur PATCH production:', err);
    res.status(500).json({ error: 'Erreur mise à jour production' });
  }
});

// ==================== UTILISATEURS (ADMIN) ====================
app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, nom, email, role_id, phone, active, created_at FROM utilisateur ORDER BY id ASC'
    );
    res.json(rows.map(u => ({
      ...u,
      role: ROLE_MAP[u.role_id] || 'CLIENT'
    })));
  } catch (err) {
    console.error('Erreur GET users:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/users', async (req, res) => {
  try {
    const { nom, email, mot_de_passe = 'chakira123', role_id = 4, phone = '' } = req.body;
    if (!nom || !email) {
      return res.status(400).json({ error: 'Nom et email requis' });
    }
    const [result] = await db.query(
      'INSERT INTO utilisateur (nom, email, mot_de_passe, role_id, phone, active) VALUES (?, ?, ?, ?, ?, 1)',
      [nom, email.trim(), mot_de_passe, Number(role_id), phone]
    );
    res.status(201).json({ id: result.insertId, message: 'Utilisateur créé' });
  } catch (err) {
    console.error('Erreur POST user:', err);
    res.status(500).json({ error: 'Erreur création utilisateur' });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { nom, email, role_id, phone, active } = req.body;
    await db.query(
      'UPDATE utilisateur SET nom=?, email=?, role_id=?, phone=?, active=? WHERE id=?',
      [nom, email, Number(role_id), phone || '', active ? 1 : 0, req.params.id]
    );
    res.json({ message: 'Utilisateur mis à jour' });
  } catch (err) {
    console.error('Erreur PUT user:', err);
    res.status(500).json({ error: 'Erreur mise à jour utilisateur' });
  }
});

app.patch('/api/users/:id/toggle', async (req, res) => {
  try {
    await db.query('UPDATE utilisateur SET active = IF(active = 1, 0, 1) WHERE id = ?', [req.params.id]);
    res.json({ message: 'Statut utilisateur modifié' });
  } catch (err) {
    console.error('Erreur toggle user:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

// ==================== RAPPORTS ====================
app.get('/api/rapports', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM rapport ORDER BY id DESC');
    res.json(rows);
  } catch (err) {
    console.error('Erreur GET rapports:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.post('/api/rapports/generate', async (req, res) => {
  try {
    const { title, period } = req.body;
    const [commandes] = await db.query('SELECT * FROM commande');
    let totalProduced = 0;
    for (const cmd of commandes) {
      const items = parseJsonSafe(cmd.items, []);
      totalProduced += items.reduce((s, it) => s + Number(it.produced || 0), 0);
    }
    const totalOrders = commandes.length;
    const completedOrders = commandes.filter(c => c.status === 'livrée' || c.status === 'confirmée').length;

    const [result] = await db.query(
      'INSERT INTO rapport (title, period, totalProduced, totalOrders, completedOrders) VALUES (?, ?, ?, ?, ?)',
      [title || `Rapport Instantané - ${new Date().toLocaleDateString('fr-FR')}`, period || 'Décembre 2026', totalProduced, totalOrders, completedOrders]
    );
    res.status(201).json({ id: result.insertId, message: 'Rapport généré avec succès' });
  } catch (err) {
    console.error('Erreur POST rapport:', err);
    res.status(500).json({ error: 'Erreur génération rapport' });
  }
});

// ==================== PARAMÈTRES ====================
app.get('/api/parametres', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM parametres LIMIT 1');
    res.json(rows[0] || {});
  } catch (err) {
    console.error('Erreur GET parametres:', err);
    res.status(500).json({ error: 'Erreur serveur' });
  }
});

app.put('/api/parametres', async (req, res) => {
  try {
    const { companyName, emailContact, address, phone, currency, timezone } = req.body;
    await db.query(
      'UPDATE parametres SET companyName=?, emailContact=?, address=?, phone=?, currency=?, timezone=? WHERE id=1',
      [companyName, emailContact, address, phone, currency, timezone]
    );
    res.json({ message: 'Paramètres enregistrés' });
  } catch (err) {
    console.error('Erreur PUT parametres:', err);
    res.status(500).json({ error: 'Erreur sauvegarde paramètres' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Serveur Chakira API démarré sur http://localhost:${PORT}`);
});
