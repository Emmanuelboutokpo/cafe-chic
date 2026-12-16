# Contrat d’authentification frontend/backend

## Configuration

Définir `NEXT_PUBLIC_API_URL` avec l’URL de l’API. Lorsqu’elle est définie, la connexion utilise les endpoints backend ci-dessous. Lorsqu’elle est absente, le frontend active les identifiants locaux de démonstration décrits plus bas.

Toutes les requêtes d’authentification incluent les cookies (`credentials: "include"`). Pour une API sur une autre origine, le backend doit autoriser l’origine exacte du frontend avec les credentials et émettre un cookie de session `HttpOnly`, `Secure` en production, avec un attribut `SameSite` adapté au déploiement.

## Endpoints

L’adaptateur API reste en place pour brancher le backend sans réécrire les pages. Les rôles retournés par l’API sont identiques à ceux des comptes de démonstration.

### `POST /api/auth/login`

Requête :

```json
{
  "email": "employe@cafechic.bj",
  "password": "mot-de-passe"
}
```

Réponse `200` :

```json
{
  "user": {
    "id": "user-id",
    "name": "Nom de l’employé",
    "email": "employe@cafechic.bj",
    "role": "admin"
  }
}
```

`role` vaut `admin` ou `server`. Le frontend ne propose pas de choix de rôle : il utilise celui renvoyé par l’API et redirige vers `/admin` ou `/service`. Les clients ne se connectent pas.

### `GET /api/auth/session`

Retourne le même objet `user` que la connexion pour une session valide. Retourner `401` si la session n’existe plus ou n’est pas valide.

### `POST /api/auth/logout`

Invalide la session côté serveur, efface le cookie et répond avec `204 No Content`.

## Données métier

Les données de démonstration sont regroupées dans `data/common.data.ts` et les collections/actions partagées sont exposées par `store/index.ts` avec Zustand. Le store couvre les produits, ingrédients et inventaires journaliers, recettes, dépenses, employés, fournisseurs, achats, tables, commandes, panier et session.

Sans backend métier configuré, le store est en mémoire : un rechargement réinitialise les données métier aux jeux de démonstration. La connexion à une API métier devra remplacer les jeux initiaux et hydrater ces collections; les filtres, formulaires et états d’affichage restent dans les pages.

## Connexion locale temporaire

Les comptes sont définis dans `data/auth.data.ts` :

| Rôle | E-mail | Mot de passe |
| --- | --- | --- |
| Admin | `admin@cafechic.bj` | `admin123` |
| Service | `service@cafechic.bj` | `service123` |

Ce mode est destiné uniquement au développement. Les identifiants et la vérification s’exécutent côté client; ils ne constituent pas une protection de sécurité. Configurez `NEXT_PUBLIC_API_URL` et implémentez l’authentification backend avant la production.
