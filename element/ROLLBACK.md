# Retour arrière — service Element (yulup.fun)

Deux correctifs mobiles se sont succédé sur ce service (octobre 2026).

- Correctif 2 (dernier) : plus de redirection automatique de la racine mobile
  vers `/mobile_guide/` — commit `d17654d`.
- Correctif 1 : compatibilité navigateur Huawei (`Promise.withResolvers`) +
  interface mobile — commit `ea2c58c` (+ commit de documentation).

Service concerné dans les deux cas : `element` uniquement. Ni Synapse, ni la
base de données, ni les permissions, ni le chiffrement ne sont modifiés.

---

## Correctif 2 — ouverture de la racine sur mobile (2026-10-19)

### Problème

Sur mobile, `https://yulup.fun/` (racine, sans `#/...`) redirigeait
automatiquement vers `/mobile_guide/`. Le bundle Element 1.12.31 redirige au
démarrage, AVANT toute authentification, toute URL sans `threepid` ni
`location`, sauf si `sessionStorage.skip_mobile_redirect === "true"`.

Deuxième défaut, distinct, découvert au même moment : `/mobile_guide` (sans
slash final) renvoyait un `301` vers `http://<hote>:8080/mobile_guide/`. Le
port interne `8080` n'étant pas exposé, la navigation échouait en
`ERR_CONNECTION_TIMED_OUT`.

### Correctif

- `element/mobile-skip-redirect.js` (nouveau) : pose
  `sessionStorage.skip_mobile_redirect = "true"` AVANT le bundle. C'est le
  mécanisme natif d'Element, déjà utilisé par le bouton « desktop site » de
  `/mobile_guide/` (`mobileguide.js`).
- `element/Dockerfile` : `COPY` du script + injection dans `<head>` en tête des
  scripts injectés (donc avant `bundles/<hash>/bundle.js`, `checkBrowserFeatures`
  et le polyfill).
- `element/Dockerfile` : `absolute_redirect off;` dans le bloc `server` nginx
  (injecté avec le bloc `.well-known`). Derrière le proxy Railway, le redirect
  implicite de répertoire de nginx émettait sinon `http://<hote>:8080/<dir>/` ;
  en relatif, il devient `Location: /mobile_guide/` (même origine, https).

Ce correctif ne touche PAS : Synapse, base de données, permissions, chiffrement,
accès guest, jetons d'inscription, ni le polyfill / l'interface mobile du
correctif 1 (conservés intacts).

### État de référence conservé AVANT le correctif 2

- Projet Railway : `matrix-famille` (`855d0493-ae4e-4d52-a13b-adf3e2ec3ae8`),
  environnement `production`.
- Service : `element` (`b686b8c5-6601-4dc7-8cb3-524db736faa0`) — domaine
  `yulup.fun`.
- Déploiement actif avant ce correctif, à redéployer pour revenir en arrière :
  `c7b5d012-046a-472e-8c09-985d0e18d321`.
- Image de ce déploiement : tag épinglé `vectorim/element-web:v1.12.31` —
  **digest** `sha256:bfc3a2fa1bfcfe1566c5cc85f29fdf1b16e5a1dda09c7ba49c90afa8e173e223`.
- Commit Git de référence (fichiers `element/` avant le correctif 2) : `ea2c58c`.

### Procédés de retour arrière

Procédé 1 — redémarrer le déploiement précédent (recommandé, sans rebuild).
Le CLI ne cible que le dernier déploiement : passer par le tableau de bord.

    Projet matrix-famille -> service element -> Deployments
    -> sélectionner c7b5d012-046a-472e-8c09-985d0e18d321 -> Redeploy

Procédé 2 — revenir au code puis reconstruire.

    # 1. annuler le correctif 2
    git revert --no-edit d17654d

    # 2. reconstruire depuis un contexte isole, hors work-tree git
    rm -rf /tmp/element-deploy
    cp -R element /tmp/element-deploy
    cd /tmp/element-deploy
    railway up -p 855d0493-ae4e-4d52-a13b-adf3e2ec3ae8 -e production -s element --detach

Contexte de construction important : `railway up` utilise la **racine du dépôt
git** comme contexte d'upload (pas le sous-dossier `element/`). Comme le
Dockerfile est `element/Dockerfile`, il faut construire depuis `element/` **en
contexte isolé** (hors work-tree git), sinon le build échoue (aucun Dockerfile à
la racine du dépôt).

Le `Dockerfile` doit rester épinglé sur une version précise (`v1.12.31`), jamais
`latest`.

---

## Correctif 1 — compatibilité navigateur Huawei + interface mobile (2026-10-19)

Commit Git : `ea2c58c` (+ commit de documentation qui suit).

### État de référence conservé AVANT le correctif 1

- Service : `element` (`b686b8c5-6601-4dc7-8cb3-524db736faa0`) — domaine
  `yulup.fun`.
- Déploiement actif avant correctif : `3cbd637e-986f-41bf-9f90-a7a819c14ea1`
  (2026-10-13T14:39:30Z).
- Image de ce déploiement : **digest**
  `sha256:8ae40c66ca0abaea366f868911c8f5d8813ed9ff021cc96bb33c05397252fc1a`
  (le tag d'origine était `vectorim/element-web:latest`, qui pointait alors sur
  Element **1.12.31**). Référence immuable = ce **digest** ; ne jamais se fier au
  tag flottant `latest` pour un retour arrière.
- Commit Git de référence (fichiers `element/` avant correctif) : `b186e41`.

### État déployé APRÈS le correctif 1

- Déploiement : `c7b5d012-046a-472e-8c09-985d0e18d321`.
- Image : tag épinglé `vectorim/element-web:v1.12.31` — **digest**
  `sha256:bfc3a2fa1bfcfe1566c5cc85f29fdf1b16e5a1dda09c7ba49c90afa8e173e223`.
- Version servie : `/version` = `1.12.31`.

### Procédé 1 — Redémarrer le déploiement précédent (recommandé, sans rebuild)

    Projet matrix-famille -> service element -> Deployments
    -> sélectionner 3cbd637e-986f-41bf-9f90-a7a819c14ea1 -> Redeploy

### Procédé 2 — Revenir au code puis reconstruire

    # 1. revenir au code d'avant le correctif
    git revert --no-edit ea2c58c

    # 2. reconstruire depuis un contexte isole, hors work-tree git
    rm -rf /tmp/element-deploy
    cp -R element /tmp/element-deploy
    cd /tmp/element-deploy
    railway up -p 855d0493-ae4e-4d52-a13b-adf3e2ec3ae8 -e production -s element --detach

### Ce que le correctif 1 modifie (service Element uniquement)

- `element/Dockerfile` : épingle `vectorim/element-web:v1.12.31` et injecte les
  fichiers ci-dessous dans `index.html`.
- `element/promise-with-resolvers.js` : polyfill `Promise.withResolvers`
  (préserve l'implémentation native quand elle existe).
- `element/mobile-auth.css` : interface mobile plein écran, footer masqué,
  fournisseur masqué.
- `element/mobile-user-menu.js` : entrée « Se déconnecter » dans le menu du
  compte (mécanismes natifs).
