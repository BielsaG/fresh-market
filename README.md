<p align="center">
  <img src="public/images/logo.svg" alt="Logo FreshMarket" width="110" height="110">
</p>

<h1 align="center">FreshMarket</h1>

<p align="center">
  <em>Fruits, légumes et épices, frais et livrés chez vous.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white" alt="Angular 22">
  <img src="https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white" alt="TypeScript 6">
  <img src="https://img.shields.io/badge/API-json--server-4C8A43" alt="json-server">
</p>

<p align="center">
  <a href="https://fresh-market-wa4o.onrender.com/"><strong>Voir la démo en ligne</strong></a>
</p>

---

Projet fil rouge Angular (Ynov) : une boutique en ligne de fruits, légumes et épices.
Les données viennent d'une fausse API **json-server** (`db.json`).

## Installation

```bash
git clone https://github.com/BielsaG/fresh-market.git
cd fresh-market
npm install
```

## Lancement

Lancer l'API et le site dans deux terminaux :

```bash
npm run api     # json-server sur http://localhost:3000
npm start       # site Angular sur http://localhost:4200
```

## Identifiants

| Rôle | Email | Mot de passe |
|---|---|---|
| Administrateur | admin@freshmarket.fr | Admin123! |
| Client | camille.martin@mail.fr | Client123! |
| Client | lucas.bernard@mail.fr | Client123! |

Camille a déjà un panier enregistré.

## Fonctionnalités

- **Catalogue** (sans connexion) : cartes produits, fiche détail, recherche, filtres par catégorie, disponibilité et prix, tri par prix, pagination.
- **Authentification** : inscription d'un nouveau client (mot de passe sécurisé et confirmé, email unique), connexion et déconnexion, session gardée après actualisation, menu qui change selon le rôle, routes protégées par des guards.
- **Pages d'erreur** : page 404 pour toute adresse inconnue ; pour toute adresse `/admin…` ouverte sans être administrateur, page 401 pour un visiteur (lien de connexion qui ramène à la page demandée) et page 403 pour un client connecté.
- **Administration** : ajout, modification et suppression des produits (un seul formulaire pour l'ajout et la modification) et des catégories. Résumé du stock (en stock, stock faible, rupture) et filtres : recherche, catégorie, prix, état du stock, tri par prix.
- **Bonus 1, panier** (clients et administrateur) : ajout, suppression, quantités, vider le panier, total calculé.
- **Bonus 2, panier par utilisateur** : enregistré dans `db.json` (`carts`), le client le retrouve après une déconnexion, une nouvelle connexion ou une actualisation.
