/*!
 * Polyfill "Promise.withResolvers" (ES2024).
 *
 * Algorithme conforme a celui de core-js (module "es.promise.with-resolvers",
 * licence MIT, https://github.com/zloirock/core-js), en version autonome :
 *   - ne remplace PAS une implementation native deja presente ;
 *   - ES5, sans dependance, compatible anciens navigateurs ;
 *   - a servir depuis la meme origine, charge AVANT le bundle Element
 *     (donc avant checkBrowserFeatures).
 */
(function () {
  "use strict";

  if (typeof Promise === "undefined") {
    return;
  }

  // Preserve l'implementation native lorsqu'elle existe.
  if (typeof Promise.withResolvers === "function") {
    return;
  }

  function withResolvers() {
    var C = this;
    if (typeof C !== "function") {
      C = Promise;
    }
    var resolve;
    var reject;
    var promise = new C(function (res, rej) {
      resolve = res;
      reject = rej;
    });
    return { promise: promise, resolve: resolve, reject: reject };
  }

  try {
    Object.defineProperty(Promise, "withResolvers", {
      value: withResolvers,
      writable: true,
      configurable: true,
    });
  } catch (e) {
    Promise.withResolvers = withResolvers;
  }
})();
