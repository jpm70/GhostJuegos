/* GhostJuegos · teclas.js
 * Para juegos que se manejan con TECLADO (no leen el mando): convierte el mando, ya traducido
 * a la distribución estándar por mando.js, en pulsaciones de teclas dentro del juego.
 *   mapa: { 'cruceta/stick o botón': 'tecla' }  →  p. ej. { izq: 'ArrowLeft', a: 'Enter' }
 *   Entradas: arriba, abajo, izq, der (cruceta o stick izquierdo), a, b, x, y, lb, rb, lt, rt, select, start
 *   repite: { a: 180 } → mientras se mantiene, repite la tecla cada 180 ms (como el teclado al dejarlo pulsado)
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function (global) {
  'use strict';
  var BOTON = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, select: 8, start: 9 };
  var CODIGOS = {
    ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40], ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39],
    Enter: ['Enter', 13], ' ': ['Space', 32], Escape: ['Escape', 27]
  };
  function codigo(tecla) {
    if (CODIGOS[tecla]) { return CODIGOS[tecla]; }
    var c = tecla.toUpperCase();
    return ['Key' + c, c.charCodeAt(0)];
  }

  function estado(p) {
    var b = function (n) { var x = p.buttons[n]; return !!(x && (x.pressed || x.value > 0.5)); };
    var ax = p.axes[0] || 0, ay = p.axes[1] || 0, e = {};
    e.arriba = b(12) || ay < -0.5; e.abajo = b(13) || ay > 0.5;
    e.izq = b(14) || ax < -0.5;   e.der = b(15) || ax > 0.5;
    for (var k in BOTON) { e[k] = b(BOTON[k]); }
    return e;
  }

  function crea(op) {
    var antes = {}, ultimo = {};
    function lanza(tipo, tecla) {
      var w = op.win(); if (!w) { return; }
      var c = codigo(tecla), ev;
      try { ev = new w.KeyboardEvent(tipo, { key: tecla, code: c[0], keyCode: c[1], which: c[1], bubbles: true, cancelable: true }); }
      catch (e) { return; }
      // keyCode/which no se pueden poner en el constructor en todos los navegadores: se fuerzan
      try { Object.defineProperty(ev, 'keyCode', { get: function () { return c[1]; } }); Object.defineProperty(ev, 'which', { get: function () { return c[1]; } }); } catch (e) {}
      (w.document.activeElement || w.document.body || w).dispatchEvent(ev);
    }
    return {
      paso: function () {
        var l = global.navigator.getGamepads ? global.navigator.getGamepads() : [], p = null, i;
        for (i = 0; i < l.length; i++) { if (l[i]) { p = l[i]; break; } }
        if (!p) { return; }
        var e = estado(p), ahora = Date.now();
        for (var k in op.mapa) {
          var t = op.mapa[k];
          if (e[k] && !antes[k]) { lanza('keydown', t); ultimo[k] = ahora + 250; }
          else if (e[k] && op.repite && op.repite[k] && ahora - ultimo[k] >= op.repite[k]) { lanza('keydown', t); ultimo[k] = ahora; }
          else if (!e[k] && antes[k]) { lanza('keyup', t); }
          if (op.alPulsar && op.alPulsar[k] && e[k] && !antes[k]) { op.alPulsar[k](); }
        }
        for (k in BOTON) { if (op.alPulsar && op.alPulsar[k] && !op.mapa[k] && e[k] && !antes[k]) { op.alPulsar[k](); } }
        antes = e;
      }
    };
  }
  global.GJTeclas = { crea: crea };
})(window);
