# GhostJuegos

Juegos publicados en GitHub Pages para jugarlos **en la tele con un mando USB**, sin instalar nada en ella.

👉 **https://jpm70.github.io/GhostJuegos/**

## Cómo funciona
- **`mando.html` — Configurar el mando.** Te pide los botones uno a uno (A, B, X, Y, gatillos, cruceta, palancas…) y guarda el mapa en el navegador. Así cualquier mando USB genérico se traduce a la distribución estándar de la Gamepad API que esperan los juegos.
- **`jugar.html?j=<juego>` — Jugar.** Abre el juego publicado (del mismo dominio `jpm70.github.io`) dentro de un marco y le añade **por fuera**:
  - el mando traducido ([`js/mando.js`](js/mando.js));
  - manejo de su menú con la **cruceta y A** del mando o las **flechas y OK** del mando de la tele ([`js/nav.js`](js/nav.js)).

  El juego **no se modifica**: siempre se juega su última versión publicada.
- AlicanteGT se abre con `q=6` (calidad mínima fija) porque en la tele, con calidad automática, la sube en el menú y la GPU se queda sin memoria. Los parámetros extra pasan al juego tal cual y mandan sobre los de por defecto, p. ej. `jugar.html?j=alicantegt&q=6` (calidad mínima) o `&fps=1` (contador de rendimiento).

## Juegos
| Juego | Enlace |
|---|---|
| AlicanteGT | [jugar.html?j=alicantegt](https://jpm70.github.io/GhostJuegos/jugar.html?j=alicantegt) |

Para añadir uno, se pone en el objeto `JUEGOS` de `jugar.html` (dirección y cómo reconocer su menú) y una ficha en `index.html`.

## En la tele
Se abre desde la fila **Juegos** de [GhostHome](https://github.com/jpm70/GhostHome) con el navegador Chromium de Homebrew.

---
Un Fantasma en el Sistema · [unfantasmaenelsistema.com](https://unfantasmaenelsistema.com)
