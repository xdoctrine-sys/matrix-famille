# Retour arrière — service Element (yulup.fun)

Correctif mobile déployé le 2026-10-19 (commit Git `ea2c58c` et le commit de
documentation qui suit).

## État de référence conservé AVANT le correctif

- Projet Railway : `matrix-famille` (`855d0493-ae4e-4d52-a13b-adf3e2ec3ae8`), environnement `production`.
- Service : `element` (`b686b8c5-6601-4dc7-8cb3-524db736faa0`) — domaine `yulup.fun`.
- Déploiement actif avant correctif : `3cbd637e-986f-41bf-9f90-a7a819c14ea1` (2026-10-13T14:39:30Z).
- Image de ce déploiement : **digest**
  `sha256:8ae40c66ca0abaea366f868911c8f5d8813ed9ff021cc96bb33c05397252fc1a`
  (le tag d'origine était `vectorim/element-web:latest`, qui pointait alors sur
  Element **1.12.31**). Référence immuable = ce **digest** ; ne jamais se fier au
  tag flottant `latest` pour un retour arrière.
- Commit Git de référence (fichiers `element/` avant correctif) : `b186e41`.

## État déployé APRÈS le correctif (pour information)

- Déploiement : `c7b5d012-046a-472e-8c09-985d0e18d321`.
- Image : tag épinglé `vectorim/element-web:v1.12.31` — **digest**
  `sha256:bfc3a2fa1bfcfe1566c5cc85f29fdf1b16e5a1dda09c7ba49c90afa8e173e223`.
- Version servie : `/version` = `1.12.31`.

Ce correctif ne touche PAS : Synapse, base de données, permissions, chiffrement,
accès guest, jetons d'inscription.

## Procédé 1 — Redémarrer le déploiement précédent (recommandé, sans rebuild)

Le CLI ne cible que le dernier déploiement : passer par le tableau de bord.

    Projet matrix-famille -> service element -> Deployments
    -> sélectionner 3cbd637e-986f-41bf-9f90-a7a819c14ea1 -> Redeploy

## Procédé 2 — Revenir au code puis reconstruire

Contexte de construction important : `railway up` utilise la **racine du dépôt
git** comme contexte d'upload (pas le sous-dossier `element/`). Comme le
Dockerfile est `element/Dockerfile`, il faut construire depuis `element/` **en
contexte isolé** (hors work-tree git), sinon le build échoue (aucun Dockerfile à
la racine du dépôt).

    # 1. revenir au code d'avant le correctif
    git revert --no-edit ea2c58c   # annule le correctif (adapter si un commit de doc suit)

    # 2. reconstruire depuis un contexte isole, hors work-tree git
    rm -rf /tmp/element-deploy
    cp -R element /tmp/element-deploy
    cd /tmp/element-deploy
    railway up -p 855d0493-ae4e-4d52-a13b-adf3e2ec3ae8 -e production -s element --detach

Le `Dockerfile` doit rester épinglé sur une version precise (`v1.12.31`), jamais
`latest`.

## Ce que le correctif modifie (service Element uniquement)

- `element/Dockerfile` : épingle `vectorim/element-web:v1.12.31` et injecte les 3 fichiers dans `index.html`.
- `element/promise-with-resolvers.js` : polyfill `Promise.withResolvers` (préserve l'implémentation native).
- `element/mobile-auth.css` : interface mobile plein écran, footer masqué, fournisseur masqué.
- `element/mobile-user-menu.js` : entrée « Se déconnecter » dans le menu du compte (mécanismes natifs).
