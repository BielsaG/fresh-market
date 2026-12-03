# FreshMarket

Projet fil rouge Angular (Ynov) : une boutique en ligne de fruits, légumes et épices.
Les données viennent d'une fausse API **json-server** (`db.json`).

Démo en ligne : https://fresh-market-wa4o.onrender.com/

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
- **Administration** : ajout, modification et suppression des produits (un seul formulaire pour l'ajout et la modification) et des catégories. Résumé du stock (en stock, stock faible, rupture) et filtres : recherche, catégorie, prix, état du stock, tri par prix.
- **Bonus 1, panier** (clients et administrateur) : ajout, suppression, quantités, vider le panier, total calculé.
- **Bonus 2, panier par utilisateur** : enregistré dans `db.json` (`carts`), le client le retrouve après une déconnexion, une nouvelle connexion ou une actualisation.

## Organisation

```
src/app/
├── components/   composants réutilisables (carte produit, filtres, formulaires, header…)
├── pages/        une page par route (catalogue, détail, panier, connexion, admin)
├── services/     appels à l'API et état partagé (auth, panier)
├── guards/       adminGuard, guestGuard
├── validators/   validateurs de formulaire (mot de passe)
└── models/       interfaces TypeScript
src/styles.css    charte graphique et styles communs
```

## Tests

```bash
npm test
```
