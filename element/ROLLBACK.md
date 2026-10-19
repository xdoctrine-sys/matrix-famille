# Retour arrière — service Element (yulup.fun)

Correctif mobile déployé le 2026-10-19 (voir le commit Git correspondant).

## État de référence conservé AVANT le correctif

- Projet Railway : `matrix-famille` (`855d0493-ae4e-4d52-a13b-adf3e2ec3ae8`), environnement `production`.
- Service : `element` (`b686b8c5-6601-4dc7-8cb3-524db736faa0`) — domaine `yulup.fun`.
- Déploiement actif avant correctif : `3cbd637e-986f-41bf-9f90-a7a819c14ea1` (2026-10-13T14:39:30Z).
- Image : `vectorim/element-web:latest` (équivalent observé : v1.12.31).
- Digest image : `sha256:8ae40c66ca0abaea366f868911c8f5d8813ed9ff021cc96bb33c05397252fc1a`.
- Commit Git de référence (fichiers `element/` avant correctif) : `b186e41`.

Ce correctif ne touche PAS : Synapse, base de données, permissions, chiffrement, accès guest, jetons d'inscription.

## Procédé 1 — Redémarrer le déploiement précédent (sans rebuild)

Via le tableau de bord Railway (le CLI ne cible que le dernier déploiement) :

    Projet matrix-famille -> service element -> Deployments
    -> sélectionner 3cbd637e-986f-41bf-9f90-a7a819c14ea1 -> Redeploy

## Procédé 2 — Revenir au code puis redéployer

    cd <repo>
    git revert --no-edit <commit_du_correctif>
    railway up element --service element --detach

## Ce que le correctif modifie (service Element uniquement)

- `element/Dockerfile` : épingle `vectorim/element-web:v1.12.31` et injecte les 3 fichiers dans `index.html`.
- `element/promise-with-resolvers.js` : polyfill `Promise.withResolvers` (préserve l'implémentation native).
- `element/mobile-auth.css` : interface mobile plein écran, footer masqué, fournisseur masqué.
- `element/mobile-user-menu.js` : entrée « Se déconnecter » dans le menu du compte (mécanismes natifs).
