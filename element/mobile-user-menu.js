/*
 * yulup.fun et preproduction (correctif valide sur element-test).
 *
 * Ajoute une entree "Se deconnecter" dans le menu du compte en reutilisant les
 * mecanismes NATIFS d'Element 1.12.31 :
 *
 *   1. le composant natif `QuestionDialog` (recupere depuis le bundle) pour la
 *      confirmation, avec les chaines i18n natives d'Element ;
 *   2. l'action native `{ action: "logout" }` : c'est exactement ce que fait le
 *      bouton "Se deconnecter" des parametres du compte. Elle declenche
 *      `Lifecycle.logout()`, qui invalide le jeton aupres du homeserver puis
 *      laisse Element nettoyer lui-meme son stockage (aucun effacement manuel,
 *      aucune cle supprimee a la main).
 *
 * Le composant natif `LogoutDialog` n'est PAS expose comme module separable par
 * le bundle 1.12.31 (il est concatene dans le chunk de l'application) : sa
 * confirmation standard est donc reconstruite avec le meme composant natif et
 * les memes chaines i18n.
 *
 * Aucune modification du chiffrement, de la verification d'identite, des
 * permissions, de l'acces guest, des jetons d'inscription ni de Synapse.
 *
 * Syntaxe volontairement ES5 (compatible vieux moteurs, comme le reste des
 * fichiers de preproduction).
 */
(function () {
    "use strict";

    var ENTRY_ATTR = "data-cp-signout-entry";
    var LABEL = "Se déconnecter";

    /* Icone "sign-out" officielle de @vector-im/compound-design-tokens (v10.2.1),
     * telle qu'utilisee par le bouton natif des parametres du compte. */
    var SIGN_OUT_ICON_D =
        "M9 12.031q0-.424.288-.712A.97.97 0 0 1 10 11.03h7.15l-1.875-1.875a.96.96 0 0 1-.3-.7q0-.4.325-.725a.93.93 0 0 1 .712-.287.98.98 0 0 1 .688.287l3.6 3.6q.15.15.212.325.063.175.063.375 0 .201-.062.375a.9.9 0 0 1-.213.325l-3.6 3.6q-.3.3-.712.288a.98.98 0 0 1-.688-.288 1.02 1.02 0 0 1-.312-.712.93.93 0 0 1 .287-.713l1.875-1.875H10a.97.97 0 0 1-.712-.287A.97.97 0 0 1 9 12.03m-6-7q0-.824.588-1.412A1.93 1.93 0 0 1 5 3.03h6q.424 0 .713.288.287.287.287.712t-.287.713A.97.97 0 0 1 11 5.03H5v14h6q.424 0 .713.288.287.287.287.712t-.287.713a.97.97 0 0 1-.713.287H5q-.824 0-1.412-.587A1.93 1.93 0 0 1 3 19.03z";

    /* ------------------------------------------------------------------ */
    /* Acces au runtime webpack d'Element (lecture seule)                  */
    /* ------------------------------------------------------------------ */

    var cachedRequire;
    var requireResolved = false;

    function getRequire() {
        if (requireResolved) return cachedRequire;
        requireResolved = true;
        cachedRequire = null;
        try {
            var req = null;
            var chunk = window.webpackChunkelement_web;
            if (!chunk || typeof chunk.push !== "function") return null;
            chunk.push([
                ["cp-signout-" + String(Math.random()).slice(2)],
                {},
                function (r) {
                    req = r;
                },
            ]);
            if (req && typeof req === "function") cachedRequire = req;
        } catch (e) {
            cachedRequire = null;
        }
        return cachedRequire;
    }

    function loadModule(id) {
        var req = getRequire();
        if (!req) return null;
        try {
            return req(id);
        } catch (e) {
            return null;
        }
    }

    function firstFunction(mod) {
        if (!mod) return null;
        if (typeof mod.default === "function") return mod.default;
        var keys = Object.keys(mod);
        for (var i = 0; i < keys.length; i++) {
            if (typeof mod[keys[i]] === "function") return mod[keys[i]];
        }
        return null;
    }

    /* Traduction via le gestionnaire de langue natif d'Element
     * (`./src/languageHandler.ts`, verifie present dans le bundle 1.12.31),
     * avec repli statique si le bundle n'est pas (encore) accessible. */
    function t(key) {
        var lh = loadModule("./src/languageHandler.ts");
        if (lh && typeof lh._t === "function") {
            try {
                var s = lh._t(key);
                if (s && s !== key) return s;
            } catch (e) {
                /* repli ci-dessous */
            }
        }
        /* Repli : avertissement natif FR d'Element (auth|logout_dialog|description). */
        if (key === "auth|logout_dialog|description") {
            return "Êtes-vous sûr de vouloir supprimer cet appareil ?";
        }
        return key;
    }

    /* ------------------------------------------------------------------ */
    /* Deconnexion native                                                  */
    /* ------------------------------------------------------------------ */

    function doLogout() {
        var dis = window.mxDispatcher;
        if (dis && typeof dis.dispatch === "function") {
            /* Mecanisme natif : MatrixChat ecoute "logout" et appelle
             * Lifecycle.logout() (invalidation du jeton + nettoyage natif). */
            dis.dispatch({ action: "logout" });
        }
    }

    /* Ouvre la confirmation native puis, si elle est acceptee, la deconnexion
     * native. Retourne false si le dialogue natif n'a pas pu etre obtenu, afin
     * que l'appelant puisse decider de ne rien faire (on ne deconnecte JAMAIS
     * sans confirmation).
     *
     * Attention : `buildModal` d'Element REMPLACE `props.onFinished` par sa
     * propre fonction de fermeture. On ne peut donc pas passer `onFinished`
     * dans les props : il faut utiliser la promesse `finished` renvoyee par
     * `createDialog`. Celle-ci est resolue par `resolve(...args)` : elle resout
     * donc avec un TABLEAU, par ex. [true] pour la validation et [false] pour
     * l'annulation. On indexe le premier element (un tableau [false] etant
     * "truthy", tester le tableau directement deconnecterait a tort). */
    function confirmThenLogout() {
        var QuestionDialog = firstFunction(
            loadModule("./src/components/views/dialogs/QuestionDialog.tsx")
        );
        var modals = window.singletonModalManager;
        if (!QuestionDialog || !modals || typeof modals.createDialog !== "function") {
            return false;
        }
        var ref = modals.createDialog(QuestionDialog, {
            title: LABEL,
            description: t("auth|logout_dialog|description"),
            button: LABEL,
        });
        if (!ref || !ref.finished || typeof ref.finished.then !== "function") {
            if (ref && typeof ref.close === "function") ref.close();
            return false;
        }
        ref.finished.then(function (args) {
            var confirmed = args && typeof args.length === "number" ? args[0] : args;
            if (confirmed) doLogout();
        });
        return true;
    }

    /* ------------------------------------------------------------------ */
    /* Injection de l'entree dans le menu du compte                        */
    /* ------------------------------------------------------------------ */

    function findUserMenu() {
        var menus = document.querySelectorAll('[role="menu"]');
        for (var i = menus.length - 1; i >= 0; i--) {
            if (menus[i].querySelector('[data-testid="userId"]')) return menus[i];
        }
        return null;
    }

    function findActionsSection(menu) {
        var sections = menu.querySelectorAll("section");
        for (var i = sections.length - 1; i >= 0; i--) {
            if (sections[i].querySelector('button[role="menuitem"]')) return sections[i];
        }
        return null;
    }

    function inject() {
        var menu = findUserMenu();
        if (!menu) return;
        if (menu.querySelector("[" + ENTRY_ATTR + "]")) return;

        var section = findActionsSection(menu);
        if (!section) return;
        var items = section.querySelectorAll('button[role="menuitem"]');
        if (!items.length) return;

        /* On clone une entree existante pour heriter exactement des styles et
         * de la structure du menu natif (classes CSS modules incluses). */
        var btn = items[items.length - 1].cloneNode(true);
        btn.setAttribute(ENTRY_ATTR, "1");

        /* Le chevron de navigation n'a pas de sens ici (pas de sous-ecran). */
        var hints = btn.querySelectorAll('svg[class*="nav-hint"]');
        for (var h = 0; h < hints.length; h++) {
            if (hints[h].parentNode) hints[h].parentNode.removeChild(hints[h]);
        }

        /* Icone native "sign-out". */
        var iconPath = btn.querySelector("svg path");
        if (iconPath) iconPath.setAttribute("d", SIGN_OUT_ICON_D);

        /* Libelle. */
        var label = btn.querySelector('[class*="label"]') || btn.querySelector("span");
        if (label) label.textContent = LABEL;

        btn.addEventListener(
            "click",
            function (ev) {
                ev.preventDefault();
                ev.stopPropagation();
                confirmThenLogout();
            },
            true
        );

        section.appendChild(btn);
    }

    /* ------------------------------------------------------------------ */
    /* Demarrage                                                           */
    /* ------------------------------------------------------------------ */

    function start() {
        try {
            inject();
        } catch (e) {
            /* jamais bloquant pour Element */
        }
        if (typeof window.MutationObserver !== "function" || !document.body) return;
        var scheduled = false;
        var observer = new window.MutationObserver(function () {
            if (scheduled) return;
            scheduled = true;
            window.setTimeout(function () {
                scheduled = false;
                try {
                    inject();
                } catch (e) {
                    /* jamais bloquant pour Element */
                }
            }, 60);
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", start);
    } else {
        start();
    }
})();
