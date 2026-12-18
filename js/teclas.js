/* GhostJuegos · teclas.js
 * Para juegos que se manejan con TECLADO o RATÓN (no leen el mando): convierte el mando, ya traducido
 * a la distribución estándar por mando.js, en pulsaciones de teclas o en un puntero dentro del juego.
 *   mapa: { 'cruceta/stick o botón': 'tecla' }  →  p. ej. { izq: 'ArrowLeft', a: 'Enter' }
 *   Entradas: arriba, abajo, izq, der (cruceta o stick izquierdo), a, b, x, y, lb, rb, lt, rt, select, start
 *   repite: { a: 180 } → mientras se mantiene, repite la pulsación cada 180 ms (como el teclado al dejarlo pulsado)
 *   pulsos: { a: 200 } → mientras se mantiene, suelta y vuelve a pulsar cada 200 ms (para juegos que disparan
 *                        una vez por pulsación y no hacen caso de la repetición)
 *   raton: { sel: '#game', boton: 'a', vel: 0.8 } → el stick o la cruceta mueven un puntero por ese elemento
 *          (eventos mousemove) y el botón hace clic (mousedown + mouseup). vel = anchos de pantalla por segundo.
 *          yMin / yMax: franja vertical permitida (0 arriba, 1 abajo), p. ej. para no apuntar al marcador.
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function (global) {
  'use strict';
  var BOTON = { a: 0, b: 1, x: 2, y: 3, lb: 4, rb: 5, lt: 6, rt: 7, select: 8, start: 9 };
  var CODIGOS = {
    ArrowUp: ['ArrowUp', 38], ArrowDown: ['ArrowDown', 40], ArrowLeft: ['ArrowLeft', 37], ArrowRight: ['ArrowRight', 39],
    Enter: ['Enter', 13], ' ': ['Space', 32], Escape: ['Escape', 27], Shift: ['ShiftLeft', 16]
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
    // dirección analógica para el puntero: stick con zona muerta, o cruceta a tope
    e.dx = Math.abs(ax) > 0.15 ? ax : (b(14) ? -1 : b(15) ? 1 : 0);
    e.dy = Math.abs(ay) > 0.15 ? ay : (b(12) ? -1 : b(13) ? 1 : 0);
    for (var k in BOTON) { e[k] = b(BOTON[k]); }
    return e;
  }

  function crea(op) {
    var antes = {}, ultimo = {}, punt = null, tPrev = 0;
    function lanza(tipo, tecla) {
      var w = op.win(); if (!w) { return; }
      var c = codigo(tecla), ev;
      try { ev = new w.KeyboardEvent(tipo, { key: tecla, code: c[0], keyCode: c[1], which: c[1], bubbles: true, cancelable: true }); }
      catch (e) { return; }
      // keyCode/which no se pueden poner en el constructor en todos los navegadores: se fuerzan
      try { Object.defineProperty(ev, 'keyCode', { get: function () { return c[1]; } }); Object.defineProperty(ev, 'which', { get: function () { return c[1]; } }); } catch (e) {}
      (w.document.activeElement || w.document.body || w).dispatchEvent(ev);
    }
    function raton(tipo) {
      var w = op.win(); if (!w) { return null; }
      var el = w.document.querySelector(op.raton.sel); if (!el) { return null; }
      var r = el.getBoundingClientRect();
      if (!punt) { punt = { x: 0.5, y: 0.45 }; }
      if (tipo) {
        var cx = r.left + punt.x * r.width, cy = r.top + punt.y * r.height, ev;
        try { ev = new w.MouseEvent(tipo, { clientX: cx, clientY: cy, button: 0, buttons: tipo === 'mousedown' ? 1 : 0, bubbles: true, cancelable: true, view: w }); }
        catch (e) { return r; }
        el.dispatchEvent(ev);
      }
      return r;
    }
    return {
      paso: function () {
        var l = global.navigator.getGamepads ? global.navigator.getGamepads() : [], p = null, i;
        for (i = 0; i < l.length; i++) { if (l[i]) { p = l[i]; break; } }
        if (!p) { return; }
        var e = estado(p), ahora = Date.now(), dt = tPrev ? Math.min(0.05, (ahora - tPrev) / 1000) : 0;
        tPrev = ahora;
        for (var k in op.mapa) {
          var t = op.mapa[k];
          if (e[k] && !antes[k]) { lanza('keydown', t); ultimo[k] = ahora + 250; }
          else if (e[k] && op.pulsos && op.pulsos[k] && ahora - ultimo[k] >= op.pulsos[k] - 250) { lanza('keyup', t); lanza('keydown', t); ultimo[k] = ahora + 250; }
          else if (e[k] && op.repite && op.repite[k] && ahora - ultimo[k] >= op.repite[k]) { lanza('keydown', t); ultimo[k] = ahora; }
          else if (!e[k] && antes[k]) { lanza('keyup', t); }
          if (op.alPulsar && op.alPulsar[k] && e[k] && !antes[k]) { op.alPulsar[k](); }
        }
        if (op.raton) {
          var bt = op.raton.boton || 'a';
          if (e.dx || e.dy) {
            // respuesta suave: con el stick poco inclinado el puntero va despacio, para apuntar con precisión
            var r = raton(null), v = op.raton.vel || 0.8;
            if (r) {
              var sx = e.dx * Math.abs(e.dx), sy = e.dy * Math.abs(e.dy);
              punt.x = Math.max(0, Math.min(1, punt.x + sx * v * dt));
              punt.y = Math.max(op.raton.yMin || 0, Math.min(op.raton.yMax || 1, punt.y + sy * v * dt * r.width / Math.max(1, r.height)));
              raton('mousemove');
            }
          }
          if (e[bt] && !antes[bt]) { raton('mousemove'); raton('mousedown'); raton('mouseup'); }
        }
        for (k in BOTON) { if (op.alPulsar && op.alPulsar[k] && !op.mapa[k] && e[k] && !antes[k]) { op.alPulsar[k](); } }
        antes = e;
      }
    };
  }
  global.GJTeclas = { crea: crea };
})(window);
