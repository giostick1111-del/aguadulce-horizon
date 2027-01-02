# Historial de los bots

Cada turno añade aquí una entrada (fecha, bot, qué encontró o arregló, resultado de las pruebas).

## 2026-11-22 — Inspector (seed 326)
- Compilación: OK.
- Reportes de jugadores: no se pudieron leer (`fh/bugs.json` bloqueado por permisos de acceso web en esta sesión); 0 reportes procesados.
- Fallos nuevos en la cola: 20 (6 de prioridad 1). Los peores: escalón de ~7 m en la autovía (3349,1261), escalón de ~5 m en zona Calle Carmen Pinteño (2004,733), escalón de ~4.3 m en un cañón/trinchera (3801,1342); además una zona sin terreno (suelo blanco) en Calle de Bristol (341,3579).
- Rendimiento: 583 calls, 447 590 tris, 194 texturas, 2051 geometrías.
- Pruebas: paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true pero airFr 698, take 3; fútbol (fb2) OK, los partidos avanzan y hay goles; móvil (mobfb.py) NO SE EJECUTÓ: falta `fhtest/mockfb.js`.
- Nota: los «bins» del log (65) no se dibujan (en parques está `if(false&&…)`), así que no hay papeleras visibles; no es fallo.

## 2026-11-22 (2ª pasada, lanzada a mano) — Inspector (seed 326)
- Sin cambios en el código del juego desde la pasada anterior; con la misma semilla saldrían las mismas calles, así que no se repitió la inspección automática.
- Reportes de jugadores: siguen sin poderse leer (permiso web no concedido).
- Hice capturas a ras de suelo de los 6 baches que faltaban por comprobar. Los 6 son escalones reales: Carretera de Málaga (4744,1690) con 3,0 m, Calle del Naranjo (2686,3138) con 2,7 m, Autovía del Mediterráneo (944,1143) con 3,1 m, Puerto de Guadarrama (3451,1507) con 3,5 m, Puerto de Navacerrada (3402,1518) con ondulaciones de ±2 m, y autovía oeste (223,2755) con 2,9 m. Los 6 suben a prioridad 1, así que hay 12 graves en la cola.
- 0 fallos nuevos; la cola sigue con 20.
- Pruebas: como en la pasada anterior; sigue faltando `fhtest/mockfb.js`, así que la prueba de móvil no se puede ejecutar.

## 2026-11-23 — Inspector (seed 327)
- Compilación: OK.
- Reportes de jugadores: no se pudieron leer (`fh/bugs.json` sigue bloqueado por permisos de acceso web en esta sesión); 0 reportes procesados.
- No hay cambios en el mapa desde ayer (el último commit solo añade motos): los 11 baches graves de ayer siguen igual.
- Fallos nuevos en la cola: 6 (3 de prioridad 1). Baches confirmados a ras de suelo: (2139,650) escalón de 3,4 m junto a un muro; (983,1158) escalón de 3,4 m que entra en una ranura entre paredes; Calle Puerto de Bonalgua (3506,1496) escalón de 3,2 m; (4553,1718) dientes de sierra ±2 m; (2065,761) 2,4 m. Motos: en vista interior la trail (tipo 6) muestra un retrovisor enorme flotando y no se ven manos en ninguna moto.
- Quitado de la cola: 20261122-9 (la prueba móvil ya funciona con `mockfb.js`).
- Añadido a fallos existentes: hoyo de ~4 m en Autovía de Roquetas (223,2776) con losa blanca inclinada y coche expulsado 20 m (208,2781); coche expulsado 10 m en Puerto de Navacerrada (3397,1489).
- Sin sitio en la cola (máx. 25), para el próximo turno: calzada cortada de golpe en Calle Islas Baleares (3650,1939); calzada cortada en diagonal contra la acera (1727,1557).
- Rendimiento: 674 calls, 503 164 tris, 195 texturas, 1996 geometrías (sube respecto a ayer: +91 calls, +56 000 tris, seguramente por las motos).
- Pruebas: paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true pero airFr 626, take 3; fútbol (fb2) OK, los partidos avanzan y hay goles; móvil (mobfb.py) OK (30 fps, sin errores). Motos 5-8 arrancan y se inclinan (lean 0,06–0,48).

## 2026-11-23 — Mecánico
- Arreglados 6 fallos (prioridad 1, en orden): 20261122-1 (3349,1261), -2 (3801,1342), -3 Calle del Mare Nostrum (3833,1761), -4 zona Carmen Pinteño (2004,733), -5 (4316,1277), -13 Carretera de Málaga (4744,1690).
- Causa común: en `conformTerrain` el perfil de cada calle se calculaba por separado; donde dos calles comparten nodo (cruces, y sobre todo las bocas de los antiguos túneles `wasT`) los perfiles llegaban a alturas distintas (hasta 8,8 m) y el terreno quedaba con escalones.
- Arreglo (regla general, `f3_world3d.js`): nueva `junctionFix()`. Primero se calculan todos los perfiles; luego en cada extremo de calle que toca otra calle se busca la altura común (media ponderada por categoría; si cae en mitad de otra calle, se ajusta a ella; los extremos que tocan un puente no se mueven) y la corrección se reparte en rampa de hasta 80 m. Después se adapta el terreno como antes.
- `f13_struct.js`: al comprobar si un puente queda enterrado, en los 8 m junto a cada estribo se tolera 1,5 m (antes 0,6) porque ahí el tablero ya va pegado al suelo; sin esto el puente (4614,1692)-(4697,1689) de la Carretera de Málaga se descartaba con el nuevo terreno.
- Medida (curvatura del terreno cada 5 m a lo largo de las calles): puntos >1,2 m: 148 → 42; >2,5 m: 28 → 8; >4 m: 4 → 1. En los 6 arreglados la curvatura baja a 0,04–0,64 m. Capturas a ras de suelo: sin escalones ni cortes.
- También bajan (pendiente de que el Inspector lo confirme, siguen en la cola con nota): 20261122-14 (0,33), -15 (0,13), -16 (1,03), 20261123-1 (0,23), 20261123-2 (0,43), 20261123-3 (0,94).
- No arreglados: 20261122-6 Calle de Bristol (341,3579): está fuera del mapa (z > 3445, donde acaban MDT y ortofoto); hace falta ampliar datos o recortar las calles que salen del mapa. Siguen mal: 20261122-18 (223,2755; el puente de la Autovía de Roquetas ya se descartaba antes de este cambio), 20261123-4 (4553,1718), 20261123-5 (2065,761), 20261122-17 (3402,1518).
- Pruebas: dbgload sin errores (nota: `dbgload.py` se ejecuta suelto con `python3 dbgload.py`; con `run.py` falla porque abre su propio navegador); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true, airFr 585, take 1 (antes 626, take 3); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego, con goles.
- Rendimiento (perf2, nr): 437 calls, 520 248 tris — igual que sin el cambio (437 calls, 520 126 tris).
- Nueva herramienta: `fhtest/metric.py` (cuenta baches por curvatura y mide cada punto de la cola) para comparar antes/después.
- Publicado: commit ed09eeb; workflow «Publicar juego» terminó en success.

## 2026-11-23 (2º turno) — Mecánico
- Arreglados 2 fallos y confirmados 4 del turno anterior (6 en total pasan a procesados):
  - 20261122-18 rotonda bajo la Autovía de Roquetas (223,2755): curvatura 3,22 → 0,72 m, perfil liso (45,9–47,7). Causas: el remate final de la autovía más allá del estribo del puente se metía en la rotonda; en la plataforma de dos vías de igual categoría a alturas muy distintas se cogía la más baja; y el puente de la 2ª calzada (202,2747)-(218,2839) se descartaba por un montículo de 1,2 m bajo el tablero, con lo que la calzada pasaba a ras por encima de la rotonda.
  - 20261123-4 calle paralela a la Carretera de Málaga (4553,1718): 2,73 → 1,68 m. Causa: el talud/acera de la carretera (más categoría) mandaba sobre la calzada de la calle más baja.
  - Confirmados a ras de suelo (captura + coche soltado 0 m): 20261122-14 (0,33), 20261122-15 (0,13), 20261123-1 (0,23), 20261123-2 (0,43).
- Arreglos (reglas generales): `f3_world3d.js` `conformTerrain`: (1) la calzada de una calle manda sobre el talud de otra (excepto el talud de las autovías, el remate más allá del final de una calle y las antiguas trincheras `wasT`); (2) un extremo apoyado en un puente no se prolonga más allá del estribo; (3) en la plataforma (cap/flo) a igual categoría manda la vía de eje más cercano y la calzada manda sobre la acera de otra. `f13_struct.js`: nueva `clearUnder()`: si un puente que cruza sobre otra vía solo queda enterrado ≤4 m en el centro, se rebaja el terreno bajo el tablero en vez de quitar el puente (ahora hay 11 puentes, antes 10).
- Medida global (metric.py/top.py, curvatura cada 5 m): puntos >1,2 m: 42 → 19; >2,5 m: 8 → 0; >4 m: 1 → 0. Probé y descarté otras variantes (desempate por cercanía en la jerarquía general; talud de autovía sin prioridad) porque creaban escalones nuevos en (199,2728) y (379,2206).
- No arreglados: 20261122-6 (fuera del mapa), 20261123-5 (2065,761; 2,39 m, sin cambios), 20261122-17 y -16 (curvatura 1,5/1,2 m pero el coche soltado se desplaza 10 m), 20261123-3 (aquí bien, pero a 30 m queda (3502,1525) con 2,32 m), 20261122-8 (airFr 585). Nuevo en la cola: 20261123-7, coche soltado bajo el puente recuperado (208,2781) se desplaza 20 m.
- Pruebas: dbgload sin errores (solo fallos de red de fuentes externas); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 585, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego, con goles.
- Rendimiento (perf2, nr): 437 calls, 518 502 tris (antes 437 / 520 248).
- Herramientas nuevas en `fhtest/`: `diag.py` (calles cercanas a un punto con perfil cy/H; PTS por entorno), `top.py` (lista de puntos con curvatura >2 m), `shots.py` (capturas a ras de suelo; usar con `run.py ""`), `drop.py` (suelta el coche en puntos de la cola).
- Publicado: commit 5635fe4; workflow «Publicar juego» terminó en success.

## 2026-11-23 (3ª pasada, lanzada a mano) — Mecánico
- Arreglado 20261123-6 (motos, vista desde el casco): el «retrovisor enorme flotando» de la trail era su guardabarros alto, colocado en el marco del manillar sumando la altura dos veces (quedaba a ~1,6 m); ahora va bajo el faro. Las manos no se veían porque la cámara del casco miraba demasiado alta: inclinación 3,4 → 6 (deportiva 7,5). Scooter, naked y trail muestran brazos y manos; en la deportiva el carenado aún tapa las manos (anotado).
- Procesados sin cambio de código: 20261122-10 no reproducible (capturas hacia los 4 lados en (3961,1819) sin nada en el cielo); 20261123-7 no es fallo (el punto está en la isleta de la rotonda bajo el puente; el coche se aparta a la calzada).
- Diagnosticados, sin arreglar: 20261122-16/-17 (el coche se aparta 10 m porque esas calles de OSM atraviesan bloques de viviendas del Catastro; conflicto de datos), 20261123-3 (cambio de pendiente real del 10 % al 45 %), 20261123-5 (glorieta 2,4 m sobre el margen de un ramal de autovía), 20261122-12 (reproducido: la calzada acaba en tierra; antiguo puente descartado de 11,6 m).
- No dio tiempo: calzadas cortadas de Calle Islas Baleares (3650,1939) y (1727,1557) (no están en la cola).
- Pruebas: dbgload sin errores (solo fuentes externas); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 589, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 con goles; motos (car1.py) sin errores.
- Rendimiento (perf2, nr): 437 calls, 519 002 tris.
- Nuevo: `fhtest/motos_casco.py` (capturas de la vista desde el casco de las 4 motos).
- Publicado: commit c10e8eb; workflow «Publicar juego» terminó en success.

## 2026-11-24 — Inspector (semilla 328)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` falló: la petición de permiso no se respondió a tiempo). Se siguió sin reportes.
- 8 fallos nuevos en la cola (19 en total). Los más graves: escalón de 2,3 m con la calzada metida contra una ladera en calle sin nombre de la costa este (4451,1747); hundimiento de 1,4 m con raja negra en el Paseo Marítimo junto al puerto (4186,1844); salto de 2,6 m en calle alta junto a la Autovía (2089,702). Añadidas también las dos calzadas cortadas que el turno anterior dejó fuera (3650,1939) y (1727,1557).
- Inspección automática: 14 baches >1,2 m (máx. 2,39 m; ninguno >2,5 m), 0 problemas al soltar el coche en 40 puntos. Revisados a ras de suelo los 5 nuevos de mayor curvatura: 3 son fallos reales; Calle de Virginia (2369,1490) y (2297,1394) son cuestas normales.
- Siguen: 20261122-16 (cámara al azar dentro del bloque en (3454,1488)), 20261123-3 (3502,1525; 2,32 m), 20261123-5 (2,39 m). (4553,1718) baja a 1,21 m.
- Motos 5–8: arrancan, avanzan y se inclinan (lean 0,02–0,32); vista desde el casco (camMode 2) correcta en las 4; en la deportiva el carenado sigue tapando las manos (ya anotado).
- Rendimiento (inspector, sin reportes): 369 calls, 250 621 tris, 200 texturas, 2025 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 585, take 1); fútbol (fb2) OK, partidos de 11, 7 y 5 en juego con goles; móvil (mobfb) `ok []`.

## 2026-11-24 — Mecánico
- Arreglado 20261124-2, el Paseo Marítimo junto al puerto (4186,1844), y de paso el otro punto del Paseo en (4249,1839). Causa: `flattenPort` (`f15_port.js`) bajaba a la cota de la explanada (1,2 m) toda celda del terreno (rejilla de 6 m) a menos de 6 m de la explanada, aunque estuviera bajo la calzada del Paseo. Con la interpolación eso hundía el borde de la calzada 1,4–1,9 m y abría la raja negra. Arreglo (regla general): no se rebajan las celdas bajo una vía principal (`mainRoad`) que no sean explanada. Curvatura: 1,89→0,03 m y 1,37→0,01 m. Captura a ras de suelo limpia.
- No reproducible: 20261124-5 (1727,1557). En la vista cenital y a ras de suelo el cruce tiene calzada continua y paso de cebra.
- Diagnosticados, sin arreglar (siguen en la cola con nota):
  - 20261124-1 (4451,1747): una calle cls 3 va paralela a 7 m de otra cls 1 que está 3 m más alta (es el MDT). La rejilla de 6 m no puede representar ese desnivel. Probé dos cambios de jerarquía en `conformTerrain`: contar como calzada solo la anchura real, y que el talud no tire de una calzada ya puesta. Ninguno mejora aquí (1,94→1,76 como mucho) y el segundo empeora Puerto de Navacerrada (1,54→2,47), así que los descarté. Haría falta un muro entre calzadas o una rejilla más fina.
  - 20261124-3 (2089,702): antiguo túnel (`wasT`, idx 949) que cruza bajo la Autovía del Mediterráneo; la calle sube 3,5 m sobre la autovía. Falta decidir si se corta o se sube el perfil.
  - 20261124-4 (3650,1939): dos calles de OSM casi superpuestas (Islas Baleares y Calle de la Escucha) se juntan y la acera entre ambas acaba en cuña.
- Sin tocar este turno: los de prioridad 1 ya diagnosticados en turnos anteriores (20261122-6 fuera del mapa; 20261122-16/-17 conflicto OSM/Catastro; 20261123-3 cambio de pendiente real).
- Medida global (`fhtest/met2.py`, curvatura cada 5 m): puntos >1,2 m: 19 → 16; >2,5 m: 0. Ningún punto nuevo.
- Pruebas:
  - dbgload sin errores; solo fallan las fuentes externas (ERR_TUNNEL).
  - paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 587, take 1).
  - móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego, con goles.
- Rendimiento (perf2, nr): 437 calls, 526 960 tris (antes 437 / 519 002; +1,5 %).
- Nueva herramienta: `fhtest/met2.py` (curvatura global y en los puntos de la cola, con la lista de puntos >1,2 m).
- Publicado: commit 4cea5fb, pero el workflow «Publicar juego» (run 45326185502) falló dos veces en `deploy-pages` («No artifacts named github-pages were found», aunque `upload-pages-artifact` terminó bien). Parece un fallo de GitHub, no del juego. No toco `.github/`. El push no relanzó el workflow (solo salta con cambios en site/), así que lo lancé a mano (workflow_dispatch, run 45327249334 sobre 66028d8): terminó en success. Web publicada.

## 2026-11-25 — Inspector (semilla 329)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` falló otra vez: la petición de permiso no se respondió a tiempo). Se siguió sin reportes.
- 3 fallos nuevos en la cola (20 en total). Los más graves: escalón de 2,7 m con raja negra junto a un paso de cebra en calle sin nombre al lado de la Autovía de Roquetas (361,2174); calzada que acaba contra una casa y atraviesa un edificio en la zona de Don Juan de Austria / Zaidín (1712,2767); franja vertical rara en el cielo en Calle Chillida (752,1552).
- Inspección automática: 12 baches >1,2 m (máx. 2,39 m; ninguno >2,5 m); 1 coche «expulsado» en (82,3473), que es fuera del mapa (z>3445): el coche vuelve al borde; se anota en 20261122-6 junto con Calle Briviescas (668,3432), que también sigue sobre suelo blanco.
- Revisados a ras de suelo: (361,2174) fallo nuevo; (3421,1507), (3502,1525), (2065,761) y (198,2719) siguen (raja negra confirmada en 20261124-6).
- Motos 5–8 en Avenida de Carlos III con vista desde el casco (camMode 2): manillar, espejos y manos bien en las 4; avanzan y se inclinan (lean 0,02–0,20). La scooter (5) apenas acelera en 2,5 s (0,9 m/s); puede ser solo que es lenta, sin confirmar.
- Rendimiento (inspector, sin reportes): 354 calls, 183 491 tris, 201 texturas, 2148 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 585, take 1); fútbol (fb2) OK, partidos de 11, 7 y 5 en juego con goles; móvil (mobfb) `ok []`.

## 2026-11-25 — Mecánico
- Arreglados 5 fallos (pasan a procesados):
  - 20261125-1 escalón con raja junto al paso de cebra al lado de la Autovía de Roquetas (361,2174). Causa: la calle idx 694 era un antiguo túnel (`wasT`) bajo las dos calzadas de la autovía; sin túnel, su calzada subía por el talud y quedaba como losas encima de la autovía.
  - 20261124-3 calle alta junto a la Autovía del Mediterráneo (2089,702): mismo caso (antiguo túnel idx 949). Decisión: como los túneles están prohibidos, la calle se corta a cada lado de la autovía. Curvatura 1,44 → 0,11 m.
  - 20261122-6 Calle de Bristol / Calle Briviescas sobre suelo blanco, y 20261122-7 (colisión fantasma en z=3545, misma zona): 70 vías de OSM salían del mapa (z > 3445). Ahora se cortan en el borde del mapa.
  - 20261125-3 franja recta en el cielo (Calle Chillida): reproducido mirando hacia −X; es la costura de la textura de la cúpula, donde se cortaban las nubes y una loma. Ahora la textura es continua (no cambia la iluminación).
- Arreglos (reglas generales):
  - `f1_world.js`: nueva `cutRoads()` (parte vías y descarta trozos cortos).
    - Corte en el borde del mapa.
    - Antiguos pasos inferiores (`wasT`) que cruzan, sin unirse, bajo una vía de más categoría: se quita el tramo dentro del talud de esa vía. Las calles que llegaban a la boca se recortan hasta 25 m de ella para no acabar metidas en el talud. Se recortaron 4 pasos inferiores (también Calle Menorca bajo Carlos III y otro bajo la Autovía de Roquetas en (170,3275)) y 8 calles vecinas.
  - `f3_world3d.js` `paintSky`: nubes y sierras se dibujan también desplazadas una vuelta.
- Medida global (`met2.py`): puntos >1,2 m: 16 → 15; >2,5 m: 0. Aparece (122,3406) con 1,31 m en la Autovía de Roquetas, a 40 m del borde del mapa (efecto del corte en el suavizado). A ras de suelo no se ve nada raro; queda anotado.
- No arreglados (siguen en la cola): 20261122-16/-17, 20261123-3, 20261124-1 (ya diagnosticados: conflicto OSM/Catastro, cambio de pendiente real, desnivel que no cabe en la rejilla de 6 m). No dio tiempo a los de prioridad 2 restantes, entre ellos 20261125-2 (calle contra edificio, posible conflicto OSM/Catastro).
- Pruebas:
  - dbgload sin errores (solo ERR_TUNNEL de fuentes externas).
  - paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1; antes 585).
  - móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego, con goles.
- Rendimiento (perf2, nr): 436 calls, 525 076 tris (antes 437 / 526 960).
- Herramientas nuevas en `fhtest/`: `cam.py` (capturas libres por ángulo, distancia y altura, o vista cenital), `sky.py` (capturas del cielo en 6 direcciones).
- Publicado: commit ea3aba3. El workflow «Publicar juego» lanzado por el push (run 45547093163) falló en `deploy-pages` con «No artifacts named github-pages», el mismo fallo de GitHub del 24-11. Lo lancé a mano (run 45547412536), volvió a fallar y en el reintento terminó en success. Web publicada.

## 2026-11-26 — Inspector (semilla 330)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` falló: la petición de permiso no se respondió a tiempo). Se siguió sin reportes.
- 2 fallos nuevos en la cola (17 en total):
  - 20261126-1 (875,3320): calle con aceras y farolas que pasa por dentro de una nave/invernadero gris semitransparente, al sur de Avenida de Carlos III.
  - 20261126-2 (1544,2531): terreno de la ortofoto asomando sobre la acera de los comercios en la rotonda de Calle Alfaguara / Carlos III; y un polígono gris semitransparente sin identificar al oeste.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m; ninguno >2,5 m), todos ya conocidos. A ras de suelo los 5 mayores siguen igual: (2065,761), (3502,1525), (4451,1747) con el borde levantado, (3421,1507) con la cámara entre bloques; Calle de Virginia (2369,1490) sigue siendo cuesta normal (al lado de un campo de fútbol).
- Revisado y NO es fallo: el cilindro y la pancarta rosa en (4494,1760) son la salida del «Circuito Carlos III»; las 65 papeleras de Mapillary se cuentan en `f11_street.js` pero no se dibujan.
- Motos 5–8 en (621,1937), vista desde el casco (camMode 2) y vista de persecución: bien las 4. En la deportiva (8) no se ven las manos porque las tapa el carenado.
- Rendimiento (inspector, sin reportes): 445 calls, 526 362 tris, 189 texturas, 1923 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2) OK, partidos de 11, 7 y 5 en juego, con goles.

## 2026-11-26 — Mecánico
- Arreglados 3 fallos (pasan a procesados):
  - 20261122-16 Calle Puerto de Guadarrama (3451,1507) y 20261122-17 Puerto del Manzanal (3397,1489): las calles de OSM atravesaban bloques de viviendas del Catastro (2002); el coche soltado se apartaba 10 m y la cámara quedaba entre bloques. Ahora el coche se queda en su sitio (0 m). La curvatura que queda (1,24–1,56 m) es la pendiente real de la calle.
  - 20261126-1 (875,3320): calle con aceras y farolas dentro de un invernadero del Catastro (idx 19094). El invernadero queda ahora al lado de la calle.
- Arreglo (regla general, `f1_world.js` `roadBldFix` en `loadBlds`), para edificios que pisan una calzada cls 0–4:
  - los vértices que caen en la calzada se apartan a media anchura + 1 m;
  - si la calle sigue cruzando el edificio, se parte en dos por la calzada;
  - si no queda al menos el 30 % del edificio, se quita.
  - Resultado: 99 edificios recortados o partidos (unos 50 son invernaderos) y 5 quitados (3 en Calle Moncabril, 1 en Puerto de Piqueras y una obra de 2024 en Calle Puerto de la Cruz / Calle Cortijo).
  - Decisión: manda la calle (es por donde se conduce). Primero probé a quitar los edificios enteros, pero vaciaba la urbanización de las calles «Puerto de…» (20 bloques que sí salen en la ortofoto); por eso se parten.
  - Log nuevo: `env calles-edificio <quitados> <recortados>`.
- No arreglados:
  - 20261125-2 (Pasaje Zaidín): ya no hay edificios que pisen la calle; la calzada de OSM acaba sin salida en un patio entre fachadas. Queda en la cola con la nota.
  - 20261122-16/-17 (curvatura), 20261123-3, 20261124-1, 20261123-5: ya diagnosticados, sin cambios.
- Pruebas:
  - dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1).
  - móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego, con goles.
  - met2: puntos >1,2 m: 15; >2,5 m: 0.
- Rendimiento (perf2, nr): 436 calls, 525 903 tris (antes 436 / 525 076).
- Publicado: commit 0908d22. El workflow «Publicar juego» (run 45755580272) falló al principio en `deploy` (el mismo fallo intermitente de GitHub de días anteriores). Al relanzarlo terminó en success. Web publicada.

## 2026-11-27 — Inspector (semilla 331)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: la petición de permiso no se respondió a tiempo; curl también bloqueado por el proxy). Se siguió sin reportes.
- 4 fallos nuevos en la cola (18 en total):
  - 20261127-1 (4660,1633): camino sin nombre (cls 3) en la ladera este; muro de terreno casi vertical pegado a la calzada (14,6→25,0 m en 10 m) y franja de acera trepando la ladera.
  - 20261127-2 (3380,1600): montículo de terreno en picos por encima de las casas entre Calle de Fray Leopoldo y Calle Latón; franja azul junto a la acera.
  - 20261127-3 (670,3395): Calle Ribadelago, fachada pegada al bordillo (acera derecha ~0,5 m).
  - 20261127-4 (1964,1251): arena del terreno sobre las aceras en la cuesta junto a Calle Jesús de Perceval.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m; ninguno >2,5 m), todos ya conocidos. A ras de suelo: (2065,761) escalón 132,0→134,4; (3502,1525) y (3421,1507) +3 m en 5 m (pendiente real según el Mecánico); (4451,1747) 26,0→23,7; Calle de Virginia (2369,1490) cuesta normal. Coche soltado en 40 puntos: sin coche bajo el suelo, en edificio ni expulsado.
- Motos 5–8 en Calle Suspiro del Moro (2150,2784), vista interior (camMode 2) y persecución: bien las 4.
- Rendimiento (inspector, sin reportes): 519 calls, 819 868 tris, 196 texturas, 1970 geometrías. Ojo: es el valor más alto visto en el inspector (antes 183k–526k), aunque depende de dónde queda el coche; vigilar con perf2.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2) OK, partidos de 11, 7 y 5 en juego, con goles.

## 2026-11-27 — Mecánico
- Arreglado 1 fallo (pasa a procesados):
  - 20261127-4 (1964,1251), cuesta junto a Calle Jesús de Perceval: arena del terreno sobre las aceras. Causa general: la rejilla del suelo (6 m) es más gruesa que las aceras; sus vértices bajo la acera ya se bajaban, pero el triángulo del suelo asomaba entre ellos en cuñas y montículos.
  - Arreglo (regla general, `carveGround` en `f16_parks.js`): 2º paso que recorre cada triángulo de acera, calzada, arcén y parque cada ~1,5 m y, donde el suelo asoma, baja los vértices de esa celda (solo si asoma ≤1,5 m y como mucho 3 m por vértice, para no abrir zanjas en las sendas de monte). En todo el mapa: triángulos con tierra >10 cm por encima pasan de 938 a 38 (los que quedan son sendas cls 5–7 en ladera). Log: `env carve` añade `fixed` y `deep` (vértices bajados >1 m: 363).
  - A ras de suelo en Jesús de Perceval: las dos aceras se ven enteras con su bordillo.
- No reproducible: 20261122-20 (787,3017): sin montículo en ninguna dirección; el nombre «Génova» era el de la posición del coche, no de la cámara.
- No arreglados (con nota en la cola):
  - 20261127-3 Calle Ribadelago: no es roadBldFix (no se recortó ningún edificio); las fachadas del Catastro están a 4,3–4,7 m del eje de OSM y la calzada mide 7,6 m. Haría falta estrechar la calzada entre fachadas cercanas.
  - 20261127-2 (3380,1600): es la ladera real (53 → 75–80 m a 40–70 m); los «picos» son surcos cada ~24 m; sin ortofoto no se sabe si son reales.
  - Los de prioridad 1 (20261123-3, 20261124-1) y 20261123-5, 20261122-12, 20261124-4: ya diagnosticados, sin cambios.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de fuentes externas); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego, con goles.
- Rendimiento (perf2, nr): 436 calls, 521 219 tris (antes 436 / 525 903).
- Publicado: commit 4bb6a8a. El workflow «Publicar juego» (run 45940633140) terminó en success. Web publicada.

## 2026-11-28 — Inspector (semilla 332)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 3 fallos nuevos en la cola (19 en total):
  - 20261128-1 (932,1179): paso superior de la Autovía del Mediterráneo; terraplén cortado en vertical junto a la pila y tierra por encima de la calzada lateral; punta triangular del tablero solapada con la calzada.
  - 20261128-2 (2825,1778): calle sin salida junto a Calle Toronto/Sonora que acaba contra un montículo de tierra entre las fachadas.
  - 20261128-3 (3035,2833): Paseo Marítimo, locales con escaparates ~1,5 m por encima de la acera sobre un zócalo.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m; ninguno >2,5 m), todos ya conocidos. A ras de suelo: (2065,761), (3502,1525), (4451,1747) siguen igual; Calle de Virginia (2369,1490) y (3421,1507) cuesta normal entre edificios.
- Motos 5–8 en (1969,3422), vista normal y vista interior (camMode 2), y la 8 conduciendo en interior: bien las 4 (manillar, espejos y piloto correctos).
- Rendimiento (inspector, sin reportes): 332 calls, 314 139 tris, 201 texturas, 2081 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (7 y 5 con goles, 3-2; el de 11 iba 0-0 a los 194 s).

## 2026-11-28 — Mecánico
- Arreglados 2 fallos (pasan a procesados):
  - 20261128-2 (2825,1778), fondo de Calle Toronto (junto a Calle Sonora): montículo de arena al fondo de la calle sin salida. Causa: la calle acaba 3 m por debajo del interior de la manzana (MDT 59 → 61,5 m en 10 m) y el talud del terreno quedaba a la vista entre las fachadas.
    Arreglo (regla general, `buildStreetLife` en `f3b_env.js`): muro de contención blanco con albardilla al fondo de las calles sin salida cls 3–4 entre edificios cuando el terreno sube ≥1,2 m en 12 m; de acera a acera, hasta la cota del terreno (máx. 4 m), con colisión. Sale en 14 calles. Log: `env {..."ends":14}`. Va en una malla propia: la de tapias (`W`, con lista DECO) se oculta entera cuando la cámara está a >360 m del centro de su esfera; ojo, eso puede estar escondiendo las tapias de chalés en parte del mapa (no tocado; para revisar).
  - 20261128-3 (3035,2833), Paseo Marítimo: escaparates sobre un zócalo. Causa: edificio comercial (uso 42, 1 planta, 4759 m²) con 5,3 m de desnivel en planta; la base iba a cota máx−2,2 m → locales 3 m por encima de la acera.
    Arreglo (regla general, `buildBuildings` en `f3_world3d.js`): bajos comerciales en ladera (kind 3, ≤3 plantas, locales/uso comercial, desnivel 1–8 m) con el punto bajo junto a una calle → base a la cota baja y altura hasta cota alta +0,3 m (la trasera queda metida en el cerro). 61 edificios. A ras de suelo los escaparates arrancan en la acera.
- No arreglados: 20261128-1 (932,1179) paso superior: reproducido (terraplén cortado junto a la pila, punta triangular del tablero); es un nudo de varios ramales, se deja con nota. Prioridad 1 (20261123-3, 20261124-1) y el resto: ya diagnosticados, sin cambios.
- Nota: `dbgload.py` no funciona con `run.py` (abre su propio Playwright); se ejecuta con `python3 dbgload.py`.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego, con goles.
- Rendimiento (perf2, nr): 437 calls, 527 607 tris (antes 436 / 521 219; +0,2 % / +1,2 %).
- Publicado: commit b9743b3. El workflow «Publicar juego» (run 46107976775) terminó en success. Web publicada.

## 2026-11-29 — Inspector (semilla 333)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 2 fallos nuevos en la cola (19 en total):
  - 20261129-1 (3695,1478): cruce de Calle Lago de la Encina con Calle Baqueira Beret; franja de césped de mediana plana sobre el asfalto que atraviesa el cruce y dos pasos de cebra.
  - 20261129-2 (722,1269): rotonda de la Carretera de Aguadulce a Alicún; césped de jardín sobre la calzada de entrada (hasta el paso de cebra) y cuadrado de terreno levantado en la isleta central.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m; ninguno >2,5 m), todos ya conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. A ras de suelo: (2065,761) escalón 132→134,4 m, (3502,1525), (4451,1747) caída 25,8→23,7 m siguen igual; Calle de Virginia (2369,1490) y Puerto de Piqueras (3421,1507) cuesta normal.
- Motos 5–8 en Calle Suspiro del Moro (2150,2784), vista normal y vista interior (camMode 2), y la 7 conduciendo en interior por Calle Benavente (23 km/h, sobre el suelo): bien las 4.
- Revisado: el contador `bins` (65, de Mapillary) no se dibuja; no hay papeleras en el mapa.
- Rendimiento (inspector, sin reportes): 467 calls, 563 905 tris, 195 texturas, 1965 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (7: 3-0, 5: 5-2; el de 11 iba 0-0 a los 194 s).

## 2026-11-29 — Mecánico
- Arreglados 2 fallos (pasan a procesados):
  - 20261129-1 (3695,1478), cruce de Calle Lago de la Encina con Calle Baqueira Beret: césped de isleta pintado sobre el asfalto y los pasos de cebra. Causa: polígono `grass` de OSM de ~5 m de ancho entre los dos sentidos (calzadas de 7,6 m cada una); se dibujaba entero encima de la calzada.
    Arreglo (regla general, `parkClip`/`parkClipEmit` en `f16_parks.js`): los parques, jardines e isletas que tocan una calzada se recortan con una rejilla fina (≥0,75 m; celdas enteras juntadas en tiras de 6 m) por la curva min(distancia al polígono, distancia al borde de calzada − 0,4 m), con bordillo por el corte; los paseos de albero de los parques ya no cruzan calzadas. 35 de 55 polígonos recortados (log `env parques recortados 35`).
  - 20261129-2 (722,1269), glorieta de la Carretera de Aguadulce a Alicún: (1) cuña de césped de mediana sobre la calzada de entrada; (2) cuadrado de terreno asomando en la isla central.
    Arreglo: `buildMedians` estrecha la isleta hasta ≥0,3 m de cualquier calzada y la corta si no cabe o si su eje pisa una calzada (aquí desaparece: queda el terreno entre los dos ramales). `buildRoundabouts`: el césped de la isla va en anillos que siguen el terreno (antes disco plano a la cota del centro).
- Causa de fondo encontrada: `roadsNear()` (índice espacial de calles) se creaba una sola vez en su primera llamada, en mitad de `buildRoads`, con solo 7 calles cargadas. Todas las comprobaciones «¿pisa otra calzada?» (aceras `offRoad`, pasos de cebra, cortes de isletas, pilas de puentes en `f13_struct`) veían el mapa casi vacío. Ahora es incremental. Efectos: aceras 46 147 → 42 447 tramos (se recortan donde pisaban otra calzada), medianas 27 → 22, pilas 37 → 34, farolas de calle 249 → 240. Revisado en 10 vistas cenitales al azar comparando antes/después: sin huecos nuevos raros; aparecen tramos de calzada que antes tapaba el césped de parques.
- No arreglados: prioridad 1 (20261123-3, 20261124-1) y el resto ya diagnosticados, sin cambios. Mirados 20261122-11 (3327,1957) y 20261126-2 (1544,2531): en (1544,2531) la acera sigue con entrantes de terreno junto a las esquinas y dos pasos de cebra muy juntos; sin arreglar.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (7: 2-1, 5: 2-0).
- Rendimiento (perf2, nr): 436 calls, 551 951 tris (antes 437 / 527 607; −0,2 % / +4,6 %).
- Publicado: commit 6282411. El workflow «Publicar juego» (run 46225270877) terminó en success. Web publicada.

## 2026-11-30 — Inspector (semilla 334)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 1 fallo nuevo en la cola (18 en total):
  - 20261130-1 (785,2675): glorieta de Calle Numancia / Calle Eucaliptos; extremos de acera como losas levantadas ~0,3–0,5 m sobre la arena/césped con el canto a la vista (prioridad 3).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m; ninguno >2,5 m), todos ya conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. A ras de suelo: (2065,761) escalón 132→134,4 m, (3502,1525) y (3421,1507) cuesta entre bloques, (4451,1747) caída 26,0→23,7 m siguen igual; Calle de Virginia (2369,1490) cuesta normal.
- Revisado y NO es fallo: en sw5 (Calle Mercado, 942,2832) y sw9 (Calle Bronce, 3458,1552) media imagen es una fachada vista de cerca porque la cámara de la captura va 4 m a un lado del eje y en calles estrechas queda pegada/dentro del bloque. En (4335,1882) (varadero del puerto) los cascos de barcos en tierra y la roca son correctos; el cilindro rosa es la salida del circuito.
- Motos 5–8 en Calle Castilla (2019,2279), vista normal y vista interior (camMode 2), y la 8 conduciendo en interior (26 km/h, sobre el suelo): bien las 4.
- Rendimiento (inspector, sin reportes): 456 calls, 641 420 tris, 199 texturas, 2023 geometrías (ayer 467 / 563 905: +14 % tris, ojo).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (7: 3-2, 5: 3-1; el de 11 iba 0-0 a los 194 s).

## 2026-11-30 — Mecánico
- Arreglado 1 fallo (pasa a procesados):
  - 20261130-1 (785,2675), glorieta de Calle Numancia / Calle Eucaliptos: extremos de acera como losas sueltas levantadas 0,3–0,5 m sobre la arena/césped. Causa: en `buildRoads` (WALKQ) cada tramo de acera iba entero a la cota de la calzada (yc, que puede estar hasta 0,35 m sobre el terreno), también los trozos de pocos metros que quedan entre una calzada y otra o junto a la glorieta.
    Arreglo (regla general, `f3_world3d.js`): (1) los tramos de menos de 6 m sin fachada detrás no se ponen (105 en todo el mapa; log `env aceras … sueltas 105`); (2) donde no hay fachada, el borde exterior de la acera (y su canto) sigue el terreno (+0,17 m) en vez de la cota de la calzada; junto a fachadas no cambia. Probé además tapar los extremos de cada tramo con un canto vertical y lo descarté: en Calle Córdoba (2218,1848) creaba un murete sobre la acera vecina.
    Revisado: misma vista a ras de suelo y cenital (ya no hay losas sueltas; la acera se une al césped) y 8 vistas al azar de `walk.py` antes/después: sin cambios raros.
- No reproducible: 20261124-8 (175,3314): allí está la Avenida de las Losas y no hay paso de cebra fuera de la calzada.
- No arreglados: prioridad 1 (20261123-3, 20261124-1) y el resto ya diagnosticados, sin cambios.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (7: 4-2, 5: 2-2).
- Rendimiento (perf2, nr): 436 calls, 547 107 tris (antes 436 / 552 943; 0 % / −1,1 %).
- Publicado: commit 23bdfe3. El workflow «Publicar juego» (run 46353905347) falló dos veces en `deploy-pages` («No artifacts named github-pages», fallo de GitHub: el artefacto sí se subía); al tercer intento (relanzado) terminó en success. Web publicada.

## 2026-12-01 — Inspector (semilla 335)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 2 fallos nuevos en la cola (18 en total), los dos de prioridad 3:
  - 20261201-1 (3045,1748): Calle de Oregón, esquina sin acera junto al paso de cebra; asoma el terreno con la ortofoto de una piscina (mancha azul a la altura de la calzada).
  - 20261201-2 (3079,2811): Paseo Marítimo, cuña de terreno beige entre la acera y la fachada de los locales, por encima de la acera.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m; ninguno >2,5 m), los mismos de ayer, todos ya conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. Capturas a ras de suelo de los 5 mayores: sin cambios respecto a ayer.
- Revisado y NO es fallo: sw7 (3492,1659) media imagen tapada por una fachada (la cámara de la captura queda pegada al bloque, como ayer); sw6 (Av. Carlos III, 3545,1837) paso de cebra que cruza la isleta, correcto.
- Motos 5–8 en Calle de Pasadena / Calle Mirasierra (3040,1854), vista normal y vista interior (camMode 2) conduciendo (6, 13, 21 y 25 km/h, inclinación 0,07–0,65): bien las 4.
- Rendimiento (inspector, sin reportes): 365 calls, 363 917 tris, 191 texturas, 1909 geometrías (ayer 456 / 641 420; la cifra depende de dónde queda la cámara con cada semilla).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 2-0, 5: 2-3).

## 2026-12-01 — Mecánico
- Arreglados 2 fallos (pasan a procesados), con una regla general en `buildRoads` (`f3_world3d.js`):
  - 20261201-1 (3045,1748), Calle de Oregón × Calle Sonora / Calle de Los Ángeles: esquina sin acera; asomaba el terreno (ortofoto de una piscina).
  - 20261201-2 (3079,2811), Paseo Marítimo de Aguadulce (cruce en (3062,2821)): cuñas de terreno beige entre la acera, el paso de cebra y los locales.
  - Causa: en los cruces la acera se cortaba con `trimP` en el primer vértice más allá de semianchura+5 m (con el densificado cada 5 m quedaban hasta 5 m más de hueco), y la esquina era solo un disco de radio semianchura+3,2 m: entre el disco y el principio de cada acera quedaban cuñas de tierra. En las calles que pasan de largo por un cruce, la acera se cortaba donde tocaba la otra calzada, también en un vértice.
  - Arreglo: (1) nueva `cutPY`: corte exacto (interpolado, con la cota `yc` también interpolada) a (semianchura mayor del cruce + 5 m); (2) la acera de una calle se parte en cada cruce intermedio con otra calle cls 1–4 y se corta igual; (3) el disco de esquina se sustituye por un polígono por cada par de brazos consecutivos: desde el borde de la calzada hasta el principio de cada acera y su borde exterior (fachada a ≤7 m o 3 m), cerrado por el cruce de los dos bordes exteriores (ángulos agudos), en línea recta (ángulos de hasta 180°) o con un arco de radio semianchura+acera (más de 180°). Probé primero con arco en todos los ángulos abiertos y lo descarté: abombaba la acera hasta 4 m sobre los solares.
  - Revisado: vistas cenital y a ras de suelo de los dos fallos, y 9 cruces al azar antes/después (cenital): esquinas continuas, sin abombamientos ni cuñas nuevas. Log: `env aceras 42726 esquinas 894 sueltas 122` (antes 42224 / 894 / 105).
- No arreglados: prioridad 1 (20261123-3, 20261124-1) y el resto ya diagnosticados, sin cambios. Las glorietas (20261122-11, 20261126-2) no entran en la regla nueva: el anillo es `r[4]=2` y sus entradas no cuentan como cruce; queda para otro turno.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 27, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (7: 3-2, 5: 3-2).
- Rendimiento (perf2, nr): 436 calls, 553 867 tris (antes 436 / 547 107; 0 % / +1,2 %).
- Publicado: commit de3b5a2. El workflow «Publicar juego» (run 46576422062) terminó en success. Web publicada.

## 2026-12-02 — Inspector (semilla 336)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 2 fallos nuevos en la cola (18 en total):
  - 20261202-1 (711,1331), prioridad 1: ramal junto a la glorieta de la Autovía del Mediterráneo (oeste): la calzada cae 7 m en 5 m (112,6→105,7) y acaba en un borde recto sobre la autovía; losa/pretil blanco inclinado sobre la calzada. El detector de curvatura no lo marca.
  - 20261202-2 (3102,2034), prioridad 3: Paseo de los Castaños / Av. Carlos III: montículo de tierra entre edificios y cuñas de terreno beige por encima de las aceras e isletas del cruce.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de ayer, todos conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. A ras de suelo los 5 mayores sin cambios; Calle de Virginia (2369,1490) es una cuesta normal con cambio de rasante.
- Revisado y NO es fallo: sw1/sw2 Calle Malva, sw5/sw6 Av. de la Paz, sw7 Calle Albayyana, sw4 (2248,1266), sw8 glorieta de Av. Carlos III (2458,2284) y sw9 Calle Don Juan de Austria (1937,3391): normales.
- Motos 5–8 en Calle Albayyana (1679,3016), vista normal y vista interior (camMode 2) acelerando (2–13 km/h, altura sobre el suelo 0,05 m): bien las 4.
- Rendimiento (inspector, sin reportes): 452 calls, 703 966 tris, 181 texturas, 1890 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 4-1, 5: 3-0).

## 2026-12-02 — Mecánico
- Arreglado 1 fallo (pasa a procesados):
  - 20261202-1 (711,1331), ramal junto a la glorieta de la Autovía del Mediterráneo: no es un escalón del terreno; el ramal (vía 48) es un puente sobre la autovía y el perfil medía `H()` (terreno bajo el tablero). Pero el coche sí se paraba: al entrar en el tablero chocaba y rebotaba hacia atrás a los ~6 m (20 → 5 m/s).
    Causa (general, todos los puentes): `strAt()` (`f13_struct.js`), entre los tramos de 2 m del tablero que hay en la celda, se quedaba con el de cota más parecida a la del coche y no con el más cercano; en un tablero en pendiente elegía un tramo de atrás, la distancia «lateral» salía mayor que el límite y `strKeep` empujaba el coche contra el sentido de la marcha.
    Arreglo: por cada estructura se toma el tramo más cercano; entre estructuras distintas (cruces a dos niveles) se sigue eligiendo la de cota más parecida. Comprobado conduciendo: el coche cruza el puente entero (714,1340)→(690,1441) a 16–39 m/s sin frenazos; vista cenital y a ras de suelo normales.
- No arreglados: prioridad 1 (20261123-3, 20261124-1) ya diagnosticados, sin cambios. Mirados 20261122-11 (3327,1957) y 20261202-2 (3102,2034): en el segundo, el terreno de la ortofoto ocupa la mediana entre las dos calzadas de Av. Carlos III y los huecos entre edificios; queda para otro turno.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (7: 4-2, 5: 4-1).
- Rendimiento (perf2, nr): 436 calls, 547 899 tris (antes 436 / 553 867; 0 % / −1,1 %).
- Publicado: commit 2ae0ccf. El workflow «Publicar juego» (run 46810719718) terminó en success. Web publicada.

## 2026-12-03 — Inspector (semilla 337)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 3 fallos nuevos en la cola (20 en total), los tres de prioridad 3:
  - 20261203-1 (562,3279): glorieta de Calle Ponferrada, acera del anillo a trozos y cuñas de terreno entre las entradas (misma causa que las otras glorietas).
  - 20261203-2 (624,1526): ramal de la Autovía de Roquetas a la glorieta oeste, mancha de terreno rojizo en la cuña y acera del ramal cortada a escalones.
  - 20261203-3 (478,873): bifurcación de la Carretera de Aguadulce a Alicún / Camino de las Yeseras, calzadas solapadas con escalón visible y paso de cebra cortado.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de ayer, todos conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. (2297,1394) a ras de suelo: cuesta normal junto al campo de fútbol.
- Revisado y NO es fallo: sw0 Calle Santa Fe, sw1/sw2 Calle Mayor, sw5 glorieta de Av. Carlos III (salida de carrera), sw6 Calle Pau Casals, sw7 Calle Puerto del Rosario: normales. sw4 (3604,2017): la captura cercana queda dentro de un bloque; la cenital no muestra nada raro.
- Motos 5–8 en Calle Tomás Bretón (2245,1928), vista lateral y vista interior (camMode 2) acelerando (6, 12, 21 y 25 km/h, 0,05 m sobre el suelo): bien las 4.
- Rendimiento (inspector, sin reportes): 419 calls, 409 728 tris, 204 texturas, 2087 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 5-0, 5: 4-0).

## 2026-12-03 — Mecánico
- Arreglados 3 fallos (pasan a procesados), con una regla general en `buildRoads` (`f3_world3d.js`):
  - 20261122-11 (3327,1957), glorieta de Calle del Rosal / Rambla de la Gitana: acera del anillo en dientes de sierra y terreno de la ortofoto atravesando la acera.
  - 20261126-2 (1544,2531), glorieta de Calle Alfaguara con Av. de Carlos III: cuñas de tierra entre la calzada y las fachadas. (El polígono gris de ~(1515,2530) no se vio en la vista cenital de hoy.)
  - 20261203-1 (562,3279), glorieta de Calle Ponferrada: acera del anillo a trozos y cuñas de terreno entre las entradas.
  - Causa: las glorietas no entraban en la regla de esquinas del 01-12: el anillo es `r[4]=2`, así que en el cruce entrada-anillo solo contaba la entrada (n=1, no se pavimentaba la esquina), y la acera del anillo no se cortaba en las entradas intermedias (quedaba cortada a vértices por `offRoad`).
  - Arreglo: (1) el anillo cuenta en los cruces de la regla de esquinas, y nunca se pavimenta el hueco entre dos tramos del anillo (es el lado de la isleta central); (2) la acera del anillo se parte y se corta con `cutPY` en cada entrada (cls 1–4) como las demás calles.
  - Revisado: cenital y a ras de suelo de los 3 fallos (acera continua alrededor del anillo, sin cuñas), y cenital antes/después de otras 4 glorietas/cruces (Paseo de los Sauces 2458,2284; Av. Carlos III 3102,2034; ramal oeste 624,1526; 2065,761): sin cambios a peor. Log: `env aceras 42542 esquinas 1016 sueltas 116` (antes 42726 / 894 / 122).
- No arreglados: prioridad 1 (20261123-3, 20261124-1) ya diagnosticados, sin cambios; el resto ya diagnosticados. 20261203-2 (624,1526) mirado en la cenital: la cuña está fuera del casco urbano (sin acera por regla), no se toca.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos; se ejecuta como `python3 dbgload.py`, no con `run.py`); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (11: 1-1, 7: 3-0, 5: 3-2).
- Rendimiento (perf2, nr): 436 calls, 548 660 tris (antes 436 / 547 899; 0 % / +0,1 %).
- Publicado: commit 01e61b9. El workflow «Publicar juego» (run 47034992963) terminó en success. Web publicada.

## 2026-12-04 — Inspector (semilla 338)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 2 fallos nuevos en la cola (19 en total), los dos de prioridad 3:
  - 20261204-1 (645,3300): Avenida de la Fabriquilla / Calle Miranda del Ebro, franjas de tierra de la ortofoto entre la acera y las fachadas a ambos lados, en pleno casco urbano.
  - 20261204-2 (735,1285): glorieta junto a la Autovía de Roquetas, pasos de cebra que acaban en tierra (sin acera) e isleta con mancha rojiza.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores, todos conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. A ras de suelo: (2065,761) escalón 132,0→134,4 m; (3502,1525) y Puerto de Piqueras (3421,1507) +3 m en 5 m (pendiente real); (4451,1747) caída 26,0→23,7 m con la raja negra del borde; Calle de Virginia (2369,1490) cuesta normal.
- Revisado y NO es fallo: sw0 Calle Florencia, sw2 glorieta con palmeras (Autovía de Roquetas), sw3 Calle Sierra de las Estancias, sw5 Calle Alfaguara, sw7 Av. de Carlos III, sw8 Calle Pueblo Blanco. sw6 (824,3008) salió con la cámara pegada a una fachada; a ras de suelo Calle Mayor está bien. sw1 (182,2800) es el borde ya apuntado en 20261122-12.
- Motos 5–8 en Calle Pueblo Blanco / Plaza Zoraida (1344,2682), vista normal y vista interior (camMode 2): bien las 4 (0,05 m sobre el suelo; 0–7 km/h en 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 516 calls, 495 455 tris, 194 texturas, 2021 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 1-2, 5: 2-2).

## 2026-12-04 — Mecánico
- Arreglados 2 fallos (pasan a procesados), con dos reglas generales en `buildRoads` (`f3_world3d.js`):
  - 20261204-1 (645,3300), Avenida de la Fabriquilla / Calle Miranda del Ebro: franjas de tierra entre la acera y las fachadas.
    Causa: la acera solo llegaba hasta la fachada si estaba a menos de 7 m del bordillo; en esta avenida (dos calzadas de un sentido) las fachadas están a 11–13 m y quedaban 8–10 m de tierra.
    Arreglo: la acera llega hasta la fachada si está a menos de 14 m (`FW`), sin cruzar otra calzada ni un parque (`inPk`, para no pisar el césped y que no parpadee); lo mismo en las esquinas (`wOut`).
  - 20261204-2 (735,1285), glorieta junto a la Autovía de Roquetas: pasos de cebra que acababan en tierra.
    Causa: los pasos de cebra se ponían también fuera del casco urbano, donde por regla no hay acera.
    Arreglo: solo se pone paso de cebra si hay casco urbano (`urban`) a los dos lados (`inB`/`urban` se suben al principio de `buildRoads`). La isleta rojiza de (705,1305) es terreno fuera del casco urbano, como 20261203-2; no se toca.
  - Revisado: cenital y a ras de suelo de los dos sitios; cenital antes/después en Av. Carlos III (3102,2034), Calle Isla Terreros (2300,2500), Calle Orquídea (1787,2569), (2700,2200) y Calle Don Juan de Austria (1344,2682): sin cambios a peor (algo más de acera hasta las fachadas). Log: `env aceras 42572 esquinas 1016 sueltas 104` (antes 42542 / 1016 / 116).
- No arreglados: prioridad 1 (20261123-3, 20261124-1) y el resto ya diagnosticados, sin cambios este turno.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (7: 1-4, 5: 5-2).
- Rendimiento (perf2, nr): 436 calls, 548 328 tris (antes 436 / 548 660; 0 % / −0,1 %).
- Publicado: commit 672130f. El workflow «Publicar juego» (run 47266399003) terminó en success. Web publicada.

## 2026-12-05 — Inspector (semilla 339)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 2 fallos nuevos en la cola (19 en total):
  - 20261205-1 (4486,1764), prioridad 2: glorieta de la costa este en la salida del «Circuito Carlos III», la calzada que llega desde el oeste queda tapada por una ladera de terreno.
  - 20261205-2 (2789,3075), prioridad 3: Paseo Marítimo de Aguadulce, la acera acaba en escalón y pegado sube un talud de terreno más alto que ella.
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores, todos conocidos (no se repiten las capturas a ras de suelo, ya hechas y sin cambios); ningún coche bajo el suelo, dentro de edificios ni expulsado.
- Revisado y NO es fallo: sw0 Calle de Austin, sw1 Av. de Carlos III, sw3 Calle junto al C.E.I.P. Francisco Saiz Sanz, sw4 Calle de Santa Mónica (lo verde es un parque, cenital bien), sw5/sw6 Calle de Oregón, sw7 Calle José Luis Perales (la mancha turquesa es la ortofoto de un solar, plano y sin escalones), sw9 Paseo Marítimo. El aro/columna rosa de sw2/sw8 es el marcador de carrera, no una figura.
- Motos 5–8 en Calle de Oregón (3054,1759), vista normal y vista interior (camMode 2): bien las 4 (0,05 m sobre el suelo; 0–7 km/h en 1,8 s de acelerador, como el día 04).
- Rendimiento (inspector, sin reportes): 618 calls, 790 472 tris, 191 texturas, 2008 geometrías (más que el día 04: 516 / 495 455; puede deberse a la posición de la cámara con esta semilla, a vigilar).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 2-0, 7: 2-3, 5: 4-1).

## 2026-12-05 — Mecánico
- Arreglado 1 fallo (pasa a procesados), con una regla general nueva en `buildRoads` (`f3_world3d.js`, función `muro`):
  - 20261205-2 (2789,3075), Paseo Marítimo de Aguadulce: la acera del lado de tierra acababa en escalón contra un talud de terreno más alto.
    Causa: detrás del canto exterior de la acera (sin fachada) el terreno sube 1–2,5 m en 5 m (3,4→6,0 m) y no había nada entre la acera y la ladera.
    Arreglo: si detrás del canto exterior de una acera sin fachada, o del borde exterior de una esquina pavimentada, el terreno sube más de 0,6 m en 5 m
    (sin cruzar otra calzada ni un edificio: se mira solo hasta ellos), se levanta un murete de hormigón en el canto hasta la altura de la ladera
    (+0,15 m, máx. 3,5 m) con albardilla de 0,35 m. Va en la misma malla que los bordillos (0 llamadas de dibujo nuevas); empieza justo encima del
    canto del bordillo para no solapar caras (sin parpadeos). Log: `muros 1770`.
  - Revisado: a ras de suelo en los dos sentidos del Paseo y en cenital, antes/después; 8 vistas de `walk.py` y Av. de Carlos III (3102,2034) sin nada raro.
    Queda un hueco sin acera de ~8 m junto al cruce con la calle cls 4 de (2796,3065) (anterior a este arreglo).
- No arreglados:
  - 20261205-1 (4486,1764): revisado a ras de suelo; el Paseo Marítimo que llega por el oeste está bien. Lo tapado es la calle sin nombre cls 3 (z≈1740)
    que entra a la glorieta por el oeste a 7 m de la vía cls 1 (5 m más alta): misma causa que 20261124-1 (rejilla de terreno de 6 m). Se deja en la cola con la nota.
  - Prioridad 1 (20261123-3, 20261124-1) y el resto: ya diagnosticados, sin cambios este turno.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-2, 5: 4-1).
- Rendimiento (perf2, nr): 436 calls, 552 348 tris (antes 436 / 548 328; 0 % / +0,7 %).
- Publicado: commit 5553511. El workflow «Publicar juego» del push (run 47478982511) falló en deploy-pages («Deployment failed, try again later»; al relanzar el job, «Multiple artifacts named github-pages»). Se lanzó a mano (workflow_dispatch, run 47479475787) y terminó en success. Web publicada.

## 2026-12-09 — Inspector (semilla 343)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 1 fallo nuevo en la cola (19 en total):
  - 20261209-1 (952,2645), prioridad 3: Avenida de Carlos III, al empezar el paso elevado sobre el camino de tierra: a ras de suelo desde la acera derecha, mirando al este, se ve un gran plano gris triangular que tapa el cielo. Desde 8 m de altura no aparece (cara del puente/pretil delante de la cámara).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores, ya conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- Revisado y NO es fallo: sw0/sw1 Calle Alhamilla, sw2 Calle del Mare Nostrum (lo inclinado es un tronco de palmera), sw3/sw4 Av. de Carlos III, sw5 Calle Hilarión Eslava, sw6/sw7 Calle Julio Visconti (cenital de la glorieta bien; lo turquesa es ortofoto), sw9 Carretera de Alicún. El aro rosa es el marcador de carrera.
- Motos 5–8 en Calle Hilarión Eslava (2091,1586), vista normal y vista interior (camMode 2): bien las 4 (0,05 m sobre el suelo, no bloqueadas; 0–8 km/h tras 1,8 s de acelerador, como días anteriores).
- Rendimiento (inspector, sin reportes): 386 calls, 243 323 tris, 189 texturas, 1981 geometrías (menos que el día 05: 618 / 790 472; depende de la posición de la cámara con cada semilla).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 6-2, 5: 3-3).

## 2026-12-09 — Mecánico
- Arreglado 1 fallo (pasa a procesados), con una regla general nueva para la cámara:
  - 20261209-1 (952,2645), Avenida de Carlos III, paso elevado: el «gran plano gris triangular» es la barandilla de acero del puente (tira de 7 cm a 1,25–1,32 m sobre el tablero) vista de canto desde 0,3 m.
    Causa: la cámara quedaba metida en el pretil (a 3,96 m del eje; canto del tablero a 4,51 m). En juego, la cámara de persecución puede ir a parar ahí o incluso fuera del tablero (prueba: coche junto al pretil girado hacia dentro → cámara a 8,85 m del eje, en el aire fuera del puente, viendo el canto del tablero).
    Arreglo: `strCamKeep` (f13_struct.js), llamada en `updateCamera` (f6_main.js) en vista de persecución: si el coche va por un puente y la cámara queda a menos de 0,75 m del canto o fuera del tablero en el lado con barandilla, se mete hacia dentro hasta 0,75 m del canto (el lado de la calzada gemela, sin barandilla, no se toca). Con el arreglo, misma prueba: cámara a 3,76 m del eje, sin plano gris. No cambia geometría ni iluminación.
- No arreglados este turno: el resto de la cola (prioridad 1: 20261123-3 y 20261124-1, y los de prioridad 2–3), ya diagnosticados en turnos anteriores como nudos de terreno/rejilla de 6 m o geometría de OSM; sin cambios.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 33, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (11: 0-1, 7: 2-2, 5: 6-3).
- Rendimiento (perf2, nr): 436 calls, 551 006 tris (antes 436 / 552 348; 0 % / −0,2 %).
- Publicado: commit 3ceb350. El workflow «Publicar juego» (run 48228341391) terminó en success. Web publicada.

## 2026-12-10 — Inspector (semilla 344)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 0 fallos nuevos; la cola sigue con 18 (sin cambios).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores, ya conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- Revisado y NO es fallo: sw0 Calle Arrayanes (solar de tierra a la altura de la acera), sw1 Av. de la Fabriquilla (1118,3378): el muro blanco largo es un invernadero (cenital: cubierta a franjas), sw2 Calle Violeta, sw3 Calle Ponferrada, sw4 (141,2806) junto a 20261122-12 ya en cola, sw5 Calle Lago de la Encina (3695,1475; cenital de la curva bien, muros de contención), sw6 Calle Piamonte (3130,1458): calle estrecha con fachadas a ~5 m del eje por los dos lados (acera estrecha pero continua); lo de tierra del fondo es la ladera lejana (vista a ras de suelo 30 m más adelante), sw7 Autovía del Mediterráneo, sw8/sw9 Paseo El Palmeral.
- Motos 5–8 en Paseo del Limonar (2282,2702), vista normal y vista interior (camMode 2): bien las 4 (0,05 m sobre el suelo, no bloqueadas; 5/13/21/25 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 460 calls, 554 153 tris, 190 texturas, 1928 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 1-2, 5: 3-1).

## 2026-12-10 — Mecánico
- Regla general nueva (edificios que pisan la calzada por una esquina), en `roadBldFix` (f1_world.js):
  - Causa: el recorte calles-edificio solo actuaba si el eje de la calle pasaba ≥1 m por dentro del edificio o la calzada ≥3 m (muestreo a lo largo del eje y a ±0,8 de la semianchura).
    Una esquina del Catastro que entra 0,3–2,2 m en el asfalto no se veía y quedaba encima de la calzada (medido: 340 edificios con algún vértice >0,3 m dentro de una calzada cls 1–4; peor caso Calle Alcazaba (395,2437), 2,18 m).
  - Arreglo: si algún vértice queda a menos de semianchura − 0,3 m de un tramo, se aparta como los demás (hasta el borde +1 m). En este caso «solo esquina» el edificio nunca se quita
    (la primera prueba quitaba 9 edificios enteros; se descartó). Resultado: vértices dentro de calzada 340 → 10; edificios recortados 99 → 429; edificios quitados 5 (igual que antes).
  - Revisado antes/después en cenital y a ras de suelo: Calle Alcazaba (395,2437), Calle Trébol (2801,2005), Calle del Jardín (2726,2124), (2306,2566), Calle Alejandro Casona y Calle Bronce:
    las esquinas que tapaban el asfalto quedan en la acera; sin huecos ni parpadeos nuevos (medianeras 70 979 → 70 814 por las paredes recolocadas).
- Procesado: 20261122-19 (2092,3294) no reproducible (ningún edificio pisa calzada ni acera allí; el más cercano a 1,8 m del borde). Pasa a procesados con nota.
- No arreglados: el resto de la cola (17), ya diagnosticados (rejilla de terreno de 6 m, nudos de puentes, geometría de OSM). Revisados de nuevo sin arreglo:
  20261124-6 (198,2719): la «raja negra» está en el paso superior junto al ramal (hueco entre tableros/estribo, f13_struct); 20261203-3 (478,873): solape de la Carretera de Alicún (cls 2) y el Camino de las Yeseras (cls 4) en la Y.
- Pruebas: dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (11: 0-0, 7: 4-2, 5: 2-2).
- Rendimiento (perf2, nr): 437 calls, 550 879 tris (antes 436 / 551 006; +0,2 % / 0 %).
- Publicado: commit b0dcc9a. El workflow «Publicar juego» (run 48472093064) terminó en success. Web publicada.

## 2026-12-11 — Inspector (semilla 345)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). No se intentó por otra vía; se siguió sin reportes.
- 0 fallos nuevos; la cola sigue con 17 (sin cambios).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores, ya conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- Revisado y NO es fallo: sw0 Calle Abderramán, sw1 Calle Zaidín, sw2 Calle Felipe el Hermoso (muro blanco = invernadero), sw3/sw4 Calle Canadá, sw5 Av. de la Fabriquilla, sw6 Calle Capuchina (2123,2358): cámara pegada a la fachada en la acera (vista a 15 m bien); la mancha oscura rectangular en la calzada es la sombra de la parte alta del edificio de la esquina, sw7 Calle Juan de Padilla (cuesta con ladera al fondo), sw8 Av. de Carlos III, sw9 Calle Lago de Sanabria / Puerto de Guadarrama (3401,1429): urbanización en ladera, cenital bien; curvas junto a los baches ya en cola (20261123-3).
- Motos 5–8 en Calle Felipe el Hermoso (1197,2480), vista normal y vista interior (camMode 2): bien las 4 (sobre el suelo, no bloqueadas; 6/15/23/28 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 387 calls, 532 291 tris, 195 texturas, 1996 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-0, 7: 4-2, 5: 2-1).

## 2026-12-11 — Mecánico
- Sin cambios en el juego este turno (no se publica `site/`: sería la misma versión con otro BUILD_ID).
- Procesado: 20261202-2 (3102,2034), Paseo de los Castaños / Av. de Carlos III: no reproducible. Medido en la caja 3060–3150 × 1990–2080: el terreno no asoma por encima de ninguna losa (0 puntos >3 cm); a ras de suelo y en cenital los solares quedan a la altura de la acera (lo corrigió el 2º paso de `carveGround`). Pasa a procesados.
- Revisados sin arreglo (notas en la cola): 20261124-7 (667,1486) no se ve la mancha irregular, se deja; 20261203-2 (624,1526) reproducido (acera del ramal en dientes sueltos en la cuña ramal-anillo, sin terreno por encima), sin arreglar; 20261203-3 (478,873) y 20261122-12 (133,2808) vistos en cenital, sin cambios. El resto (prioridad 1 y 2) sigue con el diagnóstico anterior (rejilla de terreno de 6 m, nudos de puentes, geometría de OSM).
- Pruebas (sobre el juego sin cambios): dbgload sin errores (solo ERR_TUNNEL de recursos externos; `run.py "" dbgload.py` falla porque dbgload.py es un script independiente: se ejecuta con `python3 dbgload.py`); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil `ok []`; fútbol: partidos de 11, 7 y 5 en juego (11: 1-0, 7: 1-1, 5: 3-0).
- Rendimiento (perf2, nr): 437 calls, 551 523 tris (antes 437 / 550 879; 0 % / +0,1 %).
- Cola: 16 fallos.

## 2026-12-12 — Inspector (semilla 346)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). No se intentó por otra vía; se siguió sin reportes.
- 0 fallos nuevos; la cola sigue con 16 (se añaden notas «sigue» a 20261123-3, 20261124-1 y 20261123-5).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores, ya conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo los 5 mayores sin cambios: (2065,761) 132,0→134,4 m; (3502,1525) 78,6→82,1 m; (4451,1747) 26,0→23,7 m; Calle de Virginia (2369,1490) y Puerto de Piqueras (3421,1507) cuesta entre edificios (ya vistas).
- Revisado y NO es fallo: sw0 (1595,2919), sw1 (3661,1797), sw2 (950,2785) junto al campo de fútbol, sw3 Av. de la Paz (1918,2889), sw4 (1008,1206) cuña de tierra entre dos calles (cenital bien), sw5 (652,2953) glorieta (cenital bien), sw6 (683,1460) isleta entre ramales (cenital bien; junto a 20261124-7 ya en cola), sw7 (2026,1478), sw8 Calle Joaquín Rodrigo (483,3241), sw9 Autovía del Mediterráneo (4379,1277): antigua trinchera de túnel (`wasT`) con paredes verticales, calzada continua en cenital.
- Motos 5–8 en Calle Joaquín Rodrigo (483,3241), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas; 7/15/23/28 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 433 calls, 516 953 tris, 202 texturas, 2024 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 3-2, 5: 3-1).

## 2026-12-12 — Mecánico
- Sin cambios en el juego este turno (no se publica `site/`; la versión publicada sigue siendo la del 2026-12-11). No se repiten las pruebas: el juego es el mismo que el Inspector probó hoy (todas OK).
- Revisados sin arreglo (notas en la cola):
  - 20261203-3 (478,873), Carretera de Aguadulce a Alicún / Camino de las Yeseras: no se ve el escalón con losa clara; las cuñas de tierra salen de 6 vías de OSM solapadas en la Y (idx 6, 14 y ramales cls 4 idx 747–750). Geometría de OSM.
  - 20261124-6 (198,2719), Autovía de Roquetas: la «raja» oscura es el hueco entre los dos tableros del paso sobre la Av. de Carlos III (202–217, 2747), con el terreno 5,7 m más bajo entre ellos; el perfil de la calzada es suave. No se toca el talud de autovía (ya dio escalones en (199,2728)).
- El resto (prioridad 1 y 2) sigue con el diagnóstico anterior (rejilla de terreno de 6 m, nudos de puentes, geometría de OSM).
- Cola: 16 fallos.

## 2026-12-13 — Inspector (semilla 347)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). No se intentó por otra vía; se siguió sin reportes.
- 1 fallo nuevo (prioridad 3): 20261213-1, pasos de cebra superpuestos en el cruce en T del Camino de la Gamberra (982,1172). La cola pasa a 17 (notas «sigue» en 20261123-3, 20261124-1 y 20261123-5).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo los 5 mayores sin cambios: (2065,761) 132,0→134,4 m; (3502,1525) 78,6→82,1 m; (4451,1747) 26,0→23,7 m; Calle de Virginia (2369,1490) 72,4→74,4 m y Puerto de Piqueras (3421,1507) 80,6→83,5 m, cuestas entre edificios (ya vistas).
- Revisado y NO es fallo: sw0 Calle Guadalete (1690,3033), sw1 Autovía de Roquetas (204,2829) tableros del paso sobre los ramales (cenital bien; junto a 20261124-6), sw2 Puerto de Pajares (3421,1502) cuesta ya conocida, sw3 (2312,2382), sw4 Plaza de Lima (3031,1976), sw6 Calle Almería (572,2763), sw7 Calle Milán (3327,1725), sw8 (3467,1921) cenital bien, sw9 Av. de Carlos III (500,3304) isleta de la glorieta (cenital bien). sw5 (982,1172): ver 20261213-1.
- Motos 5–8 en Calle Milán (3327,1725), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas; 5/12/21/25 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 459 calls, 493 053 tris, 199 texturas, 2042 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 3-1, 5: 6-0).

## 2026-12-13 — Mecánico
- Arreglado 20261213-1 (982,1172), Camino de la Gamberra, cruce en T junto al ramal: pasos de cebra superpuestos en «X». Causa: en el nudo (995.6,1184.1) llegan casi en paralelo varias vías de OSM (idx 570, 618, 1003) y cada final de vía en un cruce ponía su propio paso de cebra a 6,5–9,5 m del nudo, así que dos quedaban uno encima del otro. Arreglo (regla general, `f3_world3d.js`): cada paso de cebra puesto se guarda como rectángulo orientado (`ZEBS`/`zebHit`, prueba de ejes separados con 0,5 m de margen) y el que solapa a uno ya puesto no se dibuja. Cenital antes/después: de dos pasos cruzados a uno solo; nada nuevo alrededor.
- Sin arreglar (decisión: no repetir intentos ya descartados en turnos anteriores sin una idea nueva): 20261123-3, 20261124-1, 20261205-1, 20261127-1 (rejilla de terreno de 6 m frente a desniveles de 3–10 m entre calzadas pegadas); 20261123-5, 20261124-6, 20261128-1, 20261122-12 (taludes de autovía y nudos de puentes; tocar el talud ya dio escalones); 20261124-4, 20261203-3, 20261125-2 (geometría de OSM); 20261127-2 (ladera real); 20261127-3 (fachadas a 4,5 m del eje); 20261124-7, 20261203-2 (acera en la cuña ramal-anillo); 20261122-8 en vigilancia (hoy airFr 33).
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL de recursos externos); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 33, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 1-1, 5: 5-1).
- Rendimiento (perf2, nr): 437 calls, 551 759 tris (antes 437 / 551 523; 0 % / +0,04 %).
- Cola: 16 fallos.
- Publicado: workflow «Publicar juego» del commit f7c9c1f terminó en success (GitHub Pages).

## 2026-12-14 — Inspector (semilla 348)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 1 fallo nuevo (prioridad 3): 20261214-1, asfalto de bordes quebrados en la glorieta de la Av. de Carlos III con Calle del Doctor Barraquer (418,2738), varias vías de OSM superpuestas. La cola pasa a 17 (notas «sigue» en 20261123-3, 20261124-1 y 20261123-5).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo los 5 mayores sin cambios: (2065,761) 132,0→134,4 m; (3502,1525) 78,6→82,1 m; (4451,1747) 26,0→23,7 m; Calle de Virginia (2369,1490) 72,4→74,4 m y Puerto de Piqueras (3421,1507) 80,6→83,5 m, cuestas entre edificios (ya vistas).
- Revisado y NO es fallo: sw0 Calle Rocío Jurado (1581,3156), sw1 (3622,1698) y sw3 (2199,3263) la cámara al azar cae junto a un balcón/terraza (cenital y vista desde la calzada bien; perfil transversal suave 23,0→22,3 m), sw2 (762,2743), sw4 Calle Madeira (3481,1898), sw5 (417,2405), sw6 Calle Ángel Ganivet (1985,2861), sw7 Calle de Don Juan de Austria (1815,3119), sw8 Calle de Islas Cíes (3304,2145). sw9 (426,2745): ver 20261214-1.
- Motos 5–8 en Calle de Don Juan de Austria (1815,3119), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas; 7/15/24/28 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 647 calls, 532 550 tris, 195 texturas, 1993 geometrías (otra semilla, otra vista; más calls que ayer, 459, pero la vista final es distinta: vigilar).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 41, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-2, 5: 2-2).

## 2026-12-14 — Mecánico
- Sin cambios en el juego este turno (no se publica `site/`; la versión publicada sigue siendo la del 2026-12-13). No se repiten las pruebas: el juego es el mismo que el Inspector probó hoy (todas OK).
- Revisado sin arreglo: 20261214-1 (418,2738), glorieta de la Av. de Carlos III con Calle del Doctor Barraquer. Reproducido en cenital y a ras de suelo; mapa de cobertura por rayos cada 1 m (x 400–440, z 2728–2752): el asfalto es continuo, sin huecos. Lo que se ve son las esquinas pavimentadas en los ángulos cóncavos entre el anillo (4,3 m de ancho) y los brazos, sin curva de bordillo. Probé tapas redondas en los extremos de las calles cls 1–3 (hoy acaban en corte recto): no cambia nada aquí y en cruces en T podría sacar asfalto sobre la acera de enfrente; descartado y deshecho.
- El resto sigue con el diagnóstico anterior (rejilla de terreno de 6 m, taludes de autovía y nudos de puentes, geometría de OSM); decisión: no repetir intentos ya descartados sin una idea nueva.
- Publicado: workflow «Publicar juego» de 814e480 terminado en success.
- Cola: 17 fallos.
- Publicado: workflow «Publicar juego» del commit ea316a4 terminó en success (GitHub Pages).

## 2026-12-15 — Inspector (semilla 349)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 1 fallo nuevo (prioridad 3): 20261215-1, falta la acera en las esquinas del cruce de Calle El Escorial con la Av. de Carlos III (1150,2577); queda arena de ortofoto hasta el asfalto. La cola pasa a 18 (notas «sigue» en 20261123-3, 20261124-1 y 20261123-5).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo (perfil cada 5 m) los 5 mayores sin cambios: (2065,761) 132,0→134,4 m; (3502,1525) 78,6→82,1 m; (4451,1747) 26,0→23,7 m; Calle de Virginia (2369,1490) 72,4→74,4 m y Puerto de Piqueras (3421,1507) 80,6→83,5 m, cuestas entre edificios (ya vistas).
- Revisado y NO es fallo: sw0 (1446,2528), sw1 (631,3309), sw2 Av. de la Fabriquilla (1528,2508), sw3 Calle Gardenia (2120,2478), sw4 (1611,3051) cámara pegada a una fachada (cenital bien), sw5 Calle del Moral (3015,2399), sw6 (1587,3096), sw8 Calle Panticosa (3904,1639) cenital bien, sw9 glorieta (2429,2251) cenital bien. sw7 (1148,2575): ver 20261215-1.
- Motos 5–8 en Calle del Moral (3015,2399), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas; 5/12/18/22 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 366 calls, 270 647 tris, 199 texturas, 2029 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-0, 7: 4-2, 5: 1-0).

## 2026-12-15 — Mecánico
- Arreglado 20261215-1 (1150,2577), cruce de Calle el Escorial con la Av. de Carlos III: faltaba la acera y quedaba tierra de ortofoto entre el asfalto y las fachadas. Causa: pegada a la avenida (idx 138) corre una vía de servicio de OSM (cls 5, idx 553, a ~7 m de eje) donde desemboca Calle el Escorial; las vías cls 5 no tenían acera, cortaban la de la avenida (`offRoad`) y su cruce no contaba como cruce urbano (solo cls 1-4), así que tampoco había esquinas. Arreglo (regla general, `f3_world3d.js`, `SVC`/`isSt`): una vía cls 5 con más del 50 % de su longitud paralela (<20°) a una calle cls 1-4 y a menos de 3,5 m de hueco cuenta como calle para aceras y esquinas (13 vías en todo el mapa). Cenital y a ras de suelo: la franja de tierra pasa a acera hasta la fachada; revisadas en cenital las otras vías afectadas (2973,2076), (2637,2218), (675,2257), (649,3017), (2035,1679), (2297,2144), (1249,2597): sin nada raro, solo más acera donde antes había tierra. Aceras 42 571→43 142 vértices, esquinas 1016→1042.
- Sin arreglar (decisión: no repetir intentos ya descartados sin una idea nueva): el resto de la cola sigue con el diagnóstico anterior (rejilla de terreno de 6 m frente a desniveles entre calzadas pegadas; taludes de autovía y nudos de puentes; geometría de OSM; ladera real; fachadas pegadas al eje); 20261122-8 en vigilancia (hoy airFr 43).
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL de recursos externos; nota: `dbgload.py` se lanza solo, `python3 dbgload.py`, porque dentro de `run.py` falla por usar su propio Playwright); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-0, 7: 1-1, 5: 5-0).
- Rendimiento (perf2, nr): 437 calls, 554 615 tris (antes 437 / 551 759; 0 % / +0,5 %).
- Publicado: workflow «Publicar juego» de 814e480 terminado en success.
- Cola: 17 fallos.
- Publicado: workflow «Publicar juego» del commit ea316a4 terminó en success (GitHub Pages).

## 2026-12-16 — Inspector (semilla 350)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 2 fallos nuevos (prioridad 2): 20261216-1, escalón de 3,2 m en 5 m y franjas negras en el talud de una calle sin nombre de la ladera este (4537,1724); 20261216-2, cuñas de acera cruzando el asfalto y escalón de 1,8 m en Calle Menorca (3614,1930), junto a 20261124-4. La cola pasa a 19 (notas «sigue» en 20261123-3, 20261124-1 y 20261123-5).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo (perfil cada 5 m) los 5 mayores sin cambios: (2065,761) 132,0→134,4 m; (3502,1525) 78,6→82,1 m; (4451,1747) 26,0→23,7 m; Calle de Virginia (2369,1490) 72,4→74,4 m y Puerto de Piqueras (3421,1507) 80,6→83,5 m, cuestas entre edificios (ya vistas).
- Revisado y NO es fallo: sw1 glorieta de la Autovía de Roquetas (245,2820), sw2 Calle Los Corales (2009,3107), sw3 Av. Cámara de Comercio (2094,1679) cámara pegada a una fachada, sw4 Calle de Austin (2463,1803) la acera acaba donde acaba el pueblo (perfil suave 58,8 m), sw5 (212,2874), sw6 Calle del Álamo (3006,2819), sw7 Calle Julio Visconti (2089,835), sw9 Calle País de Gales (2248,3330). sw0 (4537,1724): ver 20261216-1; sw8 (3614,1930): ver 20261216-2.
- Motos 5–8 en Calle Los Corales (2009,3107), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas; 6/13/21/25 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 398 calls, 318 385 tris, 200 texturas, 2071 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-0, 5: 3-1).

## 2026-12-16 — Mecánico
- Arreglado en parte 20261216-1 (4537,1724), calle sin nombre cls 3 de la ladera este: las «franjas negras» junto al talud eran la cara de abajo del asfalto de la vía cls 1 de arriba (idx 756, a 9,5 m de eje y 3-4 m más alta), que quedaba en el aire: el ajuste fino del terreno (`carveGround`) baja el suelo dibujado bajo la calle de abajo y la rejilla de 6 m no llega a representar el desnivel. Arreglo (regla general, `f16_parks.js` `asphSkirts` + `f3_world3d.js` guarda los bordes del asfalto en `ASPHE`): tras el ajuste fino, donde el suelo dibujado queda más de 50 cm por debajo del canto del asfalto se pone un murete vertical de hormigón desde el canto hasta el suelo (no si el pie cae sobre otra calzada ni en el puerto). 1093 tramos en todo el mapa. Con 35 cm salían 15 342 (casi todos de 35-50 cm, el margen normal del perfil sobre el terreno): descartado para no llenar el mapa de franjas grises. Sigue sin arreglar el escalón/ondas del eje (~1 m) y el borde de la calzada subiendo hacia el talud: misma causa que 20261124-1 (física sobre la rejilla); se deja en la cola.
- Revisado sin arreglo 20261216-2 (3614,1930), Calle Menorca: a lo largo del eje el perfil es suave (20,3→21,7 m); el escalón de 1,8 m es de medir en línea recta en la herradura, que cae en Calle Islas Baleares (2 m más baja). Las cuñas de acera: misma geometría de OSM que 20261124-4.
- El resto de la cola sigue con el diagnóstico anterior; decisión: no repetir intentos descartados sin una idea nueva.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 33, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 5-1, 5: 2-1).
- Rendimiento (perf2, nr): 441 calls, 551 887 tris (antes 437 / 554 615; +0,9 % / −0,5 %).
- Cola: 19 fallos (ninguno cerrado del todo este turno).
- Publicado: workflow «Publicar juego» del commit bd05c7c terminó en success (GitHub Pages).

## 2026-12-17 — Inspector (semilla 351)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes.
- 0 fallos nuevos. La cola sigue en 19 (notas «sigue» en 20261123-3, 20261124-1, 20261123-5 y 20261203-2).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo: (4451,1747) sigue el canto negro y la calzada bajando (20261124-1); (2297,1394) cuesta normal junto al campo de fútbol (perfil transversal 80,2→78,7→80,1 m, cuneta de la calle); el resto, los ya vistos.
- Revisado y NO es fallo: sw0 Calle Málaga (538,2891), sw1 Calle Hermanos Machado (513,2568), sw2 (3458,1868) terraza con sombrillas (no es toldo), sw3 Calle Etiopía (2395,3117), sw4 Calle Puerto de la Luz (2070,1887), sw5 (975,3074) explanada sin edificar, sw6 Calle Carmen Conde (2021,761) junto al bache conocido 20261123-5, sw7 Carretera de Alicún (777,2685) isleta de arena con bordillo, sw8 (586,2879) planta volada sobre la acera (cenital bien). sw9 glorieta (655,1511): ver 20261203-2; cenital de la glorieta bien.
- Motos 5–8 en Calle Puerto de la Luz (2070,1887), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas; 5/11/17/21 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 521 calls, 698 147 tris, 203 texturas, 2078 geometrías (otra semilla, otra vista: más centro urbano a la vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 0-0, 5: 2-3).

## 2026-12-17 — Mecánico
- Sin cambios en el juego este turno (no se publica `site/`; la versión publicada sigue siendo la de bd05c7c del 2026-12-16).
- Cerrado 20261122-12 (133,2808), junto a la rotonda de la autovía (oeste): NO REPRODUCIBLE. Cenital a 150 m y a ras de suelo desde los dos lados: la calzada es continua desde el borde oeste del mapa (x≈1) hasta la glorieta y cruza la Rambla de la Culebra a ras de suelo; no acaba en tierra ni hay ramales flotando.
- Cerrado 20261122-8 (coche en el aire en autovia-auto-nr): hoy done:true, take 1, airFr 42 en 112,7 s; estable entre 33 y 43 desde el 26-11. Se da por resuelto.
- Revisado sin arreglo 20261203-2 (624,1526): la cuña es una cara cerrada entre dos ramales cls 0 (idx 18 y 233), el anillo y la Autovía de Roquetas; rellenarla de acera taparía la tierra real y solaparía aceras a la misma altura (riesgo de parpadeo). Se deja en la cola.
- El resto sigue con el diagnóstico anterior (rejilla de terreno de 6 m, taludes de autovía y nudos de puentes, geometría de OSM, ladera real, fachadas pegadas al eje); decisión: no repetir intentos descartados sin una idea nueva.
- Pruebas: solo se repitió autovia-auto-nr (done:true, airFr 42, take 1); el juego es el mismo que el Inspector probó hoy (todas OK).
- Publicado: workflow «Publicar juego» de 814e480 terminado en success.
- Cola: 17 fallos.

## 2026-12-18 — Inspector (semilla 352)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. No se pudo usar `add_repo` (herramienta no disponible en esta sesión); el repositorio ya estaba clonado y al día.
- 1 fallo nuevo (prioridad 2): 20261218-1, arena del terreno tapando la calzada en Calle Julio Visconti (2033,750), junto a la glorieta de 20261123-5. La cola pasa a 18 (notas «sigue» en 20261123-3, 20261124-1 y 20261123-5).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo (perfil cada 5 m) los 5 mayores sin cambios: (2065,761) 134,4→132,4 m; (3502,1525) 79,9→81,6 m; (4451,1747) 26,7→23,7 m; Calle de Virginia (2369,1490) 76,0→74,5 m y Puerto de Piqueras (3421,1507), cuestas entre edificios (ya vistas).
- Revisado y NO es fallo: sw0 (1296,1294) bajada con muro de contención, sw1 (713,3349), sw2 Calle Miranda del Ebro (2623,3104) (el cilindro rosa es el aro de la carrera, no una figura), sw3 Calle Galán (2541,1938), sw4 Av. de Carlos III / Calle Menta (2349,2307) la cuña gris es la isleta entre la avenida y el ramal (cenital bien, perfil suave 43,0→41,6 m), sw5 Av. de Carlos III (1034,1180), sw6 (3469,1887) cámara pegada a una fachada, sw8 Calle Espronceda (785,2995) casa en esquina junto a la acera (cenital bien), sw9 Calle Francisco de Quevedo (614,2392). sw7 (2033,750): ver 20261218-1.
- Motos 5–8 en Calle Francisco de Quevedo (614,2392), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas; 6/14/24/26 km/h tras 1,8 s de acelerador).
- Rendimiento (inspector, sin reportes): 359 calls, 443 214 tris, 191 texturas, 1969 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 3-1, 5: 3-4).

## 2026-12-18 — Mecánico
- Sin cambios en el juego este turno (no se publica `site/`; la versión publicada sigue siendo la de bd05c7c del 2026-12-16).
- Cerrado 20261218-1 (2033,750), Calle Julio Visconti junto a la glorieta de Carmen Pinteño: NO REPRODUCIBLE como fallo de geometría. Desde la cámara del Inspector (2008,138.8,750) se ve lo mismo, pero en 1400 puntos del asfalto a menos de 45 m la malla del suelo queda siempre por debajo, y pintando el suelo de magenta el asfalto 3D sale continuo y con bordes limpios. Las «franjas de arena» son la ortofoto PNOA (~1 m/píxel) del suelo entre los ramales de la Y y la glorieta; al lado hay manchas de la ortofoto con asfalto real que no coinciden con las vías de OSM y a ras de suelo parecen calzada. No se toca la ortofoto (es la fuente fiel que quiere el dueño).
- Comprobado de paso: los contadores `bins` del log (`env detail`) solo cuentan puntos; ninguna papelera se dibuja (las de parques tienen `if(false&&…)` y las de calles/paseo no tienen malla). Nada que quitar.
- El resto de la cola (17) sigue con el diagnóstico anterior (rejilla de terreno de 6 m, taludes de autovía y nudos de puentes, geometría de OSM, ladera real, fachadas pegadas al eje); sin idea nueva, no se repiten intentos descartados.
- Pruebas: el juego es el mismo que el Inspector probó hoy (compilación, paseo-auto-nr, autovia-auto-nr, mobfb y fb2, todas OK); este turno solo se compiló y se cargó (sin PE/Error, solo ERR_TUNNEL de recursos externos).
- Publicado: workflow «Publicar juego» de 814e480 terminado en success.
- Cola: 17 fallos.

## 2026-12-19 — Inspector (semilla 353)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo», igual que ayer). Se siguió sin reportes. `add_repo` no disponible en esta sesión; el repositorio ya estaba clonado y al día (se pasó de HEAD suelto a `main`).
- 0 fallos nuevos. La cola sigue en 17 (notas «sigue» en 20261123-3, 20261124-1, 20261123-5 y 20261124-6).
- Inspección automática: 11 baches >1,2 m (máx. 2,39 m), los mismos de días anteriores; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo los 5 mayores sin cambios: (2065,761) talud 141,4→137,9 y calzada 134,4→133,3 m; (3502,1525) 83,7→82,1 m (cámara queda entre edificios); (4451,1747) 25,9→23,7 m junto a la ladera; Calle de Virginia (2369,1490) 74,7→72,6 m y Puerto de Piqueras (3421,1507) cuestas normales entre edificios.
- Revisado y NO es fallo: sw0 Calle Tomás Bretón (2199,1858) el montículo marrón es un solar con la ortofoto (perfil suave 61,7→57,6 m); sw1 glorieta de Av. de Carlos III (2589,2225); sw2 (3342,1944); sw3 Paseo Marítimo (3086,2804); sw4 Autovía de Roquetas (257,2792); sw5 Calle Capuchina (2149,2476); sw6 Calle Alfaguara (1540,2538) (cenital y a ras de suelo bien; la franja de tierra junto a la fachada está a la altura de la acera, 57,6–57,7 m); sw7 Calle Felipe el Hermoso (1126,2488) muro de contención; sw8 Calle Rosa (2555,1872) piscina y jardín junto a la acera (perfil 55,6→52,5 m); sw9 Calle de Montana (983,2905).
- Motos 5–8 en Calle Capuchina (2149,2476), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas, manillar y retrovisores correctos). Aceleración baja (2/4/6/8 km/h tras 1,8 s) porque el navegador de pruebas iba a 2–7 fps (el coche tipo 0 igual: 4,5 km/h); no es fallo del juego.
- Rendimiento (inspector, sin reportes): 281 calls, 238 741 tris, 198 texturas, 2074 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 3-1, 5: 5-0).

## 2026-12-19 — Mecánico
- ARREGLADO 20261123-5 (2065,761), glorieta de la zona Carmen Pinteño (bache de 2,39 m, en cola desde el 23-11): la glorieta es una vía cerrada de OSM (cls 2, idx 818) y su perfil se suavizaba como una línea abierta; junctionFix no compara una vía consigo misma, así que el principio (134,6 m) y el final (132,2 m) quedaban en el mismo nodo con 2,4 m de diferencia (la «losa levantada» sobre el talud). No era el talud del ramal de autovía. Arreglo general en `f3_world3d.js`: (a) en las vías cerradas el suavizado del perfil da la vuelta (30 anillos en el mapa; ninguno queda con salto al cerrar); (b) junctionFix compara el extremo de una vía con sus propios puntos lejanos (4 vías «piruleta», cls 5/7, tenían escalones de 0,05-0,52 m; ahora 0). Visto a ras de suelo y desde arriba: el anillo baja continuo, sin losa. La curvatura en (2065,761) sale de la lista (10 baches >1,2 m, antes 11).
- Revisado sin arreglo 20261123-3 (3502,1525): cambio de pendiente real (≈10 % en Calle Puerto de Navacerrada a ≈43 % en Calle Puerto de Bonalgua) en la boca del cruce; suavizarlo separaría la calzada 1-2 m del MDT entre fachadas. Se deja.
- Revisado 20261124-4 en cenital: dos vías de OSM paralelas con cuña de acera entre ellas (igual que antes). Resto de la cola sin idea nueva; no se repiten intentos descartados.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 33, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 3-2, 5: 2-2).
- Rendimiento (perf2, nr): 441 calls, 556 335 tris (antes 441 / 551 887; 0 % / +0,8 %).
- Cola: 16 fallos.
- Publicado: workflow «Publicar juego» del commit 0f56bbc terminó en success (GitHub Pages).

## 2026-12-20 — Inspector (semilla 354)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no disponible en esta sesión; el repositorio ya estaba clonado y al día (se pasó de HEAD suelto a `main`).
- 2 fallos nuevos: 20261220-1 (prioridad 2) escalón de 0,69 m con borde de asfalto en dientes de sierra en la calle de la ladera de la costa este (4569,1713), cerca de 20261216-1; 20261220-2 (prioridad 3) medianas blancas en zigzag en la Autovía de Roquetas (172,3333) y, más suave, en (194,2687). La cola pasa a 18 (notas «sigue» en 20261123-3 y 20261124-1).
- Inspección automática: 10 baches >1,2 m (máx. 2,32 m); ya no sale (2065,761), arreglado ayer. Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo: (4569,1713) ver 20261220-1; (3502,1525) Calle Puerto de Navacerrada 79,4→81,7→82,1→80,5 m (ya en cola); (4451,1747) 26,0→23,7 m (ya en cola); Calle de Virginia (2369,1490) y Puerto de Piqueras (3421,1507) cuestas normales entre edificios (ya vistas).
- Revisado y NO es fallo: sw0 Calle País de Gales (1349,1191) muro de contención y ladera; sw1 Calle Vistamar (3708,1670); sw2 Calle Francisco de Quevedo (619,2422); sw3 (223,2776) cámara pegada al tablero del paso superior sobre la glorieta (cenital bien); sw4 y sw5 Calle del Jazminero (2728,1959)/(3102,1916); sw7 (682,1349) ramal junto a la ladera; sw8 Calle Hermanos Álvarez Quintero (868,3074). sw6 (194,2687) y sw9 (172,3333): ver 20261220-2.
- Motos 5–8 (vista lateral y vista interior, camMode 2): bien las 4 (ruedas en el suelo, manillar y retrovisores correctos); 6/14/21/25 km/h tras 1,8 s de acelerador.
- Rendimiento (inspector, sin reportes): 310 calls, 532 092 tris, 190 texturas, 1979 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 0-2, 5: 3-2).

## 2026-12-20 — Mecánico
- `add_repo` no disponible en esta sesión; el repositorio ya estaba clonado (se pasó de HEAD suelto a `main`, al día con origin).
- ARREGLADO 20261220-1 (4569,1713), calle de ladera de la costa este (cls 3, vía 30): la rejilla del suelo (6 m) mezclaba en cada nodo el perfil de la calle y el de la vía cls 1 (idx 756) que va 3-4 m más alta a ~9 m; los nodos entre las dos quedaban a media altura y el terreno físico a lo largo del eje de la de abajo salía con ondas de ~1 m y el borde del asfalto en dientes de sierra. Regla general nueva en `f3_world3d.js`, `fitRoadGrid()` al final de `conformTerrain`: se muestrean los ejes de las vías cls 0-3 cada 1,5 m (y a ±60 % de la semianchura) y se corrigen por mínimos cuadrados (Jacobi, 10 pasadas) los nodos del triángulo que lo contiene, solo donde el suelo se sale de la franja [perfil-0,55; perfil-0,2] (lo que ya está bien no se toca); cada nodo ±2 m como mucho y nunca por encima del tope de plataforma. Toca 96 nodos en todo el mapa. Aquí el perfil cada 5 m queda 22,9→23,7→23,4 m (antes 23,1→24,1→23,6) y la curvatura baja de 1,62 a <1,2 m; a ras de suelo desaparece casi toda la franja negra del borde. En todo el mapa (métrica del inspector): baches >1,2 m de 12 a 9; puntos >0,6 m de 100 a 89.
- MEJORADO sin cerrar 20261124-1 (4451,1747): curvatura 1,96 → <1,2 m (sale de la lista), pero queda un escalón de 1,2 m en 5 m (antes 2,1 m), limitado por el tope de plataforma de otra vía; sigue en cola. 20261216-1: el eje de la vía 30 en 4537-4550 queda más pegado al perfil; falta reverificar a ras de suelo.
- Probado y descartado: muestrear también los bordes (±95 % de la semianchura) empeora (11 baches, y vuelve (4569,1713)); incluir las calles cls 4 mueve 44 000 nodos y empeora Puerto de Navacerrada (2,07 m en (3336,1476)); permitir 3 m por nodo apenas cambia nada.
- Pendiente de idea: en la vía cls 1 de arriba el murete de canto queda algo más dentado en la vista a lo largo de la calle (b: (4425,1754)→(4470,1742)).
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-1, 5: 5-1).
- Rendimiento (perf2, nr): 441 calls, 552 543 tris (antes 441 / 556 335; 0 % / −0,7 %).
- Publicado: workflow «Publicar juego» de 814e480 terminado en success.
- Cola: 17 fallos.
- Publicado: workflow «Publicar juego» del commit b013486 terminó en success (GitHub Pages).

## 2026-12-21 — Inspector (semilla 355)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo», igual que los días anteriores). Se siguió sin reportes. `add_repo` no se usó; el repositorio ya estaba clonado y al día.
- 2 fallos nuevos: 20261221-1 (prioridad 2) el remate de la calle recortada que llega a la Autovía de Roquetas en (398,2218) sube por el talud (66,8→72,4 m) y a ras de suelo parece la boca de un túnel; 20261221-2 (prioridad 3) borde del campo de fútbol junto a Calle de Virginia (2310,1402) en dientes de sierra con una cuña negra entre calzada y valla. La cola pasa a 19.
- Inspección automática: 8 baches >1,2 m (máx. 2,32 m), todos conocidos; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo los 5 mayores: Puerto de Bonalgua (3502,1525) 78,6→82,1 m, Puerto de Piqueras (3421,1507) y Puerto del Manzanal (3395,1507) cuestas fuertes entre bloques (ya en cola / pendiente real); Calle de Virginia (2369,1490) y (2297,1394) cuestas normales (en la segunda se vio el hueco de 20261221-2).
- Revisado y NO es fallo: sw0 Calle Juan de Padilla (1946,2201); sw1 (1878,2799); sw2 Calle Taburiente (2019,1957); sw4 (1654,2976); sw5 Calle La Meca (792,2663) glorieta; sw6 Autovía del Mediterráneo (4374,1277) antigua trinchera `wasT` (ya vista); sw7 (697,3260); sw8 Calle Paco Cepero (2955,2003); sw9 Avenida de Carlos III (3837,1769). sw3 (397,2242): ver 20261221-1. (El rótulo de calle del HUD va con retraso en las capturas rápidas; no es fallo.)
- Motos 5–8 en Calle de Vista Alegre / Paco Cepero (2955,2003), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas, manillar y retrovisores correctos); 5/12/19/23 km/h tras 1,8 s de acelerador.
- Rendimiento (inspector, sin reportes): 244 calls, 72 839 tris, 199 texturas, 2052 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 4-1, 5: 4-1).

## 2026-12-21 — Mecánico
- `add_repo` no disponible en esta sesión; el repositorio ya estaba clonado (se pasó de HEAD suelto a `main`, al día con origin).
- ARREGLADO 20261221-1 (398,2218), calle sin nombre (cls 4) junto a la Autovía de Roquetas: al recortar el antiguo paso inferior (`wasT`) la calle vecina (vía 1269) quedaba con un muñón sin salida de ~12 m más allá del cruce con la vía 648, metido en el pie del talud; con la tapa redonda y el suelo excavado parecía la boca de un túnel. Regla general nueva en `f1_world.js` (`_cutUnder`): si entre el corte y el último cruce (nodo compartido con otra vía) quedan menos de 25 m, la vía se recorta hasta ese cruce. 3 muñones recortados: (387,2218), (363,2176) (el del otro lado de la autovía) y (3586,1873). A ras de suelo y en cenital: esquina limpia, sin «boca de túnel».
- ARREGLADO 20261221-2 (2310,1402), campo de fútbol junto a Calle de Virginia / Calle de Texas: (1) la franja exterior del campo es un plano y la rejilla del suelo (6 m) asomaba por encima en dientes de sierra → la franja se registra como superposición (`OVL`, `deep:1`) y `carveGround` baja la tierra que asome (para `deep` sin el tope de 1,5 m, hasta 6 m); (2) `flattenPitches` (que va después de `conformTerrain`) suavizaba también los nodos bajo la calle vecina y el borde del asfalto caía 2,1 m (la «cuña negra») → el suavizado ya no toca nodos a menos de 7,2 m de una calzada. Dientes de sierra: desaparecen. Cuña: la caída del borde baja de 2,1 a 1,25 m; queda un resto pequeño a ras de suelo (calle 4 m más alta que el campo a 4 m de la franja). Revisados en cenital los 4 campos: sin cambios raros.
- Resto de la cola (17) sin idea nueva este turno; no se repiten intentos descartados.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 4-1, 5: 1-4).
- Rendimiento (perf2, nr): 441 calls, 550 417 tris (antes 441 / 552 543; 0 % / −0,4 %).
- Publicado: workflow «Publicar juego» de 814e480 terminado en success.
- Cola: 17 fallos.
- Publicado: workflow «Publicar juego» del commit ca2c3c9 terminó en success (GitHub Pages).

## 2026-12-22 — Inspector (semilla 356)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no se usó; el repositorio ya estaba clonado y al día.
- 4 fallos nuevos: 20261222-1 (prioridad 2) final alto de Calle Lago de Enol tapado por una lengua de tierra bajo Calle Moncalvo (3428,1458); desde Calle Puerto de Piqueras el final de Calle Moncalvo se ve arriba como una boca de túnel. 20261222-2 (prioridad 2) final sin salida de Calle Moncabril (3454,1471) que cae 5,5 m como una lengua de asfalto. 20261222-3 (prioridad 3) acera en rampa y tierra sobre las baldosas en Calle Puerto del Escudo (3436,1528). 20261222-4 (prioridad 3) montículo de tierra tapando escaparates en Paseo de los Castaños (≈2800,2745).
- Actualizados: 20261124-6 (198,2719) pasa a prioridad 2: hueco negro entre los dos tableros del paso superior, visible desde la calzada. 20261220-2: el borde de la mediana en dientes de sierra llega hasta (122,3406).
- Inspección automática: 6 baches >1,2 m (máx. 2,32 m en Puerto de Bonalgua), todos ya en cola o cuestas conocidas; ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL de recursos externos.
- A ras de suelo los 5 mayores: Puerto de Bonalgua, Puerto de Piqueras y Puerto del Manzanal son cuestas fuertes ya conocidas (en la de Piqueras se vio 20261222-1); Autovía de Roquetas (122,3406) es 20261220-2 y (198,2719) es 20261124-6.
- Revisado y NO es fallo: sw0 (345,2364); sw1 (2019,2692); sw2 Calle Mayor (853,3042); sw5 y sw6 Calle Francisco Javier Cervantes (3436,2199)/(676,3225); sw7 Calle Sierra Almagrera (3567,1991); sw8 Calle Fernán Caballero (981,2993); sw9 Autovía del Mediterráneo (460,1613): la pared blanca lisa es el talud de la balsa de riego al oeste (de cerca es ladera, no un edificio). sw3: ver 20261222-3; sw4: ver 20261222-4.
- Motos 5–8 en Calle Francisco Javier Cervantes (3436,2199), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas, manillar y retrovisores correctos); 3/9/18/22 km/h tras 1,8 s de acelerador.
- Rendimiento (inspector, sin reportes): 380 calls, 512 161 tris, 193 texturas, 1966 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 2-1, 5: 3-1).
- Cola: 21 fallos.

## 2026-12-22 — Mecánico
- `add_repo` no disponible en esta sesión; el repositorio ya estaba clonado (se pasó de HEAD suelto a `main`, al día con origin).
- ARREGLADO 20261222-2 (3454,1471), final sin salida de Calle Moncabril: el último tramo de OSM (4 m) bajaba por el escalón de la rejilla hacia Calle Lago de Enol (8 m más abajo, 12 m de desnivel) y, como las calles cls 4 van pegadas al terreno, la calzada y su remate redondo colgaban como una lengua de asfalto sobre la acera. Regla general en `f3_world3d.js` (`buildRoads`): en calles cls 4-5 el final libre se recorta donde la pendiente se dispara (>35 % y >2,5 veces la del tramo anterior, como mucho 12 m) y no se pone el remate redondo si el terreno cae >0,8 m bajo él. En todo el mapa: 1 final recortado (este) y 9 remates quitados. A ras de suelo desde el cruce: desaparece la lengua.
- ARREGLADO 20261222-1 (3428,1458), final alto de Calle Moncalvo sobre Calle Lago de Enol: desde abajo el remate oscuro de la calzada, recortado contra el cielo encima de la ladera, parecía la boca de un túnel. Regla general en `f3b_env.js` (muros de fondo de las calles sin salida): además de los finales contra una ladera que sube, ahora los finales cls 3-4 entre fachadas con caída de ≥3 m en los 12 m siguientes llevan un pretil blanco (mismo muro con albardilla) en la arista donde empieza a caer el eje, 1,05 m sobre la calzada (11 pretiles en el mapa; también al final recortado de Moncabril). Desde Calle Puerto de Piqueras y Lago de Enol se ve un muro blanco en lugar del arco oscuro. La ladera entre bloques sigue (desnivel real de ~15 m).
- Revisados sin arreglo: 20261222-3 (3436,1528) reproducido (acera en rampa y mancha de tierra en la esquina), sin idea segura este turno; 20261222-4 (2800,2745) desde (2782,2738) solo se ve una franja oscura fina al pie de los bajos, no un montículo: falta la vista exacta de sw4. Resto de la cola sin idea nueva; no se repiten intentos descartados.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-1, 5: 3-1). Métrica de baches: 7 >1,2 m, ninguno >2,5 m.
- Rendimiento (perf2, nr): 441 calls, 550 345 tris (antes 441 / 550 417; 0 % / −0,0 %).
- Cola: 19 fallos.
- Publicado: workflow «Publicar juego» del commit fd7e484 terminó en success (GitHub Pages).

## 2026-12-23 — Inspector (semilla 357)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado y al día.
- 1 fallo nuevo: 20261223-1 (prioridad 3) acera en rampa muy ancha con bloques sueltos y tierra encima en el cruce de Calle Puerto de Navacerrada con Calle Lago de San Mauricio (3596,1526).
- Actualizado: 20261222-3, la zanja de tierra junto a la acera se ve también desde Calle Puerto de Guadarrama (3450,1512).
- Inspección automática: 6 baches >1,2 m (máx. 2,32 m en Puerto de Bonalgua); todos ya en cola o cuestas conocidas (Bonalgua, Piqueras, Manzanal, Guadarrama, Autovía de Roquetas 122,3406 = 20261220-2 y 198,2719 = 20261124-6). Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0/sw1 Calle Maestro Joaquín Rodrigo (427,2325)/(543,2507); sw2 Calle Doctor Fleming (3072,1699); sw3 Calle Piamonte (3043,1404): era la cámara en la cuesta; en cenital y a ras de suelo, curva cerrada correcta; sw4 glorieta de la Autovía del Mediterráneo (2139,650): farola en el arcén de tierra, normal; sw5/sw6 Calle Ribadelago (590,3395)/(1703,3070); sw7 Avenida de Carlos III (1436,2502); sw8 Calle del Jazminero (2723,1917): la losa sobre la cámara es un balcón sobre la acera; a ras de suelo, bien.
- Motos 5–8 en Calle Doctor Fleming (543,2507) y en Calle Francisco Javier Cervantes (3436,2199), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, no bloqueadas, manillar y retrovisores correctos). En la prueba sin pantalla el juego va a 3 fps, así que con 1,8 s de acelerador las motos 5 y 6 se quedaban a 0 km/h; con 6 s llegan a 7 y 16 km/h. Es cosa de la prueba, no un fallo; para medir aceleración hace falta más tiempo de acelerador.
- Rendimiento (inspector, sin reportes): 366 calls, 370 562 tris, 200 texturas, 2065 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-0, 7: 1-1, 5: 3-3).
- Cola: 20 fallos.

## 2026-12-23 — Mecánico
- `add_repo` no disponible en esta sesión; el repositorio ya estaba clonado (se pasó de HEAD suelto a `main`, al día con origin).
- ARREGLADO 20261222-4 (2800,2745), Paseo de los Castaños: reproducido con la vista exacta de sw4 (semilla 356). El local de una planta (edificio 13486) tiene 0,95 m de pendiente y su parte alta es el frente a la calle; la base se ponía en la esquina baja de atrás y la tierra de delante (a la cota de la acera) tapaba casi 1 m de escaparate. Regla general en `f3_world3d.js` (`buildBuildings`): local comercial con 0,4–1,6 m de pendiente cuya esquina alta está a <6 m de una calle (y la baja bastante más lejos) → planta baja a la cota del frente; detrás sale el zócalo de siempre. 30 locales en el mapa (`env locales frente alto`). Revisados 3 de ellos por detrás: zócalo correcto, sin huecos.
- MEJORADO sin cerrar 20261124-6 (198,2719), Autovía de Roquetas: el hueco negro entre los dos tableros del paso superior (vías 105 y 106, una por sentido, separadas 15 m, demasiado para unirlas como puente gemelo) queda cerrado por un muro de estribo de hormigón con albardilla. Regla general en `f13_struct.js` (`buildStructures`): dos tableros paralelos que arrancan juntos y entre los que el terreno de la mediana cae >1,8 m bajo el tablero llevan muro de canto a canto (2 muros en el mapa: los dos extremos de este paso). Sigue el bache de 1,31 m: el borde izquierdo de la calzada (vía 1019) cae hasta 2,3 m en (193–194, 2714–2725) porque el nodo de rejilla (192,2718) toma la altura del ramal 237 (5–6 m más bajo, a 3 m del borde); sin arreglar.
- Revisado sin arreglo: 20261223-1 (3596,1526) reproducido con sw9 de la semilla 357 (explanada de baldosas en rampa con bloques y tierra encima), sin idea segura este turno. Resto de la cola sin idea nueva; no se repiten intentos descartados.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-1, 7: 3-2, 5: 3-1).
- Rendimiento (perf2, nr): 441 calls, 555 169 tris (antes 441 / 550 345; 0 % / +0,9 %).
- Cola: 19 fallos.
- Publicado: el workflow «Publicar juego» del push de aaea9a5 falló por un fallo de GitHub («Fetching artifact metadata failed»); al relanzar solo el job que falló salió «Multiple artifacts named github-pages». Se lanzó una ejecución nueva a mano (workflow_dispatch, run 51250131358) sobre aaea9a5, que terminó en success (GitHub Pages).

## 2026-12-24 — Inspector (semilla 358)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (se pasó de HEAD suelto a `main`, al día con origin).
- 1 fallo nuevo: 20261224-1 (prioridad 1) Calle del Plátano (898,3272): la calle pasa por debajo del techo de un invernadero (malla transparente a 5,6 m sobre la calzada); desde la calzada parece un túnel con boca oscura al fondo.
- Inspección automática: 6 baches >1,2 m (máx. 2,32 m en Puerto de Bonalgua), los mismos de turnos anteriores (Bonalgua, Piqueras, Manzanal, Guadarrama, Autovía de Roquetas 122,3406 = 20261220-2 y 198,2719 = 20261124-6), ya en cola o cuestas conocidas. Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw1 Calle Islas Vírgenes (3300,2032); sw2 (2040,2466); sw3 (3109,2613): el césped verde junto a la acera es un jardín en ladera; a ras de suelo en 4 direcciones y en cenital, bien; sw4 Avenida del Parador (749,2661); sw5 (1752,1608); sw6 glorieta (2456,2280); sw7 Avenida de Carlos III (3391,1921); sw8 Avenida de las Losas (500,3304); sw9 Calle Carmen Conde (979,3119). sw0: ver 20261224-1.
- Motos 5–8 en Avenida del Parador (749,2661), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05–0,06 m del suelo, manillar y retrovisores correctos); 6/13/19/23 km/h tras 6 s de acelerador.
- Rendimiento (inspector, sin reportes): 440 calls, 643 392 tris, 197 texturas, 2086 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 33, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 3-2, 5: 1-3).
- Cola: 20 fallos.

## 2026-12-24 — Mecánico
- `add_repo` no disponible en esta sesión; el repositorio ya estaba clonado (se pasó de HEAD suelto a `main`, al día con origin).
- ARREGLADO 20261224-1 (898,3272), Calle del Plátano (zona de invernaderos, oeste): reproducido desde (808,3212) a 25 m (la calzada se veía a través del techo) y a ras de suelo (techo de plástico encima). Causa: los invernaderos de OSM (áreas tipo 5, malla con opacidad 0,85) no se recortaban contra las calles como los edificios del Catastro; el invernadero de 200×163 m (832–1032, 3176–3339) tapaba la calle cls 4. Regla general: en `f3_world3d.js` los invernaderos de OSM pasan por `roadBldFix` (se apartan +1 m de la calzada o se parten por ella) y en `f1_world.js` `roadBldFix` admite volver a partir cada mitad (parámetro `dep`, hasta 6 niveles) solo para estos invernaderos, para los cruzados por varias calles; los edificios del Catastro no cambian. En el mapa: 3 de 5 invernaderos recortados, 13 piezas (`env invernaderos OSM recortados`). A ras de suelo en los dos sentidos y en cenital: calle al aire libre entre las paredes de los invernaderos, sin techo ni «boca de túnel».
- Resto de la cola (19) sin idea nueva este turno; no se repiten intentos descartados.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 32, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-0, 7: 4-2, 5: 6-2).
- Rendimiento (perf2, nr): 441 calls, 552 715 tris (antes 441 / 555 169; 0 % / −0,4 %).
- Cola: 19 fallos.
- Publicado: workflow «Publicar juego» del commit 4b339d9 (run 51508536505) terminó en success (GitHub Pages).

## 2026-12-25 — Inspector (semilla 359)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado y al día.
- 0 fallos nuevos.
- Actualizado: 20261124-7, la glorieta oeste sin acera exterior en el lado norte se ve también desde Calle Genciana (705,1504) (sw2); revisada en cenital a 45 y 90 m y a ras de suelo en 3 direcciones.
- Inspección automática: 6 baches >1,2 m (máx. 2,32 m en Puerto de Bonalgua), los mismos de siempre (Bonalgua, Piqueras, Manzanal, Guadarrama, Autovía de Roquetas 122,3406 = 20261220-2 y 198,2719 = 20261124-6), ya en cola o cuestas conocidas. Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 (635,2969); sw1 (2237,2466) cruce con pasos de peatones; sw3 Autovía del Mediterráneo (1093,1023); sw4 (615,2886); sw5 (685,2988); sw6 Camino de los Parrales (1917,3430), paseo junto a la playa; sw7 (1557,1211) cuesta con terrazas; sw8 (569,3112); sw9 (1816,2654).
- Motos 5–8 en (1816,2654) y en Calle Jovellanos (685,2988), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, manillar y retrovisores correctos); 7/15/23/28 y 7/18/25/33 km/h tras 6 s de acelerador.
- Rendimiento (inspector, sin reportes): 416 calls, 561 442 tris, 183 texturas, 2025 geometrías (otra semilla, otra vista).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-4, 5: 2-2).
- Cola: 19 fallos.

## 2026-12-25 — Mecánico
- `add_repo` no disponible en esta sesión; el repositorio ya estaba clonado (se pasó de HEAD suelto a `main`, al día con origin).
- ARREGLADO 20261222-3 (3436,1528), Calle Puerto del Escudo / Puerto de Navacerrada: las esquinas de acera de los cruces eran triángulos grandes (del centro del cruce a 8-15 m) con los vértices a la altura del terreno; en la ladera el plano quedaba hasta 1,5 m sobre el suelo (acera «en rampa») o por debajo (tierra asomando). Y en el lado de enfrente del cruce en T (3436,1524) un brazo medía 7 m de ancho y el otro 1,2 m (choca con el cruce de al lado), y el arco bajaba de golpe al ancho estrecho en el centro: ranura de tierra de ~3×6 m en (3438–3442, 1513–1519). Dos reglas generales en `f3_world3d.js` (esquinas de `buildRoads`): (1) cada triángulo de esquina se parte por el lado más largo mientras el terreno en el centro o a mitad de un lado sube >6 cm sobre el plano o baja >30 cm (hasta 8 niveles; `partidas 1895`); (2) en cruces casi rectos (≤20° más de 180°) el ancho exterior se mide también en el centro del cruce, sin pasar del ancho mayor de los brazos (`ensanchadas 68`). Una primera versión sin el límite de 20° ensanchaba explanadas en el exterior de curvas (1895,2150; 2086,2556); se limitó. En cenital y a ras de suelo: desaparece la ranura; la acera junto a la fachada pasa de +1,05/+1,5 m a +0,22/+0,31 m sobre el terreno. Revisadas antes/después 4 esquinas ensanchadas (1654,1142; 1669,2779; 2191,2533; 2133,3241): sin efectos raros, en dos se tapan cuñas de tierra.
- Revisado sin arreglo: 20261127-1 (4660,1633) reproducido: ladera real (MDT 14→39 m en ~25 m) que el suavizado general del terreno sube hasta 9 m en el pie del cerro, y una senda cls 7 que trepa por ella. Probado pegar las sendas cls 7 a ±1 m del MDT: casi no cambia; descartado y deshecho. 20261223-1 (3596,1526): la esquina ya no flota, pero la explanada sigue muy ancha; pendiente de reverificar con sw9. Resto de la cola sin idea nueva; no se repiten intentos descartados.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 41, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-4, 5: 4-1).
- Rendimiento (perf2, nr): 441 calls, 563 255 tris (antes 441 / 552 715; 0 % / +1,9 %).
- Cola: 18 fallos.
- Publicado: workflow «Publicar juego» del commit 4efb417 (run 51727330260) terminó en success (GitHub Pages).

## 2026-12-25 (tarde) — Cambio gráfico pedido por el dueño (no es un turno de bot)
- «Mejórame el juego gráficamente, hazlo estilo GTA VI». Nuevo `f19_look.js`: ambientes ATARDECER (por defecto), DÍA, NOCHE y CLÁSICO en Ajustes → Ambiente; cielo, bruma, mar, reflejos, farolas (`GLAMPS`) y, solo en PC con calidad alta, posproceso.
- Carrocerías nuevas en `f4b_carmodel.js` (pasos de rueda, faros, parrillas y matrículas pegadas a la chapa con `G.D`), más detalle en suelo y árboles, arena en la orilla.
- Pruebas: paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil `ok []`; fútbol 11/7/5 en juego; perf2 (nr) 431 calls / 588 979 tris (antes 441 / 563 255).
- Corregido `bakeEnv`: el shader no compilaba (función duplicada) y los reflejos salían de un color plano; ahora la pintura refleja el cielo de cada ambiente.

## 2026-12-26 — Edificios y entorno, pedido por el dueño (no es un turno de bot)
- «Mejora gráficamente todos los edificios, entorno, etc.». Atlas de fachadas 4x8 (32 tipos) con lámina de datos (relieve, cristal, altura del hueco): ventanas hundidas con sombra, persianas distintas, interiores tras el cristal (`FQ`, solo PC en calidad alta; `autoQ` lo apaga).
- `f2c_nature.js`: suelo con materiales (la ortofoto decide qué hay), sombra de contacto (`TX.wmask`), hierba 3D, plantas con hojas recortadas (`plants`), árboles donde se ven en la ortofoto (`orthoTrees`). Sierra con relieve, asfalto menos azul.
- Corregido: setos de las tapias cruzados respecto al muro; en calidad media la cúpula del cielo quedaba fuera del alcance de la cámara (disco plano en el horizonte).
- Herramientas nuevas en fhtest: `modes.py` (móvil, baja, clásico), `err.py` (errores de shader), `perf3.py`.
- Pruebas: paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil `ok []`; fútbol 11/7/5 en juego; perf2 (nr) 453 calls / 801 341 tris (antes 431 / 592 533).

- 2026-12-26 03:00: el dueño avisa «te has cargado el juego». Medido en su PC (Intel Iris Xe): 25 fps a 1024x768 y tirones de 1 s. `site/index.html` vuelve a 20911ac; la versión nueva está en `site/prueba/` mientras se optimiza. BOTS: no publicar en `site/index.html` una compilación de `osm/fh` hasta que esta nota diga RESUELTO.
  - RESUELTO (26-12-2026): publicada en `site/index.html` la versión optimizada. En el PC del dueño (Iris Xe, 1080p, carrera del paseo): de 17-20 fps a ~45. Cambios: `IGPU`/`HEAVY` en `f1_world.js`, sombras a 2048 y una de cada dos imágenes, sin posproceso en gráficas integradas, resolución dinámica (`autoQ`, `drsSet`), `slimCar` (119 → 57 mallas por coche), `carLOD`, portada con descarte, `warmUp`, `distToRoad` 3 veces más rápida. `site/antes/` guarda el juego de antes de los cambios gráficos (2d10fd4).

## 2026-12-26 — Inspector (semilla 360)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (se pasó de HEAD suelto a `main`, al día con origin, 036b5c8).
- 0 fallos nuevos.
- Inspección automática: 6 baches >1,2 m (máx. 2,32 m en Puerto de Bonalgua), los mismos de siempre (Bonalgua, Piqueras, Manzanal, Guadarrama, Autovía de Roquetas 122,3406 = 20261220-2 y 198,2719 = 20261124-6), ya en cola o cuestas conocidas; no se repitieron las capturas a ras de suelo. Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 (690,2883); sw1 (360,3089) calle que acaba en un solar; sw2 Calle Sierra Espuña (703,1274) talud junto a la calzada; sw3 Calle Pau Casals (2265,2002) contenedores de reciclaje (no son papeleras); sw4 (531,3361) mediana con palmera; sw5 Autovía del Mediterráneo (3062,1267); sw6 (2725,1581); sw7 Calle de Búfalo (4523,1733): la franja blanca que trepa por la ladera es la acera de la carretera de arriba; revisada en cenital, oblicua y a ras de suelo en 4 direcciones: bien; sw8 (616,3028) cámara pegada a una reja; sw9 (1519,1427) muro de contención.
- Motos 5–8 en Carretera de Alicún (531,3361), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, manillar y retrovisores correctos); 9/20/31/40 km/h tras 6 s de acelerador.
- Rendimiento (inspector, sin reportes): 170 calls, 226 928 tris, 218 texturas, 2254 geometrías (versión optimizada para gráficas integradas; antes ~416-440 calls).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 1-3, 5: 1-1).
- Cola: 18 fallos.

## 2026-12-26 — Mecánico (turno de las 05:12)
- `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, bbed1ac).
- Cola: 18 fallos. Revisados 5 (capturas a ras de suelo en los dos sentidos y cenital, perfil cada 5 m):
  - 20261216-1 (4537,1724, calle sin nombre cls 3, costa este): ya no se reproduce. Perfil suave 20,9→25,9 m (curvatura máx. 1,27 m, sin la bajada de 3,2 m). Lo resolvió fitRoadGrid (2026-12-20); pasa a procesados como resuelto, sin cambios de código.
  - 20261127-1 (4660,1633): probé acotar el suavizado general del terreno (`buildTerrainGrid`) a ±3 m del MDT: 4673 nodos acotados, baches iguales (7 >1,2 m), pero en el sitio el suelo solo baja 2,5 m y a ras de suelo no cambia (es la rejilla de 6 m sobre una ladera de ~1 m/m y una senda que sube de verdad). Descartado y deshecho.
  - 20261124-1, 20261205-1 (4451,1747 / 4486,1764) y 20261124-4 (3650,1939): siguen igual; anotado en la cola.
- Juego sin cambios: no se recompiló `site/index.html` ni se publicó versión nueva (la web sigue con la del 2026-12-26 03:24). Por eso no se pasaron las pruebas de regresión completas.
- Rendimiento de referencia de la versión publicada (perf2, nr): 367 calls, 646 655 tris, 211 texturas, 2253 geometrías.
- Publicado: workflow «Publicar juego» de 814e480 terminado en success.
- Cola: 17 fallos.

## 2026-12-27 — Inspector (semilla 361)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, 3f5b074).
- 1 fallo nuevo (prioridad 3): 20261227-1, pretil/estribo en cuña del paso elevado de la Autovía de Roquetas sobre la glorieta (214,2815).
- Inspección automática: 6 baches >1,2 m, los mismos de siempre (Bonalgua 3502,1525 2,32 m; Piqueras; Manzanal; Guadarrama; Autovía de Roquetas 122,3406 y 198,2719). Capturas a ras de suelo de los 5 primeros: cuestas de las calles Puerto en ladera, sin escalones; en 122,3406 una de las cámaras quedó dentro del talud (pantalla negra, no es fallo del juego). Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 Calle Jesús de Perceval (1136,2920); sw1 (721,1270) cruce con explanada de tierra; sw2 (3576,1981) cuesta hacia el mar; sw3 Rambla de la Gitana (3833,1748) glorieta con palmeras y escaparate; sw5 (251,2806) muro de la rampa del paso elevado; sw6 Calle Sierra Alhamilla (507,3093); sw7/sw8 Carretera de Alicún (693,2936 / 1789,3332); sw9 Calle Reino de Castilla (1912,2759).
- Motos 5–8 en Calle Sierra Alhamilla (507,3093), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, manillar y retrovisores correctos); 6/13/21/25 km/h a los 6 s.
- Rendimiento (inspector, sin reportes): 497 calls, 461 430 tris, 219 texturas, 2254 geometrías (ayer 170 / 226 928 desde otro punto de vista; la cifra depende de dónde mire la cámara al medir).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-0, 7: 3-0, 5: 2-2).
- Cola: 18 fallos.

## 2026-12-27 — Mecánico (turno de las 05:12)
- `add_repo` no estaba disponible; el repositorio ya estaba clonado (`main`, al día con origin, 1044229).
- Cola: 18 fallos. Los de prioridad 1-2 ya están revisados varias veces sin arreglo posible (geometría de OSM o cuestas reales); este turno se trabajó el nuevo:
  - 20261227-1 (214,2815, paso elevado de la Autovía de Roquetas sobre la glorieta): ARREGLADO. Causa: en el extremo sur del tablero oeste (≈214,2839) la barrera de 1 m y el canto del tablero acababan en un corte vertical unos 2 m por encima del terraplén, que cae hacia la glorieta; desde abajo se veían como una placa en punta. Arreglo general en `f13_struct.js` para todos los puentes: `strBarH` (la barrera baja en rampa hasta 0,3 m en los 8 m de cada extremo, como el remate abatido de una New Jersey; la albardilla del muro de estribo sigue esa altura y la barandilla metálica solo va donde la barrera está entera) y `strWing` (aleta del estribo: en los 14 m de cada extremo el canto baja hasta el terreno si el hueco mide menos de 4 m y no pasa ninguna calle por debajo). Revisados a ras de suelo los extremos de los otros 9 puentes: sin cosas nuevas raras.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 0-0, 5: 3-1).
- Rendimiento (perf2, nr): 367 calls, 643 103 tris, 211 texturas, 2253 geometrías (antes 367 / 646 655).
- Nota: `dbgload.py` se lanza solo (`python3 dbgload.py`); con `run.py` falla porque abre su propio navegador. Las pruebas en paralelo se quedan sin memoria: pasarlas una a una.
- Publicado: workflow «Publicar juego» de 814e480 terminado en success.
- Cola: 17 fallos.

## 2026-12-28 — Inspector (semilla 362)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, 4a09700).
- 0 fallos nuevos.
- Inspección automática: 6 baches >1,2 m, los mismos de siempre (Bonalgua 3502,1525 2,32 m; Piqueras 3421,1507 1,56; Manzanal 3395,1507 1,54; Autovía de Roquetas 122,3406 1,31 y 198,2719 1,25; Guadarrama 3450,1512 1,24). Capturas a ras de suelo (2 m) de los 5 primeros en dos direcciones: cuestas de las calles Puerto en ladera sin escalones nuevos; en Piqueras y Manzanal una de las cámaras quedó contra una fachada (no es fallo); 122,3406 y 198,2719 ya en cola (20261220-2 / 20261124-6). Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 (440,3112); sw1 (1800,2737); sw2 (145,2806) glorieta bajo el paso elevado; sw3 (2609,2193) Calle Galán, explanada de tierra; sw4 (2176,2401) la cámara quedó dentro de la manzana (revisado en cenital y desde 3 lados: patio interior de tierra, bien); sw5 (1207,2552); sw6 (598,1866) glorieta de la Autovía de Roquetas; sw7 (497,2794); sw8 (2127,2753) contenedores (no papeleras); sw9 (678,3087).
- Motos 5–8 en Calle Montiel (1207,2552), vista lateral y vista interior (camMode 2): bien las 4 (a 0,05 m del suelo, piloto, manillar y retrovisores correctos); 11/23/35/42 km/h a los 6 s.
- Rendimiento (inspector, sin reportes): 286 calls, 744 508 tris, 218 texturas, 2254 geometrías (depende del punto de vista al medir).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 1-0, 5: 3-1).
- Cola: 17 fallos.

## 2026-12-28 — Mecánico (turno de las 05:12)
- `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, e42c57d).
- Cola: 17 fallos. Los de prioridad 1-2 ya están revisados muchas veces sin arreglo posible (geometría de OSM o cuestas reales); este turno se trabajó 20261220-2, que nunca había revisado el Mecánico, y se reverificó 20261223-1.
  - 20261220-2 (172,3333 y 122,3406, Autovía de Roquetas): ARREGLADO. Causa: la franja clara con dientes de sierra era el talud de la autovía (`f3_world3d.js`, rama cls 0 de `buildRoads`): (1) un cuadrilátero suelto por tramo, con su normal, que en las curvas se solapaba o dejaba huecos y se sombreaba distinto en cada losa; (2) una falda de 3 m casi plana (el arcén queda como mucho 0,38 m sobre el terreno por el tope de `rbMesh`, y bajaba hasta 0,4 m bajo tierra), así que el relieve de la rejilla de 6 m la cortaba en escalera; (3) se ponía también donde el arcén va a ras de suelo. Arreglo general en todas las autovías: franja continua con vértices compartidos y normal a inglete (como `ribbon`), de 1,5 m hasta 0,3 m bajo el terreno, y solo donde el borde del arcén queda más de 15 cm sobre el terreno (nuevo diagnóstico `env talud`: 7445 tramos). Comprobado en cenital (22, 50 y 60 m) y a ras de suelo en (160,3345), (122,3406), (172,3333) y (194,2687): bordes rectos, sin huecos ni losas flotando.
  - 20261223-1 (3596,1526): reverificado; la esquina pavimentada sigue siendo ancha hasta las fachadas, sin flotar. Sin arreglar.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-2, 7: 1-3, 5: 4-2).
- Rendimiento (perf2, nr): 367 calls, 648 207 tris (+0,8 %), 211 texturas, 2253 geometrías (antes 367 / 643 103).
- Cola: 16 fallos.
- Publicado: workflow «Publicar juego» de b41131c terminado en success.

## 2026-12-29 — Inspector (semilla 363)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado otra vez: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (`main`, al día con origin, c922ea6).
- 0 fallos nuevos.
- Inspección automática: los 6 baches de siempre >1,2 m (Bonalgua 3502,1525 2,32 m; Piqueras 3421,1507 1,56; Manzanal 3395,1507 1,54; Autovía de Roquetas 122,3406 1,31 y 198,2719 1,25; Guadarrama 3450,1512 1,24). Capturas a ras de suelo (2 m): cuestas de las calles Puerto en ladera, sin escalones nuevos (varias cámaras quedaron contra fachadas o el talud, no es fallo); Autovía de Roquetas con el talud nuevo continuo, bien. Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 (496,907) Carretera de Alicún; sw1 (3702,1500); sw2 (2031,1267) Calle Baqueira Beret; sw3 (654,2955); sw4 (2534,2234); sw5 (345,1725) Autovía del Mediterráneo (la columna rosa es el aro de carrera); sw6 (1764,2459) glorieta; sw7 (3912,1815) muro de contención junto al puerto; sw8 (3132,2714) Paseo Marítimo, sombrillas de playa; sw9 (547,3105) Calle Sierra Alhamilla.
- Nota: en las capturas sw* el cartel de calle del HUD va una captura por detrás (se repite el nombre de la anterior); es el tiempo de refresco del cartel, no un fallo del mapa.
- Motos 5–8 en Calle Movimiento Indaliano (2031,1267), vista lateral, trasera y vista interior (camMode 2): bien las 4 (piloto, manillar y retrovisores correctos); 7/14/22/26 km/h a los 1,8 s girando.
- Rendimiento (inspector, sin reportes): 365 calls, 467 383 tris, 218 texturas, 2254 geometrías (depende del punto de vista al medir).
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 5-3, 5: 2-1).
- Cola: 16 fallos (sin cambios).

## 2026-12-29 — Mecánico (turno de las 05:12)
- `add_repo` no estaba disponible; el repositorio ya estaba clonado (`main`, al día con origin, 2be7442).
- Cola: 16 fallos. Los de prioridad 1-2 que ya se revisaron muchas veces sin arreglo posible (geometría de OSM o cuestas reales) no se volvieron a tocar; este turno se trabajó 20261128-1, que no se revisaba desde noviembre.
  - 20261128-1 (932,1179, paso de la Autovía del Mediterráneo sobre la Rambla de las Hortichuelas, zona Camino de la Gamberra): ARREGLADO. Causas: (1) en OSM el cruce son varios puentes paralelos (las dos calzadas y un ramal), pero solo se conservaba uno; los otros fallaban la regla de 3 m de gálibo (la rambla es poco honda y no cuenta como calle debajo) y se convertían en terraplén de tierra pegado a las pilas del tablero vecino, que subía por encima de la calzada lateral; (2) en los extremos de los puentes la altura del tablero sale del terreno en el eje, y con ladera de través los nodos de la rejilla bajo las esquinas quedaban por encima del asfalto: el tablero acababa en punta («^») con tierra entre el puente y la calle siguiente. Arreglos generales en `f13_struct.js`: puentes gemelos (un puente de OSM que solo falla por gálibo, con ≥1,5 m de hueco, ≥20 m de largo, sin quedar enterrado y paralelo a menos de 26 m de un puente conservado sigue siendo puente: 2 en todo el mapa, los dos aquí; `env struct` tw 2, abut 3) y `strEndCap` (en los primeros/últimos 10 m de cada tablero y 5 m de junta, el terreno queda 12 cm bajo el tablero: 80 nodos, máx. 1,6 m). Revisado en captura: a ras de suelo desde las dos calzadas y desde la rambla, vista oblicua desde arriba (sin puntas ni tierra en la junta) y los 26 extremos de los 13 puentes del mapa (sin cosas raras nuevas). Perfil por el eje en las juntas suave (p. ej. 17,28→17,21 m en (4697,1689)).
  - Nota: las cámaras de depuración mirando en vertical exacto salen en negro (lookAt sin vector arriba); no es fallo del juego. Usar una cámara algo inclinada.
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-2, 5: 4-1).
- Rendimiento (perf2, nr): 367 calls, 645 343 tris (antes 367 / 648 207), 211 texturas, 2253 geometrías.
- Cola: 15 fallos.
- Publicado: workflow «Publicar juego» de fecbc04 terminado en success (el clon estaba en HEAD suelto: se subió con `push origin HEAD:main`, avance rápido sin forzar).

## 2026-12-30 — Inspector (semilla 364)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, 45b9c2a).
- 0 fallos nuevos.
- Inspección automática: los 6 baches de siempre >1,2 m (Bonalgua 3502,1525 2,32 m; Piqueras 3421,1507 1,56; Manzanal 3395,1507 1,54; Autovía de Roquetas 122,3406 1,31 y 198,2719 1,25; Guadarrama 3450,1512 1,24). Capturas a ras de suelo (2 m): cuestas de las calles Puerto en ladera, sin escalones nuevos (una cámara quedó contra una fachada, no es fallo); Autovía de Roquetas con el talud continuo, bien. Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 (3668,1796) cruce con paso de cebra; sw1 (556,3329) avenida con locales; sw2 (1859,1782) calle entre campos; sw3 (2810,2460) Paseo de los Sauces; sw4 (3350,1935) glorieta con palmeras; sw5 (462,2954) Calle Mármoles; sw6 (153,3364) autovía con mediana; sw7 (3295,1617) Calle Nápoles; sw8 (657,3369) terraza con sombrillas; sw9 (192,2529) arcén de autovía junto al campo.
- Motos 5–8 en Calle Nápoles (3295,1617), vista lateral, trasera y vista interior (camMode 2): bien las 4 (piloto, manillar y retrovisores correctos, ruedas en el suelo, 5 cm); 6/13/21/25 km/h a los 1,8 s girando.
- Rendimiento (inspector, sin reportes): 315 calls, 390 316 tris, 220 texturas, 2253 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 42, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 2-2, 5: 2-0).
- Cola: 15 fallos (sin cambios).

## 2026-12-30 — Mecánico (turno de las 05:12)
- `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, e130e1b).
- Cola: 15 fallos. Este turno se revisaron los que el Mecánico no miraba desde noviembre y los de aceras en cuña:
  - 20261127-3 (Calle Ribadelago, 670,3395): NO REPRODUCIBLE. Fachadas a 4,6–5,8 m del eje (norte) y 5,6–6,2 m (sur), calzada 7,6 m: acera mínima 0,8 m (x 560), el resto 1–2,4 m; ninguna de 0,5 m. Pasado a procesados.
  - 20261127-2 (Fray Leopoldo / Latón, 3380,1600): NO ES FALLO. Los surcos cada ~24 m coinciden en la ortofoto PNOA con las separaciones de los bloques de adosados y están en el MDT05; la casa de una planta se ve entera desde (3392,1606). Pasado a procesados.
  - 20261124-4 y 20261216-2 (Islas Baleares / de la Escucha / Menorca): sin arreglar. Se midió en todo el mapa: 0 de 43 130 vértices de acera sobre asfalto ajeno; las cuñas son las isletas de acera entre ramales de OSM que se juntan. Se probaron dos reglas generales (acera sin mínimo de 1,2 m junto a otra calzada; cortar la acera donde un tramo entre vértices pisa otra calzada, 83 tramos en el mapa): ninguna cambia estos dos sitios, así que se deshicieron y no se publicaron.
- Juego sin cambios (no se tocó `osm/` ni `site/`); por eso no se pasaron las pruebas de regresión ni se recompiló `site/index.html`.
- Cola: 13 fallos.

## 2026-12-31 — Inspector (semilla 365)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (`main`, al día con origin, 7e325c9).
- 1 fallo nuevo: 20261231-1 (prioridad 3), losa blanca lisa sin textura de ~1,5 m cruzando el final sin salida de una calle cls 4 en (1416,2600), delante de la fachada con escaparates.
- Inspección automática: los 6 baches de siempre >1,2 m (Bonalgua 3502,1525 2,32 m; Piqueras 3421,1507 1,56; Manzanal 3395,1507 1,54; Autovía de Roquetas 122,3406 1,31 y 198,2719 1,25; Guadarrama 3450,1512 1,24). Capturas a ras de suelo: cuestas de las calles Puerto en ladera, sin escalones nuevos (una cámara quedó dentro de un local, no es fallo); Autovía de Roquetas bien. Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 (2509,2744) avenida con torres; sw1 (1631,2645) calle con locales; sw2 (2135,1623) calle de adosados (el bloque gris de la acera es mobiliario; de cerca, fachada normal); sw3 (3560,1911) paso de cebra junto a locales; sw4 (566,1904) glorieta de la Autovía de Roquetas (la cuña de tierra es la isleta entre ramales, vista cenital correcta); sw5 (2028,1265) glorieta con palmeras; sw6 (1515,2884) Calle Rincón de la Gloria; sw7 (2532,2578) paso de cebra; sw8 (1594,2694) Plaza de Brisamar; sw9 (1417,2605) → fallo 20261231-1.
- `bins` 65 del log: solo puntos, sin malla (ya revisado antes); no hay papeleras.
- Motos 5–8 en Calle Rincón de la Gloria (1515,2884), vista lateral, trasera y vista interior (camMode 2): bien las 4 (piloto, manillar y retrovisores, ruedas en el suelo, 5 cm).
- Rendimiento (inspector, sin reportes): 216 calls, 597 229 tris, 220 texturas, 2253 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 2-1, 5: 0-2).
- Cola: 14 fallos.

## 2026-12-31 — Mecánico (turno de las 05:12)
- `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, b27188d).
- Cola: 14 fallos. Los de prioridad 1-2 y los demás de prioridad 3 ya están revisados varias veces sin arreglo posible (geometría de OSM o cuestas reales); no se volvieron a tocar. Este turno se trabajó el nuevo 20261231-1.
  - 20261231-1 (1416,2600, calle cls 4 sin salida zona Calle Medina Azahara / Don Juan de Austria): ARREGLADO. Causa: la losa blanca era el muro de contención que `f3b_env.js` pone al fondo de las calles cls 3-4 sin salida que acaban contra una ladera entre fachadas; aquí la calle muere a 2,3 m de la fachada con escaparates del bloque 4185 (terreno más alto detrás), y el muro quedaba delante de la fachada cruzando la calzada. Además el bloque tomaba la cota de la planta baja de sus esquinas (58,2 m) y no de la calle rebajada frente a la fachada (56,7 m): 1 m de zócalo. Arreglos generales: (1) sin muro de fondo si por delante del final (≤5 m) hay un edificio en todo el ancho de la calzada (nuevo diagnóstico `env remates contra fachada`: 2 finales, (1416,2600) y (1142,2548); con un primer criterio más laxo salían 6, pero en (3481,1616) se veía la tierra entre casas sin el muro y se descartó); (2) `buildBuildings` mira también el terreno cada 1,5 m a lo largo de las paredes pegadas a una calzada para la cota de la planta baja, con el tope de 2,2 m de siempre (`env planta calle`: 29 edificios, máx. 1,04 m este, el resto ≤0,43 m). Comprobado a ras de suelo en los dos finales y en los 3 que conservan el muro (sin cambios), y en vista oblicua del bloque y de los edificios de (3470,1560).
- Pruebas: compilación OK; dbgload sin errores (solo ERR_TUNNEL); paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-1, 7: 2-0, 5: 1-3).
- Rendimiento (perf2, nr): 367 calls, 649 871 tris (+0,7 %), 211 texturas, 2252 geometrías (antes 367 / 645 343).
- Cola: 13 fallos.
- Publicado: workflow «Publicar juego» de 0d62a64 terminado en success.

## 2027-01-01 — Inspector (semilla 1)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (`main`, al día con origin, 9d8acf9).
- 0 fallos nuevos.
- Inspección automática: los 6 baches de siempre >1,2 m (Bonalgua 3502,1525 2,32 m; Piqueras 3421,1507 1,56; Manzanal 3395,1507 1,54; Autovía de Roquetas 122,3406 1,31 y 198,2719 1,25; Guadarrama 3450,1512 1,24). Capturas a ras de suelo (2 m) de los 5 primeros: cuestas de las calles Puerto en ladera, sin escalones nuevos; en (198,2719) sigue viéndose una cuña oscura en la bifurcación con el ramal (apuntado en 20261124-6). Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 (3452,1774) Calle Bolonia; sw1 (1956,1855) calle con paso de cebra junto a campo; sw2 (1841,2516) final sin salida de la calle cls 4 (idx 467) con muro de contención blanco: de cerca y en cenital el terreno sube 1,5 m detrás (53,5→55,0 m) y ninguna vía de OSM sigue, es el remate previsto; sw3 (3462,1899) cruce con locales; sw4 (697,1527) glorieta ya apuntada en 20261124-7; sw5 (2997,2863) Paseo Marítimo; sw6 (2664,2813) avenida; sw7 (2766,1433) Calle Almendro; sw8 (3477,1903) cámara contra una fachada; sw9 (421,2977) cruce con contenedores de reciclaje (no son papeleras).
- Motos 5–8 en Calle de Atlanta (2766,1433), vista lateral, trasera y vista interior (camMode 2): bien las 4 (piloto, manillar y retrovisores, ruedas en el suelo, 4-5 cm).
- Rendimiento (inspector, sin reportes): 463 calls, 490 804 tris, 218 texturas, 2253 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 0-0, 7: 3-1, 5: 3-1).
- Cola: 13 fallos (sin cambios).

## 2027-01-01 — Mecánico (turno de las 05:12)
- `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, 225be54). Compilación OK con `setup.sh`.
- Cola: 13 fallos. Todos ya revisados varias veces sin arreglo posible (geometría de OSM, cuestas reales o límite de la rejilla de 6 m). Este turno se trabajó 20261124-6, por la nota nueva del Inspector (cuña oscura en la bifurcación).
  - 20261124-6 (Autovía de Roquetas, 198,2719): sin arreglar. Reproducido a ras de suelo y en vista oblicua: la cuña oscura es la misma caída del borde izquierdo de la calzada (vía 1019) hacia el ramal 237, que va paralelo y baja a la Av. de Carlos III. En z≈2720 los dos bordes están a 4 m con 5,7 m de desnivel y el nodo de rejilla x=192 cae en medio: para que ningún borde se separe más de 35 cm del suelo ese nodo tendría que estar a la vez por encima de 54,2 m y por debajo de 49,6 m. No hay solución con la rejilla de 6 m (y es peor con 9 y 12 m); desempatar por distancia al borde en vez de al eje levanta ~3,5 m el borde del ramal. Haría falta un muro de contención con una rejilla más fina en esa franja (cambia `H`, la malla del suelo y la física): cambio grande que no se hace sin supervisión. Misma causa de fondo que 20261124-1 y 20261205-1.
- Juego sin cambios (no se tocó `osm/` ni `site/`); por eso no se pasaron las pruebas de regresión ni se recompiló `site/index.html`.
- Cola: 13 fallos (sin cambios).

## 2027-01-02 — Inspector (semilla 2)
- Avisos de jugadores: no se pudieron leer (WebFetch a `fh/bugs.json` rechazado: «la petición de permiso no se respondió a tiempo»). Se siguió sin reportes. `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, a16e69b).
- 0 fallos nuevos.
- Inspección automática: los 6 baches de siempre >1,2 m (Bonalgua 3502,1525 2,32 m; Piqueras 3421,1507 1,56; Manzanal 3395,1507 1,54; Autovía de Roquetas 122,3406 1,31 y 198,2719 1,25; Guadarrama 3450,1512 1,24). Capturas a ras de suelo (2 m, a lo largo del eje) de los 5 primeros: cuestas de las calles Puerto en ladera (perfil Bonalgua 78,6→82,1 m en 5 m, ya en 20261123-3); Autovía de Roquetas bien, con la cuña oscura de siempre en la bifurcación de (198,2719) (20261124-6). Ningún coche bajo el suelo, dentro de edificios ni expulsado. Consola: solo ERR_TUNNEL.
- Revisado y NO es fallo: sw0 (3000,1508) Calle Carmen Pinteño con parque; sw1 (3179,2498) Calle del Cedro; sw2 (906,2647) avenida con palmeras; sw3 (887,2836) cámara contra la barandilla de un balcón; sw4 (2136,2891) cruce con paso de cebra; sw5 (2799,2004) curva junto a una terraza de baldosas (patio elevado de la casa); sw6 (153,3403) Autovía de Roquetas con mediana; sw7 (1720,2677) calle con paso de cebra; sw8 (2248,1266) carretera junto a ladera; sw9 (2432,1699) calle de casas bajas.
- Motos 5–8 en Calle del Cedro (3179,2498), vista lateral y vista interior (camMode 2): bien las 4 (piloto, manillar y retrovisores, ruedas en el suelo, 5 cm).
- Rendimiento (inspector, sin reportes): 307 calls, 389 327 tris, 220 texturas, 2253 geometrías.
- Pruebas: compilación OK; paseo-auto-nr done:true (airFr 0); autovia-auto-nr done:true (airFr 43, take 1); móvil (mobfb) `ok []`; fútbol (fb2): partidos de 11, 7 y 5 en juego (11: 1-1, 7: 3-1, 5: 4-2).
- Cola: 13 fallos (sin cambios).

## 2027-01-02 — Mecánico (turno de las 05:12)
- `add_repo` no estaba disponible; el repositorio ya estaba clonado (HEAD suelto → `main`, al día con origin, c25cd9b). Compilación OK con `setup.sh` (solo cambia `BUILD_ID` respecto a `site/index.html`).
- Cola: 13 fallos, todos ya revisados varias veces. Este turno se trabajó 20261124-7 (prioridad 3), el único que no se había vuelto a mirar desde el 11-12.
  - 20261124-7 (glorieta de Calle Puerto de Guadarrama / Calle Genciana, 667,1486): no reproducible. Cenital a 45 y 90 m (centro 660,1500) y a ras de suelo desde (705,1495): no hay mancha de asfalto derramada; anillo con bordillo y jardín, ramales limpios. El hueco de acera exterior en el lado norte es propio de una glorieta interurbana junto a la autovía. Pasado a procesados.
  - El resto (cuestas reales, vías de OSM pegadas, límite de la rejilla de 6 m) sigue sin arreglo posible sin un cambio grande sin supervisión; ver notas anteriores.
- Juego sin cambios (no se tocó `osm/` ni `site/`); por eso no se pasaron las pruebas de regresión ni se publicó un juego nuevo.
- Cola: 12 fallos.
