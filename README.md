# GhostJuegos

Juegos publicados en GitHub Pages para jugarlos **en la tele con un mando USB**, sin instalar nada en ella.

👉 **https://jpm70.github.io/GhostJuegos/**

## Cómo funciona
- **`mando.html` — Configurar el mando.** Te pide los botones uno a uno (A, B, X, Y, gatillos, cruceta, palancas…) y guarda el mapa en el navegador. Así cualquier mando USB genérico se traduce a la distribución estándar de la Gamepad API que esperan los juegos.
- **`jugar.html?j=<juego>` — Jugar.** Abre el juego publicado (del mismo dominio `jpm70.github.io`) dentro de un marco y le añade **por fuera**:
  - el mando traducido ([`js/mando.js`](js/mando.js));
  - manejo de su menú con la **cruceta y A** del mando o las **flechas y OK** del mando de la tele ([`js/nav.js`](js/nav.js));
  - o, si el juego solo entiende el **teclado** o el **ratón**, el mando convertido en teclas o en un puntero ([`js/teclas.js`](js/teclas.js)):
    - la cruceta o el stick se convierten en flechas, y cada botón en la tecla que use el juego;
    - al mantener un botón se repite la tecla (ráfagas), o se suelta y se vuelve a pulsar en los juegos que disparan una vez por pulsación;
    - en los juegos de ratón, el stick mueve una mira y A hace clic;
    - **SELECT** vuelve al menú de GhostJuegos.

  El juego **no se modifica**: siempre se juega su última versión publicada.
- AlicanteGT se abre con `q=6` (calidad mínima fija) porque en la tele, con calidad automática, la sube en el menú y la GPU se queda sin memoria. Los parámetros extra pasan al juego tal cual y mandan sobre los de por defecto, p. ej. `jugar.html?j=alicantegt&q=6` (calidad mínima) o `&fps=1` (contador de rendimiento).

## Juegos
| Juego | Enlace |
|---|---|
| AlicanteGT | [jugar.html?j=alicantegt](https://jpm70.github.io/GhostJuegos/jugar.html?j=alicantegt) |
| GhostMan | [jugar.html?j=ghostman](https://jpm70.github.io/GhostJuegos/jugar.html?j=ghostman) |
| Ghost Invaders | [jugar.html?j=invaders](https://jpm70.github.io/GhostJuegos/jugar.html?j=invaders) |
| GhostGalaga | [jugar.html?j=galaga](https://jpm70.github.io/GhostJuegos/jugar.html?j=galaga) |
| GhostRoids | [jugar.html?j=roids](https://jpm70.github.io/GhostJuegos/jugar.html?j=roids) |
| GhostSOC | [jugar.html?j=soc](https://jpm70.github.io/GhostJuegos/jugar.html?j=soc) — la mira se mueve con el stick |
| GhostBomber | [jugar.html?j=bomber](https://jpm70.github.io/GhostJuegos/jugar.html?j=bomber) |
| GhostCrossing | [jugar.html?j=crossing](https://jpm70.github.io/GhostJuegos/jugar.html?j=crossing) |
| GhostWorm | [jugar.html?j=worm](https://jpm70.github.io/GhostJuegos/jugar.html?j=worm) |
| GhostBreaker | [jugar.html?j=breaker](https://jpm70.github.io/GhostJuegos/jugar.html?j=breaker) |
| GhostByte | [jpm70.github.io/GhostByte](https://jpm70.github.io/GhostByte/) — juego propio con mando integrado ([repo](https://github.com/jpm70/GhostByte)) |
| GhostRuta | [jpm70.github.io/GhostRuta](https://jpm70.github.io/GhostRuta/) — carreras propias, ligeras (falsa perspectiva), con mando integrado ([repo](https://github.com/jpm70/GhostRuta)) |
| GhostBuffer | [jpm70.github.io/GhostBuffer](https://jpm70.github.io/GhostBuffer/) — puzle propio de paquetes de datos con malware que limpiar, con mando integrado ([repo](https://github.com/jpm70/GhostBuffer)) |
| GhostTrace | [jpm70.github.io/GhostTrace](https://jpm70.github.io/GhostTrace/) — matamarcianos lateral propio, cinco saltos con jefe, con mando integrado ([repo](https://github.com/jpm70/GhostTrace)) |

Los juegos de [`juegos/`](juegos/) (GhostMan, Ghost Invaders, GhostGalaga, GhostRoids, GhostSOC, GhostBomber, GhostCrossing, GhostWorm y GhostBreaker) son de [GhostGames](https://www.unfantasmaenelsistema.com/ghostgames/) (Ghost Academy). Están **copiados sin cambios**, para que estén en el mismo dominio que el adaptador. Si se actualiza el original, hay que volver a copiarlo. El marco solo les oculta las barras de desplazamiento, porque en la tele sobra la información que traen debajo del tablero.

Para añadir uno, se pone en el objeto `JUEGOS` de `jugar.html` (dirección y cómo reconocer su menú, o `teclas` si se juega con teclado) y una ficha en `index.html`.

## En la tele
Se abre desde la fila **Juegos** de [GhostHome](https://github.com/jpm70/GhostHome) con el navegador Chromium de Homebrew.

---
Un Fantasma en el Sistema · [unfantasmaenelsistema.com](https://unfantasmaenelsistema.com)
