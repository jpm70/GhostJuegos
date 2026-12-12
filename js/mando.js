/* GhostJuegos · mando.js
 * Traduce cualquier mando USB a la distribución «estándar» de la Gamepad API
 * (la que esperan los juegos: 0 A, 1 B, 2 X, 3 Y, 4 LB, 5 RB, 6 LT, 7 RT, 8 SELECT, 9 START,
 *  10/11 sticks pulsados, 12-15 cruceta, 16 CASA; ejes 0-1 stick izquierdo, 2-3 stick derecho).
 * El mapa de cada mando se crea en mando.html y se guarda en este navegador (localStorage).
 * Un Fantasma en el Sistema · https://unfantasmaenelsistema.com
 */
(function (global) {
  'use strict';
  var CLAVE = 'gj_mapas_v1';

  // Lo que se pide al configurar, en orden. tipo b = botón estándar n; tipo e = eje estándar n (sentido positivo).
  var PASOS = [
    { k: 'a', t: 'b', n: 0, txt: 'A', ayuda: 'el botón de abajo de los cuatro de la derecha' },
    { k: 'b', t: 'b', n: 1, txt: 'B', ayuda: 'el botón de la derecha' },
    { k: 'x', t: 'b', n: 2, txt: 'X', ayuda: 'el botón de la izquierda' },
    { k: 'y', t: 'b', n: 3, txt: 'Y', ayuda: 'el botón de arriba' },
    { k: 'lb', t: 'b', n: 4, txt: 'LB', ayuda: 'el botón superior izquierdo (el de delante, arriba)' },
    { k: 'rb', t: 'b', n: 5, txt: 'RB', ayuda: 'el botón superior derecho (el de delante, arriba)' },
    { k: 'lt', t: 'b', n: 6, txt: 'LT', ayuda: 'el gatillo izquierdo (el de delante, abajo)' },
    { k: 'rt', t: 'b', n: 7, txt: 'RT', ayuda: 'el gatillo derecho (el de delante, abajo)' },
    { k: 'select', t: 'b', n: 8, txt: 'SELECT', ayuda: 'el botón pequeño de la izquierda' },
    { k: 'start', t: 'b', n: 9, txt: 'START', ayuda: 'el botón pequeño de la derecha' },
    { k: 'arriba', t: 'b', n: 12, txt: 'cruceta ARRIBA', ayuda: 'la cruz de la izquierda, hacia arriba' },
    { k: 'abajo', t: 'b', n: 13, txt: 'cruceta ABAJO', ayuda: 'la cruz, hacia abajo' },
    { k: 'izq', t: 'b', n: 14, txt: 'cruceta IZQUIERDA', ayuda: 'la cruz, hacia la izquierda' },
    { k: 'der', t: 'b', n: 15, txt: 'cruceta DERECHA', ayuda: 'la cruz, hacia la derecha' },
    { k: 'lx', t: 'e', n: 0, txt: 'stick izquierdo → DERECHA', ayuda: 'empuja la palanca izquierda a tope hacia la derecha' },
    { k: 'ly', t: 'e', n: 1, txt: 'stick izquierdo ↓ ABAJO', ayuda: 'empuja la palanca izquierda a tope hacia abajo' },
    { k: 'rx', t: 'e', n: 2, txt: 'stick derecho → DERECHA', ayuda: 'empuja la palanca derecha a tope hacia la derecha' },
    { k: 'ry', t: 'e', n: 3, txt: 'stick derecho ↓ ABAJO', ayuda: 'empuja la palanca derecha a tope hacia abajo' },
    { k: 'ls', t: 'b', n: 10, txt: 'pulsar el stick izquierdo', ayuda: 'aprieta la palanca izquierda hacia dentro' },
    { k: 'rs', t: 'b', n: 11, txt: 'pulsar el stick derecho', ayuda: 'aprieta la palanca derecha hacia dentro' },
    { k: 'casa', t: 'b', n: 16, txt: 'botón CASA', ayuda: 'el botón redondo del centro (si la tele no lo deja pasar, pulsa OK en el mando de la tele para saltarlo)' }
  ];

  function mapas() { try { return JSON.parse(localStorage.getItem(CLAVE) || '{}'); } catch (e) { return {}; } }
  function guardaMapa(id, m) { var t = mapas(); t[id] = m; try { localStorage.setItem(CLAVE, JSON.stringify(t)); } catch (e) {} }
  function mapaDe(id) { return mapas()[id] || null; }
  function borraMapa(id) { var t = mapas(); delete t[id]; try { localStorage.setItem(CLAVE, JSON.stringify(t)); } catch (e) {} }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  // Lee una «fuente» del mando crudo. Devuelve 0..1 (botones) o -1..1 (ejes de stick).
  // Fuente: {b:i} botón; {a:i, s:±1, r:reposo} eje usado como botón (gatillos, cruceta en ejes);
  //         {h:i, v:valor} cruceta «hat» en un solo eje; {e:i, s:±1} eje de stick.
  function valorBoton(raw, f) {
    if (!f) { return 0; }
    if (f.b !== undefined) { var b = raw.buttons[f.b]; return b ? (b.value || (b.pressed ? 1 : 0)) : 0; }
    if (f.h !== undefined) { return Math.abs((raw.axes[f.h] || 0) - f.v) < 0.12 ? 1 : 0; }
    if (f.a !== undefined) { var v = raw.axes[f.a] || 0, r = f.r || 0; return clamp01((v - r) / (f.s - r)); }
    return 0;
  }

  function boton(v) { return { pressed: v > 0.5, touched: v > 0.05, value: v }; }

  // Mando traducido al formato estándar (objeto nuevo en cada lectura, como hace el navegador).
  function traduce(raw) {
    if (!raw) { return null; }
    var m = mapaDe(raw.id);
    if (!m) { return raw; }                          // sin mapa: tal cual (si ya es estándar, perfecto)
    var buttons = [], axes = [0, 0, 0, 0], i;
    for (i = 0; i < 17; i++) { buttons.push(boton(0)); }
    for (i = 0; i < PASOS.length; i++) {
      var p = PASOS[i], f = m[p.k];
      if (!f) { continue; }
      if (p.t === 'b') { buttons[p.n] = boton(valorBoton(raw, f)); }
      else if (f.e !== undefined) { axes[p.n] = (raw.axes[f.e] || 0) * f.s; }
      else { axes[p.n] = valorBoton(raw, f); }       // stick configurado con botones (raro)
    }
    return { id: raw.id, index: raw.index, connected: raw.connected, timestamp: raw.timestamp, mapping: 'standard', axes: axes, buttons: buttons, vibrationActuator: raw.vibrationActuator || null };
  }

  // Sustituye navigator.getGamepads de una ventana (la propia o la de un juego en un marco del mismo dominio).
  function instala(win) {
    try {
      var nav = win.navigator;
      if (nav.__gjInstalado) { return true; }
      var orig = (nav.getGamepads || function () { return []; }).bind(nav);
      Object.defineProperty(nav, 'getGamepads', {
        configurable: true,
        value: function () {
          var l = nav.__gjOrig() || [], out = [];   // se lee en cada llamada (permite cambiarla en pruebas)
          for (var j = 0; j < l.length; j++) { out.push(l[j] ? traduce(l[j]) : null); }
          return out;
        }
      });
      nav.__gjOrig = orig;
      nav.__gjInstalado = true;
      return true;
    } catch (e) { return false; }
  }

  // Lista cruda (sin traducir), para el configurador.
  function crudos() {
    var n = global.navigator, f = n.__gjOrig || (n.getGamepads ? n.getGamepads.bind(n) : null);
    var l = f ? f() : [], out = [];
    for (var i = 0; i < l.length; i++) { if (l[i]) { out.push(l[i]); } }
    return out;
  }

  global.GJMando = { PASOS: PASOS, mapaDe: mapaDe, guardaMapa: guardaMapa, borraMapa: borraMapa, traduce: traduce, instala: instala, crudos: crudos };
})(window);
