/* GhostJuegos · nav.js
 * Moverse por los botones de una página con la cruceta / stick del mando o las flechas del mando
 * de la tele, y pulsarlos con A u OK. Sirve para las páginas de GhostJuegos y para los menús de
 * los juegos (que solo esperan ratón o pantalla táctil), sin tocar el código del juego.
 * Requiere mando.js (lee el mando ya traducido).
 */
(function (global) {
  'use strict';
  var SEL = 'button:not([disabled]),select:not([disabled]),a[href],input:not([type=hidden]):not([disabled]),[role=button],[tabindex]:not([tabindex="-1"])';

  function visible(el, win) {
    var r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) { return false; }
    var cs = win.getComputedStyle(el);
    if (cs.visibility === 'hidden' || cs.display === 'none' || Number(cs.opacity) === 0) { return false; }
    return el.offsetParent !== null || cs.position === 'fixed';
  }
  function centro(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }

  /**
   * crea({ win, activo(), inicial(doc) }) → controlador con .paso() (llamar en cada fotograma) y .tecla(e).
   * win: ventana donde están los botones (la propia o la del marco del juego).
   * activo(): true cuando hay que navegar (p. ej. el juego está en su menú).
   * inicial(doc): botón que recibe el foco al empezar (p. ej. «Conducir libre»).
   */
  function crea(op) {
    var foco = null, antes = {}, repite = {}, estaba = false;

    function doc() { try { return op.win().document; } catch (e) { return null; } }
    function candidatos() {
      var d = doc(); if (!d) { return []; }
      var w = d.defaultView, l = d.querySelectorAll(SEL), out = [];
      for (var i = 0; i < l.length; i++) { if (visible(l[i], w)) { out.push(l[i]); } }
      return out;
    }
    function marca(el) {
      if (foco && foco !== el) { foco.style.outline = foco.__gjOutline || ''; foco.style.outlineOffset = foco.__gjOff || ''; }
      foco = el;
      if (!el) { return; }
      if (el.__gjOutline === undefined) { el.__gjOutline = el.style.outline; el.__gjOff = el.style.outlineOffset; }
      el.style.outline = '4px solid #f8c537'; el.style.outlineOffset = '3px';
      try { el.focus({ preventScroll: true }); } catch (e) {}
      try { el.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (e) {}
    }
    function quita() { if (foco) { foco.style.outline = foco.__gjOutline || ''; foco.style.outlineOffset = foco.__gjOff || ''; } foco = null; }

    function mueve(dir) {
      var l = candidatos(); if (!l.length) { return; }
      if (!foco || l.indexOf(foco) < 0) { marca((op.inicial && op.inicial(doc())) || l[0]); return; }
      var c = centro(foco), mejor = null, pm = 1e9;
      for (var i = 0; i < l.length; i++) {
        if (l[i] === foco) { continue; }
        var p = centro(l[i]), dx = p.x - c.x, dy = p.y - c.y, prim, sec;
        if (dir === 'abajo') { prim = dy; sec = dx; } else if (dir === 'arriba') { prim = -dy; sec = dx; }
        else if (dir === 'der') { prim = dx; sec = dy; } else { prim = -dx; sec = dy; }
        if (prim <= 4) { continue; }
        var punt = prim + Math.abs(sec) * 2.5;
        if (punt < pm) { pm = punt; mejor = l[i]; }
      }
      if (mejor) { marca(mejor); }
    }

    function pulsa() {
      var l = candidatos();
      if (!foco || l.indexOf(foco) < 0) { marca((op.inicial && op.inicial(doc())) || l[0]); return; }
      var el = foco, w = el.ownerDocument.defaultView;
      if (el.tagName === 'SELECT') {                       // lista desplegable: pasa a la opción siguiente
        var n = (el.selectedIndex + 1) % el.options.length;
        var set = Object.getOwnPropertyDescriptor(w.HTMLSelectElement.prototype, 'value').set;
        set.call(el, el.options[n].value);
        el.dispatchEvent(new w.Event('change', { bubbles: true }));
        return;
      }
      if (el.tagName === 'INPUT' && /checkbox|radio/.test(el.type)) { el.click(); return; }
      el.click();
    }

    // Una vez por fotograma: lee el mando (cruceta, stick izquierdo, A) con repetición al mantener.
    function paso() {
      var on = !!op.activo();
      if (!on) { if (estaba) { quita(); estaba = false; } return; }
      if (!estaba) { estaba = true; antes = {}; var l0 = candidatos(); marca((op.inicial && op.inicial(doc())) || l0[0] || null); }
      var pads = global.navigator.getGamepads ? global.navigator.getGamepads() : [], g = null;
      for (var i = 0; i < pads.length; i++) { if (pads[i] && pads[i].connected) { g = pads[i]; break; } }
      if (!g) { return; }
      var b = function (n) { return !!(g.buttons[n] && g.buttons[n].pressed); };
      var ax = g.axes || [];
      var est = {
        arriba: b(12) || (ax[1] || 0) < -0.6, abajo: b(13) || (ax[1] || 0) > 0.6,
        izq: b(14) || (ax[0] || 0) < -0.6, der: b(15) || (ax[0] || 0) > 0.6, a: b(0)
      };
      var ahora = Date.now();
      ['arriba', 'abajo', 'izq', 'der'].forEach(function (d) {
        if (est[d] && !antes[d]) { mueve(d); repite[d] = ahora + 420; }
        else if (est[d] && ahora > repite[d]) { mueve(d); repite[d] = ahora + 140; }
      });
      if (est.a && !antes.a) { pulsa(); }
      antes = est;
    }

    // Flechas y OK del mando de la tele (llegan como teclas). Devuelve true si la ha usado.
    function tecla(e) {
      if (!op.activo()) { return false; }
      var k = e.keyCode, d = { 37: 'izq', 38: 'arriba', 39: 'der', 40: 'abajo' }[k];
      if (d) { mueve(d); e.preventDefault(); e.stopPropagation(); return true; }
      if (k === 13) { pulsa(); e.preventDefault(); e.stopPropagation(); return true; }
      return false;
    }

    return { paso: paso, tecla: tecla, quita: quita, marca: marca };
  }

  global.GJNav = { crea: crea };
})(window);
