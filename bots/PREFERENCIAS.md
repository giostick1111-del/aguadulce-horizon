# Decisiones del dueño del juego (OBLIGATORIAS para los bots)

Estas decisiones las tomó el dueño a lo largo del desarrollo. Ningún arreglo puede deshacerlas.

## Prohibido
- No usar nunca su cuenta del banco ni hacer pagos de ningún tipo.
- No escribir contraseñas en ningún sitio.
- No pegar el token de Mapillary en el código ni en el repositorio.
- No meter fotos de terceros con derechos de autor en las texturas (las fotos propias del dueño sí).

## Aspecto que el dueño NO quiere (ya se quitó; no volver a ponerlo)
- Túneles (se quitaron; las antiguas trincheras de túnel son `r.wasT`).
- El puente de Carlos III junto a (2510,2245) que quedaba "raro".
- (CAMBIADO el 25-12-2026 a petición expresa del dueño: «mejórame el juego gráficamente, hazlo estilo GTA VI».) El aspecto por defecto es ahora el ambiente
  ATARDECER de `f19_look.js` (cielo, bruma, mar, reflejos, posproceso), con DÍA, NOCHE y CLÁSICO en Ajustes. No lo quitéis ni lo suavicéis.
  (26-12-2026: «mejora gráficamente todos los edificios, entorno, etc. al máximo».) También son decisión del dueño las fachadas con relieve e interiores (`f2_tex.js`, `f2b_atlas.js`),
  el suelo con materiales, la hierba 3D y los árboles y palmeras con hojas (`f2c_nature.js`). Se pueden arreglar fallos, pero no volver a las versiones simples.
  El ambiente CLÁSICO debe seguir viéndose como siempre (`initScene`: niebla lineal, exposición 1.15, sin posproceso).
- Papeleras y toldos (eliminados en calles, parques y fachadas).
- Figuras rosas.
- Parpadeos (z-fighting) en casas y bloques: cualquier arreglo debe evitarlos.

## Lo que sí quiere
- Que el mapa sea Aguadulce lo más fiel posible: Catastro (edificios, usos, años), OpenStreetMap (calles, comercios),
  IGN (relieve MDT05 y ortofoto PNOA), referencias catastrales.
- Calles sin baches, aceras y bordillos a la altura correcta, puerto pulido, puentes bien hechos.
- Que vaya fluido en móvil y PC (móvil limitado a 30 fps, sin calentarse).
- Créditos en la pestaña de controles: Catastro, IGN (PNOA, MDT05), OpenStreetMap, Mapillary, TORCS.
- Modo fútbol (F11/F7/F5) funcionando.

## Rendimiento (26-12-2026)
- El PC del dueño lleva una gráfica integrada Intel Iris Xe (8 GB de RAM). Un cambio gráfico que lo deje por debajo de 40 fps «se carga el juego», por bonito que sea.
- Todo efecto caro va detrás de `HEAVY` (gráfica dedicada). No subir la resolución de las sombras ni añadir pasadas de posproceso para `IGPU`.
- No tocar `site/antes/` (copia de seguridad del juego anterior).
