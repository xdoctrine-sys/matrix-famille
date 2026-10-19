/*
 * yulup.fun et preproduction.
 *
 * Empeche la redirection automatique de l'application Element vers
 * "mobile_guide/" au demarrage sur mobile (Android / iOS).
 *
 * Element 1.12.31 execute, juste apres le chargement de la configuration et
 * AVANT toute authentification (src/vector/index.ts) :
 *
 *     if (!(params.threepid || urlParams.location.length > 0)) {
 *         const isIpad    = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
 *         const isAndroid = /Android/.test(navigator.userAgent);
 *         if ((isIpad || isAndroid) &&
 *             sessionStorage.getItem("skip_mobile_redirect") !== "true") {
 *             window.location.href = "mobile_guide/";
 *             return;
 *         }
 *     }
 *
 * On pose donc le drapeau "skip_mobile_redirect" AVANT le bundle : ce script est
 * charge dans <head>, avant bundles/<hash>/bundle.js. C'est exactement le
 * mecanisme natif utilise par le bouton "desktop site" de la page /mobile_guide/
 * (mobileguide.js : function s(){ sessionStorage.setItem("skip_mobile_redirect",
 * "true"); window.location.href="../" }), dont l'acces direct et le retour
 * restent donc inchanges.
 *
 * Aucune autre logique d'Element n'est modifiee :
 *   - les liens directs vers les salons et les retours d'authentification
 *     (presence d'un "location" ou d'un "threepid" dans l'URL) restent geres
 *     nativement par Element ;
 *   - les controles de compatibilite (checkBrowserFeatures) et le polyfill
 *     Promise.withResolvers restent intacts ;
 *   - une session existante (localStorage) retrouve l'application sans repasser
 *     par l'ecran de connexion.
 *
 * Syntaxe volontairement ES5 (compatible vieux moteurs, comme le reste des
 * fichiers injectes).
 */
(function () {
    "use strict";
    try {
        window.sessionStorage.setItem("skip_mobile_redirect", "true");
    } catch (e) {
        /* sessionStorage indisponible (mode prive strict) : on laisse la
           redirection native s'appliquer plutot que de bloquer le demarrage. */
    }
})();
