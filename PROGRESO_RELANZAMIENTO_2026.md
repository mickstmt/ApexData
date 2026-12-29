# ApexData — Progreso del Relanzamiento 2026

> **Documento vivo del plan definido en `AUDITORIA_Y_PLAN_RELANZAMIENTO_2026.md`.** Se actualiza con cada cambio, por mínimo que sea.
> Si estás retomando el trabajo desde cualquier máquina (casa u oficina), este archivo + el plan de referencia contienen TODO el contexto necesario. Instrucción para Claude: leer ambos documentos completos antes de tocar código.

---

## Reglas de trabajo acordadas

1. **Este documento se actualiza siempre**: cada sesión de trabajo termina con una entrada en la bitácora y el estado actualizado, y se commitea/pushea para que esté disponible desde cualquier lugar.
2. **Acciones del usuario**: cuando algo requiera acción manual suya, se indica con máximo detalle, sin asumir conocimientos ni pasos previos. Si son varios pasos: primero un resumen corto de qué se va a hacer, y después SIEMPRE paso a paso, uno por uno, esperando confirmación antes de seguir, para evitar errores y estancamientos.
3. **Herramientas**: se usan agentes especializados por ámbito, skills de Claude Code (dataviz, code-review, security-review), e investigación en internet cuando haga falta. **Esta regla se incumplió durante toda la sesión del 2026-08-19 y salió cara** (ver bitácora): desde entonces el repo tiene sus propias skills en `.claude/skills/` — `verificar`, `desplegar` y `cerrar-sesion` — que recogen el método para que no dependa de acordarse.
4. **Cada sprint cierra con la app corriendo y verificada**, no con promesas.
5. **Prioridad iPhone no significa solo iPhone.** El usuario tiene un iPhone 17 y es donde más usa la app, pero **consulta la web con frecuencia** y Android también cuenta. Dar prioridad a un entorno no es cumplir por cumplir con los demás: en todos tiene que verse bien. En sus palabras: *«me gusta mucho la perfección y la adaptabilidad a todos los entornos sin olvidar el motivo principal»*.

   **Qué implica en la práctica**: toda pantalla nueva y toda maqueta se comprueba en **tres anchos como mínimo** — iPhone (390), Android estrecho (360) y escritorio (≥1100) — y las reglas de medir en el navegador se aplican a los tres. Al proponer una decisión de interfaz hay que decir qué pasa en cada uno, aunque la respuesta sea «ahí no aplica»; dejarlo implícito es justo lo que se lee como cumplir por cumplir.

   *Esta regla hubo que decirla dos veces el mismo día, el 2026-09-10, a dos sesiones distintas: una enseñó una maqueta solo a 390 px y la otra diagnosticó la navegación entera midiendo solo a 390×844. El ancho de la medición se decide **al empezar**, no al presentar.*

   **Pendiente que abre**: el usuario ha notado «ligeras diferencias y mal formateados» en la web frente al teléfono. Es una auditoría sin hacer.

---

## Estado actual

**Fase**: 🟢 **Sprint 6 cerrado** (2026-08-19), con su alcance contrastado punto por punto y los recortes anotados — la web y la telemetría en producción: https://apexdata.meeks.fun · Sprint 5 cerrado con recortes anotados · Sprints 0–4 completados (2026-08-16).

**Cobertura de datos**: **2010–2026 completo** (17 temporadas) — resultados, clasificación y standings oficiales. 84 pilotos, 25 equipos, 55 circuitos.

**Imágenes**: 29 fotos de pilotos, 36 trazados de circuitos, 36 banderas y 8 logos de equipo, todo autoalojado en `public/images/` y vinculado en la BD.

**El repo está verde**: `npm run lint` (0 errores), `npm run type-check` (limpio por primera vez en el proyecto) y `npm run build` pasan. CI configurado en GitHub Actions.

**PWA**: instalable en iOS con icono propio, splash nativa, barra de pestañas inferior, modo offline y aviso de actualización.

**Cómo saber qué falta**: `npm run estado`. Lo imprime `ESTADO.md`, generado por
sondas sobre el repositorio y vigilado por una prueba, así que es el único
documento que no puede quedarse viejo. Este de aquí dice **qué se hizo y por
qué**; `MEJORAS-PENDIENTES.md`, **qué reportó el usuario**, y nunca si está
resuelto.

**Próximo paso**: pendiente de **confirmar en la próxima carrera** que los avisos por sesión salen ~30 min tras la bandera (ver entrada 56). Abiertos desde el 2026-09-10, cada uno con su propia sesión: **comprimir las siete rutas de telemetría** que ya existen —Next no comprime ninguna ruta de API, medido: 690 KB por el cable en `/api/laps`— y la **auditoría de la versión web** que pidió el usuario, por las diferencias de formato frente al teléfono (ver entrada 62). La deuda del Sprint 5 quedó cerrada al completo el 2026-08-28, y abajo está el porqué de cada cierre, escrito para **no volver a evaluar lo ya decidido**. Ese mismo día se subieron `checkout`, `setup-node` y `setup-python` a **v7** en los cinco workflows —apuntaban a Node 20, ya obsoleto en los runners—: CI verde y **cero avisos de obsolescencia**.

**Tests**: **417 unitarios** (TypeScript) + **61 (Python)** + **134 de navegador (Playwright), que desde el 2026-08-18 corren también en CI** con acceso a la base de datos. Bloquean el despliegue en CI, igual que en plastik. Cubren lo que estuvo mal en silencio: detección de abandonos, horas reales de carrera, agregación por temporada, cara a cara, serialización de telemetría, el orden de los tiempos de vuelta, la edad de los pilotos y que cada equipo tenga un color visible en tema claro.

### Deuda técnica conocida (documentada, no bloqueante)
- ~~Colisión del modelo `Constructor`~~ → **resuelto en S3**: el modelo se llama `Team` (con `@@map("constructors")`, sin tocar la BD) y el workaround de `src/lib/prisma.ts` desapareció.
- ~~El venv local tiene FastF1 3.7.0~~ → resuelto el 2026-08-19: se creó `python-service/.venv` desde `requirements-dev.txt`, con **FastF1 3.8.3**. Está en `.gitignore`, así que es de esta máquina.
- ~~Pendientes de S4: mapa del circuito por velocidad y estrategia de neumáticos~~ → **hechos el 2026-08-19**, con dos endpoints nuevos en el servicio Python. *(Aquel día exigían pulsar Deploy a mano; desde el 2026-08-24 el CI lo dispara solo — ver abajo.)*
- ~~15 warnings de lint~~ → **resuelto**: `npm run lint` sale limpio, 0 avisos, y así se mantiene desde entonces (comprobado el 2026-08-24).
- 🟢 **Estados de carga: resueltos.** De 6 páginas con `loading.tsx` se pasa a 12, la home transmite por partes con `<Suspense>` y las páginas históricas tienen caché de una hora. Lo último que quedaba, la ficha de piloto, se cerró el 2026-08-24 en `083d687`: el `<Suspense>` ya estaba desde el 19 y lo que fallaba era la espera, no el arranque. **Comprobado en producción el 2026-08-28**: primer byte 90-100 ms y página completa en 0,11-0,15 s en caliente, con las estadísticas y el cara a cara ya dentro del HTML.
- **Recortado de S5 el 2026-08-18, decisión del usuario** (se registra en lugar de desaparecer, que era justo el fallo de método diagnosticado):
  - **Push post-GP** (§8.8 del plan): sin `push` ni `notificationclick` en `public/sw.js`.
  - **Pantalla de administración para importar temporadas: cerrada el 2026-08-28 cumpliendo el requisito por otra vía.** No se hizo `src/app/admin` —habría exigido un login que la app no tiene, una cola para un proceso de minutos y un endpoint de escritura en un sitio público— sino el workflow `sembrar-temporada.yml`, que se lanza desde el móvil con la autenticación del repositorio. Ejecutado y verde.
  - **Checklist de seguridad de §10: cerrado.** El RLS de Supabase se hizo el mismo día que se listó; el **respaldo mensual con `pg_dump`** quedó hecho y comprobado el 2026-08-20; y ese mismo día el usuario activó en GitHub el **escaneo de secretos** y la **protección de subida**. El *rate limiting* **se decide que NO** para el servicio Python, y no se vuelve a evaluar: el servicio solo es alcanzable en `http://ditto_apexdata-telemetry:8000`, hostname interno de EasyPanel, así que no tiene superficie pública que limitar; y su único cliente es la web, que **ya limita peticiones desde el 2026-08-24** (`src/middleware.ts` y `src/lib/limite-peticiones.ts`). Poner `slowapi` sería limitar tráfico ya limitado aguas arriba y emitido por un cliente propio. **Se reabre solo si el servicio recibe dominio público** — condición, no revisión.
- 🟢 **Prisma 6→7: se decide que NO, y no se vuelve a evaluar.** El 2026-08-28 `latest` en npm es **8.0.0-rc.12**: la línea estable es 7.10.0 y la 8 ya está en candidata, así que migrar a 7 ahora es hacer el trabajo dos veces en pocos meses. Nos quedamos en **6.19**, que funciona y tiene las suites en verde. **Cuando la 8 sea estable se hace 6→8 de un salto** — condición, no revisión.
- 🟢 **El repositorio sigue público: decidido el 2026-08-28 por el usuario, y no se vuelve a evaluar.** Se planteó hacerlo privado. El historial se rastreó entero y está **limpio** —ni una cadena de conexión real, ningún host de Supabase, `.env` nunca commiteado—, así que no lo forzaba ninguna fuga. Pesó lo contrario: el **escaneo de secretos y la protección de subida**, que el usuario activó el 2026-08-20, son gratuitos **solo en repos públicos**, y son justo lo que impide repetir el incidente de credenciales de noviembre de 2025. Esconder la bitácora es seguridad por oscuridad; bloquear un secreto al subirlo es seguridad de verdad. El coste de Actions no decidía: **656 min/mes estimados** frente a los 2000 del cupo privado. **Se reabre solo si GitHub deja de reservar esa protección a los repos públicos, o si el repo pasa a alojar algo sensible** — condición, no revisión.
- 🟢 **Logos de equipo: cerrado el 2026-08-25.** Se resolvieron el encuadre —la caja era cuadrada de 48 px y los logos van de 1,09:1 a 4,8:1, así que un wordmark se dibujaba a 48×10 px— y la legibilidad por tema, pintándolos como silueta monocroma; de paso se quitó de `sauber.svg` un fondo blanco que cubría el lienzo. **Las seis marcas que faltaban las aportó el usuario** y están en disco desde el 2026-08-25, y `williams` ya es SVG y no `.webp`. En la base hay **13 equipos con logo, todos SVG**, que cubren la parrilla actual entera. Los 12 sin logo son equipos **desaparecidos** (Toro Rosso, Caterham, HRT, Marussia, Virgin, Manor, Force India, Racing Point, los dos Lotus, Renault y AlphaTauri): comprobado en producción el 2026-08-28, ni una imagen rota y con marcador de posición limpio. No es deuda.
- 🟢 **Tablas priority+: resueltas el 2026-08-19**, sobre mockup y con la opción elegida por el usuario. En móvil, cada fila enseña lo esencial —posición, piloto y tiempo— y despliega el resto al tocarla; a partir de `md`, la tabla de siempre. El ancho del documento pasa de ~900 px a **390** en `/results` y en la ficha de carrera, y las cuatro tablas anchas comparten un primitivo nuevo, `PriorityRows`, que es además parte de la deuda «primitivos Table/Chip/Sheet» del informe 3.
- 🟢 **Semántica, teclado e idioma: resueltos el 2026-08-19**. Las pestañas de sesión son pestañas de verdad (`tablist`/`tab`/`tabpanel`, con flechas); las 6 tablas asocian celda y cabecera (**37 `scope="col"` y 6 leyendas**, donde antes había cero de ambas); el buscador de `/compare` es un combobox manejable con teclado y su botón de quitar tiene nombre; ningún control baja de 44 px en móvil —con la densidad de escritorio intacta a partir de `md`—; y las cabeceras, fechas y mensajes que estaban en inglés pasan al español de la app.
- 🟢 **Estados de error y vacío: resueltos el 2026-08-19**. Existe `global-error.tsx` —hasta ahora un fallo del layout raíz daba la pantalla en blanco del navegador—, `/standings` distingue un fallo de base de datos de una temporada sin sembrar, y una carrera sin resultados avisa en vez de pintar una tabla con cabeceras y ninguna fila.
- ⚪ **`PageTransition`: medido y descartado**. La auditoría lo acusaba de retrasar 300 ms todos los esqueletos. Medido en navegador contra la implementación alternativa: **96-123 ms antes, 81-85 ms después**. La penalización real era de ~20 ms, y quitar `mode="wait"` hace que la página que sale y la que entra convivan en el flujo, con riesgo de duplicar el alto un instante. No compensa: se deja como estaba.
- 🟢 **Consultas encadenadas: resueltas el 2026-08-19**. `/standings` pedía el equipo de cada piloto **ronda por ronda**, hasta 24 viajes en serie: la temporada 2015 tardaba **16,5 s** en pintarse y la 2024, 10 s. Ahora la parrilla de la última ronda viene con las tablas y solo se hace una segunda consulta si falta algún piloto — 2,8 s y 3,0 s. La ficha de piloto encadenaba 6 consultas antes del primer byte; con `<Suspense>`, la cabecera aparece a los 514 ms y las estadísticas entran después. La ficha de equipo traía **todos** los resultados históricos con sus joins (Ferrari, 676 filas) para mostrar tres contadores: ahora se cuentan y se suman en la base. Y `/compare` arrastraba carrera, temporada y equipo de cada resultado, que esa pantalla **no lee**: 160-220 ms → 15-47 ms.
- 🟢 **Latencia: resuelta el 2026-08-19** pasando la app al puerto 5432 (modo sesión) con `connection_limit=5`. Medido en producción antes/después: `/api/health` **540 → 155 ms**, `/standings?season=2015` **2.963 → 1.699 ms**, `/standings?season=2024` **2.837 → 1.268 ms**, home **~1.400 → ~1.140 ms**. Queda como nota histórica lo que se midió: el pooler en modo transacción (6543) cobraba ~400 ms por consulta sobre el mismo host, porque está pensado para serverless —un proceso por petición— y aquí hay un contenedor permanente.
- ⚪ **Medido y descartado por ahora: Postgres en el VPS.** Daría ~1 ms por consulta frente a los 101 ms de red hasta Virginia, pero con la conexión directa ya resuelta, el salto restante no compensa asumir backups y actualizaciones propios. Queda anotado por si algún día la latencia vuelve a molestar.
- ⚪ **Nota histórica: el pooler cuesta 5× lo que la conexión directa** (medido el 2026-08-18; no se ha cambiado nada, por decisión del usuario). Sobre el mismo host `aws-1-us-east-1`: una `SELECT 1` por el **pooler (6543)** tarda **506 ms**; por la **conexión directa (5432)**, **101 ms**, que es exactamente el ida y vuelta de red hasta Virginia. Además `connection_limit=1` serializa: cinco consultas en paralelo tardan lo mismo que en fila india. Se nota donde no hay caché: la home, con 4 consultas encadenadas, tarda **1,4 s**, y `/api/health`, con una sola, **540 ms**; las páginas con `unstable_cache` responden en 55-90 ms y estaban tapando el problema. El pooler tiene sentido en serverless, donde cada petición es un proceso nuevo; aquí hay un contenedor permanente.
- ~~El servicio de telemetría no tiene despliegue automático~~ → **FALSO desde el 2026-08-24** (`e892dff`). El CI tiene dos pasos, `¿Cambió el servicio de telemetría?` y `Desplegar el servicio de telemetría`, que disparan `EASYPANEL_SERVICE_HOOK` **solo** cuando el push toca `python-service/` —reconstruirlo en cada push de la web cuesta minutos y tira su caché de FastF1— y van **antes** que el de la web, para que no haya una ventana con la página nueva llamando a un servicio viejo. **Esta línea se quedó tres semanas mintiendo** y el 2026-09-15 hizo que se le pidiera al usuario un Deploy a mano que no hacía falta; él lo cortó: «cómo me vas a decir que no se despliega solo si tú mismo me hiciste los pasos». **Cómo comprobarlo sin creerse esto**: en la ejecución del CI, el paso `Desplegar el servicio de telemetría` sale en verde y **sin anotaciones**; si el secreto faltara, dejaría dos avisos.
- 🟢 **Auditoría triple del 2026-08-17: cerrada el 2026-08-19.** Los tres informes se contrastaron punto por punto contra el código (ver la bitácora de cierre). Del informe 1 y del 2 no queda nada sin resolver o sin recortar explícitamente. **Recortado a propósito, con motivo**: (a) `PageTransition` —la acusación de 300 ms era de ~20 ms medidos, y el arreglo tenía un riesgo peor que el defecto—; (b) el `role="img"` de `TelemetryChart`, sin alternativa textual, porque una vuelta son miles de muestras y una tabla equivalente no es legible —el gráfico del campeonato sí la tiene—; (c) la «golden rule» de safe-area en `Header`, que se desvía del plan pero funciona por su altura fija. **Del informe 3 (huecos silenciosos)**: el punto 2 quedó **cerrado el 2026-08-20** — `PriorityRows`, `Chip` y `Sheet` existen los tres en `src/components/ui/`. Siguen abiertos los puntos 1, 4, 5, 7 y 9.

**Decisiones tomadas**:
- ✅ **Las pruebas de navegador corren en CI** (2026-08-18). El job `e2e` construye con credenciales falsas —como el job `web`, para no perder la garantía de que la app compila sin base de datos— y sirve la app con el secret `DATABASE_URL` que ya existía para el cron. El despliegue depende ahora de las tres cosas: tipos, tests y navegador.
- ✅ **Estados de carga elegidos sobre un mockup en vivo** (2026-08-18): al **navegar entre páginas**, un coche cruzando la pantalla con barra de avance arriba; al **cambiar de temporada**, indicador dentro de la caja del selector y contenido velado. El usuario pidió que las decisiones de interfaz y animación se propongan siempre así, viéndolas, y no descritas por escrito.
- ✅ **Todo en el VPS del usuario vía EasyPanel** (2026-08-17). Se descartó Vercel al descubrir que plastik ya se despliega en ese VPS con `git push` → GitHub Actions → webhook de EasyPanel, **sin necesitar acceso SSH**: el panel es web (`panel.dittochatbot.com`). El argumento a favor de Vercel era precisamente poder desplegar desde casa, y eso ya estaba resuelto.
- ✅ **Hosting del microservicio Python: el mismo VPS** (2026-08-16). El usuario ya tiene un VPS con varios aplicativos desplegados; el servicio FastF1 (que ya tiene Dockerfile) se despliega ahí en S5. Esto elimina el único coste previsto (~$5/mes de Railway) → **coste total del proyecto: $0/mes**. Pendiente de recabar en S5: proveedor/SO del VPS, RAM/disco disponibles, si usa Docker y qué reverse proxy (Nginx/Caddy/Traefik) sirve los demás aplicativos.

**Decisiones pendientes**:
- ~~**Qué hacer con la latencia de la base de datos**~~ → **decidido y hecho el 2026-08-19**: la app pasó al puerto 5432 (modo sesión) con `connection_limit=5`. Medido el 2026-08-24, `/api/health` en producción responde en **~165 ms**, en línea con los 155 ms de entonces. Llevarse Postgres al VPS queda descartado por ahora (ver deuda técnica).
- [ ] Ampliar el histórico más atrás de 2010 (opcional; ~10 min por temporada, desatendido).
- [ ] Subdominio para la app (p. ej. `apexdata.izistoreperu.com`) — se elige al crear la app en EasyPanel.

---

## Acciones pendientes del usuario

1. ~~**Desplegar la web y el servicio de telemetría en EasyPanel**~~ → ambos hechos: la web el 2026-08-17 y la telemetría el 2026-08-18, con el volumen en `/app/cache` y `FASTF1_SERVICE_URL` ya configurada. ~~Comprobación de cutover del CI~~ → resuelta.
2. ~~**Pulsar *Deploy* en el servicio de telemetría** por el endpoint `/classification`~~ → hecho el 2026-08-22, comprobado en producción: `/api/clasificacion/2026/12/SQ` devuelve los 22 puestos y la pestaña del sprint enseña la parrilla. ~~Recordatorio permanente: el servicio de telemetría no se despliega solo~~ → **ya no**: desde el 2026-08-24 lo despliega el CI cuando el push toca `python-service/`. Ver la deuda técnica de arriba.
3. ~~**Activar los avisos push**~~ → **hecho**, comprobado el 2026-08-26: la base tiene **1 suscripcion**, creada el 2026-08-24. La cadena entera funciona. Lo de abajo queda como historico: abrir la app instalada en la pantalla de inicio, entrar a **Favoritos** y pulsar el boton de avisos. Comprobado el 2026-08-24: la base tiene **cero suscripciones**, asi que el aviso del GP de Paises Bajos se envio a nadie aunque la carrera quedara marcada como avisada. La cadena entera esta probada salvo este ultimo paso, que solo se puede dar desde un telefono.
4. ~~**6 logos de equipo**~~ → **cerrado el 2026-08-25**: los once equipos de 2026 tienen su logo, Ferrari incluido, con cero equipos cayendo al respaldo de iniciales. Ver la bitacora del dia para como se resolvio lo del escudo. Los detalles historicos de antes: Descargar el SVG de cada uno (Brandfetch, seeklogo o la web oficial) y guardarlo como `public/images/constructors/<constructorId>.svg` — exactamente: `ferrari.svg`, `red_bull.svg`, `aston_martin.svg`, `rb.svg`, `cadillac.svg`, `alphatauri.svg`. Después ejecutar `npm run images:link`. Sin esto, esos equipos muestran sus iniciales en un recuadro (no se rompe nada).
5. ~~Decidir cuánto histórico cargar~~ → hecho: 2010–2026 completo.
6. ~~**Pulsar *Deploy* del servicio**~~ → **hecho**, comprobado el 2026-08-26: `/api/laps/2026/12/R/fastest?limit=7` devuelve 7 pilotos distintos, o sea que el agrupado esta desplegado. Lo de abajo queda como historico: el agrupado de `/fastest` por piloto y la huella de arranque **ya están en el repo** (2026-08-24, bitácora 29), pero el servicio no se despliega solo. Comprobado ese día a las 09:40 hora de Lima: producción seguía devolviendo pilotos repetidos con `limit=7` y `limit=9` —claves de caché nuevas, así que no era caché—, señal de que el contenedor aún corría el código anterior. **Cómo confirmarlo**: en la consola del servicio, la primera línea al arrancar debe decir `ApexData Telemetry v1.0.0 desplegado y arrancado: … UTC (… hora de Lima)`. Si esa línea no aparece, el Deploy no entró. Mientras tanto no se rompe nada: la web sigue agrupando en el navegador.

---

## Bitácora

### 2026-12-29 — Aviso de seguridad de Supabase: RLS en las tablas nuevas
- Security Advisor marcaba 10 errores: 7 tablas sin RLS y 3 con columnas sensibles expuestas.
- Causa: las tablas creadas después de `enable_rls` (18/08) nacieron sin RLS.
- Data API de Supabase apagada en el panel (la app entra por Prisma).
- Migración `rls_tablas_nuevas` (6 tablas) y prueba `tests/rls-en-las-tablas.test.ts`. `_prisma_migrations` sigue fuera a propósito.
- La prueba del calendario se salta con la temporada terminada (última carrera: 6/12; fallaba en CI).
- Pendiente: los replays y las vueltas rápidas responden error 500.

### 2026-10-29 (81) — La guía de lo nuevo: cada módulo enseña, paso a paso, lo que se le añade ✅

**Qué se pidió**: una guía como las de bienvenida de una web, que lleva a lo importante y se avanza con «Siguiente» hasta «Entendido», pero solo para lo nuevo. Tiene que salir la primera vez que cada usuario entra en un módulo después de un cambio, y servir para todas las funciones de aquí en adelante. El prompt para llevarla a otros proyectos se entregó en la conversación.

**Cómo se decidió**: con una maqueta navegable de dos variantes (https://claude.ai/artifact/X7YmeyNXwD23uanw8WH4oP) y dos agentes de UX. El usuario eligió la recomendada:

- **Libre, sin oscurecer la pantalla.** La calculadora sigue funcionando y usar lo señalado hace avanzar la guía. La variante con foco bloqueaba justo la tecla que se enseña.
- **Caduca a los 30 días.** El agente de producto proponía no enseñar novedades a quien entra por primera vez. Se enseñan porque el usuario lo pidió así, y la caducidad lo acota.

**Qué hay debajo**:

- `src/lib/novedades/registro.ts`: una entrada por novedad, con su módulo, su fecha y de 1 a 3 pasos. Anunciar algo es añadir una entrada.
- `GuiaDeNovedades.tsx`: el globo («1 de 2», «Saltar», «Atrás», «Siguiente» o «Entendido») y el anillo, pintados encima de lo señalado. Sustituye a `AvisoDeFraccion.tsx`.
- Qué cuenta como visto: cada paso al enseñarse; todos con «Saltar» o `Esc`; y un paso cuando se usa lo que señala, con el dedo o con el atajo. Quien cerró el aviso viejo de la tecla solo ve el paso del botón del visor.
- Lo visto se guarda en el aparato. Sin almacenamiento, la guía no sale.
- Playwright da por vistas todas las novedades en todas las pruebas, así que una novedad nueva no rompe las de su módulo. Las pruebas de la guía fijan el reloj del navegador para no caducar solas.
- Skill nueva, `anunciar-novedad`, y una línea en `CLAUDE.md`.

**Medido**:

- Texto del globo: 18,15:1 en claro y 16,38:1 en oscuro. Contador: 11,79 y 9,10. «Siguiente»: 4,85 y 6,17. Anillo: 4,10 y 6,17.
- A 360 y 1280 px, en los dos pasos, el globo cabe, no tapa lo señalado y lleva los botones en una fila.
- 10 unitarias nuevas (660 en total) y 41 e2e de la calculadora, 12 de ellas de la guía.
- Tanda e2e completa: 226 en verde y 1 en rojo, «la cinta devuelve una fracción como fracción». Teclea nada más cargar, y con la máquina cargada perdió dos teclas antes de que la página respondiera. Sola pasó 8 de 8.

**Fallos propios**: la revisión de código encontró ocho defectos antes del commit. Estos son los que se notaban al usarla:

- Cerrada con el teclado en el paso del visor, el foco se perdía, porque ese botón está apagado hasta el primer «=».
- Una «d» sin nada que convertir cerraba la guía.
- `Esc` se lo quitaba a cualquier menú abierto encima.
- El anillo no se recolocaba si lo señalado se movía.
- Dos novedades del mismo módulo podían sumar más de 3 pasos.

Están arreglados. Los dos primeros tienen prueba.

**Lo que no entra**: guías de bienvenida a la app entera, recordar lo visto entre aparatos, y más de 3 pasos por visita.

**Pendiente**: las pruebas de teclado de la calculadora teclean sin esperar a que la página esté lista. Hoy solo ha fallado una, con la máquina cargada.

### 2026-10-26 (80) — La calculadora escribe fracciones: ½ + ⅓ = ⅚, exacto ✅

**Qué se pidió**: «el botón de división fraccional», que es la tecla ▭/▭ de una Casio. Y, a propuesta del usuario, un aviso que salga solo la primera vez y señale dónde está.

**Cómo se decidió**: tres agentes de UX (accesibilidad, sistema visual, producto) y una maqueta navegable a 360, 390 y escritorio en los dos temas (https://claude.ai/artifact/SHn9Lxyxo2JnXJFAjA22uH).

- **Ubicación**: la tecla va en el bloque científico, en el sitio de `mod`, que pasa a la segunda cara de `%`. Primero se propuso quitarle el sitio a `n!`, como la Casio fx-991EX; el usuario prefirió que el factorial siguiera a un toque. No va junto al `0` para no tocar la zona del pulgar.
- **Aviso**: un globo junto a la tecla y un anillo azul que late tres veces y se queda quieto. Se descartaron la franja con «Ver dónde» y la insignia «Nuevo» sola.

**Qué hay debajo**:

- El motor lleva, junto al `double` de siempre, una fracción exacta en `bigint` (`src/lib/calculadora/racional.ts`). Pasa a `null` en cuanto entra algo irracional: π, raíces, trigonometría.
- Sale en fracción **solo si se escribió con la tecla**: `1÷3` sigue dando 0.333… y el botón del visor «a fracción» lo pasa a ⅓. Sin esta regla la tecla haría lo mismo que `÷`.
- Atajos `f` (fracción) y `d` (fracción ⇄ decimal). Un lector de pantalla oye «5 entre 6»: VoiceOver lee «5/6» como una fecha.

**Medido**:

- Anillo azul: 4,10:1 en claro y 6,17:1 en oscuro. El amarillo daba 1,30:1 en claro y se descartó.
- El globo cabe entero a 360 y a 1280 px sin tapar la tecla.
- A 360 px al resultado le quedan 160 px: 0.833333333333 ocupaba 185 px a 22 px de letra; ahora pasa a 17 px y ocupa 143.
- 75 unitarias de la calculadora (650 en total) y 36 e2e, 14 nuevas. Tanda e2e completa: 221 en verde y 1 roja, la del DNF del replay, inestable por carga; pasó dos veces sola.

**Fallos propios**:

- La revisión de código encontró diez defectos antes del commit. Entre ellos: la barra se calculaba sobre lo escrito una pulsación atrás, un «.» suelto se aceptaba como numerador, y la cinta devolvía ⅓ como 0.333333333333333 y perdía la fracción. Arreglados y con prueba.
- El build local fallaba por un `.next/dev/types` viejo que apuntaba a `api/fuentes`, ruta ya borrada. El CI parte de cero y no lo ve.

**Lo que no entra**:

- Números mixtos (1 ½): no se pidieron.
- Fracciones apiladas mientras se escribe: se escriben en línea, porque no hay cursor.
- `MR` devuelve el decimal: la memoria guarda y suma decimales.
- El aviso se recuerda por aparato. En iPhone, Safari y la app instalada lo guardan por separado.

### 2026-09-26 (79) — «Siempre pide la data cada vez que entramos»: los tiempos de una sesión corrida ya no caducan ✅

**Lo reportado, por segunda vez** —el 15 y hoy—: «¿por qué para las prácticas
libres sigue diciendo cuando entro que está pidiendo los tiempos? Igual para la
1 y la 2. No entiendo por qué siempre las pedimos y no las guardamos, cuál es
la complicación».

#### Lo medido antes de tocar nada

Contra producción, sobre la FP1 de Bakú y la FP2 de Italia:

| Caso | Tiempo |
|---|---|
| Alguien la pidió en la última hora | **0,06 s** |
| Nadie la ha pedido en la última hora | **4,35 s** ← el «pidiendo los tiempos» |

Y el reparto de quién guardaba qué:

| Capa | Qué guardaba | Cuánto duraba |
|---|---|---|
| El navegador | La respuesta | 5 min fresca, luego refresca por detrás |
| El servicio de telemetría | La respuesta, en disco | **1 hora** (`CACHE_TTL = 3600`) |
| Nuestra base | **Nada** | — |

Pasada esa hora, nadie la tenía y FastF1 volvía a procesar la sesión entera. No
los 36 s del principio porque sus descargas crudas sí viven en un volumen que
sobrevive a los reinicios —está en `DEPLOY.md`—, de ahí los 4,35 s.

**El fallo de fondo**: los tiempos de una sesión terminada **no cambian nunca
más**. Ponerle una hora de caducidad a un dato inmutable es el mismo error que
el calendario de esta mañana.

#### La respuesta a «cuál es la complicación»: casi ninguna

| Supuesta pega | Lo medido |
|---|---|
| Ocupa mucho | La pestaña pide solo `/fastest?limit=25`: **5,5 KB**. Una temporada de prácticas ≈ **700 KB** |
| Cambia | No. Una sesión corrida es definitiva |
| Es complejo | Un `upsert` por sesión |

La única complicación real es **cuándo** se puede guardar. Demasiado pronto
congela para siempre una lista parcial o vacía — el fallo del 24, pero sin
fecha de caducidad. Se resuelve con `HORAS_HASTA_DEFINITIVA = 4` desde el
comienzo de la sesión: cubre de sobra la más larga —una carrera son dos horas
por reglamento y tres con una suspensión— y una práctica dura una.

#### Una corrección de algo que dije hace un rato

Al plantearlo dije que faltaba el `date_end` que llegó hoy con
`openf1_sessions`, y **no era verdad**: el comienzo de cada sesión está en
`Race` desde siempre, y con un margen generoso basta. El `date_end` permitiría
afinar el margen, no habilita nada. Queda escrito en el propio módulo para que
nadie herede la idea equivocada.

#### Lo hecho

Tabla `cronometria_sesiones` —clave `(year, event, session_type)`, la respuesta
entera en `JSONB`— y `src/lib/cronometria-guardada.ts`, con la parte que tiene
reglas separada de la que toca la base, como el calendario.

La ruta mira primero lo guardado y responde sin caducidad. Si no hay nada, pide
**30** aunque le hayan pedido 10 —cargar la sesión cuesta igual, y así lo
guardado sirve para cualquier límite— y recorta al responder. El guardado **no
se espera**: quien pregunta ya tiene su respuesta.

Se guarda con dos condiciones y hacen falta las dos: que la sesión sea
definitiva y que **traiga vueltas**. Una lista vacía es «todavía no», nunca una
respuesta final.

**Y comprobable, no de fe.** `/api/health` gana `storedTiming` —cuántas
sesiones hay guardadas y cuándo se guardó la última—. Sin eso, que dejara de
guardarse **no se notaría**: la ruta cae de vuelta a pedírselo al servicio y
todo sigue funcionando, solo que lento otra vez. Y «lento otra vez» es
exactamente lo reportado dos veces. Medido en la FP2 de Hungría, una sesión
que nadie había pedido: **26,18 s** la primera vez —FastF1 descargándola
entera— y **0,39 s** las siguientes.

**Verificado**: lint y tipos limpios, **623 unitarias en verde** (13 nuevas,
centradas en cuándo es seguro guardar, con el fin de semana de Bakú real),
build igual que el CI.

### 2026-09-26 (78) — El calendario de OpenF1 se guarda en nuestra base: de dependencia dura a blanda ✅

Punto 3 y último del orden acordado, y la respuesta a lo que preguntó el
usuario el 25: «no entiendo por qué pedir el calendario completo a cada rato;
si al obtenerlo una vez no debería quedar guardado ya en nuestra db».

#### Qué faltaba de verdad

Comprobado contra `prisma/schema.prisma`: `Race` guarda los **comienzos** de
cada sesión y **ningún final**, y no guarda la `session_key` de la que cuelgan
`clasificacionDeSesion`, `notified_sessions` y `sent_previews`. Por eso había
que preguntárselo a OpenF1: no por las fechas, que ya las teníamos, sino por
**las llaves y los finales**.

Nueva tabla `openf1_sessions`, un espejo fiel de lo que OpenF1 dice:
`session_key`, `meeting_key`, año, nombre y tipo, **`date_start` y
`date_end`**, país, localidad, `is_cancelled` y `vista_en`.

#### El dato que lo hizo fácil

OpenF1 publica las sesiones **antes de que corran**: el 2026-09-25 había **41
futuras** hasta Abu Dabi, todas con su llave y su final. Y la temporada entera
cabe en **una petición** —131 sesiones, 48 KB, 0,9 s medidos—. O sea que no
hace falta sembrado perezoso ni decidir un horizonte: se siembra completa, de
una vez.

#### Lo que cambia en marcha

Al arrancar, `calendarioDeTemporada` ya no va a OpenF1: **lee la copia
guardada**, y solo pregunta si está caducada. Un despliegue deja de costar una
petición obligatoria, que era justo el agujero de la caché en memoria — cada
despliegue la borraba, y en un día con varios eso son varias veces.

Y si OpenF1 no contesta **y** la copia está caducada, se sigue con la copia:
antes, sin nada en memoria, el error subía y **la vuelta entera moría** —ni
avisos, ni previas—. Eso es convertir una dependencia dura en blanda: sin
OpenF1 seguimos sabiendo qué sesiones existen y solo perdemos el resultado de
la última.

#### Dos desvíos de lo que estaba propuesto, y por qué

- **No se guarda la ronda**, aunque la propuesta de la oficina la incluía. El
  cruce sesión → gran premio ya lo hace `granPremioDe` por cercanía de fechas,
  y está comprobado sobre **las 115 sesiones de 2026: las 115 caen en su ronda
  correcta y ninguna produce dos candidatas**, con 3,29 días de holgura en el
  desempate. Guardarla añadiría un dato que puede quedarse viejo; y los dos
  grandes premios anulados de abril no tienen ronda nuestra que asignarles.
- **El refresco se queda en seis horas**, no en el «una vez al día más otra al
  empezar un día con sesión» que escribí en el análisis. Seis horas son 4
  peticiones diarias —irrelevantes— y cubren solas el caso del día de sesión
  sin necesidad de un caso especial. Menos código y menos que pueda fallar,
  por la misma frescura.

#### Cómo está montado

La decisión de **cuándo** refrescar se queda en `calendario.ts`, pura y
comprobable sin base de datos; el guardar y leer vive aparte, en
`almacen-de-sesiones.ts`, y se inyecta. Los fallos del almacén **no suben**:
es una caché, no la fuente, así que cada función se traga su error, lo
registra y devuelve lo que puede.

**Verificado**: lint y tipos limpios, **610 unitarias en verde** (4 nuevas: que
tras un despliegue no se pide nada si la copia sirve, que una copia caducada se
refresca y se vuelve a guardar, que con OpenF1 caído se sigue con lo guardado,
y que sin copia el error sí sube), build desde cero igual que el CI.

**Y para poder comprobarlo, no creérselo.** `/api/health` gana `storedCalendar`
—cuántas sesiones hay guardadas del año en curso y cuándo se leyeron de OpenF1
por última vez—. Sin eso, que la tabla no se sembrara **no se notaría**: la app
seguiría funcionando porque cae de vuelta a preguntarle a OpenF1, que es justo
lo que esto venía a evitar. Es la misma razón por la que ese endpoint ya
informaba del último aviso enviado: en este proyecto lo que más caro sale es el
fallo sin síntoma.

**Comprobado en producción**: devuelve **121 sesiones de 2026**, leídas a las
19:12Z. Son 121 y no las 131 que publica OpenF1 porque `sesionesDeTemporada`
descarta las anuladas antes de devolverlas, y 2026 tiene diez —los dos grandes
premios de abril—. El número cuadra al detalle.

**Y una corrección sobre el propio cambio**: por ese filtro aguas arriba, la
columna `is_cancelled` **nunca llega a `true`**. El comentario del esquema decía
lo contrario —«sin esto se avisaría de carreras que no se corren»— y era falso
el mismo día de escribirlo. Corregido donde estaba: la columna guarda fidelidad
con la fuente, pero hoy no separa nada por sí sola, y está ahí para el día que
ese filtro baje al avisador, que es donde debería vivir.

### 2026-09-26 (77) — El experimento de la carrera de fuentes se retira, con sus diez medidas escritas ✅

Punto 2 del orden acordado, y **decisión 1 del usuario**: «si consideras que ya
tenemos lo suficiente para retirarlo entonces hay que hacerlo».

Su propio módulo lo pedía desde el primer día: «es un experimento con fecha de
caducidad, no una pieza del producto. Cuando haya un fin de semana medido y se
decida, este archivo y su tabla se van juntos».

#### Las diez medidas, antes de borrarlas

Esto no tiene vuelta atrás, así que queda aquí. Tiempo desde el final de cada
sesión hasta que la fuente tuvo datos:

| Sesión | Fin | OpenF1 | FastF1 |
|---|---|---|---|
| Carrera (Bakú) | 26-09 13:00Z | 30m 21s | **15m 34s** |
| Clasificación (Bakú) | 25-09 13:00Z | **30m 12s** | 30m 13s |
| Práctica 3 (Bakú) | 25-09 09:30Z | **30m 10s** | 30m 11s |
| Práctica 2 (Bakú) | 24-09 13:00Z | **30m 18s** | 32m 19s |
| Práctica 1 (Bakú) | 24-09 09:30Z | 30m 14s | 30m 14s |
| Carrera (España) | 13-09 15:00Z | 46m 44s | **9m 57s** |
| Clasificación (España) | 12-09 15:00Z | 30m 59s | **25m 00s** |
| Práctica 3 (España) | 12-09 11:30Z | 49m 56s | **42m 57s** |
| Práctica 2 (España) | 11-09 16:00Z | **31m 19s** | 31m 48s |
| Práctica 1 (España) | 11-09 12:30Z | **31m 23s** | 31m 46s |

**Media: OpenF1 2 050 s, FastF1 1 680 s.** El veredicto en una línea: *FastF1
gana de verdad en carrera —9m 57s contra 46m 44s, y 15m 34s contra 30m 21s— y
empata al minuto en todo lo demás.* Que es exactamente el reparto que ya tiene
el código: FastF1 primero salvo en prácticas, cerrado como 18-bis el 24.

#### Qué se ha ido

`src/lib/push/carrera-de-fuentes.ts`, sus dos ficheros de pruebas, la ruta
`/api/fuentes`, el modelo `SourceProbe`, la tabla `source_probes` —con su
migración de borrado— y el **reloj de un minuto** de `instrumentation.ts`, que
era el que disparaba el sondeo. `vuelta.ts` pierde el campo `fuentes` de su
informe y las llamadas a `recordarSesiones` y `sondearFuentes`.

#### Lo que se gana, medido

**310 de las ~332 peticiones a OpenF1 de un fin de semana sano: el 93 %.** Los
310 no son una estimación: son 31 sondeos por sesión —contados en las filas de
Bakú— por 2 peticiones cada uno (`/session_result` y `/drivers`) por 5
sesiones.

Con OpenF1 devolviendo 401 el porcentaje era menor, un 17 %, porque ahí mandaba
la tormenta de reintentos. Esa se cortó en la entrada anterior; entre las dos
queda hecho el 83 % + el 93 % de cada escenario.

El sondeo también ocupaba el único hueco de carga del servicio de telemetría
—doce segundos medidos por sondeo de FastF1—, así que quien estuviera mirando
telemetría esperaba detrás. Eso también se acabó.

**Verificado**: lint y tipos limpios, **606 unitarias en verde** (las 17 del
experimento se van con él), build desde cero igual que el CI, y `ESTADO.md`
regenerado: la línea «¿se retira el experimento?» **desaparece sola** del bloque
de decisiones, que es justo lo que esa sonda existía para hacer.

### 2026-09-26 (76) — El freno de los reintentos: el 83 % del tráfico a OpenF1 cuando falla ✅

Punto 1 del orden acordado en `TRABAJO-CALENDARIO-OPENF1.md` §7. Es lo que el
análisis del 26 señaló como el sitio donde está el tráfico de verdad, y no
dependía de ninguna decisión del usuario.

**El reparto medido, con 401 permanente**: avisos **66 %**, calendario **17 %**,
experimento 17 %. La tabla de llaves que propone el encargo ataca el 17 %; esto
ataca el 83 %.

#### El calendario apagaba su propia caché

`calendario.ts` devolvía la copia vieja cuando OpenF1 fallaba —bien— pero **no
tocaba `pedidoEn`**, así que `sirve` seguía en falso y se volvía a preguntar en
cada una de las 288 vueltas del día. **La caché de seis horas se desactivaba
sola justo cuando estaba salvando la vuelta**: de 4 peticiones diarias a 1 152,
con el multiplicador de cuatro reintentos por 401 delante.

Ahora hay `ESPERA_TRAS_FALLO_MS = 30 min`: tras un fallo se sirve la copia
vieja **sin preguntar** hasta que pase la espera. Media hora y no cinco minutos
porque un calendario de horas sigue siendo el calendario —lo que cambia se
publica con días—. Techo: **48 peticiones al día** en el peor caso, frente a
1 152.

#### Los avisos insistían 48 horas

Cuando `clasificacionDeSesion` lanzaba, la sesión **no se marcaba**, así que la
vuelta siguiente lo reintentaba. Durante las `VENTANA_HORAS = 48` enteras:
**569 intentos por sesión**, y cada intento son **8 peticiones HTTP** porque
`/session_result` y `/drivers` van en paralelo y con 401 cada una agota sus
cuatro reintentos. ~4 552 peticiones por sesión.

Nuevo `src/lib/push/espera-tras-fallo.ts`, con espera **escalonada**: 5, 10, 20
y techo de 30 minutos. Escalonada y no fija porque un aviso de resultados es
urgente y castigar el primer tropiezo con media hora de silencio sería peor que
el problema; lo que se corta es la insistencia sostenida. De 569 intentos por
sesión a ~96, **más del 80 % menos**, comprobado en una prueba que simula el
reloj durante las 48 h.

**Lo que NO frena, y es deliberado**: solo los **errores**. Que OpenF1 conteste
«todavía no hay datos» —lista vacía— es la respuesta normal en la media hora
posterior a una sesión, y esa se sigue reintentando a cada vuelta: es una sola
petición barata y es justo lo que hay que hacer. El freno se levanta entero en
cuanto la fuente contesta.

#### Y una premisa corregida en el código

El comentario de `calendario.ts` afirmaba que «lo que rechazan es nuestra IP de
producción». Medido el 26 y desmentido: producción habló con OpenF1 durante
todo Bakú **con el código viejo**. Los 401 son intermitentes, de limitador de
ritmo, y el cliente ya los atribuía el 12 a las IP compartidas de los runners
de GitHub. Corregido donde estaba escrito, que es lo que este proyecto lleva
semanas aprendiendo a hacer.

**Verificado**: lint y tipos limpios, **623 unitarias en verde** (11 nuevas),
build igual que el CI.

### 2026-09-26 (75) — Jolpica publicó los resultados antes que la parrilla, y el sembrado llevaba toda la tarde cayendo ✅

**El síntoma**: el flujo horario `Refresh after each session` fallaba desde las
14:08Z, con el GP de Azerbaiyán ya corrido y la ronda 15 sin resultados en la
base.

**El mensaje mandaba a mirar donde no era.** Prisma decía:

```
Invalid `prisma.result.upsert()` invocation in scripts/seed/season.ts:84
Argument `race` is missing.
```

…mientras el `create` llevaba `raceId: "cmswddgjg001nul0gw3deddf5"`, correcto.
Leyendo el error **entero** en vez de la última línea aparece la causa dos
pantallas más arriba: **`grid: NaN`**.

**Lo que pasó de verdad.** Jolpica publicó los resultados **antes que la
parrilla**: `result.grid` llegaba vacío, `parseInt('', 10)` daba `NaN` y Prisma
rechaza un `NaN` en una columna `Int`. Y al no encajar la entrada «sin
comprobar» (`ResultUncheckedCreateInput`, la que acepta `raceId` a pelo), cae a
la que lleva relación y echa en falta `race`. De ahí el mensaje engañoso.

Comprobado contra la fuente: a las 17:40Z de hoy,
`api.jolpi.ca/ergast/f1/2026/15/results.json` ya devuelve los 22 `grid` buenos
("1", "8", "4"…). O sea que **no era un dato roto, era una carrera**: hay una
ventana, tras cada gran premio, en la que los resultados existen y la parrilla
todavía no. El sembrado se rompía ahí **cada vez**.

**El arreglo, en la raíz.** `scripts/seed/jolpica.ts` gana cuatro ayudantes —
`entero`, `enteroOpcional`, `decimal` y `milisegundos`— y `season.ts` deja de
hacer `parseInt`/`parseFloat`/`BigInt` a pelo: **14 sustituciones**, y ya no
queda ningún parseo crudo en el sembrador. La regla es que de ahí **nunca sale
un NaN**.

Tres detalles que se arreglan de paso:

- `grid` por defecto **0**, que es lo que Ergast usa para «salió del pit lane»:
  no inventa una posición que no existió, y como el sembrador es idempotente la
  vuelta siguiente lo corrige solo con la parrilla ya publicada.
- `positionOrder: parseInt(x) || 99` convertía **el 0 en 99**. Ahora `entero(x,
  99)` conserva el cero.
- `BigInt(result.Time.millis)` se llamaba **sin protección** y lanza con
  cualquier texto que no sea un número: ahora devuelve nulo en vez de tumbar la
  ronda entera.

**Verificado**: lint limpio, tipos limpios, **612 unitarias en verde** (10
nuevas en `tests/seed-numeros.test.ts`, con la fila del ganador de Bakú tal y
como llegó), y build igual que el CI. La prueba incluye la afirmación de que el
código viejo producía `NaN`, para que valga como regresión y no como
tautología.

**Lo que no arregla**: los resultados de la ronda 15 entrarán en la siguiente
vuelta del flujo horario, no al instante.

### 2026-09-26 (74) — La portada devolvía 500 el día de Bakú, y yo había dado por bueno un CI en rojo ✅

**Lo reportado**: «el CI falló y volvió a fallar otras veces en este transcurso
de tiempo, por lo que tu deploy fue erróneo». Las dos cosas ciertas.

**Mi error, primero.** La sesión anterior subió `71728c3` —solo documentos— y
**dio el trabajo por terminado sin mirar la ejecución del CI**. El CI estaba en
rojo, y como el despliegue depende de que esté verde, el paso `Deploy to
EasyPanel` salió **saltado**. Decir «subido y listo» sin abrir la ejecución es
exactamente lo que las skills de este repositorio mandan no hacer.

**Lo que estaba roto de verdad, y no lo rompió ese commit.** La portada de
producción devolvía **HTTP 500**, comprobado con `curl`. En el registro, una y
otra vez: `TypeError: a.date.toISOString is not a function`.

La causa, localizada: `getHubDataCacheada` usa `unstable_cache`, que **guarda
serializando a JSON**, así que los `Date` vuelven como cadenas. Eso ya se sabía
y ya se había arreglado… **a medias**. La rehidratación se aplicaba solo a
`upcoming`:

```
const upcoming = cacheada.upcoming.map(conFechasDeVerdad);
const lastRace = cacheada.lastRace;          // ← sin rehidratar
const ultimaCorrida = cacheada.ultimaCorrida; // ← sin rehidratar
```

Y `ultimaCorrida` acaba en `esperandoResultados` → `yaTermino` → `raceStart`,
que hace `race.date.toISOString()`.

**Por qué salió justo hoy y no antes.** `esperandoResultados` sale antes de
llamar a `yaTermino` mientras la última carrera tenga resultados
(`if (!ultima || ultima.resultados > 0) return false`). O sea que esa fila solo
se mira en una ventana muy concreta: **una carrera ya corrida y todavía sin
resultados en la base**. Eso pasó hoy, con el GP de Azerbaiyán corrido (el aviso
de carrera salió a las 13:17Z) y Jolpica sin publicar. El fallo llevaba latente
desde el arreglo anterior.

**El arreglo.** `conFechasDeVerdad` se muda de `page.tsx` a `src/lib/race-time.ts`
—que es donde vive la semántica de estas fechas— y se aplica a **las tres**
filas que salen de la caché, no a una. Se muda a propósito: el mismo fallo ya ha
salido dos veces, y dejar el ayudante pegado a la portada es lo que permitió que
la segunda fila se quedara fuera.

**Quien lo cazó fue una prueba que ya existía**: `la portada trae datos de
verdad, también en visitas repetidas` (`e2e/accesibilidad.spec.ts:382`), que
visita dos veces justo para leer de la caché. Hizo su trabajo; lo que falló fue
no mirarla. Se añaden además 4 unitarias en `tests/race-time.test.ts`, una de
ellas reproduciendo el `TypeError` con una fila tal y como vuelve de la caché.

**Sigue pendiente, y es un fallo distinto**: el flujo horario `Refresh after each
session` falla desde hoy al sembrar los resultados de Bakú —
`Invalid prisma.result.upsert() invocation` en `scripts/seed/season.ts:84`,
`Argument 'race' is missing`, aunque el `create` lleva `raceId`—. No está
diagnosticado y no se ha tocado: es la causa de que la ronda 15 siga sin
resultados. Va primero en la próxima sesión.

**Verificado**: lint limpio, **602 unitarias en verde**, build igual que el CI.
Tipos limpios en lo del repositorio —los errores de `verify-*.ts` que salen en
local son de ficheros **no seguidos por git**, por eso el CI pasa—.

### 2026-09-26 (73) — El análisis del calendario, y una premisa que se cayó al medirla ⏸️ pendiente de su GO

**Sesión de análisis, sin tocar código**, como pidió el encargo de la oficina
(`TRABAJO-CALENDARIO-OPENF1.md`): primero contestar sus siete preguntas con
medidas, y solo después construir. El análisis completo está en la **sección 5**
de ese documento; aquí queda lo que cambia decisiones.

**La premisa que se cayó.** El encargo daba por hecho que OpenF1 rechaza **la IP
de producción**. Falso como bloqueo permanente: producción habló con OpenF1
durante todo Bakú **con el código viejo**, el que pedía el calendario cada cinco
minutos. Las cuatro sesiones del fin de semana contestaron a los ~30 min con 31
sondeos cada una, uno por minuto, y el primer sondeo salió entre 10 y 17 s
después del final —lo que exige tener el calendario ya cargado, o sea que la
llamada del paso 1 funcionó—. El parche `2c42d02` se subió **después** de esas
medidas. Y el propio cliente ya lo decía desde el 12 de septiembre: los 401 son
**las IP compartidas de los runners de GitHub**, que es desde donde corre el cron
horario de `refresco.yml`. Son intermitentes, propios de un limitador de ritmo.
Importa porque un limitador **se alimenta del propio tráfico**.

**Dónde está el tráfico de verdad, medido.** Un fin de semana sano son ~332
peticiones; con 401 permanente, ~34 000. Y el reparto con 401 es lo que decide
por dónde empezar: **avisos 66 %, calendario 17 %, experimento 17 %**. La tabla
de llaves que proponía la oficina es correcta, pero ataca el 17 %: el 66 % son
los avisos reintentando cada cinco minutos durante 48 h a ocho peticiones por
intento, porque una sesión que falla no se marca. **El 83 % es tormenta de
reintentos.**

**Un fallo verificado línea a línea**: el camino de fallo de `calendario.ts:67-74`
devuelve el calendario viejo pero **no actualiza `pedidoEn`**, así que `sirve`
queda en falso y se vuelve a preguntar en las 288 vueltas del día. La caché de
seis horas **se desactiva sola justo cuando OpenF1 falla**: 4 peticiones al día
se convierten en 1 152.

**Lo que simplifica el trabajo pendiente.** OpenF1 publica las sesiones **antes**
de que corran: el 25 había 41 futuras hasta Abu Dabi, todas con `session_key`,
`date_end` e `is_cancelled`. Y la temporada entera cabe en **una petición** —131
sesiones, 48 KB, 0,9 s—, así que el sembrado puede ser anticipado y completo, y
el horizonte de refresco deja de ser una pregunta. El cruce por cercanía de
fechas aguanta: simulado sobre las 115 sesiones de 2026, **las 115 caen en su
ronda correcta** y ninguna produce dos candidatas.

**De paso, dos cosas que nadie había medido**: la tabla de duraciones de
`sesiones.ts:55-65` **no coincide con la realidad en 3 de 7 tipos** (carrera 150
vs 120, sprint 45 vs 60, clasif. sprint 45 vs 44), aunque hoy solo afecta a la
presentación; y la carrera de Miami difiere 3 h entre nuestra base y OpenF1,
única discrepancia de 115 sesiones y del lado nuestro.

**Sus tres decisiones, contestadas** (sección 6 del encargo): se **retira** el
experimento de la carrera de fuentes —93 % del tráfico de un fin de semana sano,
9 medidas y veredicto cerrado—; **no** se siembra hacia atrás, porque OpenF1
empieza en 2023; y la del refresco la **delegó** en la sesión: queda en **una vez
al día la temporada entera, otra al empezar un día con sesión, y al fallar no
antes de 30 minutos**, persistido en la base.

**Estado al cerrar**: nada tocado en `src/`. Pendiente de su GO para el orden de
la sección 7 —primero el freno de los reintentos, luego retirar el experimento,
luego la tabla de llaves—.

### 2026-09-25 (72) — OpenF1 nos daba 401 en bucle, y el calendario mataba la vuelta entera ✅

**Lo reportado**: «creo que algo anda mal con nuestras fuentes de datos», con el registro de producción. Y lo estaba: desde el **2026-09-20**, `[avisos] La vuelta falló: OpenF1 no contestó tras 4 intentos: HTTP 401`, una y otra vez.

**Lo primero, comprobar si OpenF1 había cerrado la API. No.** Desde una conexión doméstica, el 2026-09-25: `sessions?year=2026`, `sessions?year=2025`, `session_result` y `drivers` responden **200**, y doce peticiones seguidas al mismo endpoint dan doce 200. Lo que rechazan es **nuestra IP de producción**, que es justo la hipótesis que ya dejó escrita el cliente el 2026-09-12 y por la que el 401 está entre los reintentables.

**El fallo de diseño que lo convertía en catástrofe.** `darUnaVuelta` empezaba con `sesionesDeTemporada(2026)` —el calendario ENTERO de la temporada— y era el **primer paso**: si eso fallaba, se caía la vuelta completa. Ni avisos, ni previas, ni sondeo. Y ese calendario cambia como mucho una vez por fin de semana, así que eran **288 peticiones al día para releer lo mismo**.

Arreglado con `openf1/calendario`: se pide como mucho **cada seis horas**, y si OpenF1 falla se sigue con **el último calendario bueno** en vez de propagar el error. Solo si nunca hubo uno se deja subir el fallo. De 288 peticiones diarias a 4, y un 401 deja de llevarse la vuelta por delante.

**El amplificador, que hay que decidir.** Hay un **segundo reloj, cada minuto**, que existe solo para el experimento de la carrera de fuentes (`instrumentation.ts`, `arrancarSondeo`). Sondea OpenF1 una vez por sesión dentro de una ventana de ocho horas, y **deja de sondear cuando la fuente contesta**. Con los 401, nunca contesta: cada sesión se queda sondeando **cada minuto durante ocho horas**, y con varias sesiones solapadas eso son varias peticiones por minuto. O sea que el límite de ritmo provoca más peticiones, que empeoran el límite: **un bucle que se alimenta solo**.

El experimento ya tiene su respuesta —siete medidas, el veredicto establecido y el 18-bis cerrado ayer con los datos de Bakú— y su propio archivo dice desde el primer día que «cuando haya un fin de semana medido y se decida, este archivo y su tabla se van juntos». Queda pendiente de su decisión.

**Lo que queda planteado y no hecho.** El usuario preguntó lo evidente: «¿por qué pedir el calendario completo a cada rato? Si al obtenerlo una vez no debería quedar guardado ya en nuestra db». Tiene razón, y el caché de seis horas es un parche: **vive en memoria**, así que cada despliegue lo borra y la primera vuelta tras arrancar vuelve a depender de OpenF1. Lo que falta de verdad es guardar la `session_key` y el `date_end` en nuestra base — las fechas ya las tenemos en `races`, lo que no tenemos es la llave de OpenF1, de la que cuelgan `clasificacionDeSesion`, `notified_sessions` y el sondeo. Escrito con su análisis previo en **`TRABAJO-CALENDARIO-OPENF1.md`**, para hacerlo desde casa.

**Estado al cerrar**: 598 unitarias (5 nuevas) en verde, tipos y lint limpios, build igual que el CI.

### 2026-09-24 (71) — Los avisos traían los resultados y la pantalla decía que no había nada ✅

**Lo reportado**: «hoy han habido prácticas en Bakú y los avisos llegan informando los resultados de manera correcta, pero al entrar en estas sigue diciendo que aún no hay información para dicha sesión».

**Medido antes de tocar nada.** La API **sí tenía los datos**: `/api/laps/2026/15/FP1|FP2/fastest` devolvía 22 vueltas con sus tiempos y HTTP 200, y las dos pestañas se pintaban bien desde un navegador limpio, a 390 y a 1440. O sea que el problema no era del servidor ni de la pantalla: **era del navegador de quien miró antes**.

**La causa, y es un fallo mío del 15 de septiembre.** Ese día se les puso `Cache-Control: public, max-age=86400` a las cuatro rutas de cronometría, para arreglar una queja real suya —«por qué siempre en las prácticas libres pide la data cada vez que entramos»—. El comentario que lo justificaba decía: «si la sesión aún no ha corrido no se llega hasta aquí: es un 404, y un 404 no se cachea». Eso **solo es cierto cuando FastF1 no tiene la sesión**. En cuanto puede cargarla pero las vueltas todavía no están, la respuesta es un **200 con la lista vacía** — y ese vacío se quedaba **un día entero** en el navegador de quien mirase en esa franja. Comprobado hoy que una sesión sin correr sí da 404 limpio (la FP3 de mañana), así que el agujero es exactamente ese: el 200 provisional.

**El arreglo, en dos piezas porque una sola no bastaba:**

1. **La regla de caché pasa a depender del contenido** (`lib/cronometria-cache`): un vacío no se guarda —es «todavía no», no una respuesta— y lo que trae datos se guarda cinco minutos con `stale-while-revalidate` de un día. La segunda visita sigue siendo instantánea, que es lo que se pedía en su momento, pero una respuesta incompleta se cura sola en minutos en vez de durar hasta mañana. Importa porque una práctica a medio publicar puede traer ocho pilotos de veintidós, y eso es 200 y no está vacío.
2. **La app pide otra dirección**, y eso desatasca a quien ya tiene la respuesta mala guardada: `?limit=2000` pasa a `?limit=25`. El 2000 era un apaño con fecha de caducidad —existía porque `/fastest` devolvía las N vueltas más rápidas y no la mejor de cada piloto— y **ya había caducado**: comprobado hoy contra producción, `?limit=2000` devuelve 22 filas, una por piloto. Al cambiar la clave de caché, los navegadores con el vacío congelado dejan de verlo al instante.

**Y la medida que se dejó montada el 15 dio su resultado, con el fin de semana de Bakú.** El sondeo de prácticas mide vueltas desde entonces, que es lo que de verdad se enviaría:

| Sesión | FastF1 | OpenF1 |
|---|---|---|
| Práctica 1 | 30m 14s (22 vueltas, 11 sondeos) | 30m 14s (22 puestos, 31 sondeos) |
| Práctica 2 | 32m 19s (22 vueltas, 12 sondeos) | 30m 18s (22 puestos, 31 sondeos) |

**El 18-bis se cierra, y en contra de lo que yo estimé.** En prácticas FastF1 **no publica antes**: empata en la primera y llega dos minutos más tarde en la segunda. La estimación de «~7 minutos de ganancia» salió de una sola medida sucia de la FP3 de España y era falsa. Cambiar el aviso de práctica a FastF1 no daría nada y costaría una carga de sesión cada cinco minutos, así que **no se hace** — y no se vuelve a evaluar salvo que OpenF1 cambie sus tiempos de publicación.

**Un dato que sí abre algo**: OpenF1 tenía los puestos a los **30m 14s** y a los **30m 18s**, mientras el aviso espera **35 minutos** (`ESPERA_OPENF1`) antes de preguntar. Ahí hay ~5 minutos sin usar, pendiente de decidir si esos 35 son una restricción real de OpenF1 o un margen que nos pusimos.

**Estado al cerrar**: 593 unitarias (7 nuevas) y 209 de navegador en verde, tipos y lint limpios, build igual que el CI.

### 2026-09-20 (72) — La calculadora, alcanzable desde la app instalada (y solo desde ahí) ✅

**Qué pasó**: la pantalla se entregó ayer accesible «solo por la URL», que es
lo que se había pedido. Al usarla, el usuario volvió con esto: «creo que ahora
sí necesito que sea accesible desde la PWA».

**Y tenía una razón de peso que no se había visto**: en la app instalada **no
hay barra de direcciones**. «Solo por la URL» no es «discreta» ahí: es
*inalcanzable*. La decisión original era correcta para la web y dejaba la
pantalla muerta justo en el entorno que más usa.

**Lo que se hizo**: una entrada en el menú «Más», debajo de «Acerca de», que
**solo existe dentro de la app instalada**. En la web sigue sin verse. Se le
preguntó antes de tocarlo, con las tres opciones enseñadas en maqueta —solo en
la PWA, siempre visible, o sección de pleno derecho— y eligió la primera.

**Cómo se esconde, y por qué así**

Con una regla de CSS sobre `html[data-instalada]`, que es el mismo mecanismo
que ya usa el pie de la app, y **no** con una condición en React. El motivo
está escrito en `PieDeLaApp.tsx` desde hace tiempo y vale igual aquí: si se
decidiera en el componente, el servidor pintaría un enlace que el navegador
tendría que quitar, y eso es un salto a la vista o una discrepancia de
hidratación. El atributo lo pone el script en línea de `layout.tsx` antes de
pintar nada.

La regla va **en negativo** —`html:not([data-instalada])` esconde— y no en
positivo, por especificidad: `(0,2,0)` gana a la clase `flex` que Tailwind le
pone al enlace. Con `[data-solo-instalada] { display: none }` a secas las dos
pesarían `(0,1,0)` y decidiría el orden de las hojas, que es la clase de
detalle que se rompe sola el día que alguien reordene algo.

Se esconde con `display: none` y no con `visibility` ni con un `aria-hidden`:
así el enlace no lo alcanza el tabulador ni lo anuncia un lector de pantalla,
que es lo que significa «no está».

**Lo que NO cambia**: la pantalla sigue fuera de `navItems` y sigue llevando
`noindex, nofollow`. El enlace queda en el HTML también en la web —lo esconde
CSS, no React— así que un rastreador puede verlo; da igual, porque la pantalla
que encontraría se declara no indexable. **Y sigue sin estar protegida**: quien
sepa la dirección, entra.

**Las pruebas cambiaron con el contrato, que es lo que tenían que hacer**

La que decía «cero enlaces a `/calculadora` en la portada» ya no describe lo
acordado, así que se sustituyó por tres que sí:

1. Los buscadores no la listan — `noindex` sigue puesto.
2. En la web no se ve **ni abriendo el menú**. Cuenta enlaces `:visible`, no
   nodos: el enlace está en el HTML y lo que se vigila es que no se vea.
3. En la app instalada sí, y se llega: se finge `display-mode: standalone`
   —el mismo truco que ya usa `pie-de-la-app.spec.ts`, porque Playwright no
   sabe emular ese medio—, se abre el menú, se pulsa y se comprueba que la
   calculadora aparece.

Al escribirlas salió un detalle que a ojo no se ve: **el menú se pinta dos
veces**. La hoja del teléfono y la de la cabecera entre `md` y `lg` comparten
componente, así que hay dos copias de cada entrada en el documento y las
aserciones tienen que contar en plural.

**Medido**: 1 enlace visible en la app instalada (claro y oscuro), 0 en la web.
586 unitarias y 209 e2e en verde, la tanda entera y no solo la de la
calculadora, porque esta vez se tocó un componente compartido (`Secciones.tsx`)
y la hoja de estilos global.


### 2026-09-19 (71) — Una calculadora científica de verdad, en una pantalla que no se anuncia ✅

**Qué pidió el usuario**: probar si se podía hacer una calculadora científica
en ApexData, en una pantalla nueva a la que solo se llegue por la URL, sin que
aparezca en la navegación. Y, sobre la marcha, tres cosas más: con los temas de
ApexData, con librea Red Bull / Verstappen, y —con sus palabras— «que funcione
de verdad como una calculadora científica real de última generación», porque
«para algo simplón ya usaría las de internet».

**Dónde está**: `/calculadora`. No está en `navItems`, no la enlaza nadie y
lleva `robots: noindex, nofollow`. Las tres cosas hacen falta: sin la tercera
no saldría en el menú pero acabaría en Google. **No es una pantalla protegida**
— quien sepa la dirección, entra; si algún día tuviera que serlo, eso es del
middleware, no de esconder el enlace.

**Lo que se hizo**

| Pieza | Dónde | Qué resuelve |
|---|---|---|
| El motor | `src/lib/calculadora/evaluar.ts` | Tokenizador y análisis por descenso recursivo. Lógica pura, sin React: por eso se puede probar |
| El formato | `src/lib/calculadora/formato.ts` | Doce cifras significativas, millares con espacio fino y notación científica con superíndices |
| Las teclas | `src/components/calculadora/teclas.ts` | Las dos capas, `2nd` e `hyp`, y los atajos del teclado físico |
| La pantalla | `src/components/calculadora/Calculadora.tsx` | Visor con vista previa, cinta de cálculos, memoria y librea |
| La paleta | `src/app/globals.css` | Tokens `--calc-*`, con sus dos temas |
| Las pruebas | `tests/calculadora.test.ts` | 37 casos sobre el motor |

**Por qué un analizador y no una cadena de teclas**: el modelo clásico
—acumulador más operador pendiente— no sabe qué es la precedencia y contesta 20
a `2+3×4`. Lo que separa una científica de una de supermercado no es tener más
botones, es leer la expresión entera. De ahí salen gratis los paréntesis
anidados, `−2²=−4`, `2^3^2=512` y la multiplicación implícita (`2π`, `3(4+5)`).

**Tres detalles que hacen que se note que es «de verdad»**

1. **`sin(180°)` da 0**, no 1,22·10⁻¹⁶. π no cabe en un `double`; las
   científicas físicas enseñan 0 porque redondean antes de pintar. Se replica,
   pero solo dentro de las funciones trigonométricas y solo sobre los valores
   donde son exactas — así un `1E-20` escrito a mano sale tal cual.
2. **`200+10%` da 220**, y `200×10%` da 20. Es la regla que toda calculadora
   aplica y ninguna explica: el `%` a la derecha de una suma se toma del
   operando izquierdo.
3. **El retroceso borra una tecla, no una letra.** Lo escrito se guarda como
   lista de piezas (`'sin('`, `'7'`, `'÷'`), no como cadena.

**Lo medido en el navegador** (no mirado): build del CI sin base de datos,
servido en el 3100 con el `buildId` comparado contra `.next/BUILD_ID` —el
servidor viejo se quedó escuchando y dio un falso negativo, otra vez—. Después,
en **los dos temas**: 33 comprobaciones por tema, todas en verde. Contraste
compuesto contra los fondos reales de los ancestros, recorrido funcional
completo (precedencia, trigonometría en las tres unidades, porcentaje, `2nd`,
`hyp`, teclado físico, memoria, cinta y el aviso de error) y ancho del
documento en **seis anchos** (360, 390, 430, 768, 1100, 1280) sin arrastre
horizontal ni una etiqueta cortada, incluido el peor caso: `sinh⁻¹` a 360 px.

**Dos fallos de contraste que la medición encontró y que a ojo no se veían**

- La tecla `C`, en claro: el rojo sobre el fondo de función daba **4,32:1**.
  Pasa al fondo de tecla normal, donde da 5,10.
- La tecla `C`, en oscuro: el rojo de bandera del replay (`#FF4238`) daba
  **4,35:1** sobre la tecla. `--calc-rojo` sube a `#FF5A4E`, medido: 4,87 sobre
  la tecla y 5,85 sobre el visor.

**Un fallo de medición propio, anotado para no repetirlo**: la primera pasada
componía el fondo empezando en el **padre** del elemento, así que a la tecla `=`
—blanco sobre azul lleno— le medía 1,18:1 y parecía rota. El fondo compuesto
empieza en el propio elemento, que es donde se apoya su tinta.

**La prueba fijada**: `e2e/calculadora.spec.ts`, 17 pruebas en 17 segundos.

Al principio esto se dejó fuera, con la excusa de que fijarla era decisión del
usuario. Su respuesta: «la decisión de no haber hecho las pruebas con Playwright
la verdad que me sorprende, no tiene ningún sentido que no lo hayas hecho». Y
tenía razón: la medición ya estaba escrita y funcionando en un script de un solo
uso, así que no fijarla era tirar el trabajo y dejar sin vigilancia justo lo que
la medición acababa de encontrar. **Una verificación que no queda fijada no
protege de nada**: protege una vez.

Lo que vigila es lo que las unitarias no pueden ver, y no repite su aritmética:

- Que la pantalla **siga escondida** — el fallo más fácil de cometer sin querer
  es que alguien añada la ruta a `navItems` creyendo que faltaba.
- Que las teclas estén conectadas al motor de verdad: precedencia, las tres
  unidades angulares, el porcentaje, `2nd`+`hyp` combinados, el teclado físico,
  la memoria, la cinta y el aviso de error.
- El contraste compuesto en **los dos temas**, que es donde estaban los dos
  fallos: nueve elementos medidos por tema.
- Los **tres anchos** del proyecto (360, 390, 1280) en el peor caso, con los dos
  modificadores puestos y las etiquetas más largas a la vista.

Escribirla encontró además un malentendido mío sobre la propia pantalla: di por
hecho que quitar `hyp` apagaba `2nd`, y son dos mandos independientes. El fallo
estaba en la prueba, no en la app, pero es exactamente la clase de cosa que una
prueba fijada obliga a mirar.

**La revisión de código encontró cinco fallos reales, y todos eran míos**

La skill `cerrar-sesion` exige `code-review` antes de commitear. Se hizo, y no
salió de vacío: cinco defectos, ninguno cosmético, todos en código que ya había
dado por bueno después de medirlo en el navegador. Es el argumento entero a
favor de la regla — medir encuentra lo que se ve, la revisión encuentra lo que
no se mira.

| Qué | Por qué importaba |
|---|---|
| El atajo de teclado escuchaba en `window` sin mirar el destino | La cabecera trae un panel de ajustes con un campo de correo: escribir ahí un `7` se lo quedaba la calculadora, y `Esc` cerraba lo escrito |
| `Enter` se interceptaba siempre | Quien llega a la tecla `7` con el tabulador y pulsa `Enter` obtenía `=`. Como `Espacio` sí funcionaba, a mano no se ve |
| `±` sobre un resultado dejaba `Ans−` | Un menos colgando en vez de negar: el resultado desaparecía de la pantalla |
| `toFixed(12)` cuenta **decimales**, no cifras significativas | `2⁻²⁷` salía como `0.000000007451`, cuatro cifras de las doce prometidas: los ceros de delante se comían el presupuesto |
| `aria-label` sobre cada tecla tapaba la etiqueta visible | WCAG 2.5.3: `aria-label="siete"` sobre una tecla que pone `7` rompe el control por voz, que dice lo que LEE |

Y al arreglar el primero salió uno más, que la revisión no vio y la prueba sí:
el escuchador dependía de la identidad de `ejecutar`, que cambia en cada
pulsación, así que se desmontaba y se volvía a montar entre tecla y tecla. Dejó
una prueba inestable —en una tanda se perdió el `6` de `7*6`— y se arregló
poniéndolo una sola vez contra una `ref`.

Todo lo corregido quedó cubierto: `cambiarSigno` y `comoLiteral` se sacaron del
`.tsx` a `src/lib/calculadora/edicion.ts` precisamente para poder probarlos —lo
que vive dentro de un componente no se prueba, y por ahí se coló el fallo del
`±`—. Las unitarias pasan de 37 a 48 y las e2e de 17 a 20.

**Lo que NO se hizo, y por qué**: nada del alcance quedó fuera.


### 2026-09-15 (70) — Dejar de confiar en los documentos: el estado se ejecuta, no se lee ✅

**El día empezó con otro error del mismo tipo, el cuarto en dos días.** Se le pidió al usuario pulsar *Deploy* a mano en el servicio de telemetría. Su respuesta: «cómo me vas a decir que no se despliega solo si tú mismo me hiciste los pasos». Comprobado en el CI: el servicio **se despliega solo desde el 2026-08-24** (`e892dff`), con dos pasos —`¿Cambió el servicio de telemetría?` y `Desplegar el servicio de telemetría`— que disparan `EASYPANEL_SERVICE_HOOK` cuando el push toca `python-service/`, y **antes** que el de la web para que no haya ventana con la página nueva llamando a un servicio viejo. En la ejecución de `0ac21fd` ese paso salió en verde y sin anotaciones: si el secreto faltara, habría dejado dos avisos.

La frase falsa vivía en tres sitios: la deuda técnica de este documento, el «recordatorio permanente» de las acciones pendientes, y —la que de verdad la disparó— la skill `cerrar-sesion`, que terminaba diciendo «pide el Deploy manual del servicio». La skill `desplegar` lo tenía bien arriba y mal abajo, y su propia descripción decía «que NO se despliega solo». Corregidas las cuatro.

**Los cuatro errores del 14 y el 15, todos del mismo tipo**: seis puntos dados por pendientes cuando cinco estaban hechos; una verificación anunciada como futura cuando su sesión había corrido dos días antes; un «queda uno» contado sobre un índice con agujeros; y este Deploy. Ninguno fue git —la rama siempre coincidió con `origin`—. Los cuatro salieron de **leer un documento en vez de el código**.

## Lo que se ha montado para que no dependa de acordarse

Se llevaban dos días escribiendo avisos en los documentos, y **la cuarta vez volvió a pasar igual**. Un párrafo no puede fallar. Lo que sigue sí:

- **`npm run estado` → `ESTADO.md`.** Siete sondas sobre el repositorio en `scripts/estado.ts`: si hay código de `team_radio`, si `avisos-de-sesion.ts` sigue excluyendo las prácticas, si existe `public/maqueta/`, si el CI despliega el servicio… Cada línea del fichero sale de mirar un archivo, no de la memoria de nadie.
- **`tests/estado.test.ts`.** Regenera y compara. **Comprobado que muerde en los dos sentidos**: falla si alguien edita `ESTADO.md` a mano y falla si cambia el código sin regenerarlo. Tiene además una prueba dedicada al caso concreto que costó la bronca: si el CI despliega el servicio, el estado tiene que decirlo.
- **Job `bitacora` en el CI.** Un push que toca `src/`, `python-service/app/` o `prisma/` **y no toca este fichero falla**, y el despliegue depende de él (`needs: [web, service, e2e, bitacora]`). Nace de que el aro del líder y el tirador del mapa se construyeron el 12 de septiembre, se commitearon, y no se escribieron en ninguna parte: tres días después se dieron por pendientes.
- **Skill `empezar-sesion`.** Lo que hay que hacer antes de opinar sobre qué falta: mirar si hay trabajo local sin subir, bajar, `npm run estado`, y reconciliar con `git log` lo que entró de la otra máquina. Con los cuatro errores escritos dentro, para que se lean.

**Y la tabla de qué documento sirve para qué**, que hasta ahora estaba implícita: `ESTADO.md` dice cómo está el código —generado, no se queda viejo—; esta bitácora, qué se hizo y por qué; `MEJORAS-PENDIENTES.md`, qué reportó el usuario, y **nunca** si está resuelto.

## Y el trabajo del día

**18-bis, medido antes de construir.** Contra producción: `/api/clasificacion/2026/14/FP1|FP2|FP3` devuelve **cero filas** —FastF1 no publica clasificación de prácticas, así que el sondeo estricto que entró el 13 estaba condenado a decir «no hay datos» para siempre—, mientras que `/fastest` devuelve **22 vueltas de 22 pilotos**, que es la clasificación de una práctica de verdad. El `42m 57s` de la FP3 lo midió el sondeo viejo, o sea «la sesión ya carga», que es cuando aparecen las vueltas: contra los `49m 56s` de OpenF1, **la ganancia sería de ~7 minutos, no de 37**. No compensa una carga de sesión cada cinco minutos, así que **no se construyó el aviso**: se arregló el sondeo para que en prácticas mida las vueltas y Azerbaiyán dé la medida buena. El servicio gana `sondeo=1` en `/fastest`, igual que ya lo tenía `/info`.

**`public/maqueta/` retirada.** No era que siguiera en el repo: `/maqueta/barra.html` respondía **200 en producción** pese a que el punto 14 se cerró días antes.

**El CI se puso rojo con este mismo cambio, y la causa era mía de ayer.** Falló la prueba de la ficha de circuito: `waitForURL` se comió los 90 s en CI mientras aquí pasaba en 4,4 s. El comentario de esa prueba ya lo tenía diagnosticado —«`/circuits` pinta 36 tarjetas y su cola de optimización de imágenes deja al servidor, dos núcleos en CI, sin turno para servir el documento siguiente»— y se había endurecido dos veces atacando el síntoma. Medido en producción: **185 peticiones a `/_next/image` en `/standings` y 218 en `/circuits`**, casi todas para SVG de menos de 1 KB. Las 48 banderas promedian **0,6 KB** y los 36 trazados, **3 KB**: rasterizarlos cuesta más de lo que ahorran, y el resultado es fácilmente mayor que el original. Y las tablas de ayer añadieron ~40 banderas por página, o sea que la cola la empeoré yo.

Arreglado en el sitio central: un SVG propio no pasa por el optimizador (`OptimizedImage`, `CountryFlag` y la tarjeta de circuito). **De 218 a 0 en `/circuits` y de 185 a 69 en `/standings`**, con las 91 imágenes de la lista de circuitos cargando y cero respuestas de error. 537 unitarias y 188 de navegador en verde.

**Estado al cerrar**: 537 unitarias, 188 de navegador y 63 de Python en verde, tipos y lint limpios. Queda pendiente lo que diga `ESTADO.md`, que ya no hay que creerse.

### 2026-09-15 (69) — «Queda uno» era falso: contar puntos numerados no vale ✅

**Lo que pasó.** El usuario pidió el listado de pendientes tras construir el login y se le respondió que **solo quedaban las radios de equipo (punto 22)**. Él sabía que no y tuvo que insistir dos veces: «nosotros acá sabemos que faltan algunas otras cosas más además de las radios».

**Por qué falló, y no es git.** Comprobado: no faltaba nada por subir, la rama local coincidía con `origin/main`. El fallo fue el método — la cuenta se hizo sobre los **puntos numerados** de `MEJORAS-PENDIENTES.md`, y ese índice tiene agujeros:

| Agujero | Detalle |
|---|---|
| Números que no existen | **27, 29, 30 y 31 no aparecen en ningún documento.** No se puede saber si se perdió algo o si nunca se usaron |
| El **28** y el **49** | Solo viven en la bitácora, sin sección propia |
| Lo que nunca llevó número | Limpiezas, decisiones aplazadas e ideas suyas están en prosa, repartidas en tres ficheros. Contar puntos se las salta todas |

**Lo que de verdad quedaba**, comprobado en el código y no en un documento: el **22** (radios, sin código y CSP sin abrir), el **18-bis** (las prácticas siguen por OpenF1 — `fastf1Puede = sesion.tipo !== 'practica'`, así que sus avisos siguen llegando a los ~50 minutos), **retirar `public/maqueta/`** (seis ficheros todavía servidos en producción pese a que el punto 14 está cerrado) y las **pruebas de componente con jsdom**. Más cuatro decisiones suyas sin contestar y tres cosas aplazadas a propósito.

**Mi parte del error, del día anterior.** El traspaso que dejé el 14 daba **seis puntos por abiertos que ya estaban construidos** —el 11 y el 26 desde el 12 de septiembre, el 3+20 desde el 21 de agosto, el 10a, el 12 y el 25—, y encima le pedí datos para depurar el 25, que llevaba dos días arreglado. La sesión de la oficina leyó ese documento y propuso trabajar en cosas ya hechas. Misma causa: fiarse de las notas en vez del código.

**Lo verificado hoy en esta máquina**, después de bajar los 16 commits de la oficina: 532 pruebas unitarias en verde (los tres ficheros que fallaban era `prisma generate`, que hay que rehacer tras `npm ci`), 188 de navegador y **cero inestables** en la última tanda real —las cuatro del día 14 no se repitieron—, y CI verde en `8f72150`.

**La regla que queda**: no contar puntos. Enumerar lo abierto una cosa por fila, mirando los tres sitios, y comprobando cada una en el código. Y antes de decirle que algo está pendiente, buscarlo.


### 2026-09-14 (68) — La web deja de ser la PWA estirada, las cuentas, y un descuadre de documentos ✅

**Puntos 45 y 47 · el armazón de escritorio.** Tres maquetas mías rechazadas antes de acertar: las tres movían la **cabecera** de sitio sobre la misma página de siempre, una tabla estirada de borde a borde. El usuario lo zanjó —«tus sugerencias de diseño son de las peores que he visto»— y tenía razón. La cuarta copió la **arquitectura** de sus referencias (FotMob, Flashscore) en vez de decorar la mía, y esa sí: «por fin entendiste la consigna». El contenido se para en **1280** —no es estética: es lo que decide si al lado de la tabla caben el raíl (232) y una columna de contexto (320) sin bajar de los ~670 px en que una tabla deja de leerse— y las nueve secciones bajan a un raíl desde `lg`. Desaparece la hoja modal de teléfono en un monitor.

**Punto 17 · las cuentas.** Google primero, con el panel de ajustes detrás de un engranaje: la cuenta es la primera fila y **el tema es otra fila del mismo panel**. Mi primera idea —un icono de persona al lado del interruptor de tema— la cortó él: «es algo básico de UX/UI, entonces creo que no estás usando los agentes expertos». Después corrigió el texto del botón: «Entrar» no dice a dónde ni qué va a pedir, así que pasa a **«Iniciar sesión con Google»** con la marca de Google dibujada inline. La foto de perfil sale rota y **se deja en la inicial**: la CSP declara `img-src 'self' data: blob:` y enseñarla de verdad es abrirle la política a un dominio de Google — decisión suya, no mía.

**Punto 17-bis · entrar con el correo.** Enlace sin contraseña, por la API de Resend y **sin `nodemailer`**: `next-auth/providers/email` lo carga en su primera línea, así que el proveedor se declara a mano. Dominio `meeks.fun` verificado por la auto-configuración de Cloudflare; los tres registros comprobados contra el DNS público antes de darlo por bueno. Dos pantallas que no se dejan en inglés: el aviso de «te hemos mandado el enlace» se resuelve dentro del panel, y la de error se sustituye por una propia que distingue los cuatro motivos.

**Punto 17-ter · los favoritos ya viajan.** `sincronizar` decide qué queda, y es puro y probado porque es la única parte capaz de perder lo que alguien marcó a mano. El cuarto caso —el que `decidirFusion` llama «preguntar»— **junta las dos listas**: él zanjó que no quiere esa pregunta, y de las salidas posibles la unión es la única que no borra a nadie.

**Punto 46 · una sola fila para todas las tablas.** Su pregunta —«¿por qué en una hay foto y en otra no?»— tenía respuesta concreta y no era estética: carrera y campeonato vienen de Jolpica, que manda la ficha completa; prácticas y clasificación de sesión vienen de **FastF1, que manda tres letras y el nombre del equipo y nada más**. `lib/parrilla` hace ese cruce. Sobre la maqueta pidió las cuatro cosas juntas —«el dorsal, la foto y la bandera son indispensables»— y añadió una que no se me había ocurrido: **la bandera de la escudería**, que estaba en `Team.nationality` desde siempre, con los 48 SVG en el repo, y no se enseñaba en ningún sitio. El dorsal va en columna propia y su tinta se elige **midiendo** los dos contrastes: las once escuderías de 2026 pasan de 4,5:1. Casi se pierde la semántica por el camino: `display: grid` sobre elementos de tabla les quita su papel en Chrome, y lo cazó una prueba de accesibilidad que ya existía.

**Y lo vio a la primera cuando me dejé tres tablas.** Dije «las cuatro tablas» y había convertido carrera, prácticas, sprint-qualy y campeonato, pero no la **clasificación del fin de semana**, ni el **sprint**, ni la **portada**. «Veo que agregaste las fotos, dorsales y banderas pero solo en la de carreras. ¿Y las demás pestañas?».

**Punto 20-bis · las prácticas se pedían cada vez.** También suyo: «¿por qué siempre en las prácticas libres pide la data cada vez que entramos?». Las cuatro rutas de cronometría no mandaban `Cache-Control` y las del replay sí. La primera vez sigue tardando —descarga la sesión entera—; las siguientes ya no.

**Punto 49 · la casilla de sesión solo se pulsaba al 70 %.** Medido en producción antes de tocarlo: 61 px de enlace en una casilla de 88.

**Punto 18 · verificado, y no había que esperarlo.** Leído `/api/fuentes` con el fin de semana de España ya corrido. El arreglo entró el 11 a las 21:39Z, así que las dos prácticas del viernes son anteriores y salen con `probes: 1` — el sesgo de antes. Desde la FP3 del sábado manda el código nuevo: `probes` 22/13/4 contra 50/31/47. Con las tres sesiones limpias, **fastf1 publica 16 minutos antes**.

### Cinco puntos que estaban hechos y que NINGÚN documento registraba

Rastreados commit por commit el 2026-09-14, al preguntar el usuario si de verdad estaban documentados. No lo estaban:

| Punto | Commit | Fecha | Estaba en la bitácora |
|---|---|---|---|
| **11** el aro del líder | `3e422eb` — «el líder lleva aro, y un abandono se nota» | 2026-09-12 | **No.** La entrada 65 de ese día cubre otras cosas |
| **26** los cinco primeros al encoger | `581b4b5` — «el circuito se encoge con su tirador, y ya no cuesta cinco filas» | 2026-09-12 | **No** |
| **12** abandonos y banderas | `3e422eb` + `5188644` | 2026-09-12 y 13 | Sí, **pero como «punto 36»**, no 12 |
| **25** el delta con todos parados | `471303f` — la roja dura lo que duró la parada | 2026-09-13 | Sí, **pero como «punto 37»**, no 25 |
| **3** sesiones nunca vacías | `92866a9` — «las sesiones llevan a sus datos, y las pestañas vacías explican qué falta» | 2026-08-21 | **No** |

El **20** (el mensaje de carga) va con el 3 y se completó el 2026-09-14 con la caché de las rutas de cronometría.

De ahí la conclusión que corrige lo que se escribió media hora antes en esta misma entrada: **el código es el único registro completo**. La bitácora es mejor que las notas, pero también tiene agujeros, y dos commits del 12 de septiembre cerraron dos puntos que no aparecen en ninguna parte.

### Para la sesión de casa: lo que no supe, y lo que sí queda escrito

Esto se escribe aquí a propósito, porque es la información que a la oficina le
faltó y que ninguna sesión puede deducir sola.

**Una sesión que llega no distingue «no está hecho» de «está hecho y nadie lo
escribió».** La oficina se encontró 51 commits funcionales desde el 10 de
septiembre —el replay prácticamente terminado— y unos documentos que seguían
describiendo casi todo eso como pendiente. Propuso trabajar en cosas ya
construidas y dio seis puntos por abiertos cuando quedaba uno.

**La asimetría, que es lo que hay que saber**: de la oficina hacia casa el
problema no existe. Todo lo del 14 quedó con su commit, esta entrada, su fila en
el registro de avance de `MEJORAS-PENDIENTES.md` y el mapa commit → punto de
`SIGUIENTE-SESION.md`. De lo anterior al 14, fiarse del `git log`, no de los
documentos.

**Regla que sale de aquí, para las dos máquinas**: cerrar un punto es commit +
fila en el registro de avance **con su número** + entrada de bitácora. Y si el
trabajo cubre un punto que no era el que se estaba mirando —pasó dos veces, con
el 12 archivado como 36 y el 25 como 37—, se nombran los dos.

### El descuadre de documentos, que es lo que hay que arreglar de método

Al preguntarme qué quedaba, le pasé **seis puntos como pendientes y cinco estaban hechos** — el aro del líder, los anillos del abandono, la roja que dura lo que duró la parada, el tirador del mapa y `SesionPendiente`. Antes había hecho lo mismo con dos ya cerrados (5 y 19) y había anunciado como espera futura una verificación cuya sesión había corrido dos días antes. Su respuesta: «me parece que no tienes la info al día... no me des información falsa».

**No era git**: `git fetch` no traía nada y la rama coincidía con `origin/main`. Era **qué documento se lee**. `MEJORAS-PENDIENTES.md` son las notas de lo que él reporta, y sus secciones se quedan viejas porque el cierre se escribe aquí y en el commit. Se leyeron como estado actual.

**Arreglado de cuatro formas** para que no dependa de acordarse: aviso al principio de `MEJORAS-PENDIENTES.md` diciendo que no manda y en qué orden mirar; las seis secciones cerradas con la línea de código que lo demuestra; los cinco huecos de la bitácora tapados con su commit (la tabla de arriba); y el orden escrito en `SIGUIENTE-SESION.md`. **El código manda sobre la bitácora, y la bitácora sobre las notas — pero el único registro COMPLETO es el código, porque la bitácora también se olvida.**

**Estado al cerrar**: 532 unitarias y 187 de navegador en verde, CI verde en `b9b452d`, todo desplegado y comprobado en producción. **Queda un solo punto de la lista: el 22, las radios de equipo**, que abre la CSP y por tanto hay que consultarle antes.

### 2026-09-14 (67) — La lista llena su columna, y una fila que se queda como está ✅

**Punto 43 · el alto de la lista.** Hermano del 42: aquel repartía el ancho, este el alto. Arreglado el ancho, la lista seguía siendo una banda corta arriba de una columna larga. Medido con la carrera real a 1440x1250: 22 pilotos de 30 px ocupan 660 y quedaban **425 px muertos** debajo del último. La prueba nueva reproduce ese número exacto antes del arreglo — «sobran 425 px debajo del último de 22 pilotos». Ahora la lista llena su columna con flex y las filas pasan de 30 a **52 px**, con suelo de 30 (una columna corta no puede encoger la fila) y techo de 56 (en 4K la columna pasa de 2000 px y cada fila se iría a ~95, que deja de parecer una lista). Solo en `pc:`: en el móvil la fila sigue en sus 44 px tocables.

**Punto 44 · la fila, y la consulta del usuario.** Preguntó si en vertical enseñar solo el compuesto de neumático y en horizontal o en web todo. Antes de opinar se midió, y el resultado va contra la idea por dos motivos. Primero, **un teléfono tumbado no es escritorio** en esta app: `pc:` pide `min-height: 500px` y tumbado el iPhone mide 390 de alto — se puso así a propósito en el punto 34. Segundo, la holgura que le queda al nombre del equipo con el peor caso posible (los 22 con tres paradas):

| sitio | ancho | B | C | D |
|---|---|---|---|---|
| iPhone de pie | 358 | 109 px | 77 px | 46 px |
| Android de pie | 328 | 79 px | 47 px | 16 px |
| iPhone tumbado (pantalla completa) | 812 | 563 px | 531 px | 500 px |
| escritorio 1180 (torre en el suelo de 340) | 312 | 63 px | 31 px | **0 px** |
| escritorio 1920 | 371 | 122 px | 90 px | 59 px |

Nada se recorta en ningún sitio, y **el caso apretado no es el móvil de pie: es el escritorio a 1180**. Girado es el sitio con más espacio de los cinco.

**Decisión del usuario: dejar la fila como está.** No por sitio, sino por valor: «necesito toda la información, no solo algunas» y, sobre todo, «al ser una repetición le quita peso; **sin embargo si fuese en vivo ahí sí que sería info crucial**». Queda guardado como paso final, con la maqueta `mockups/09-la-fila-y-el-alto.html` y los datos ya comprobados: el servicio sirve `Compound`, `TyreLife`, `Stint`, `PitInTime` y `PitOutTime`, así que «en boxes» no habría que adivinarlo por geometría.

**Error propio.** La primera sonda para medir el recorte de los nombres usaba `scrollWidth` y daba **cero en todo**, incluido un caso que se veía cortado en la captura. Con `text-overflow` el navegador recorta el contenido al hueco y `scrollWidth` no lo delata; hay que medir el texto con un `Range`. Se rehízo antes de enseñar ningún número.

**Estado**: 497 unitarias y 168 de navegador en verde (1 saltada), tipos y lint limpios. CI en verde y desplegado.


### 2026-09-13 (66) — El día largo: doce puntos nuevos salidos de usar la app ✅

Un día entero de fallos encontrados **usando lo desplegado** durante el fin de semana del GP de España, no leyendo el código.

**Los avisos, 37 minutos antes (punto 18).** El usuario recibió el resultado del GP de España **cincuenta minutos después** de la bandera a cuadros. Se cambió el orden de las fuentes: FastF1 primero, OpenF1 de respaldo pasado el minuto 35. Verificado contra la carrera real: el texto que sale de FastF1 es **idéntico** al que le llegó —«Ganó Antonelli (Mercedes). Detrás, Verstappen y Norris.»— y está disponible 37 minutos antes. Hallazgo del camino: **FastF1 no publica clasificación de prácticas** —devuelve las filas con la posición vacía—, así que las prácticas siguen como estaban y eso queda pendiente de una medida honesta el próximo fin de semana.

**La portada contradecía a nuestro propio aviso (punto 38).** A las cuatro horas del GP de España la portada decía «próxima carrera: Azerbaiyán» y justo debajo «último resultado: Italian Grand Prix», mientras el teléfono ya tenía un aviso nuestro diciendo quién había ganado en España. Ahora dice que la carrera ya se corrió y que los resultados aún no han llegado.

**Veintiún abandonos falsos (punto 39).** En el minuto 35:32 de Italia salían **veintiún avisos de golpe** —la parrilla entera— y otros cinco al relanzar. La causa era que el detector de abandono medía sesenta segundos de reloj de pared sin distinguir «parado porque ha abandonado» de «parado porque la carrera lo está». Se midió el tiempo **de carrera** por bisección y se separó la parada de parrilla de la bandera roja. De 21+5+2 falsos a **cero**, con LEC, ALO y STR saliendo en 4:42, 70:12 y 75:03, que es cuando de verdad se quedan fuera.

**La bandera roja dura lo que duró (punto 37).** El cartel decía BANDERA AMARILLA durante veinte minutos con todos los coches en el garaje. El dato oficial declara 103 segundos de roja; la parada real fueron **1819**. Se corrige sobre los tramos y solo **alarga una roja ya declarada**, nunca la inventa. El usuario rechazó mi propuesta de llamarlo «CARRERA DETENIDA»: «bandera roja es bandera roja, así como bandera amarilla es bandera amarilla, respetemos esto». Tenía razón.

**Quien sale desde el pit lane (punto 41).** BEA figuraba **líder durante doce segundos** en España: el pit lane está por delante de la línea de meta, así que proyectado sobre el circuito salía por delante de toda la parrilla. Lo que lo distingue no es dónde está, es que **no se ha movido**. El mismo fallo existía en Italia, Países Bajos y Hungría durante un instante.

**La pantalla completa (puntos 32, 33, 34, 35).** Pulsar expandir de pie metía el reparto horizontal en una pantalla vertical. Ahora pide girar con un aviso translúcido que se cierra solo al girar, y a los cuatro segundos avisa de que puede ser el bloqueo de rotación. Punto de corte nuevo, **`pc`**, que exige ancho **y alto**: un teléfono tumbado mide 844 px y la app se creía un ordenador. Y se respetan los márgenes del iPhone, que era por lo que el botón de expandir no se dejaba tocar.

**Los mandos (punto 40) y el deslizador.** Cuatro familias de diseño en maqueta; el usuario eligió la A —solo iconos, sin pastilla— y pidió «un fondo, realce o relieve» al pulsar, «que no sea tan intenso, un poco translúcido». Y volvió el deslizador en vertical, fino y **encima** de los botones, con las bandas de color del estado de pista.

**La proporción en escritorio (punto 42).** «El circuito es muy grande con respecto a lo demás». Medido: la torre estaba **clavada en 339 px** a cualquier ancho, o sea el 26 % a 1280 y el **13 % a 2560**. Y lo que se llevaba el sitio no lo aprovechaba: los coches medían **6 px siempre**, así que cuanto más grande el mapa, más pequeños se veían. Arreglado con `clamp(340px, 26%, 520px)`, tope del conjunto en 1536 —el de toda la app, medido— y radio que crece con el mapa.

**Los abandonos se ven (punto 36).** `OUT` pasa a `DNF` en la lista, el aviso del mapa dice `DNF · LEC` con su código, parpadea tres veces en vez de una y **hace cola**: dos coches pueden quedarse fuera a la vez —un toque entre ellos es la forma más normal de abandonar— y con un solo hueco el segundo pisaba al primero.

**Regla nueva del usuario sobre las maquetas.** Por defecto van a `mockups/`, que se abren en el PC con doble clic. `public/maqueta/` —instalable como PWA y sin JavaScript, porque la CSP de la app bloquea los scripts de archivos estáticos— **solo cuando lo que se mide es el propio teléfono**: áreas seguras, comportamiento táctil de iOS, orientación.

**Errores propios.** Reenvié una maqueta de algo que el usuario ya había decidido al principio de la sesión —«si lo del realce ya te lo respondí, ¿por qué me lo vuelves a pasar?»—. Entendí mal el texto del abandono: pidió `DNF · LEC` y yo quité el código. Y **no desplegué nada** mientras le pedía que probara: «¿subiste todo a producción o dónde quieres que revise?». Dos tandas de CI rojas: navegaciones inestables en `/drivers` y `/circuits` —resueltas deduplicando la consulta del replay con `cache()`— y una prueba de la carrera de fuentes que se rompió porque la sonda ahora exige clasificaciones de verdad.

**Estado al cerrar**: 497 unitarias y 164 de navegador en verde. Guía de pruebas punto por punto en `GUIA-DE-PRUEBAS-2026-09.md`, con lo que debe pasar y lo que pasaba antes.


### 2026-09-12 (65) — El final de carrera, el doble toque, y la barra acorralada ✅

**Punto 2 · el final de carrera.** El replay terminaba con un orden que no era el de la carrera. Medido contra el resultado oficial en el último instante: **8 fallos de 10 en Hungría, 5 en Países Bajos, 4 en Italia**. La causa es que la bandera a cuadros cae **66-79 s antes del final de los datos** — ese minuto largo es la vuelta de celebración, donde el ganador levanta el pie y los de atrás le comen metros. Ordenando por cruces de meta los fallos caen a **0, 0 y 2**; las dos de Hungría son HAM y LEC, que cruzó 4,3 s después y sin embargo es cuarto: sanción posterior a la carrera. Manda el resultado oficial cuando la base lo tiene, y los cruces cuando no. Verificado contra Italia y Hungría reales en el navegador: la torre coincide **fila a fila** con la clasificación oficial, con sus huecos y sus vueltas.

Tres fallos que **solo aparecieron midiendo con datos reales**, no con escenarios de prueba: `parseFloat('1:05.187')` devuelve **1**, y el undécimo de Italia salía con `+1.0s` por delante del décimo; el decimoquinto cruza en **6754,37** y los datos terminan en **6754,25**, así que su banderita no salía nunca; y los huecos medidos contra el ganador ya aparcado daban valores **negativos**, que se veían en pantalla como `+-0.3s`.

**Decisiones del usuario**: sin animación de bandera y sin tarjeta de ganador ni de podio —«es una repetición, no tiene sentido darle tanta importancia»—, y la banderita **detrás** del tiempo, contra mi recomendación, que era delante por la columna de números.

**Punto 28 · el zoom.** Medido: **todo lo interactivo de la app estaba en `touch-action: auto`**, así que iOS reservaba el doble toque para ampliar y esperaba ~300 ms en cada botón antes de responder. Arreglado con `manipulation`, que apaga ese gesto y deja el pellizco. El usuario preguntó qué utilidad tiene el pellizco antes de decidir —buena pregunta—, se le dieron los tres sitios donde sirve (tablas densas, gráficos de análisis, poca vista) y **decidió dejarlo como está**.

**Punto 5 · «from ApexData».** Verificado en vez de prometido: `showNotification` no recibe ningún subtítulo, la Notification API no tiene ese campo, y la cadena **no aparece en ningún archivo del repositorio**. Lo pone iOS. No se puede quitar; la única palanca sería renombrar la PWA, que también renombra el icono de la pantalla de inicio.

**Punto 14-ter · la barra.** De tres síntomas quedan cero y medio. La **deriva ya no pasa** —era `env(safe-area-inset-bottom)`, arreglado en el 14-bis—, y lo de «toda la barra reacciona al pulsar» **nunca fue**: medido, pulsando una pestaña cambia su caja y la barra y las otras cuatro no se mueven un píxel. Queda el toque perdido. Se descartó el pulsado con una maqueta de cuatro barras que solo se diferencian en eso —«en todas va bien, ninguna se pega»—, y se descartó también la zona muerta, que **era real y estaba mal**: el 25 % de la barra no respondía (43 % contando la franja hasta el borde de la pantalla), porque los 6 px de `padding` y los 20 px de separación no eran tocables. Arreglado sin cambiar el dibujo y desplegado, pero el usuario dice que sigue igual. **La culpa queda en la navegación**, que es lo único que la maqueta no reproduce.

**Errores propios, que es lo que evita repetirlos.** Dije «reproducido en WebKit, 4 de 10» y **era falso**: mis toques sintéticos ni acertaban el elemento, y después resultó que ese WebKit no navega con ningún enlace —ni la barra, ni uno normal, ni un `.click()` por código— por errores de SSL cargando recursos. Detecté un realce «descuadrado» que era el rebote de la curva medido a medio camino, no un fallo. Y planteé al usuario una pregunta partida en dos que no se podía contestar, como él mismo señaló: si el toque se pierde, el realce no puede seguirte.

**Punto 23 · el realce.** Las tres primeras versiones le parecieron idénticas, y tenía razón: medido, con la curva de hoy el realce **cruza la barra entera en 268 ms** y los otros 450 de los 720 son el rebote oscilando en el destino. Lo que había que elegir no era la técnica sino la curva.

**Estado**: 448 pruebas unitarias y 150 de navegador en verde. Todo lo nuevo se comprobó **fallando con el arreglo saboteado**, que es la única forma de saber que una prueba prueba algo.


### 2026-09-11 (64) — La revisión del cierre encontró que el arreglo de la mañana seguía midiendo con sesgo ✅

**Lo que pasó**: la revisión previa al cierre, sobre el rango de la sesión, devolvió **ocho defectos** en los dos commits de la mañana. Dos de ellos rompían justo lo que el arreglo venía a arreglar.

**El sesgo seguía ahí, con la piedra cambiada de sitio.** Por la mañana se quitó el recuerdo de cinco minutos del servicio, que penalizaba a FastF1. Pero **la hora se sellaba al terminar de preguntar**, y medido esa misma tarde: OpenF1 contesta en **0,3 s** y FastF1 en **11 s** cuando encuentra datos. O sea que a FastF1 se le cargaban once segundos de su propio sondeo como si fueran latencia de la fuente. **El mismo sesgo por construcción, con otro origen.** Ahora la hora se sella antes de preguntar: los datos ya estaban ahí cuando empezamos, y lo que tarda la pregunta es coste nuestro.

**La cadencia declaraba una cosa y hacía otra.** Se espaciaba desde `updatedAt`, escrito también al terminar, así que el intervalo real era el declarado **más lo que tardase la fuente**. Y **las pruebas pasaban mientras el código hacía otra cosa**, porque le entregaban a la función una marca de tiempo ideal. Una prueba que elige lo que le pasa a la función no puede ver este fallo. Se añade `carrera-de-fuentes-camino-real.test.ts`, que llama a la función de verdad con dobles y mide el reloj: con un sondeo que tarda 300 ms, la marca cae a **14 ms** y las dos fuentes quedan a **13 ms** entre sí, no a 300.

**Los otros cinco**: sin guarda de reentrada pese a tener tres llamadores —dos pasadas simultáneas perdían cuentas y podían anotar un «no hay datos» falso justo en el minuto que el experimento existe para cazar—; el interruptor `CARRERA_DE_FUENTES` no mandaba, porque el arranque quedaba detrás de los `return` de las notificaciones; `firstProbeAt` se reescribía en las filas de Madrid, justo las que motivaron la columna, así que el diagnóstico mentía en vez de delatar; el veredicto comparaba medias sobre **conjuntos distintos de sesiones**, de modo que una fuente que solo resolviera las fáciles ganaba por no contestar a las difíciles; y `reloj()` pintaba los negativos como `-1m -45s`.

**El octavo era de configuración, y estaba escrito desde agosto.** La revisión señaló `?sondeo=1` como parámetro sin autenticar en un servicio alcanzable desde internet. Comprobado desde fuera: el puerto 8000 no responde y ninguna ruta de la web reenvía ese parámetro — **pero el servicio tenía un dominio público** que EasyPanel crea por defecto, apuntando al puerto 80 mientras uvicorn escucha en el 8000. **Nunca funcionó**, por eso nadie lo notó, y nada lo usa: la web habla por la red interna. Contradecía una decisión registrada el 2026-08-18 —«sin dominio público… exponerlo únicamente añadiría superficie de ataque»— y su propia condición de reapertura: *«se reabre solo si el servicio recibe dominio público»*. El riesgo no era hoy sino mañana: ese puerto parece una errata, y corregirlo habría puesto en internet un servicio **sin autenticación y con un solo hueco de carga**, que se tumba sin esfuerzo. **Dominio eliminado**, que es terminar lo que el registro ya decía. Se descartó explícitamente «arreglar el puerto»: convertiría un error inofensivo en una exposición real.

**Se trabajó en rama aparte** (`worktree-sondeo-sin-sesgo`, en un worktree), porque otra sesión estaba editando el mismo directorio: una rama a secas no habría servido —al compartir directorio, sus commits habrían caído en esta rama—, que era justo el choque a evitar.

**Verificación**: 379 unitarias (4 nuevas) · lint y tipos limpios · build como el CI · y las pruebas de exposición hechas contra producción, no razonadas.

**Queda anotado**: el octavo hallazgo era falso como vulnerabilidad y verdadero como aviso. La lección es del método, no del código — **se afirmó que el servicio no tenía dominio público y se le dio como contexto al revisor de seguridad en vez de comprobarlo.** Lo que se afirmó sin mirar es exactamente lo que estaba mal.

### 2026-09-11 (63) — El experimento que empataba por construcción ✅

**Lo que estaba mal**: la carrera entre OpenF1 y FastF1 dio sus dos primeras medidas —P1 y P2 de Madrid— y las dos dijeron lo mismo: OpenF1 31 min, FastF1 32 min. Parecía un resultado. No lo era. La columna que importaba era `probes: 1`: **el primer sondeo ya había encontrado datos en las dos**, así que lo único medido fue «ambas publicaron antes del minuto 31». El minuto de diferencia era el orden de consulta dentro del mismo barrido. El usuario lo vio antes que yo: «si preguntas al mismo tiempo y te responden los dos, no tiene sentido».

**Tres causas, no una**, y arreglar solo la primera no habría servido de nada:

1. **Se preguntaba tarde.** El primer sondeo cayó en el minuto 31 pese a que el reloj corre cada cinco. No he encontrado la causa leyendo el código —la ventana abre en el minuto cero, el calendario se pide sin caché y los pasos previos capturan sus errores—, así que en vez de seguir adivinando ahora se **anota `firstProbeAt`**: la próxima medida dirá por sí sola si la tardanza fue de la fuente o nuestra. Medir antes que teorizar.
2. **Se preguntaba poco.** Cada cinco minutos no separa a dos fuentes que publican con segundos de diferencia. Ahora hay un **reloj propio de un minuto**, aparte del barrido de avisos, que además usa el calendario que aquel ya pidió: cero peticiones extra a OpenF1.
3. **FastF1 competía con una piedra atada.** El servicio recuerda cinco minutos que una sesión no tiene datos, así que su «no» podía ser de hacía cinco minutos: un **sesgo sistemático en su contra justo del tamaño de lo que se quería medir**. El sondeo pide ahora `sondeo=1`, que se salta ese recuerdo sin quitárselo a los demás.

**Una cifra del código era falsa y cambió el diseño.** El comentario decía que un sondeo sin datos costaba 3,5 s. Medido contra el servicio: **entre 11 y 13 segundos**, ocupando el único hueco de carga. A un sondeo por minuto eso es el 20% del tiempo con un usuario esperando detrás. De ahí que la cadencia sea **por fuente**: OpenF1 cada minuto (es una petición JSON), FastF1 cada dos (10% de ocupación, y sigue separando diferencias de minutos).

**El marcador ya no miente**: `/api/fuentes` da **segundos** en vez de minutos redondeados —redondear borraba justo la diferencia que se busca—, enseña `firstProbe` y **dice «todavía no se sabe» cuando no se sabe**: con menos de tres sesiones, o con una diferencia por debajo de la resolución del sondeo, no hay ganador.

**Verificación**: 375 unitarias (6 nuevas de cadencia) · 63 de Python (2 nuevas del salto de memoria) · lint y tipos limpios · build como el CI · y **contra el servicio de verdad**: petición normal 14,2 s la primera y 0,22 s la segunda (recuerda), con `sondeo=1` 13,2 s (vuelve a mirar) y normal otra vez 0,21 s (el recuerdo sigue intacto). El camino real del cliente comprobado de punta a punta: el servicio recibe `?sondeo=1`.

**Con fecha**: FP3 y clasificación el sábado 12, carrera el domingo 13. Desplegado hoy para poder medir este fin de semana.

**Coda del mismo día — dos cosas que salieron de verificar el despliegue.**

*La que no se hizo, y por qué.* Al sondeo de FastF1 se le puso una cadencia de dos minutos en vez de uno porque cada pregunta le cuesta doce segundos al servicio y **solo podía cargar una sesión a la vez**. Con los datos del panel se comprobó que el contenedor **no tiene límites** (6 núcleos, 91 MB en reposo) y que el **VPS tiene 16 GB con 9 disponibles**; medido el coste real de una carga —pico de 379 MB— y probadas **dos descargas en frío simultáneas sin un solo bloqueo de SQLite**, subir el semáforo a dos parecía claro. Se subió. Y entonces falló `test_las_cargas_no_se_solapan`, cuyo motivo escrito **no es el que dice el comentario del código**: la prueba dice «FastF1 no promete ser seguro entre hilos». Una ejecución con éxito no refuta una carrera de datos, que es intermitente por definición, así que **se revirtió entero**. Queda anotado que el cuello de botella no es el servidor —eso ahorra la investigación entera— y la condición para reabrirlo: una prueba de esfuerzo de verdad, no una ejecución con suerte. Pendiente menor: el comentario y la prueba dan razones distintas y el código debería decir las dos.

*La que sí se hizo.* No había forma de saber desde fuera qué versión del servicio corría: el endpoint raíz devolvía `"1.0.0"` escrito a pelo mientras la app declaraba 1.2.0, o sea que **el único número legible por una máquina era el equivocado**. Ahora sale de `app.version`, y `/health` añade **desde cuándo está arrancado** —que es el dato que no puede quedarse viejo, porque nadie tiene que acordarse de tocarlo—. Nuestro `/api/health` los enseña como `telemetryVersion` y `telemetryStartedAt`: se ve desde el móvil si un Deploy entró de verdad, sin abrir el panel. Servicio en 1.3.0.

### 2026-09-10 (62) — El replay: la carrera, coche a coche ✅

**Qué se añade**: una pantalla nueva, `/results/[año]/[ronda]/replay`, donde la carrera se vuelve a ver con los veinte puntos moviéndose sobre el circuito. **No sustituye a nada**: cuelga de la ficha de cada carrera con un botón —«Ver la carrera», «Ver el sprint»— y `/analysis` sigue igual.

**De dónde salió**: del proyecto `f1-race-replay` de Tom Shaw, que el usuario trajo en vídeo. No se copió una línea —es una app de escritorio, Arcade y Qt, que nada de eso corre en un navegador— pero sí tres ideas: proyectar cada coche sobre el trazado para ordenar el leaderboard, pintar la pista del color del estado, y **el fallo que enseñó más que el acierto**. Se midió en su propio vídeo, fotograma a fotograma: allí el índice se trunca a entero al dibujar, y los coches reciben una posición nueva cada **80 ms** con cadencia irregular de 3 a 5 fotogramas. Aquí se interpola entre muestras desde el primer día — medido en el navegador, **62,5 fps** en iPhone.

**Las tres piezas del dato**, medidas sobre Zandvoort 2026 antes de escribir nada: FastF1 graba la posición a **3,77 Hz** (mediana 241 ms, huecos de hasta 2,1 s); una carrera entera son 932 690 muestras crudas. Remuestreadas a 4 Hz y empaquetadas en enteros de 16 bits son **2,66 MB**, que comprimidos viajan en **1,56 MB** — frente a 10,15 MB del mismo dato en JSON. Por eso el bloque es binario y el navegador lo lee como `Int16Array` sin parsear nada.

**Las decisiones, sobre mockup navegable** (https://claude.ai/code/artifact/5d1c4434-edc0-4b85-92bd-b661efc55ef5), con los coches reales moviéndose: **la torre**, frente a una tira horizontal y una columna lateral — descartadas porque un ranking se lee de arriba abajo y porque sus filas de 24 px no son tocables, y anotadas por si algún día hay apaisado. Pista pintada más píldora con palabras; velocidades 1×/2×/4×/8×; ruta propia; y **arranque parado en la parrilla**, porque nadie quiere que 1,6 MB empiecen a correr solos en el teléfono. El usuario pidió además que **tocar un coche en el circuito lo elija** y resalte su fila, con radio de acierto de dedo (22 px).

**Los tres entornos, no uno.** El primer mockup solo enseñaba teléfonos de 390 px y el usuario lo corrigió: *prioridad iPhone no es solo iPhone*. Medido en los tres: filas de **44 px** en móvil y **30** en escritorio, botón de reproducir de 48 px siempre dentro de la pantalla, y documento sin arrastre horizontal en 360, 390 y 1280. En escritorio, mapa y torre lado a lado con la torre entera a la vista.

**Lo que el navegador desmintió y el compilador no podía ver**, en orden de aparición:

1. **El mapa pegado se iba por arriba** al desplazar la torre. `sticky` solo pega dentro de su padre, y mi layout metía el mapa en una columna propia cuyo alto era el del mapa. Rehecho como una sola rejilla.
2. **La fila 18 no se podía tocar**: quedaba tapada bajo los mandos fijos. Resuelto con `scroll-margin` **medido**, no supuesto — la cabecera y la barra de pestañas llevan dentro los bordes seguros del teléfono.
3. **Setenta y dos marcas de vuelta** convertían el scrubber en un peine. Ahora, cada diez.

Y una lección de método que vale más que las tres: la prueba de navegador usaba **4 pilotos**, con los que la torre cabía entera en la pantalla y los dos primeros fallos eran **invisibles**. Ahora usa 22, como una parrilla de verdad.

**La revisión de código encontró siete defectos reales**, todos corregidos:

| Defecto | Qué pasaba |
|---|---|
| Buscar se deshacía solo | Arrastrar el scrubber reproduciendo volvía atrás al fotograma siguiente: el bucle recalculaba desde el origen viejo |
| Lienzo rehecho 4 veces por segundo | `coches` cambia a 4 Hz y entraba en las dependencias: el `ResizeObserver` se reconectaba y el `Path2D` de la pista se rehacía a ese ritmo, en los dos mapas |
| Hueco sin datos = falso retirado | Si un coche cruzaba la meta durante un hueco de posición, el progreso se quedaba plano una vuelta y `OUT` se encendía sin motivo |
| Descarga cortada, invisible | El sitio donde se guarda ya medía lo anunciado, así que la guarda de tamaño no podía saltar: los bytes que faltaran se leerían como ceros y los coches se amontonarían en el origen |
| Fuente del canvas descartada | `var(--font-inter)` no es válido en un canvas: el código del piloto salía en la fuente por defecto de 10 px |
| Cien anuncios al lector de pantalla | El porcentaje de descarga estaba dentro de la región viva |
| Hueco caro | Barrido hacia atrás de miles de instantes por piloto y por cuarto de segundo → bisección |

**Y una corrección a mí mismo, por escrito.** Al arreglar el último escribí que la bisección también corregía el hueco disparatado con bandera roja. **Es falso**: abarata el cálculo, no cambia el número. Mis dos pruebas nuevas fallaron y tenían razón. Con la carrera parada el hueco crece porque el reloj sigue mientras el instante en que el líder pasó se queda atrás; no es un fallo de la cuenta sino de la pregunta, porque **con todos quietos no hay distancia en pista que medir**. La solución de verdad es de pantalla: con bandera roja la torre enseña «—». Las pruebas documentan exactamente eso en vez de afirmar lo que yo quería creer.

**La API que lo alimenta ya estaba en producción sin bitácora.** El endpoint `/api/positions` (servicio Python + rutas proxy + `respuesta-comprimida.ts`) se escribió en esta misma línea de trabajo pero entró en `5e054ee`, arrastrado por otra sesión que compartía árbol. Queda registrado aquí para que no sea un endpoint sin origen. De paso trajo un hallazgo que va más allá del replay: **Next no comprime ninguna ruta de API**. Medido en el servidor standalone y contra producción — la portada llega en gzip, y `/api/laps` de una carrera llega en crudo, **690 652 bytes**, con y sin `Accept-Encoding`. El ayudante nuevo lo arregla en una línea por ruta; **aplicarlo a las siete rutas de telemetría que ya existen está pendiente y es su propia sesión**.

**Revisión de seguridad: limpia.** Cero hallazgos. Se trazaron path traversal y SSRF hacia el servicio interno (la puerta única de `segmentos.ts` aguanta: el `event` no puede llevar `/`, `@` ni `%`), inyección (Prisma parametrizado con `Number.isInteger` en ambos operandos), XSS (ni un `dangerouslySetInnerHTML`), deserialización (nada del atacante llega al pickle de `diskcache`: las claves son MD5 de cadenas propias) y las rutas de error (ni hostname ni traza salen al cliente).

**Verificación**: **369 unitarias** (36 nuevas) · **61 de Python** · **106 de navegador** (11 nuevas) · lint y tipos limpios · build reproduciendo el CI **sin base de datos** · y recorrido real contra la carrera de Zandvoort con el servicio levantado, en los tres anchos: 1,1 s de carga en caliente, cero errores de consola, la píldora cambiando a «Bandera amarilla» en el minuto real.

**Detectado y no abordado** (queda anotado, no desaparece):
- El cálculo del progreso **bloquea el hilo ~1 s** al abrir una carrera de dos horas. Si molesta, va a un worker.
- `EVENTO` en `segmentos.ts` admite el punto, así que un `..` sobrevive a la validación. La revisión lo trazó hasta el final y es **inerte** —colapsa un solo segmento y ninguna ruta del servicio tiene dos—, pero conviene saberlo dado el historial de ese fichero. No se toca aquí porque es un fichero compartido con otra sesión en curso.
- La **auditoría de la versión web** que pidió el usuario —«ligeras diferencias y mal formateados» frente al teléfono— sigue abierta.

### 2026-09-10 (61) — Lo nuevo entra desde la derecha ✅

**Lo que faltaba del diagnóstico de navegación**: el hueco en negro, que era el más grande de los cuatro — entre **300 y 1130 ms** de pantalla vacía en cada navegación, según la ruta.

**La causa**: `AnimatePresence mode="wait"` desmontaba la página vieja **antes** de montar la nueva. En medio no había ninguna página, y por eso tampoco podía salir el esqueleto de `loading.tsx`: la app tenía preparada una pantalla de espera y enseñaba un vacío en su lugar. De ahí que Telemetría llegara a 1130 ms — los 300 de la animación más lo que tardara la página, todo en blanco.

**La solución la propuso el usuario**, y era la que faltaba en mi lista. Yo ofrecí tres opciones —el fundido actual, uno cruzado corto, o ninguna— y **las tres incumplían mi propio argumento**: dije que el movimiento debe explicar de dónde viene algo y luego propuse tres formas de no explicar nada. El deslizamiento direccional sí lo hace: entrar desde la derecha dice «esto está más adentro», salir hacia la derecha dice «estás volviendo».

**Cómo está hecho**: `<ViewTransition>` de React con la API de transiciones de vista del navegador, que es la respuesta del propio framework. Tres hallazgos por el camino:

- El `react` de la raíz es **19.2.0 y no exporta `ViewTransition`**; el que usa el App Router es el `19.3.0-canary` que Next trae dentro, y ese sí. Los tipos se resuelven contra el primero, así que hace falta una declaración — documentada en `src/types/react-view-transition.d.ts`, con su condición de borrado.
- La guía dice que el envoltorio va en cada `page.tsx` porque un layout persiste y sus animaciones no se disparan. **Pero `template.tsx` sí se vuelve a montar**: ocho páginas envueltas a mano se convierten en un archivo, y una página nueva entra con la transición puesta sin que nadie se acuerde de envolverla.
- **60 px, no la pantalla entera.** Un deslizamiento completo obliga a seguir con la vista algo que cruza rápido, y en escritorio sería un viaje absurdo. Sesenta bastan para leer la dirección en cualquier ancho.

**Qué NO desliza, a propósito**: el retroceso del sistema —iOS ya trae el suyo, y superponer el nuestro parecía una recarga, arreglado en agosto— y el cambio de pestaña, porque las secciones son hermanas y deslizar entre ellas afirmaría una jerarquía que no existe.

**Verificación**: **cero fotogramas sin página** en Pilotos, Equipos y Circuitos, a **360, 390 y 1280 px**. La prueba de navegador que vigilaba el fundido viejo se sustituye por una que cuenta esos fotogramas en los tres anchos. 337 unitarias y 95 de navegador.

**Maqueta de la decisión**: https://claude.ai/code/artifact/27af64bd-0429-47c4-ac3e-e4f7cbd5b863

**Sigue pendiente**: el pulso de la lista de pilotos al volver (1700 ms), que no he averiguado.

### 2026-09-09 (59) — Una carrera entre OpenF1 y FastF1 ✅ *(temporal)*

**La pregunta**: se eligió OpenF1 para disparar los avisos porque es una petición JSON y FastF1 obliga a cargar la sesión entera. Eso es comodidad, no velocidad — **entre las dos nunca se comparó el tiempo**. Si una tiene los datos siempre antes por un margen claro, quizá sobre la otra para este trabajo.

**Cómo se responde**: sondeando las dos cada cinco minutos desde que baja la bandera y anotando el primer instante en que cada una contesta con algo. Un fin de semana da entre cinco y siete medidas por fuente.

- Se sondea **desde el minuto cero**, no desde los treinta. Empezar a los treinta daría por buena la afirmación de OpenF1 en vez de medirla, que es justo lo que hay que comprobar.
- Se deja de sondear en cuanto una fuente contesta, y la ventana entera dura ocho horas.
- El marcador se mira en **`/api/fuentes`**, desde el móvil, sin abrir la base.
- Se apaga con `CARRERA_DE_FUENTES=0`.

**Lo que cuesta y cómo se acota**: sondear FastF1 obliga al servicio a cargar la sesión —36 segundos medidos la primera vez— y solo carga una cada vez, así que un sondeo puede hacer esperar a quien mire telemetría. Va **al final de la vuelta y aislado en su propio `try`**: primero salen los avisos, que es lo que alguien está esperando, y si el experimento revienta no se lleva nada por delante. Además el servicio ya recuerda cinco minutos que una sesión no tiene datos, así que insistir más a menudo no aportaría nada — el ritmo del reloj y el de su caché coinciden por casualidad afortunada.

**Esto se borra.** Es un experimento con fecha de caducidad, no una pieza del producto: cuando haya un fin de semana medido y se decida, el módulo, la tabla y la ruta se van juntos. Está escrito en los tres sitios para que nadie lo herede sin saber para qué era.

**Verificación**: 5 pruebas de la ventana, vistas fallar con el defecto puesto (empezar a los 30 minutos). 330 unitarias y 95 de navegador en total.

### 2026-09-09 (58) — El menú, donde llega el pulgar ✅

**La queja**: abrir el menú de secciones era incómodo en el móvil. **La medición**, en un iPhone de 390×844:

| | Desde el borde inferior |
|---|---|
| Botón que abría el menú | **812 px** (esquina superior derecha) |
| Contenido del menú, ya abierto | 42 – 234 px |

El contenido estaba al alcance del pulgar; la puerta, no. La hoja saliendo desde abajo era lo único que ya estaba bien.

**Lo que cambia**:

- **«Más» es la quinta pestaña** de la barra inferior. El disparador baja de 812 px a 40. Le cede el sitio *Telemetría*, que ocupaba barra pese a estar marcada como no principal en `site.ts`.
- **Rejilla con iconos** en lugar de una lista de nombres sueltos.
- **El menú enseña lo que NO está en la barra**: cinco de nueve. Un menú llamado «Más» que lo contiene todo no es «más» de nada.
- **El botón de la cabecera se oculta justo donde aparece la barra.** Entre `md` y `lg` no hay barra ni enlaces en la cabecera, así que ahí sigue siendo la única navegación — y ahí sí enseña las nueve, porque no hay nada visible que repetir.
- La hoja gana una forma de **panel flotante**: sigue siendo el mismo `<dialog>` modal —foco atrapado, `Escape`, foco devuelto, fondo inerte— pero flota por encima de la barra en vez de taparla, así que se sigue viendo el botón que lo abrió.

**Dos correcciones a mí mismo, por escrito:**

1. **Recomendé enseñar las nueve porque «3×3 queda bonito».** Eso es estética disfrazada de argumento: dejé que la geometría decidiera el contenido. La regla es la contraria — nunca añadas contenido para arreglar un diseño. Con cinco quedan 3+2, que es como se ve cualquier rejilla real.
2. **Anuncié un bug que no existía.** Dije que `calc(4.5rem+env(...))` era CSS inválido por faltarle los espacios. Tailwind normaliza el valor y genera `calc(4.5rem + env(...))` en los dos casos — comprobado en el CSS del build. Lo único que fallaba era una prueba midiendo a mitad de la animación de entrada, el mismo error que ya se había cometido midiendo esta hoja a mano.

**Verificación**: 6 pruebas de navegador para el menú (foco atrapado, geometría en reposo, qué secciones enseña a cada ancho, que cada una lleve icono, y que el botón de arriba y la barra nunca coexistan). 95 de navegador y 325 unitarias en total, lint y tipos limpios.

**Maqueta de la decisión**: https://claude.ai/code/artifact/5e6f7b54-778c-46b1-a5df-4eec6c030e1c

**Apuntado**: los iconos son los de lucide y cumplen, pero merecen una pasada cuando haya tiempo. Y `middleware.ts` está obsoleto en Next 16.3 — hay codemod oficial a `proxy.ts`.

### 2026-09-09 (57) — La previa del fin de semana, a tu hora ✅

**Qué se añade**: además del aviso de resultados, una **previa**: la noche antes, a las 20:00, qué se corre mañana y a qué hora.

```
Spanish Grand Prix · mañana
Mañana empieza: Práctica 1 06:30 y Práctica 2 10:00.
```

**Dos decisiones que salieron de medir, no de opinar.**

*Una previa por día, no por sesión.* Con una por sesión, el jueves llegan dos avisos diciendo «mañana» —la P1 y la P2 son el mismo día— y el viernes otros dos. No sobran por ser muchos: sobran porque repiten. Agrupadas por día se anuncian todas igual y el fin de semana pasa de diez avisos a ocho sin perder nada. *(El usuario tenía razón en lo de la densidad: diez avisos en cuatro días, en una app instalada para esto, no es invasivo. Mi objeción inicial era un prejuicio, no un análisis; lo que sí sobraba era la repetición.)*

*A las 20:00, no «N horas antes».* Una antelación fija hereda el huso del circuito. Medido sobre las 72 previas de 2026 en hora de Lima:

| Cadencia | De madrugada (23:00–08:00) | «Mañana» siendo mentira |
|---|---|---|
| 24 horas | **39** de 72 | 0 |
| 12 horas | **16** de 72 | **16** |
| 20:00 de la noche antes | **0** | 0 |

Con 24 horas exactas la previa cae *a la misma hora que la sesión*: en Shanghái, a las 2:30 de la madrugada. Las 20:00 no fallan porque no son una antelación: son una hora del día, la de quien la recibe.

**Lo que cuesta**: el servidor necesita el huso horario de cada suscripción. Lo manda el navegador solo al activar los avisos, sin preguntar nada. Y la marca de «ya enviada» no puede ser global como la de los resultados —lo que pasó es igual para todos, las 20:00 no—, así que `sent_previews` lleva la suscripción en la clave.

**Piezas nuevas**: `src/lib/push/zona.ts` (aritmética de husos sin librerías: `Intl` sabe de horarios de verano pero no tiene la operación inversa, de hora local a instante), `previa.ts` (agrupar por día y redactar) y `vuelta.ts`, que junta las dos comprobaciones para **pedir el calendario una sola vez** en lugar de dos.

**Verificación**: 17 pruebas nuevas (325 en total). Vistas fallando con su defecto puesto — y una de ellas **no cazaba nada**: la del cambio de hora pasaba igual sin la corrección, porque las fechas elegidas no la ejercitaban. Se cambió por la hora del salto (Madrid, 29 de marzo, 01:00), que sí falla sin ella y por exactamente una hora.

**Maqueta de la decisión** (calcula en tu propio huso, sobre el calendario real): https://claude.ai/code/artifact/eafc69a6-f376-4cb0-a8cf-fb5619295960

**Apuntado, no hecho**: el título del aviso usa `raceName`, en inglés («Spanish Grand Prix»), igual que el calendario y las fichas de la web. Traducir los nombres de Gran Premio sería un cambio de toda la app, no solo de los avisos.

### 2026-09-07 (56) — Avisos de las siete sesiones, y con tu piloto dentro ✅

**El problema, medido.** El aviso del GP de Italia llegó a las 18:45 hora de Lima para una carrera terminada antes de las 11:00. No falló el código: las ejecuciones del cron de aquel domingo —16:46, 18:51, 21:03 y 23:30 UTC— corrieron enteras y no encontraron resultados que contar. **Jolpica tardó entre seis y ocho horas en publicar.** Y encima el cron de GitHub no es un cron: pidiendo «cada hora» corrió con huecos de más de dos.

**El reparto de fuentes, ahora explícito.** No se sustituye nada, se separa lo que cada una hace bien:

| | Jolpica | FastF1 | OpenF1 |
|---|---|---|---|
| Llena la base de datos | ✅ 1950→ | | |
| Telemetría | | ✅ | |
| **Dispara los avisos** | | | ✅ |
| Prácticas libres | ❌ nunca las tuvo | ✅ | ✅ |
| Tras la bandera | 6-8 h | minutos | **~30 min** |

OpenF1 considera «en directo» —y de pago— desde 30 min antes hasta 30 después de una sesión. Fuera de esa ventana es histórico y **gratis**, que es justo lo que necesitamos: no queremos el directo, queremos avisar al terminar.

**Lo que cambia para quien lo usa**: avisos de **las siete sesiones** del fin de semana (prácticas incluidas, que Jolpica no tiene) y **personalizados**: «Antonelli 5.º, a 0.636 del más rápido (Leclerc)» en vez de un dato que vale para cualquiera. Con interruptor por sesión en `/favorites`.

**Piezas nuevas**:
- `src/services/openf1/` — cliente con reintentos: OpenF1 corta por ritmo con 429 al pedir varias sesiones seguidas.
- `src/lib/push/redaccion.ts` — la redacción, pura y comprobable.
- `src/lib/push/avisos-de-sesion.ts` — qué sesión terminó, a quién avisar y con qué texto.
- `src/instrumentation.ts` — **el reloj ahora es nuestro**: cada 5 minutos, dentro de la app. Es lo que quita las dos horas de GitHub. El workflow queda como red por si el servidor está caído justo el domingo.
- Migración `20260907180000_avisos_por_sesion`: los favoritos viajan con la suscripción (antes vivían solo en el `localStorage` del teléfono, así que el servidor no podía nombrarlos) y `notified_sessions` sustituye a `races.notifiedAt`, que solo daba para una marca por carrera.

**El presupuesto de 90 caracteres.** Es lo que cabe en la pantalla de bloqueo de iOS. Medido sobre Monza: ganador + podio + tres favoritos son **97**. En vez de elegir de antemano qué recortar, el aviso se arma por importancia y se añade lo que quepa: primero tus pilotos, luego el podio, y los puntos al final porque son lo primero que sobra. **El orden en que se lee no es el orden en que se descarta.**

**Dos fallos que encontró la verificación, no la lectura del código**:
1. **Los abandonos desaparecían.** Se filtraba a quien no tenía puesto, así que a un aficionado de Ferrari el aviso de Monza le decía «Ganó Antonelli» sin mencionar que Leclerc se había retirado — la única sesión del fin de semana que había que contarle.
2. **El apellido se cortaba por posición.** «Juan Manuel FANGIO DEL CARRIL» salía como «Manuel Fangio…». En OpenF1 el apellido es lo que va en mayúsculas, no lo que va después del primer hueco.

**Dos decisiones defensivas, con su porqué**:
- **La sesión se reserva antes de enviar**, no después: si dos procesos coinciden, el segundo choca contra la clave primaria y se va. Un aviso de menos se nota mucho menos que uno repetido.
- **El estreno no avisa de nada**, solo toma nota. La ventana mira dos días atrás, así que al desplegar encontraría la carrera del domingo pasado y la repetiría a quien ya la recibió.

**Verificación**: 29 pruebas nuevas sobre el fin de semana real de Monza (fijo en `tests/fixtures/monza-2026.json`), **incluidas las 1.540 combinaciones de tres favoritos** — el aviso más largo son 90 caracteres exactos, ninguno se corta. Las pruebas se vieron **fallar con cada defecto reintroducido**: sin el presupuesto salen textos de 123 y 131 caracteres. 295 unitarias en total · lint 0 · type-check limpio · build correcto.

**Maqueta de la decisión** (los tres enfoques, con datos reales): https://claude.ai/code/artifact/8f918226-3bff-4490-9e96-84fa3a782c34

**Queda por confirmar en la próxima carrera**: que los 30 minutos de OpenF1 son reales (es su regla publicada, no una medición nuestra) y si corrige las sanciones posteriores. Por eso la base la sigue llenando Jolpica, que sí publica el resultado ya sancionado.

### 2026-08-28 (55) — Importar una temporada sin abrir el portatil ✅

El ultimo recorte del Sprint 5, la «pantalla de administracion». Empezo comprobando que hueco tapaba de verdad: **las carreras nuevas ya entran solas** desde que `refresco.yml` mira cada hora si acabo una sesion. Lo que seguia exigiendo el portatil —con Node y las credenciales— era el caso raro: añadir un año historico, o resembrar uno que entro mal.

Se resuelve con un **`workflow_dispatch`**, no con `src/app/admin`. La pantalla habria pedido tres cosas que el proyecto no tiene: **un login** (no hay usuarios en toda la app), una **cola o streaming** para un proceso de minutos que no cabe en una peticion HTTP, y un **endpoint que escribe en la base dentro de un sitio publico**, expuesto todo el año para una operacion que se hace dos veces. El workflow reutiliza la autenticacion del repositorio y los secretos que ya estan, se lanza desde el movil, y no añade una sola linea de superficie publica.

**Lo que se escribe en el formulario acaba en una orden de shell**, asi que entra por `env` y **nunca interpolado dentro del `run`** — un `${{ inputs... }}` ahi dentro es inyeccion de comandos de manual. Se valida antes de usarse: años de 1950 a 2099 separados por espacios, o `--todas` / `--current`. **Probado con trece entradas**: las cinco validas pasan —incluida la que trae espacios de sobra— y las ocho hostiles o fuera de rango se rechazan (`2009; rm -rf /`, `$(curl evil.sh)`, `2009 && whoami`, `1949`, `2100`, `20099`, `--borrar`, vacio). Dos siembras a la vez no se pisan: la segunda espera y no se cancela, porque cortar a medias deja la temporada incompleta.

Documentado en `DEPLOY.md`, bajo «Mantener los datos al dia».

**Verificacion**: YAML valido —8 pasos, 2 entradas—, la validacion probada entrada por entrada, y **ejecutado de verdad por el usuario con `--current`: verde en 10m 58s**, con su resumen. Queda un aviso que **afecta a los cinco workflows, no solo a este**: `actions/checkout@v4` y `actions/setup-node@v4` apuntan a Node 20, ya obsoleto en los runners.

### 2026-08-27 (54) — Los circuitos: 19 tarjetas decian «0 carreras», y dos pruebas que no podian fallar ✅

Opcion **C** de las tres del mockup, **elegida por el usuario** sobre la A que se recomendaba —y sin conflicto, porque C contiene A—: copia honesta y enlaces fuera, mas tarjeta en fila, buscador y filtros.

**Tres defectos en la misma pantalla:**

1. **«0 carreras» en 19 de 55 tarjetas.** Son trazados de 1955 a 1985 y los resultados de la base arrancan en 2010, asi que no las tendran nunca por esta via. Un «0» no se lee como historia, se lee como fallo de la app. Ahora dicen **«Solo el trazado»** y se agrupan al final bajo «Ya no se corre aqui».
2. **El año era un enlace de 84x20 px.** Cada tarjeta llevaba un «ultima: 2026» al calendario con `z-index: 10` **por encima** de la capa que cubre la tarjeta entera: un toque impreciso te sacaba de los circuitos. Eran **36**, todos por debajo del minimo de 44 px del proyecto. Ahora el año es texto y la tarjeta tiene un solo destino.
3. **La lista media 18,7 pantallas de movil.** La tarjeta ocupaba 250 px con el trazado en una banda de 144.

**Medido en build de produccion, iPhone de 390 px, identico en los dos temas:** pagina **18,7 → 8,1 pantallas** · tarjeta **250 → 98 px** (358 de ancho, **0 de desbordamiento**; hubo que poner `min-w-0` en el `li`, porque un elemento de rejilla no encoge por debajo de su contenido y la lista se salia 27 px) · «0 carreras» **19 → 0** · enlaces al calendario dentro de tarjetas **36 → 0**. Con el filtro **«Actuales» quedan 26 circuitos en 4,4 pantallas**. La cabecera deja de decir «55 trazados registrados» y dice **«36 con resultados · 19 solo el trazado»**.

**Sin selector de pais**, que es el filtro de `/drivers` y `/constructors`: hay **34 paises para 55 circuitos**, 1,6 por pais, asi que casi toda opcion deja una lista de una tarjeta. El buscador cubre lo mismo y busca por nombre, ciudad y pais **en los dos idiomas** (`paisEnEspañol`, 34 paises), porque los nombres de la base son formales y nadie escribe «Autodromo Nazionale di Monza». Y el esqueleto de `loading.tsx` se rehizo a la medida nueva: seguia prometiendo 250 px, o sea **~150 px de salto por tarjeta** al llegar los datos.

**Las dos pruebas nuevas no podian fallar, y se descubrio comprobandolo.** Reintroducido el defecto a proposito, seguian en verde por dos razones distintas:

- El `` de la expresion se habia escrito como **byte de retroceso literal** (`0x08`), asi que buscaba ` 0 carreras ` y no coincidia nunca: la asercion era cierta por vacio. Repasado todo `e2e/`, `tests/`, `src/` y `scripts/` en busca de bytes de control: limpio.
- La segunda la satisfacia **la cabecera de la propia pagina**: `getByText` con cadena es **insensible a mayusculas**, y la cabecera dice «… · 19 **solo el trazado**». Contaba 1 sin que hubiera ni una tarjeta.

Las dos con `{ exact: true }`, y **comprobado que ahora fallan** con el defecto puesto —cada una por separado, neutralizando la otra—. Es la cuarta vez esta semana que una prueba pasa sin vigilar nada, asi que queda escrito el metodo: **una prueba nueva no cuenta hasta verla fallar con el defecto puesto**.

**Verificacion**: lint 0 · tipos 0 · **266 unitarias** · **91 de navegador con `CI=1`**, ninguna inestable.

Cerrada de paso la ultima deuda de rendimiento: el `<Suspense>` de la ficha de piloto figuraba como pendiente y estaba resuelto desde el 2026-08-24. Se cierra habiendolo medido en produccion —primer byte 90-100 ms, pagina completa en 0,11-0,15 s, con las estadisticas dentro del HTML— y no dando por buena la viñeta. Es la tercera vez esta semana que un pendiente del documento ya estaba hecho.

### 2026-08-27 (53) — Revision de codigo de los dos dias: tres fallos, uno grave ✅

Nueve commits, 44 archivos, ~2.500 lineas. La revision saco **tres hallazgos, los tres reales y los tres propios**. Comprobados uno a uno antes de tocar nada.

**1. Una peticion perdida borraba la cache entera.** En `PwaRegister`, si `/api/version` no respondia se registraba `/sw.js` a secas — que es **otra direccion**, o sea otro worker, cuyo `activate` borra las caches de la version buena. El comentario decia «se conserva lo registrado» y el codigo hacia lo contrario. Un fallo de red en el movil costaba la cache completa y un aviso falso de «hay version nueva»; la siguiente comprobacion buena la borraba otra vez. Ahora, sin respuesta no se toca nada. **Comprobado**: tres fallos seguidos de `/api/version` y ni el worker ni la cache se mueven.

**2. Se volvia a descargar todo en cada despliegue.** `CACHE_STATIC` llevaba el identificador de la compilacion, asi que `activate` purgaba chunks, fotos, coches y banderas en cada entrega — y esas direcciones **ya llevan huella de contenido o el año en el nombre**, o sea que nunca cambian. Solo las paginas necesitan version. El precio del nombre estable son entradas muertas que no engañan a nadie y que el navegador descarta cuando necesita sitio.

**3. El respaldo de la vuelta rapida elegia al ganador.** Al cambiar a `rank === 1` se dejo como respaldo `results.filter(...)[0]`, que devuelve el primero de la lista. Medido sobre las 340 carreras con vuelta rapida: **habria elegido mal en 258**, un 76 %. No mordia porque `rank` esta relleno en las 340, pero era una mina. Ahora ordena con `lapTimeToMs`, que **ya existia en el proyecto** y cuyo comentario documenta exactamente esta trampa: en cadena, «1:22.091» se ordena antes que «59.900» aunque sea mas lento. Con el orden correcto: **0 de 340**.

De paso, la prueba `sw-version` exigia que las **dos** caches llevaran version; ahora dice lo que debe decir, que solo la de paginas.

**Verificacion**: lint 0 · tipos 0 · **266 unitarias** · **89 de navegador con `CI=1`**, ninguna inestable.

### 2026-08-27 (52) — La cache del service worker ya no depende de acordarse ✅

`public/sw.js` llevaba la version de sus caches **escrita a mano**, con un comentario que pedia subirla en cualquier entrega que cambiara el HTML. Se olvido el 2026-08-26 y costo caro: un movil con la app instalada siguio sirviendo la pagina guardada mientras la hidrataba el JavaScript nuevo, y React descartaba el HTML del servidor para volver a pintar en el cliente (error #418, reproducido en produccion).

**Y acordarse no bastaba.** Un service worker **solo se reinstala si cambian sus bytes**, asi que un despliegue que no tocara ese archivo dejaba la app pegada a lo viejo aunque el numero fuera el correcto. El propio `registration.update()` volvia a pedir la misma direccion de siempre y no encontraba nada nuevo.

**La solucion: la version viaja en la direccion.** El worker se registra como `/sw.js?v=<buildId>` y saca de ahi el nombre de sus caches con `new URLSearchParams(self.location.search)`. Cada compilacion es una direccion distinta, el navegador la trata como un worker nuevo, y el `activate` que ya existia borra las que sobran. Sin pasos manuales.

**Piezas**: `src/lib/build-id.ts` —el identificador se leia en dos sitios y ahora en uno, compartido por `/api/health`, `instrumentation.ts` y el endpoint nuevo—; `/api/version`, que devuelve solo el identificador y **no toca la base**, porque se pregunta cada vez que la app vuelve al primer plano y `/api/health` consulta base y telemetria en cada llamada.

**El registrador cambia de estrategia**: en vez de `registration.update()`, pregunta que compilacion hay y vuelve a registrar si no es la que tenia. El oyente de actualizacion se engancha una sola vez, porque `register()` devuelve siempre la misma inscripcion para el mismo ambito.

**Comprobado de verdad, no por deduccion**: con la app abierta en un navegador, se compilo de nuevo, se reinicio el servidor y se disparo el paso a primer plano. El worker paso de `sw.js?v=jPxbfuNmp2iBn3AJaltbY` a `sw.js?v=ByP_h0RRb6Jr7p2Jr9d7K`, la cache vieja se borro y la portada siguio pintandose bien.

**Un efecto secundario que salio al pasar las pruebas**: el simulacro de `self` de los dos bancos de service worker traia `location` con solo `origin`, asi que el worker reventaba con «Invalid URL» — 10 pruebas en rojo. Se cambio a `self.location.search`, que es lo que expone `WorkerLocation`, y el simulacro gano una `location` realista con `href` y `search`.

**Verificacion**: lint 0 · tipos 0 · **266 unitarias** —cuatro nuevas que impiden volver a fijar la version a mano, comprobadas fallando— · **89 de navegador con `CI=1`**, ninguna inestable.

### 2026-08-27 (50) — Las tarjetas del domingo, y una discrepancia entre agentes que decidio una medicion ✅

Entre el podio y la tabla habia dos tarjetas de estadisticas de 134 px cada una. Medido en produccion, en un iPhone de 390x844: la primera posicion quedaba a **975 px** con **784 utiles** —844 menos la barra inferior fija—, o sea **190 px por debajo del pliegue**. Habia que arrastrar una pantalla entera para ver que existia una tabla.

**Los dos agentes consultados discreparon de frente.** Uno proponia quitar las tarjetas y marcar con un rayo morado la fila de quien hizo la vuelta rapida; el otro decia explicitamente que eso la escondia dentro de veinte filas y proponia una tira compacta.

**Decidio una medicion que no tenia ninguno de los dos**: el rayo **rompe la fila del ganador**. Con el truncan Verstappen, Hulkenberg y van der Garde; sin el, solo el caso extremo. El hueco del apellido ya se habia repartido con las banderas de la bitacora 48. Y la diferencia de scroll entre las dos salidas eran 32 px: las dos dejaban la primera posicion a la vista, asi que el scroll no decidia nada.

**Lo que se hizo**: una tira de **40 px** soldada al pie del podio —comparten borde, el podio suelta el suyo inferior— con las dos cifras: `58 VUELTAS | V. RAPIDA 1:22.091 VER`. Medido despues: la primera posicion sube de **975 a 690 px**, dentro de los 784 visibles.

**Cuatro cosas que salieron al hacerlo:**

- **El apellido no cabia.** El agente afirmo «cero truncamientos»; en la maqueta real «Verstappen» se cortaba por 7 px. Se resuelve con el **codigo de tres letras** —VER—, que es como lo escribe la cronometria y que **los 84 pilotos de la base tienen**. El nombre completo queda para el lector de pantalla.
- **La velocidad punta solo en escritorio.** En 358 px hace truncar; a partir de `md` sobra sitio y vuelve.
- **La vuelta rapida de cada piloto, a su detalle.** La base la guarda para los veinte, no solo para el mejor, y ahi no cuesta un pixel de los que se ven sin arrastrar. La de la carrera va en `text-fastest`, el token que el proyecto ya usa con esa convencion.
- **`fastestLapResult` ordenaba cadenas.** Ahora usa `rank === 1`, que es la designacion oficial y esta sembrada en las 340 carreras que la tienen. Comprobado que el fallo **no mordia**: 0 de 340 elegian mal, porque las unicas vueltas por debajo del minuto son las de Sakhir 2020 y ahi **todas** lo son. Era una trampa esperando a un trazado corto, no un error visible.

**Verificacion**: lint 0 · tipos 0 · **262 unitarias** · **89 de navegador**, una nueva que comprueba que la primera posicion cae por encima de los 784 px. Comprobada que sabe fallar reintroduciendo un bloque de 280 px, **matando antes el servidor** — `reuseExistingServer` habia dado dos falsos verdes el dia anterior.

### 2026-08-26 (49) — La portada no cacheaba nada, y casi se celebra un error como si fuera velocidad ✅

Medido en produccion: **584 ms hasta el primer byte** frente a **65 ms** en clasificacion o resultados. No era un indice que faltara —`Race.date` y `Result.raceId` los tienen— sino que **la portada era la unica pagina con datos que no cacheaba**. El VPS esta a ~101 ms de red de Supabase y `include` hace un viaje por relacion: cinco o seis viajes son medio segundo antes de mandar un byte.

El patron ya estaba en el proyecto —`force-dynamic` en la pagina mas `unstable_cache` en la consulta, con el porque escrito en `circuits/page.tsx`—; a la portada le faltaba la segunda mitad.

**Dos trampas, y la segunda es la leccion del dia.**

La primera se vio venir porque ya habia mordido antes: `Result.milliseconds` es un `BigInt` y la cache de Next guarda serializando a JSON, asi que con `include` **no se habria cacheado nada** y el fallo habria muerto como rechazo no capturado. Se enumera con `select`, que ademas deja fuera columnas que la portada no pinta.

La segunda no se vio venir. `unstable_cache` devuelve JSON, asi que **un `Date` vuelve como cadena**, y `raceStart` reventaba con «date.toISOString is not a function». La portada caia en su pantalla de «no se pudo conectar»… **y seguia respondiendo 200 en 14 ms**. Se llego a medir eso y a darlo por bueno: el atajo de mirar solo el tiempo convirtio un error en un exito aparente de 200x. Solo se descubrio al abrir la pagina en un navegador y leer lo que ponia. Se rehidratan las siete fechas al salir de la cache.

**Y un tropiezo de metodo que ya iba dos veces**: `playwright.config.ts` tiene `reuseExistingServer: true`, asi que comprobar que una prueba «sabe fallar» sin matar antes el servidor la ejecuta contra el binario viejo — con el arreglo todavia dentro. La primera comprobacion dio un falso verde por eso.

**Resultado**, con el contenido verificado y no solo el reloj: primer byte **584 → 18-27 ms** en visitas repetidas, 171 ms con la cache fria. Cinco minutos de vigencia: lo que se cachea es **que** carrera es la proxima y cual la ultima, no cuanto falta — la cuenta atras vive en el navegador y sigue al segundo.

**Verificacion**: lint 0 · tipos 0 · **262 unitarias** · **88 de navegador**, una nueva que visita la portada **dos veces** —la primera llena la cache y la segunda la lee, que es donde estaba el fallo— y comprueba que no aparece la pantalla de error. Comprobado que sabe fallar quitando la rehidratacion, con el servidor matado antes.

### 2026-08-26 (48b) — Dos pendientes que ya estaban hechos, y Ferrari sin diseñador ✅

Repasando la lista de pendientes salieron tres cosas.

**Los avisos push funcionan.** La bitacora decia «cero suscripciones»; la base tiene **1**, creada el 2026-08-24 desde el iPhone del usuario. La cadena esta probada de punta a punta.

**El despliegue del servicio de telemetria entro.** Estaba marcado en rojo; comprobado en produccion, `/api/laps/2026/12/R/fastest?limit=7` devuelve **7 pilotos distintos en 7 vueltas**, o sea que el agrupado por piloto esta vivo.

**Ferrari no necesita diseñador.** El usuario pregunto que indicaciones darle a uno para que el escudo funcione en el sistema monocromo. Al abrir el archivo para redactar el encargo resulto que **la version ya esta dentro**: de sus nueve trazados, cinco llevan color propio —dos blancos, verde, rojo y el amarillo del escudo— y cuatro heredan el negro, que son el caballo, las letras «S F» y el contorno. El problema es que el escudo es una superficie rellena y no un hueco: al teñir todo de un color se traga al caballo, y queda el **79 % del lienzo** como tinta solida. Quitando las cinco rutas de color queda una silueta legible, comprobada a los tres tamaños reales de la app (24, 36 y 48 px) y junto a Mercedes.

**Decision: no se cambia.** El usuario eligio Ferrari en color despues de ver los prototipos y no hay defecto que arreglar. Queda anotado que la puerta esta abierta y no cuesta nada, por si algun dia se prefiere que los once vayan en silueta.

### 2026-08-26 (48) — La hora que faltaba, y el sabado mudo ✅

El usuario pidio que la ficha de carrera ensenara la hora de salida. Consultados dos agentes: salieron **cinco cosas distintas**, y la mas valiosa no era la pedida.

**El sabado, la clasificacion no decia nada.** Carrera, sprint y practicas ya ensenaban hora y cuenta atras mientras la sesion estaba pendiente; la clasificacion pintaba un «Sin Datos de Clasificacion» sin hora ni cuenta atras. No existia `estadoQuali` en todo el archivo — cero apariciones. O sea que el sabado por la tarde, justo cuando se mira, la pestana estaba muda. Se tapa copiando el patron del sprint.

**La hora en la cabecera, con una trampa medida.** La fecha va en UTC porque es un dia de calendario; la hora va en el reloj de quien mira porque la pregunta es «¿a que hora la veo?». Las dos se contradicen cuando el instante local cae en otro dia: **Australia sale a las 04:00Z del domingo, que en Lima son las 23:00 del sabado**. Escribir «8 de marzo · 23:00» haria llegar un dia tarde. Por eso la hora lleva el dia delante **solo cuando no coincide** — pasa en **5 de 352** carreras, y una es Australia todos los anos.

**La fecha salia dos veces**, en la cabecera y otra vez mil pixeles mas abajo bajo un encabezado que dice «Informacion del Circuito», donde no es informacion del circuito. Se quita la de abajo.

**El horario del fin de semana**, una fila por sesion con su dia y su hora, la proxima marcada y las pasadas atenuadas. Va **abajo** en una carrera ya corrida —ahi es archivo, no consulta, y arriba empujaba el podio fuera de la primera pantalla— y **arriba y entero** en una que aun no se ha corrido, donde no compite con nada y es el motivo de la visita.

**Una correccion propia, y es la parte importante.** Se dijo que la API tenia los horarios **desde 2010**. Es falso: la comprobacion miraba si existia el campo `FirstPractice`, no si traia hora dentro. Medido temporada por temporada, **la fuente empieza a dar horas en 2022** —antes solo publica el dia—, asi que el techo real es **5 de 17 temporadas**, no 17. El agente de producto lo habia predicho exactamente («la cobertura pasa de 3/17 a 5/17») y se le corrigio sin motivo.

Ese error creaba un peligro real: las doce temporadas viejas **si tienen fechas de sesion**, guardadas a medianoche UTC, asi que el bloque habria pintado un horario con **«00:00» en todas las filas** — que no es un hueco, es un dato falso. Se filtra por hora distinta de medianoche, y la senal esta comprobada: **cero** sesiones de 2022 en adelante caen en 00:00:00Z, y el reparto sale limpio en 237 fines de semana solo con fecha y 115 con horas reales.

**El sembrado, con cambio de metodo a mitad.** `seed:season` re-siembra resultados, clasificaciones y sprints —unas sesenta peticiones por temporada para actualizar un dato que llega en la primera— e iba por seis carreras en un cuarto de hora. Se paro y se escribio `scripts/seed/horarios.ts`, que pide solo el calendario: **14 peticiones en vez de ~900**. Integridad comprobada contra la foto previa: 352 carreras, 7.175 resultados, 7.152 clasificaciones, 550 sprints, 84 pilotos, 25 equipos, 55 circuitos — **identicos**.

**Piezas nuevas**: `src/components/results/HoraDeSalida.tsx`, `HorarioDelFinDeSemana.tsx`, `scripts/seed/horarios.ts`, `tests/horario-fin-de-semana.test.ts`.

**Verificacion**: lint 0 · tipos 0 · **262 unitarias** · **87 de navegador**, tres nuevas —la clasificacion pendiente dice la hora, el horario sale en 2026 y no en 2018, y el filtro de medianoche—, con la del filtro comprobada quitandolo a proposito. Recorrido en el navegador en zona de Lima: cabecera con hora, clasificacion pendiente con cuenta atras, horario de cinco filas con la proxima marcada, y ningun error de hidratacion.

### 2026-08-26 (47) — La carrera se fechaba un dia antes en Lima ✅

Salio persiguiendo un error de consola en produccion (React #418, hidratacion) tras el despliegue del podio. El sintoma llevaba a un fallo mayor: **la ficha de carrera enseñaba una fecha distinta segun la zona horaria de quien mirara**.

**El dato explica todo.** `Race.date` **no es un instante, es una fecha de calendario**: las **352** carreras de la base lo guardan a medianoche UTC, y la hora real de salida va aparte en `Race.time`. Es lo que manda Jolpica —`date` y `time` por separado— y Prisma lo materializa como un `DateTime` a las 00:00Z.

Formatearlo sin fijar la zona lo reinterpreta como un momento del tiempo. En Lima, cinco horas por detras, medianoche UTC del dia 8 son las siete de la tarde del 7: **el Gran Premio de Australia salia fechado el 7 de marzo**. Y de paso rompia la hidratacion, porque el servidor va en UTC y el navegador no — React descartaba el HTML del servidor y volvia a pintar en el cliente.

**Se descartaron las otras dos salidas con motivo.** «Hora del circuito» da el mismo resultado que UTC en este dato pero exigiria guardar la zona de 77 circuitos, que la base no tiene. «La zona de quien mira» es lo que habia, y es el fallo.

**Fecha y hora son cosas distintas y se tratan distinto**, que era el matiz que faltaba:

| | Como | Por que |
|---|---|---|
| **Fecha** de la carrera | UTC | Es un dia de calendario, no un instante |
| **Hora** de salida | Zona del navegador | «¿A que hora la veo?» solo tiene sentido en tu reloj |

El caso dificil ya estaba resuelto en el proyecto: `RaceCountdown` pinta primero en UTC —igual que el servidor— y cambia a la zona del navegador en un efecto, que es el unico orden que no desajusta la hidratacion. Y `formatBirthDate` ya fijaba UTC con un comentario explicando esto mismo. La regla existia; no se habia aplicado a las fechas de carrera.

**Correccion de una cifra propia**: dije cinco sitios y eran **tres**. El primer recuento miraba linea a linea y `results/page.tsx` ya llevaba `timeZone: 'UTC'`, solo que en otra linea. Los tres reales: calendario y las dos fechas de la ficha de carrera. Los de `results` se unificaron igualmente para que el formato viva en un sitio.

**Piezas**: `src/lib/fechas.ts` con `fechaDeCarrera` y `fechaDeCarreraCorta`, y `tests/fechas.test.ts`. La prueba que importa no comprueba la funcion sino **el repositorio entero**: recorre `src/**` buscando cualquier formateo de fecha sin `timeZone`, con una sola excepcion declarada —`RaceCountdown`, que la recibe como parametro a proposito—. Comprobado que sabe fallar reintroduciendo el defecto: senala archivo y linea.

**Verificacion**: lint 0 · tipos 0 · **258 unitarias** · **85 de navegador** · misma fecha en UTC, Lima, Melbourne y Tokio, y **cero errores de hidratacion** con el service worker al mando, que era donde saltaba.

### 2026-08-25 (46) — El podio sube arriba, y la parrilla gana cara y bandera ✅

Empezo con una pregunta del usuario: por que en clasificacion y resultados se ven las iniciales y no las fotos ni las banderas. Medido: **clasificacion y pilotos ya las tenian** —23 fotos y 16 banderas— y lo que se veia con iniciales eran las temporadas historicas, porque de 84 pilotos en la base solo 29 tienen foto. **El hueco real estaba en la ficha de carrera: cero imagenes en las cuatro tablas.**

**La palanca no era la foto, era el estado.** Se pintaba `result.status` tal cual: en ingles y sin abreviar. «Collision damage», dieciseis caracteres, en el hueco mas estrecho de la pantalla — medido con la tipografia real a 358 px, al apellido le quedaban **99 px** cuando «Hulkenberg» necesita 89, y con «van der Garde» ya truncaba antes de anadir nada. Abreviar a **DNF / DNS / DSQ** libera **88 px**, y es lo que paga todo lo demas. Los **78 estados** de la base quedan traducidos para el detalle, y de paso las **28 nacionalidades**.

**La foto no cabe en la fila, y no por poco.** Con 28 px, el apellido baja a 59 px y trunca hasta al ganador; y a ese tamano **la cara mide unos 11 px**, porque el original es 206x206 con el rostro en un 40 % del encuadre. Se puso el prototipo con una fila real —Verstappen ganando en Barein 2024— para verlo. Va al **detalle que se despliega**, donde hay 324 px y solo una fila abierta a la vez: ahi una foto es una foto, no veinte. La bandera si cabe en la fila: 16 px y 603 B, y solo hay 16 distintas.

**El podio, arriba.** El ganador salia **tres veces**: tarjeta, fila 1 y un bloque «Podio» que llegaba a 2.042 px del principio, o sea resumiendo aquello por lo que acababas de pasar. Ahora va antes de la tabla y con la forma del podio real —segundo, ganador mas alto, tercero—, y el bloque duplicado desaparece de carrera y de clasificacion. Elegido por el usuario entre tres formas, sobre prototipo.

**La plata y el bronce existian y no se veian.** Los tres tokens estaban desde el principio, pero en la tabla el 2.º y el 3.º compartian el acento de la marca. Van al dorsal con **borde del metal, no solo relleno**: la plata *es* gris, y un relleno gris al 20 % sobre tarjeta gris da **ΔE 8,8** contra el dorsal del cuarto en oscuro y 7,8 en claro, por debajo del umbral al que se distinguen dos rellenos pequenos. El borde contrasta 8,7:1.

**El numero pegado a la foto no es decoracion.** En tema claro el anillo de oro y el de bronce dan **ΔE 1,2 en deuteranopia** —el umbral de percepcion esta en 2,3—, es decir el mismo color para cerca del 6 % de los hombres. En oscuro no pasa (21,6). El anillo refuerza; el numero es el dato, y quitarlo incumpliria la 1.4.1.

**Clasificacion tiene poleman, no podio**: el sabado solo se reparte un puesto y el 2.º y el 3.º de la Q3 no reciben nada. Foto con anillo de oro, bandera, gentilicio y el mejor tiempo.

**Dos defectos preexistentes, encontrados midiendo:**

- **Todas las fotos de piloto eran cuadradas**, en toda la app, clasificacion incluida. El contenedor de `OptimizedImage` llevaba `rounded-full` **sin `overflow-hidden`**, asi que el recorte no se aplicaba nunca y la imagen se desbordaba sobre lo de abajo. Costaba verlo porque el fondo transparente disimulaba el borde recto.
- **Siete pilotos y dos circuitos** —Sochi y Corea— pedian una bandera que devolvia 400 y se veia rota en el calendario y en la ficha de circuito. `CountryFlag` solo se protege de que falte el *mapeo*, no el *archivo*, y el guion saca los codigos de la base sin que nadie lo hubiera vuelto a ejecutar. Ahora estan las **48**, con una prueba que falla si vuelve a faltar alguna — comprobada borrando `ru.svg`.

**Piezas nuevas**: `src/lib/estado-resultado.ts`, `src/lib/medallas.ts`, `src/components/results/` (podio, ficha de piloto y poleman), y una prop `encabezado` en `PriorityRows` para la banda que no cabe en un par etiqueta/valor.

**Verificacion**: lint 0 · tipos 0 · **253 unitarias** · **85 de navegador**, dos de ellas nuevas —que el podio sale una sola vez y antes de la tabla, y que ningun estado en ingles llega a la fila—. Comprobado en los dos temas a 390 px, sin desbordamiento horizontal ni imagenes rotas.

### 2026-08-25 (45) — Los coches de las escuderias ✅

El usuario aporto los once coches de 2026 y pidio integrarlos. Primera decision tomada con la norma nueva: **consultar la skill de UI/UX y varios agentes antes de proponer nada**.

**Dos cosas se hicieron antes de ensenar nada, porque no eran decision:**

1. **Normalizar el encuadre.** Los archivos venian con el mismo lienzo pero con **entre un 21 % y un 32 % de aire** alrededor del coche. Puestos en fila, unos se dibujaban visiblemente mas pequenos que otros — y eso no se lee como variedad sino como error. `scripts/images/cars.ts` recorta cada uno a su caja real y lo remonta sobre un lienzo identico, con **las ruedas apoyadas siempre en la misma linea**.
2. **Convertir.** De **3.162 KB de PNG a 966 KB** servibles, en dos anchos y dos formatos. Cada coche pasa de 284 KB a **21 KB**.

**Y una decision tecnica que el agente de rendimiento fundamento midiendo: no usar `next/image`.** Su cache vive dentro de la imagen de Docker y EasyPanel la reconstruye en cada despliegue, asi que el primer visitante tras cada subida pagaria las once conversiones en la CPU del VPS. Ademas Next codifica AVIF con esfuerzo 3 — mas peso por mas trabajo del servidor. Se convierten una vez, a mano, cuando cambie la parrilla: la misma decision que ya se tomo con los trazados y los logos.

**Donde van, y por que ahi:**

- **Ficha del equipo**: banda a todo el ancho, por encima de la cabecera. Los tres agentes coincidieron en que es la unica pantalla donde alguien se pregunta como es el coche de un equipo. Y aviso util: la columna de 200 px de la cabecera habria dejado el coche en **58 px de alto** — a 3,47:1 no cabe ahi. Medido despues del cambio: las estadisticas pasan de estar a mas de 900 px a estar a **502 px**, dentro de la primera pantalla.
- **Rejilla de equipos**: banda a sangre arriba, con el logo debajo. Elegido por el usuario entre tres formas. A sangre y no dentro del `p-6`, porque el lienzo ya trae su propio aire y sumar los dos dibujaria el coche diminuto.
- **En ningun otro sitio.** Los tres coincidieron: la fila de la clasificacion no admite una banda de 3,47:1 sin recortar, y **recortar un coche de F1 lo destruye** — se distingue de otro por el morro y el aleron trasero, la zona central es casi identica en los once. Recortado deja de informar y pasa a ser textura.

**Detalles que vinieron de los informes**: `<picture>` con AVIF y respaldo WebP porque AVIF con transparencia no esta en todos los navegadores; hueco reservado con `aspect-ratio` para que once bandas en diferido no sean once saltos de maquetacion; `alt=""` porque el nombre esta escrito al lado; `eager` solo en la ficha, donde el coche es lo primero que se ve; y cache **inmutable** para `/images/cars/` —el ano va en el nombre, asi que un archivo nunca cambia— con rama propia en el service worker, que evitaba once peticiones condicionales por visita.

**Y una consecuencia**: la caja cuadrada de 192 px del logo en la ficha se convertia en un segundo bloque enorme diciendo lo mismo. El logo baja a tamano en linea junto al nombre, que es su papel — acelerar el reconocimiento, no identificar.

**Verificacion**: lint 0 · 240 unitarias · 83 de navegador · comprobado en los dos temas: 11 coches en la rejilla y la ficha con el coche a 380 px de ancho.

### 2026-08-25 (44) — Ferrari entra con su escudo, y el sistema se hace verdadero ✅

Los once equipos de 2026 tienen ya su logo. Y la forma de llegar merece quedar escrita, porque la decision se tomo mal dos veces antes de tomarse bien.

**El error de partida fue mio.** Al ver que diez funcionaban y uno no, lo presente como un 91 % de acierto. El usuario lo rechazo, con razon: *«no estas teniendo en consideracion el peso que tiene Ferrari en la formula, es literalmente la escuderia con mas prestigio»*. No es uno de once intercambiables — es la unica marca **figurativa** de la parrilla (los otros diez son logotipos tipograficos: «McLaren», «Williams», «Cadillac» son el nombre escrito) y la mas reconocible del deporte.

**Se consulto con tres agentes** —accesibilidad, sistema de diseno y producto— usando la skill de UI/UX que pidio el usuario, y el resultado fue mas util por lo que descarto que por lo que propuso:

- **Ninguna opcion incumple WCAG**: los logotipos estan exentos del requisito de contraste y el nombre del equipo va escrito al lado. Esto no era una decision de accesibilidad.
- **La opcion de la «pastilla clara en tema oscuro» quedo invalidada por dos frentes a la vez**: daria ~18:1, mas brillante que el propio texto principal (16,5:1), y ademas **no arregla el tema claro**, donde el blanco de Cadillac y Alpine ya desaparece hoy.
- **La opcion de «todo en color con respaldo de texto» se midio**: en tema oscuro quedarian **4 logos reales y 7 nombres escritos**. No es autenticidad, es una lista a medio cargar.
- **La guia de la propia skill condena lo que haciamos**: *«Correct Brand Logos — avoid recoloring unofficially»* y *«color-dark-mode: dark mode uses tonal variants, not inverted colors»*.

**Y una acusacion que resulto cierta.** El comentario del componente decia que el monocromo se justifica porque «la identidad ya la lleva su barra de color». Comprobado: **esa barra no existia en tres de las cuatro pantallas** con logo — rejilla de equipos, ficha de equipo y favoritos. La coartada era falsa. Ahora la barra esta en todas, con el mismo patron de la clasificacion general, y el monocromo pasa de excusa a regla.

**La solucion, elegida por el usuario sobre mockup**: silueta para los diez logotipos, **color de verdad para el escudo**. Una sola excepcion, declarada en `logoVaEnColor` con el criterio para anadir otra. Y medida: el escudo se lee bien sobre el fondo oscuro —23 % de su tinta por debajo de 3:1— y mal sobre el claro, asi que lleva respaldo oscuro **solo en tema claro**, que es ademas la version que publican las guias de marca para fondos claros.

**De paso, un defecto de accesibilidad**: `alt="Logo de Mercedes"` junto al nombre escrito hacia que un lector de pantalla dijera «Mercedes» hasta tres veces seguidas. Ahora es `alt=""`: es decoracion y se anuncia como tal.

**Verificacion**: lint 0 · 234 unitarias · 79 de navegador · comprobado en la pantalla de equipos en los dos temas: **11 logos y 0 equipos con iniciales**.

### 2026-08-25 (43) — Aston Martin entra; Ferrari, explicado con una imagen ✅

El usuario aporto Aston Martin y cambio el archivo de Ferrari. Los dos revisados como siempre —sin contenido ejecutable— y, sobre todo, **mirados como los pinta la app** antes de instalarlos.

**Aston Martin funciona perfecto** y entra: son ya **diez logos de once** en la parrilla de 2026.

**Ferrari sigue sin poder ser una silueta**, con el tercer archivo distinto. La causa, dicha de una vez y en claro: **el caballo esta pintado de negro SOBRE el escudo amarillo**, no recortado de el. La app tine todos los logos de un solo color para que sean legibles en los dos temas, y al hacerlo caballo y escudo pasan a ser el mismo color: el caballo desaparece dentro del escudo.

Se le enseno al usuario en una imagen —el archivo a la izquierda, el resultado a la derecha— porque explicarlo con palabras no habia funcionado dos veces. Y con lo que si serviria al lado: un escudo con el caballo **recortado en transparente**, o un logo de solo el caballo. En una busqueda, «Ferrari prancing horse silhouette SVG» o «Ferrari logo one color».

**Verificacion**: lint 0 · 230 unitarias · 76 de navegador · comprobado en la pantalla de equipos: **10 logos pintados y 1 equipo con iniciales**.

### 2026-08-25 (42) — El trazado del circuito, a pantalla completa ✅

Lo pidio el usuario como «zoom al pasar el cursor» y se eligio sobre mockup entre tres formas. Gano la de pantalla completa, y la razon de peso no fue estetica: **en un telefono no existe pasar el cursor**, y el telefono es donde mas se mira esta app. Una respuesta atada al hover no habria ocurrido nunca ahi. El mockup lo decia arriba del todo y las tres opciones respondian tambien al toque, para poder compararlas con el dedo.

Va sobre `<dialog>` con `showModal()`, como la hoja inferior y por lo mismo: trae de fabrica el foco atrapado dentro, `Escape`, el foco devuelto al boton que lo abrio y lo de detras inerte. Escribir eso a mano es escribirlo mal. Y el trazado es un **boton**, no una imagen suelta, asi que se llega con el teclado y se abre con Enter.

**Dos veces hubo que medir para no dar por bueno un a medias:**

1. La primera version ampliaba de 112 a **234 px** — el doble escaso, que no justifica abrir nada. La causa era `next/image`: obliga a declarar una proporcion fija y no deja escalar. Estos SVG son vectoriales y el optimizador ni los procesa, asi que una etiqueta normal —igual que los logos de equipo, y por el mismo motivo— deja que cada circuito traiga la suya.
2. Aun asi se quedaba en **300 px con 1.280 de pantalla**: un `<dialog>` se encoge hasta su contenido, asi que el `w-full` de la imagen se mordia la cola. Con un ancho explicito, el resultado final es **3,1x en el telefono y 5x en escritorio**.

Entra creciendo desde su tamano de la tarjeta, no apareciendo de golpe, para que se entienda que es la misma cosa vista de cerca. Solo al entrar, como la hoja: animar el cierre obliga a esperar y una capa que tarda en irse se siente rota. Con «reducir movimiento», nada.

**Verificacion**: lint 0 · 230 unitarias · 76 de navegador · medido en los dos temas y en las dos anchuras.

### 2026-08-25 (41) — El calendario lleva a los resultados ✅

Lo pidio el usuario y tenia razon: teniendo los resultados guardados, mirar el calendario y no poder ir a ellos era pedirle a la gente que volviera a buscar el mismo Gran Premio en otra pantalla.

Cada tarjeta lleva ahora a su ficha, con el mismo patron que la lista de circuitos: **un solo enlace, el del titulo, estirado sobre la tarjeta entera** con `after:inset-0`. Asi el objetivo tactil es la tarjeta —no un renglon de texto— sin anidar controles, que es el defecto que la auditoria de accesibilidad senalo en su dia. El enlace a Wikipedia se queda por encima con su propia capa, comprobado.

**Se enlazan todas, tambien las que no se han corrido**: desde el 2026-08-22 esa ficha cuenta cuanto falta y ensena la parrilla provisional, asi que ya no lleva a una pantalla vacia.

**Dos cosas de las pruebas que costaron mas que el cambio**, y las dos por medir en vez de comportarse:

1. Pulsar con coordenadas del raton fallaba **solo en la tanda completa**. La pagina se desplaza sola hasta la proxima carrera —eso hace `IrALaProximaCarrera`— y con la maquina cargada ese desplazamiento cae ENTRE medir la tarjeta y pulsar: las coordenadas quedan viejas. `locator.click` vuelve a resolver la posicion y espera a que el elemento deje de moverse.
2. `waitForURL` espera al evento `load` por defecto, y esa ficha va llena de imagenes. Se espera a `commit`: lo que se comprueba es que el clic navega, no que terminen de bajar las fotos.

**Verificacion**: lint 0 · 230 unitarias · 73 de navegador · comprobado contra el servidor: 23 carreras enlazadas, pulsar la tarjeta lleva a `/results/2026/1` y el enlace externo sigue apuntando a Wikipedia.

### 2026-08-25 (40) — Nueve logos de equipo, y el que no sobrevive a ser una silueta ✅

El usuario aporto once SVG de equipos. Antes de copiar nada se comprobo que ninguno lleva contenido ejecutable —vienen de fuera y esto es cadena de suministro— y se **miraron como los pinta la app de verdad**, que es la unica forma de saber si sirven: la app los tine de negro sobre claro y de blanco sobre oscuro, asi que el color del archivo no se usa y **solo cuenta la forma**.

Nueve entran perfectos y son la familia de 2026 con los patrocinadores actuales: Alpine, Audi, **Cadillac**, Haas, McLaren, Mercedes, **Red Bull**, **RB** y **Williams** —este ultimo ademas en SVG, que salda la deuda del `.webp`—. Los cuatro en negrita son nuevos; el resto sustituye a versiones anteriores.

**Ferrari no sirve, y el motivo es interesante**: el caballo es un hueco de color dentro del escudo, no una forma recortada. Al aplanar a monocromo se rellena todo y sale **un cuadrado negro**; la version «scuderia» sale como **un escudo negro**. Mirarlo antes de instalarlo ahorro poner en produccion un borron. Queda como decision a la vista, junto con Aston Martin, que no venia en la carpeta.

**Verificacion**: lint 0 · 230 unitarias · 71 de navegador · comprobado en la pantalla de equipos en los dos temas: **9 logos pintados y 2 equipos con iniciales**, que es exactamente lo esperado.

### 2026-08-25 (39) — Esperar a que la red se calme no era la espera correcta ✅

El CI quedó en rojo por una sola prueba, y no por un defecto: la de márgenes esperaba a `networkidle` antes de medir y **esa espera no llega a cumplirse nunca** en la lista de pilotos dentro del CI —agotó los cuarenta y cinco segundos—, porque con las fotos la red no se queda quieta.

La espera correcta no es «que pare la red» sino **«que el ancho deje de cambiar»**. Ahora se sondea hasta que el número se estabiliza, que es exactamente lo que la prueba vigila: el ancho final, no el de un fotograma intermedio. Termina en cuanto asienta, así que además es más rápida.

**De dónde venía todo esto**: la prueba dio 400 px una vez y 390 las tres siguientes. Una imagen aún sin dimensionar ocupa lo que quiera durante un instante, y medir en ese momento es medir otro documento. Comprobado que la portada mide 390 sobre 390: no había desbordamiento ninguno.

**Y una lección de método que costó media hora**: el límite de navegación estaba en 20 s en local y 45 s en CI. Con seis procesos a la vez, la portada tampoco dispara `load` en veinte segundos, así que el listón bajo **inventaba fallos que no existían donde importa** — y los presentaba como si la página se desbordara. Mismo límite en los dos sitios.

**Verificación**: lint 0 · 71 de navegador en local y **71 de 71 bajo la restricción del CI** (una sola conexión a la base), cero inestables.

### 2026-08-24 (38) — El CI rojo del domingo, y el aviso push que no llego a nadie ✅

El usuario reporto un aviso de fallo de CI un domingo, sin estar trabajando. No era CI: era **«Refresh after each session»**, el tic horario, y falla solo una vez en todo el dia — **el de las 16:24 UTC, el primero tras la bandera a cuadros**. El de las 17:19 sembro la carrera sin novedad.

**La causa probable, y el hueco que la deja pasar**: `fetchJolpica` reintentaba si le limitaban las peticiones (429), pero **un 5xx reventaba al primer intento**, y una caida de red ni se reintentaba. Diez minutos despues de una carrera, media aficion pide los resultados a la vez. Ahora se reintentan las tres cosas con espera creciente —5, 10, 20 s— y, cuando la fuente no responde tras cuatro intentos, el guion **se va en silencio con codigo 0**: la razon de ser del tic horario es volver a intentarlo dentro de una hora, no pintar el repositorio de rojo y avisar al usuario un domingo por la manana.

**No se pudo leer el registro** —GitHub lo sirve solo con credenciales—, asi que ademas se arreglo eso: los dos sembradores escriben ahora `::warning::` y `::error::`, que salen en el resumen de la ejecucion **y se leen por API sin autenticacion**. La proxima vez el motivo estara a la vista sin tener que deducirlo.

**Y el aviso push del domingo: se envio a cero telefonos.** Hay **cero suscripciones guardadas** en la base, y la carrera quedo marcada como avisada igualmente. Desde fuera parecia que los avisos funcionaban: el flujo en verde y ni una palabra. Ahora, si no hay a quien avisar, se dice con un `::warning::`, y tambien si habia suscripciones y no se entrego ninguna.

La cadena completa esta bien montada —claves VAPID, service worker, envio, marca idempotente—; lo que falta es que alguien se suscriba. El boton vive **solo en `/favorites`**, y hace falta tener la app instalada en la pantalla de inicio.

**De paso**: la prueba de desborde de `/drivers` fallo una vez dando 400 px y las tres siguientes 390. Media antes de que la pagina asentara —una imagen aun sin dimensionar ocupa lo que quiera durante un instante—; ahora espera a que la red se calme, porque lo que vigila es el ancho final y no el de un fotograma intermedio.

**Verificacion**: lint 0 · 230 unitarias · 71 de navegador bajo la restriccion del CI (una sola conexion), cero inestables.

**Pendiente del usuario**: entrar a **Favoritos** desde la app instalada y activar los avisos. Sin eso, el domingo que viene volvera a enviarse a nadie — con la diferencia de que ahora el flujo lo dira.

### 2026-08-24 (37) — La ficha de piloto: de 1,3 s a 30 ms, y una caché que creía funcionar ✅

El último pendiente de rendimiento. Y empezó desmintiendo al propio documento: **el `<Suspense>` ya estaba puesto** desde el 19 de agosto —otra viñeta rancia— y funcionaba: el primer byte llegaba en 70 ms. Lo que seguía mal era la espera, no el arranque.

**Medido antes de tocar nada**, contra la base de producción: la ficha tardaba **1,8–2,0 s** en completarse, y por dentro eran **tres viajes encadenados** —estadísticas, luego el equipo de la última temporada, luego los datos de ese equipo—, ninguno cacheado. Dos arreglos: el año de la última temporada se pregunta en paralelo con las estadísticas, y todo el bloque se guarda una hora, porque esto es historia. Lo que hizo Alonso en 2011 no va a cambiar.

**Y entonces la medición dijo que faltaba algo.** Con el bloque cacheado la página seguía tardando 1,34 s, siempre lo mismo. Instrumentando por dentro salió el reparto: `getDriverPerformance` **1 ms**, y `getDriverFicha` **1.320 ms aunque estuviera cacheada**.

**No se estaba cacheando, y fallaba en silencio.** La caché de Next guarda serializando a JSON, y `Result.milliseconds` es un `BigInt`, que `JSON.stringify` no sabe convertir. Cada petición lanzaba un `Do not know how to serialize a BigInt` que moría como rechazo no capturado: no rompía la página, así que no se veía en ningún sitio, y la consulta se repetía entera. Es exactamente el tipo de fallo que una suite verde no encuentra.

El arreglo es enumerar los campos con `select` en vez de `include`: deja fuera el `BigInt` y de paso no trae columnas que la ficha no enseña. Son los siete que se pintan.

| | Antes | Después |
|---|---|---|
| Primer byte | 70 ms | 30 ms |
| Página completa (en caliente) | **1.340 ms** | **30 ms** |
| Rechazos no capturados por visita | 1 | 0 |

**Y se barrió la app entera** buscando el mismo fallo escondido —trece pantallas, dos visitas cada una—: **cero rechazos no capturados**. Ninguna otra caché toca ese campo.

**Verificación**: lint 0 · 230 unitarias · 71 de navegador · medición antes/después contra la base de producción.

**Nota medida para más adelante**: quedan páginas sin cachear que se notan —portada 3,2 s, clasificación 2,8 s, ficha de carrera 2,2 s, medidas desde esta máquina, que está al doble de distancia de la base que el servidor—. No se tocan aquí porque algunas enseñan cosas que cambian sin parar (la cuenta atrás de la portada) y merecen decidirse una a una.

### 2026-08-24 (36) — Quién manda en cada parte del circuito ✅

La pareja del delta, y la que lo hace legible para quien no se sepa el trazado de memoria. El delta dice **cuánto** se gana y se pierde a lo largo de la vuelta; esto dice **dónde**, sobre el asfalto: el circuito partido en veinticinco tramos, cada uno del color de quien menos tardó en pasarlo.

**Veinticinco tramos** sale de partir un circuito normal en trozos de doscientos metros, que es la escala de una curva con su frenada y su salida. Con muchos más el mapa se vuelve confeti —las dos trazas se cruzan decenas de veces por curva—; con muchos menos, un tramo mezcla dos curvas donde mandaron pilotos distintos y el color miente por promedio.

**Se reparte tiempo, no velocidad media.** Dos pilotos pueden llevar la misma media en un tramo y llegar con dos décimas de diferencia si uno frenó más tarde. Y por debajo de cinco milésimas el tramo se declara empatado: esa diferencia está por debajo de lo que distingue la cronometría entre dos trazadas, y pintar un dueño ahí le quitaría credibilidad al mapa entero.

**Comprobado contra Zandvoort**: la suma de las diferencias por tramo da **exactamente −0,455 s**, la diferencia real entre los dos cronos. Y de ahí sale el dato que el mapa cuenta y ninguna tabla diría: **Verstappen es más rápido en 14 de los 25 tramos y aun así pierde la vuelta**, porque los de Norris son mucho más gordos. El componente lo dice con esas palabras cuando ocurre, para evitar la lectura equivocada de contar colores.

**Las tres cosas comparten cursor**: pasar el dedo por el asfalto mueve el señalado del delta y el de las trazas de velocidad, y al revés. Tres gráficos, una sola lectura.

**Del servicio**: la comparación ahora devuelve también la rotación del circuito. Sin ella el mapa sale tumbado respecto a como todo el mundo lo ha visto siempre y cuesta reconocerlo. Es el primer cambio del servicio que se despliega **solo**, por el disparador que se montó hoy.

**Un detalle de método**: la prueba de navegador del señalado falló dos veces por el propio dato de prueba, no por el componente. El mapa busca el punto del trazado más cercano al dedo y solo responde dentro de cuarenta píxeles —a propósito, para que mover el ratón por una esquina vacía no haga saltar el señalado—, y el cuadrado de prueba tenía cinco puntos, así que solo las esquinas eran señalables. Con telemetría de verdad hay quinientos. La prueba ahora genera cuarenta puntos y barre el lienzo buscando el asfalto en vez de adivinar dónde cae.

**Verificación**: lint 0 · 230 unitarias · 71 de navegador · 51 de pytest · comprobado con datos reales de Zandvoort en los dos temas, cero errores de consola · tanda completa bajo la restricción del CI (una sola conexión): 71 de 71, cero inestables.

### 2026-08-24 (35) — Dónde se gana y se pierde una vuelta ✅

El gráfico que faltaba, y el que de verdad hacía falta. Las trazas de velocidad superpuestas dicen quién va más rápido en cada curva, pero no responden a lo que uno se pregunta mirándolas: **de dónde salen las cuatro décimas**. Casi nunca están donde parece — suelen acumularse en tres frenadas y devolverse en una recta.

**Elegido sobre mockup**, como manda la regla: tres formas dibujadas con datos reales de la clasificación de Zandvoort, y el usuario eligió el área bicolor sin dudar. El hueco entre la curva y el cero lleva el color de quien va delante ahí: la superficie transmite **cuánto**, el signo **quién**.

**Dos cosas salieron al construirlo, y ninguna se veía desde fuera:**

1. **El `delta_time` del servicio estaba mal desde siempre.** Devolvía `-1:59.545` para una diferencia real de 0,455 s, porque `divmod(-0.455, 60)` es `(-1.0, 59.545)`. Los tiempos de vuelta son siempre positivos, así que el fallo llevaba meses escondido esperando a que alguien restara dos. Arreglado con cuatro pruebas.

2. **El delta hay que calcularlo por fracción de vuelta, no por metro absoluto.** La primera versión daba −0,385 s donde el crono decía −0,455. Las dos trazas no recorren la misma distancia —4.238 y 4.244 metros, por trazada y muestreo— y cortar por la más corta perdía los últimos seis metros, que a esa velocidad son justo esas siete centésimas. Normalizando cada vuelta a la suya, **el delta final cuadra exactamente con la diferencia de los cronos**. Un gráfico que no cuadra con el crono no se cree, con razón.

**El señalado es compartido**, y es lo que convierte dos gráficos en una sola lectura: pasar el dedo por el delta mueve el cursor de las trazas de velocidad al mismo metro. Comprobado en navegador — el delta marca 2.349 m y las trazas señalan 2.352. Va en un estado **aparte** del de la vuelta suelta: se puede tener cargada la telemetría de un piloto en la vuelta 12 y una comparación de las vueltas rápidas de otros dos, y compartir cursor señalaría puntos de vueltas que no tienen nada que ver. Es el mismo cuidado que ya tenía el mapa con `mismoPiloto`.

**Detalles que no se ven pero cuentan**: dos compañeros de equipo comparten color, y entonces las dos áreas serían la misma y el gráfico dejaría de decir quién manda — cuando pasa, el segundo se separa hasta distinguirse. El mejor momento del primer piloto va señalado con un punto, porque es lo que se busca en cuanto se entiende el gráfico y encontrarlo a ojo en cuatrocientos puntos es incómodo. Y la tabla alternativa da una fila cada quinientos metros, no cuatrocientas: existe para poder seguir la historia, no para volcar el vector.

**Verificación**: lint 0 · 218 unitarias · 68 de navegador · 51 de pytest · comprobado contra los datos reales de Zandvoort en los dos temas, cero errores de consola.

**Y una consecuencia de crecer**: con 68 pruebas en vez de 51, el CI tumbó una que antes pasaba —la ficha del Red Bull Ring, agotando el minuto entero en `page.goto`—. La causa no era la prueba: `goto` espera por defecto al evento `load`, que no llega hasta que han cargado **todas las imágenes**, y esa ficha lleva banderas, fotos y el trazado. Ahora navegar tiene su propio límite, separado del de la prueba, y esa ficha carga sin esperar a las imágenes, que no es lo que comprueba. Verificado reproduciendo la restricción del CI en local —una sola conexión a la base—: 68 de 68, cero inestables, 8,5 minutos.

### 2026-08-24 (34) — La prueba de desborde, en las catorce pantallas — y lo que encontró ✅

La prueba de que la app no se sale a lo ancho existía solo para la portada, porque fue ahí donde se vio el defecto. Pero el defecto no era de la portada: era de una rejilla cuyos hijos no encogían por debajo de su contenido, y ese patrón está en media app. Ahora hay una prueba por pantalla, catorce en total.

**Encontró un defecto real a la primera**: `/standings` empujaba el documento a **905 px en una ventana de 390**. La causa es sutil y merece quedar escrita — la alternativa accesible del gráfico del campeonato es una `<table className="sr-only">`, y **`overflow: hidden` no se aplica a un elemento `display: table`**. Esa clase depende justo de ese recorte, así que la tabla se dibujaba a su ancho real fuera de la pantalla. Se veía como una barra de desplazamiento horizontal en toda la página sin nada visible que la justificara. Había dos tablas con el mismo fallo: la del campeonato y la de estrategia de neumáticos.

El arreglo es envolverlas en un `<div className="sr-only">`, que sí recorta. Comprobado que sigue siendo accesible: la tabla se anuncia con su nombre y sus cinco filas, mide 873 px dentro de un contenedor recortado, y el documento se queda en 390.

**Verificación**: lint 0 · 204 unitarias · 65 de navegador (14 nuevas).

### 2026-08-24 (33) — La política de contenido, con nonce: el informe de seguridad queda cerrado ✅

Lo último que quedaba abierto. La cabecera solo decía `frame-ancestors 'none'` —no me metas en un marco, y nada más—: sin `script-src`, un script inyectado se ejecutaría sin obstáculo y podría mandar lo que quisiera a donde quisiera. No tapa un agujero abierto, porque la auditoría buscó XSS y no encontró ninguno: es la red que decide qué pasa **si algún día lo hay**.

**Con nonce y no con lista de dominios**, porque `script-src 'self'` no sirve de nada frente a un XSS: el script inyectado vive en la propia página, así que ya *es* «self». Lo único que distingue un script nuestro de uno metido por un atacante es un número que solo el servidor conoce y que cambia en cada petición. El nonce nace en el middleware —el único sitio que puede ponerlo a la vez en la cabecera de la respuesta y en el HTML— y viaja al layout como cabecera de la petición.

**Comprobado en un navegador de verdad, con los tres vectores reales:**

| Ataque | Resultado |
|---|---|
| `<img onerror=…>` metido por el marcado | bloqueado |
| `<script src="https://…">` por el marcado | bloqueado |
| `<base href>` desviando las rutas relativas | bloqueado |
| `fetch()` a un host ajeno | bloqueado |

Y cero violaciones recorriendo las diez pantallas más el cambio de tema.

**Un aviso para quien pruebe esto en el futuro**: el primer intento pareció fallar —«el script inyectado sí se ejecuta»—, y era un artefacto de la prueba: `page.evaluate` inyecta por el depurador, que **no pasa por la política**. Crear un `<script>` así «funciona» y no demuestra nada. Hay que probarlo a través del marcado, que es como llega un XSS de verdad. Las tres pruebas de navegador nuevas lo hacen así, con el porqué escrito al lado.

**`style-src` admite `'unsafe-inline'` a propósito**, y conviene que conste: React escribe los `style={{…}}` como atributos, Tailwind inyecta su hoja y framer-motion cambia transformaciones en cada fotograma. Ponerles nonce exigiría reescribir media interfaz para protegerse de una inyección de CSS que, con `script-src` cerrado, tiene alcance muy corto.

**De paso**: la prueba del calendario fallaba una de cada dos veces en tanda completa. La marca de «la carrera que toca» la pinta el navegador tras hidratar —depende de qué hora es ahora, y eso el servidor no lo sabe—, y con la máquina cargada eso pasa de los cinco segundos por defecto.

**Verificación**: lint 0 · 204 unitarias · 51 de navegador · los tres vectores comprobados contra el build de producción.

**Con esto, el informe de seguridad del 2026-08-24 queda cerrado entero.**

### 2026-08-24 (32) — Una petición pesada ya no deja al servicio sin atender a nadie ✅

El último hallazgo de la auditoría con arreglo pendiente. Las rutas del servicio estaban declaradas `async def` pero llamaban a `session.load()` dentro, es decir, **en el propio bucle de eventos**: descargar una sesión entera —36 segundos medidos la primera vez— dejaba al servicio incapaz de responder a nada más, ni siquiera a la comprobación de salud. Con un solo proceso y sin límite de peticiones, unas veinte peticiones a sesiones distintas eran doce minutos de telemetría caída a coste cero para quien las lanzara.

**Medido antes y después**, sondeando la salud cada 300 ms mientras corría una carga pesada:

| | Primer sondeo | Segundo |
|---|---|---|
| Antes | **agotó los 8 s sin respuesta** | 1,41 s |
| Después | **2 ms** | 2 ms |

La carga se va a un hilo, y el semáforo la mantiene en **una cada vez** a propósito: FastF1 no promete ser seguro entre hilos y su caché es un SQLite compartido. Lo que se gana no es paralelismo, es que el servicio siga vivo mientras tanto — la salud responde y lo que ya está en caché se sirve al instante.

**Y el veredicto «no hay datos» se recuerda cinco minutos.** El camino de error no cacheaba nada, así que pedir una sesión sin correr costaba 3,5 s **cada vez**: repetirlo salía gratis a quien lo pedía y caro a nosotros. Cinco minutos es poco para molestar un sábado por la mañana, cuando los datos están a punto de llegar, y bastante para que insistir no sirva de nada.

Cinco pruebas nuevas sin red, con la parte que descarga sustituida por una función lenta de mentira: que el bucle siga latiendo durante una carga, que dos cargas no se solapen, y que un veredicto conocido no se reintente.

**Verificación**: 46 de pytest · medición antes/después contra el servicio real.

**Con esto se cierra el informe de seguridad** salvo la CSP con `script-src`, que es defensa a futuro y no un agujero actual.

### 2026-08-24 (31) — Límite de peticiones: la raíz de casi todo lo que encontró la auditoría ✅

Casi todos los hallazgos del informe eran explotables por la misma razón: **nada impedía repetirlos**. Una petición barata que cuesta cara del otro lado solo hace daño en bucle. Esto lo corta en `src/middleware.ts`, y va ahí y no en cada ruta para que una ruta nueva quede cubierta el día que se crea.

**Cubo de fichas, no ventana fija.** Una ventana de «60 por minuto» deja pasar 120 seguidas a caballo de dos ventanas, que es justo la ráfaga que hace daño. El cubo gotea de forma continua: quien navega despacio no nota que existe —comprobado con 200 peticiones a ritmo humano, cero cortes— y quien va en bucle se queda seco.

**Tres presupuestos, porque las rutas no cuestan igual**: telemetría 20/min (cada fallo de caché descarga una sesión entera y bloquea el único proceso del servicio), escritura 5/hora (`/api/push` es la única ruta pública que escribe, y cada dirección distinta crea una fila), y el resto de la API 60/min. `/api/health` queda exenta: la sondean el CI y EasyPanel sin parar.

**Dos defectos encontrados al probarlo contra el servidor de verdad, no en la teoría:**

1. **Todas las rutas de `/api/` daban 500, incluida la exenta.** No era el limitador: desde que existe `middleware.ts`, Next compila también una variante *edge* de `instrumentation.ts`, y ahí `node:fs` no existe. El import estaba arriba del archivo, así que el módulo entero fallaba al evaluarse. Ahora se importa dentro de `register()`, después de comprobar el entorno.
2. **El cubo iba por dirección, no por dirección y clase de ruta.** Agotar la telemetría dejaba a la misma persona sin poder abrir la lista de pilotos, y las capacidades de una clase pisaban las de la otra. La clave lleva ahora la clase delante.

Ninguno de los dos se veía en las pruebas unitarias: los dos salieron de lanzar peticiones contra el build de producción.

**Verificación**: contra el servidor real, 30 seguidas a telemetría → 8 pasan y 22 dan `429` con `Retry-After`; 6 a `/api/push` → 3 y corta; `/api/health` 15 de 15 en 200; las páginas sin limitar; y agotada la telemetría, `/api/drivers` sigue respondiendo 200. lint 0 · 192 unitarias · 48 de navegador.

**Nota para cuando haya más de un contenedor**: el estado vive en memoria del proceso. Con uno solo la cuenta es exacta; con varios, cada uno llevaría la suya y el límite real sería el múltiplo.

### 2026-08-24 (30) — Auditoría de seguridad: cuatro frentes, y un agujero que anulaba el aislamiento del servicio ✅

A petición del usuario, cuatro auditorías en paralelo —inyección y datos, secretos y configuración, superficie y abuso, y cliente/PWA— cada una con la instrucción de no especular y de construir el escenario de explotación o bajar la severidad.

**Dato que cambia el modelo de amenaza: el repositorio es público.** Comprobado con la API de GitHub. Condiciona los dos hallazgos de arriba.

**ALTO — La web era un proxy hacia el servicio interno.** Los segmentos de la URL se interpolaban tal cual, y Next decodifica `%2F`, `%3F` y `%23` dentro de un segmento dinámico. Resultado, comprobado en producción y encontrado por dos auditorías por separado:

    GET /api/laps/2100/..%2F..%2F..%2Fhealth%23/R
    → {"status":"healthy","cache_enabled":true,"cache_dir":"./cache/fastf1"}

Esa es la respuesta del **servicio**, no la de la web. El servicio se dejó sin dominio a propósito —para no exponer a internet algo sin límite de peticiones— y ese aislamiento estaba anulado desde dentro. De paso, `../../..` borraba los segmentos de año y sesión, saltándose sus validaciones. Arreglado en `src/services/fastf1/segmentos.ts`, la única puerta por la que se sale hacia el servicio: trece construcciones de URL, siete rutas, y validar en cada una era olvidarse en la siguiente. Con 17 pruebas.

**ALTO — El respaldo mensual iba a publicar las claves de las suscripciones push.** `respaldo.yml` sube el volcado completo como artefacto de un repositorio **público**, y `push_subscriptions` guarda por cada dispositivo su dirección única y dos secretos criptográficos. El volcado vivo (2026-08-20) es anterior a esa tabla, así que **no hay fuga**: la exposición era inminente, con fecha —el cron del **1 de septiembre**—. Ahora se excluyen sus datos conservando la estructura, y el propio flujo **comprueba con `pg_restore --list` que la exclusión funcionó** y falla si no: un renombrado de tabla la dejaría sin efecto en silencio, y eso solo se vería con los secretos ya publicados.

**ALTO — `/api/push` aceptaba cualquier dirección.** Es la única ruta pública que escribe en la base y solo comprobaba que los campos existieran. Eso permitía tres cosas: convertir el aviso del domingo en peticiones nuestras contra la red interna del VPS (con las respuestas 404/410 borrando la fila, es decir, un oráculo de puertos vivos), llenar la tabla sin tope, y guardar filas de megabytes. Ahora solo se aceptan los cuatro servidores de push reales, con la comparación hecha por sufijo con punto —`endsWith` a secas dejaría pasar `fcm.googleapis.com.atacante.net`—, y las claves acotadas. La comprobación se repite en `avisarATodos()`, porque las filas guardadas antes de esto siguen en la tabla y ahí es donde se dispara la petición.

**Menores, arreglados de paso**: `notificationclick` anclado a nuestro origen (`new URL(x, base)` ignora la base si `x` es absoluta: una `url` ajena en el aviso abría esa página con nuestro icono); tres rutas devolvían `error.message` de Prisma al cliente —la consulta entera, con nombres de modelos y campos— por un `parseInt` sin comprobar NaN; `limit` y `offset` acotados; `poweredByHeader: false`; y las imágenes se sirven con `sandbox`, porque los 79 SVG vienen de GitHub y Wikimedia y la CSP estricta solo cubría `/_next/image`, no la ruta estática.

**Lo que salió bien, que también es información**: cero SQL injection —los cinco usos de SQL crudo son plantillas parametrizadas, y no hay un solo `$queryRawUnsafe`—; RLS en las once tablas, incluida la de push; ningún secreto en el bundle ni en el historial de git; la clave VAPID privada separada en su propio módulo que ningún componente importa; el `Dockerfile` rechazando los build args de EasyPanel a propósito para no cocer la contraseña en las capas; CORS del servicio restringido a un único origen y fallando cerrado; `/docs` y `/openapi.json` efectivamente apagados en producción; el optimizador de imágenes sin `remotePatterns`, que evita el proxy abierto; y ningún XSS ni redirección abierta en todo el cliente.

**Verificación**: los cuatro vectores comprobados cortados contra el build de producción (travesía con año válido, query inyectada, piloto inyectado y destino de push interno: los cuatro 400) y una petición legítima intacta. lint 0 · 176 unitarias · 48 de navegador.

**Queda abierto y anotado**: ~~no hay límite de peticiones~~ → hecho el mismo día (bitácora 31). ~~y en el servicio `session.load()` bloquea el único worker~~ → hecho el mismo día (bitácora 32). ~~la CSP trae únicamente `frame-ancestors`~~ → hecho el mismo día (bitácora 33). **No queda nada abierto del informe.**

### 2026-08-24 (29) — El agrupado a su sitio, la huella de cada despliegue, y una prueba que dependía del domingo ✅

Primera sesión tras el fin de semana. Antes de nada, la comprobación grande: **el sistema entero funcionó solo** — sprint, clasificación y carrera del GP de Países Bajos sembrados automáticamente (22 filas cada uno, ganó Norris), y el aviso push enviado el domingo a las 12:22 hora del usuario.

**El agrupado por piloto pasa al servicio.** La sesión de casa lo resolvió desde el navegador —pedir 2.000 vueltas y reducirlas en el teléfono— porque no podía desplegar el servicio, y lo dejó anotado. Ahora `/fastest` devuelve **la mejor vuelta de cada piloto**, una por cabeza y ordenadas: `limit` cuenta pilotos, no vueltas. La clave de caché cambia a `_v2` para que producción no sirva respuestas viejas sin agrupar. El apaño del navegador se queda como red de seguridad: es idempotente.

**Cada arranque deja huella, a petición del usuario.** No había forma de mirar la consola del panel y saber si un Deploy entró de verdad o se estaba leyendo un contenedor de hace días. Ahora ambos lados escriben al arrancar fecha y hora en UTC y en hora de Lima: el servicio con su ciclo de vida (`ApexData Telemetry v1.0.0 desplegado y arrancado: …`) y la web con `src/instrumentation.ts`, que además dice el build (`[ApexData] Desplegado y arrancado: … · build …`).

**Una prueba rota por el resultado del domingo.** La dispersión de tiempos estuvo verde hasta que el GP de Países Bajos sembró un podio distinto: la tabla resume los dos pilotos de los selectores, que abren con los dos primeros de la última carrera con datos — y el segundo dejó de ser uno de los del fixture. La prueba dependía de producción sin saberlo; ahora elige VER y NOR a mano.

**Verificación**: lint 0 · 162 unitarias · 48 de navegador · 41 de pytest · huellas de arranque comprobadas en ambos lados · agrupado verificado contra la PL1 real (22 filas, 22 pilotos, cero repetidos, Antonelli 1:12.949 primero).

**Pendiente del usuario**: pulsar Deploy del servicio para estrenar el agrupado y la huella (el Deploy que corrió hoy temprano era de código sin cambios, no estrenó nada).

### 2026-08-23 (28) — El calendario abría por marzo, y un recuadro vacío al lado de la carrera ✅

Tres cosas pedidas por el usuario sobre la app ya desplegada.

**El calendario abría por la ronda 1.** En agosto, eso es un gran premio de marzo que terminó hace medio año, y había que arrastrar la temporada entera para llegar a lo único que se suele venir a mirar. Ahora abre por el que viene y lo señala con el mismo realce que el día de hoy — aterrizar a mitad de una lista sin que nada explique por qué es peor que haber tenido que arrastrar.

Cuál es «el que viene» se decide **en el navegador**: la página se sirve cacheada, y una respuesta guardada en marzo seguiría señalando la ronda 1 en agosto. Es el mismo motivo por el que la tira de sesiones reparte sus estados después de montar. Una carrera cuenta como en curso durante todo su día, porque `date` trae la fecha y no siempre la hora buena. Medido: señala el 23 de agosto —el gran premio de mañana—, lo deja a 276 px del borde en una ventana de 844, y en una temporada terminada no toca nada y la página abre por su título.

**El recuadro vacío al lado de CARRERA.** Los dos formatos de fin de semana dan cinco sesiones, y cinco en una rejilla de dos, tres o seis columnas siempre deja un hueco suelto al final. Ahora la última ocupa dos huecos: la cuenta sale exacta en los tres anchos, y de paso la carrera —que es el acto principal— gana el doble de presencia. Medido en 390 px: la fila de la carrera mide 356 de los 356 px de la lista y empieza donde empieza ella, sin arrastre horizontal.

**Las diferencias en clasificación.** Cada piloto lleva ahora a cuánto quedó del que tiene delante, tanto en CLASI. como en CLASI. SPRINT, y en la tabla de escritorio como columna propia.

**Solo dentro del mismo tramo, y esa es la parte que importa.** El tiempo que se enseña de cada uno es su mejor vuelta, y esa vuelta viene de un tramo distinto según hasta dónde llegó: Q3 los diez primeros, Q2 los cinco siguientes, Q1 el resto. Restar a través de esa frontera da un número que no significa nada, y puede salir **negativo**, porque un piloto puede rodar en Q3 más lento que su propia vuelta de Q2. Así que el primero de cada tramo no lleva diferencia: no hay nadie con quien compararlo. Es un recorte deliberado, no un olvido.

**Dos errores propios, que es lo que evita repetirlos.**

El primero: puse la diferencia en `text-muted-foreground/70` y quedaba en **3,52** de contraste en tema claro. Para texto de 10 px el listón es 4,5, así que no pasaba. Sin el `/70` sube a **7,38 en claro y 7,03 en oscuro**. No se vio mirando una captura: se vio midiendo el color contra el fondo compuesto.

El segundo, dos veces la misma trampa. La revisión de código encontró que una prueba mía era **vacua**: comprobaba `border-primary` con un regex, y toda tarjeta futura ya lleva `hover:border-primary`, así que pasaba aunque no se marcara nada. Se corrigió comparando clases enteras. Y al escribir la prueba de cambio de temporada caí en lo mismo por otro camino: usaba `goto`, que recarga el documento, así que el componente montaba de nuevo y el fallo que buscaba no podía aparecer. Ahora cambia la temporada **con el selector**, como en la app.

**Y un hallazgo de la revisión que no se sostuvo.** Decía que el efecto no se repetiría al cambiar de temporada, por ser la misma ruta. Se comprobó contra un build hecho a propósito con el fallo: las marcas se actualizaban bien igualmente —2024 sin marca, vuelta a 2026 marcada—, porque hoy el componente sí vuelve a montarse. El cambio se dejó de todos modos, atando el efecto a la temporada: eso depende de cómo Next reconcilia un segmento cuando cambian sus `searchParams`, y no es algo que este componente deba dar por bueno. Pero no se apunta como arreglo de un fallo que no se pudo reproducir.

**Verificación**: lint 0 · 162 unitarias (5 nuevas) · build igual al CI, sin base de datos · 48 de navegador (4 nuevas) · contraste medido en los dos temas · `buildId` del servidor comparado con el de disco antes de medir.

### 2026-08-22 (27) — Veinte vueltas no son veintidós pilotos, y el gesto de volver ✅

Dos cosas que el usuario vio en la app ya desplegada.

**En PL1 salían pilotos repetidos y faltaban otros.** No era la pestaña: es que `/fastest?limit=20` **no agrupa por piloto**. Ordena todas las vueltas de la sesión por tiempo y corta las veinte primeras, así que quien está en forma ocupa varios puestos. Medido contra producción en la PL1 de Zandvoort: esas veinte vueltas eran de **diez** pilotos —Piastri tres veces, Leclerc otras tres— y faltaban doce. La pestaña dice «la vuelta más rápida de cada piloto», así que estaba enseñando otra cosa.

Arreglado del lado web, que es el único que se puede desplegar hoy: se piden todas las vueltas de la sesión y `mejorVueltaPorPiloto` se queda con una por piloto, comparando en milisegundos y no por el orden de llegada —fiarse de que la lista venga ordenada ata el código a un detalle del servicio, y «59.900» contra «1:12.949» tampoco se compara como texto—. Ahora salen los 22.

**Lo que cuesta, dicho claro**: traer la sesión entera son **601 vueltas y 150 KB** medidos, sin comprimir, para pintar 22 filas. Funciona y es inmediato desde la caché del servicio (0,15 s), pero el sitio correcto para agrupar es el servicio. **Queda como pendiente** (necesita *Deploy* manual): cuando agrupe él, esta misma petición devolverá 22 filas y aquí no habrá que tocar nada, porque reducir una lista ya reducida no cambia nada. El panel «Vueltas Más Rápidas» de `/analysis` tiene el mismo comportamiento, pero ahí el título promete literalmente las vueltas más rápidas, así que se deja como está.

**El parpadeo al retroceder con el gesto: quedaba una segunda causa.** La entrada (22) quitó el `router.refresh()` que disparaba el worker, y aun así seguía. La que faltaba: **iOS ya anima el retroceso** —arrastra la pantalla anterior desde el borde— y encima corría el fundido de `PageTransition`. Por eso solo pasaba con el gesto y no con los botones de la app: ahí el fundido es la única animación, y es la que se diseñó.

**Y el arreglo obvio no bastaba.** Marcar la página que entra para que no se funda dejaba el problema a medias, porque la página que **se va** conserva las props de su último render, y ese render fue antes del `popstate`. Medido: con la entrada ya marcada, la opacidad seguía bajando a **0,005**. La salida va ahora por `custom` de `AnimatePresence`, que se relee en el momento de retirar el elemento — que es justo para lo que existe.

**Dos trampas del método, anotadas porque volverán.** La primera: la tanda de navegador dio **21 fallos en pruebas sin relación entre sí**, y no era el código — había quedado vivo un `next start` de antes que `reuseExistingServer` reutiliza, sirviendo chunks que ya no existían (`MIME type 'text/plain'`). No basta con reconstruir: hay que **matar el servidor** de la tanda anterior. La segunda: la primera versión de la prueba del retroceso llegaba a la segunda página con un `goto`, que es una carga de documento entera, así que al volver no había `popstate` que medir y la prueba pasaba por el motivo equivocado. Ahora llega por un enlace, como en la app.

La prueba mide las dos direcciones con la misma sonda y no contra un número elegido a dedo: hacia delante la opacidad baja de 0,5 —el fundido de siempre sigue ahí— y hacia atrás se queda por encima de 0,9.

**Verificación**: lint 0 · 157 unitarias (4 nuevas) · build sin base · 44 de navegador (1 nueva), con el servidor reiniciado.

### 2026-08-22 (26) — Las pestañas que escondían un dato que ya teníamos ✅

Tres cosas reportadas por el usuario, y la primera es la de fondo.

**Las pestañas CLASI. SPRINT y PL1/PL2/PL3 seguían enseñando un cartel.** Decía —con razón— que Jolpica no publica esas sesiones y que sus tiempos están en FastF1. Lo que había dejado de ser cierto es la conclusión: los dos endpoints llevan días respondiendo en producción, así que el cartel había pasado de explicar una ausencia a **esconder un dato que ya teníamos**. Ahora esas cuatro pestañas piden los tiempos a la cronometría y los pintan: la clasificación al sprint puesto a puesto, con el tramo (SQ1/SQ2/SQ3) escrito en cada fila —sin él el último parece un error de ordenación, porque el orden no es por tiempo— y su aviso de provisional; las prácticas, la vuelta más rápida de cada piloto con su compuesto y la advertencia de que una práctica **no es un resultado**.

Se piden desde el navegador, no en el servidor, por la misma razón que la parrilla reconstruida: la primera consulta de una sesión descarga la sesión entera y puede tardar cerca de un minuto. El cartel sobrevive en un solo caso, el único en el que no se puede saber nada: temporada vieja, sin hora de sesión y sin carrera corrida.

**Los enlaces de la portada ya no se van a Análisis.** «Práctica 1» y «Clasif. sprint» llevaban a `/analysis`, que era lo correcto mientras la ficha solo sabía enseñar el cartel. Con la ficha cableada, el desvío sobraba: las seis sesiones de la tira entran ahora a su pestaña del fin de semana. El enlace profundo de Análisis sigue existiendo y su prueba también, comprobado por sí mismo en vez de a través de la portada.

**Y la animación de apertura, que de tanto arreglarla ya no sonaba nunca.** El guardia de ayer latía cada quince segundos *también con la app escondida*, y leía una ventana de un minuto. Resultado: cerrar la app y volver a abrirla enseguida —lo más normal del mundo— dejaba una marca fresca escrita en segundo plano y la apertura de verdad se contaba como recarga. El latido tiene que medir «esta página está delante ahora mismo», así que ahora solo late con `visibilityState === 'visible'`, cada cinco segundos, y la ventana baja a diez. Una recarga para estrenar versión ocurre en un par de segundos; diez le sobran.

**Cómo se verificó, y qué no se pudo verificar desde casa.** Las tres pruebas de navegador nuevas **simulan** `/api/clasificacion/**` y `/api/laps/**`, como las de telemetría: el CI no tiene `FASTF1_SERVICE_URL`. Y esta máquina tampoco —el servicio vive sin dominio dentro de la red del VPS—, así que el camino sin simular solo se pudo comprobar en su degradación: sin servicio, las dos pestañas acaban en el aviso amable con su enlace a Análisis, sin un error de JavaScript. Que la pestaña enseñe los 22 puestos de verdad se comprueba en producción.

**Verificación**: lint 0 · 153 unitarias · build sin base · 43 de navegador (3 nuevas), reconstruyendo antes de correrlas. Y en producción, con navegador de verdad tras el relevo: la pestaña CLASI. SPRINT enseña **los 22 puestos** (Russell 1:11.567, SQ3) con su aviso de provisional y sin un error de JavaScript, y el enlace «Práctica 1» de la portada abre su pestaña con los tiempos en vez del cartel.

**Un pendiente que ya no lo era.** Se venía anotando que el 404 honesto y la clasificación oficial con vueltas anuladas —entrada (23)— seguían sin desplegar, a la espera de pulsar *Deploy* a mano el lunes. Medido en producción: `GET /api/laps/2026/20/FP1/fastest` (una ronda futura) responde **404**, no 500, y `/api/clasificacion/2026/12/SQ` trae `rebuilt: false`. Las dos cosas están vivas: el Deploy del servicio de hoy se las llevó por delante. **No hace falta el Deploy del lunes.** Vale como recordatorio de medir antes de dar por pendiente lo que quizá ya se hizo.

### 2026-08-22 (25) — La animación de apertura sonaba dos veces: era la app actualizándose ✅

El usuario reportó que la app abre bien, se queda unos tres segundos en la portada y **vuelve a enseñar la animación de apertura**, como si se hubiera abierto otra vez. Y que los arreglos del día «seguían sin verse» en su teléfono.

Las dos cosas son el mismo fenómeno, y ninguna es un fallo del despliegue: para abrir al instante, la PWA enseña primero **la copia guardada** (la versión anterior) y se pone al día por detrás. Cuando hay versión nueva en el servidor, la app se **recarga sola** unos segundos después para estrenarla — y esa recarga volvía a disparar la animación de apertura encima de la portada ya pintada. Con cinco despliegues en un día, el usuario lo vio una y otra vez; los «arreglos que no se veían» eran la primera apertura sirviendo la copia vieja, antes de esa recarga.

El arreglo: la página apunta cada quince segundos que sigue viva (`localStorage`), y un guion en crudo al principio del `body` —App Router ignora un `<head>` escrito a mano, se comprobó— lee esa marca en la carga siguiente: si es de hace menos de un minuto, esto no es una apertura sino la app recargándose, se marca `data-reapertura` en el documento y una regla CSS esconde la capa **antes del primer pintado** (desde React llegaría tarde y se vería un fogonazo). La animación queda solo para las aperturas de verdad.

Con prueba de navegador: recarga con marca fresca → sin animación; apertura con marca vieja → con animación. Una lección de esa prueba: falló dos veces contra una compilación vieja — el servidor de pruebas reutiliza `.next` y no se había reconstruido tras tocar el layout.

**Verificación**: lint 0 · 153 unitarias · 40 de navegador · build limpio.

### 2026-08-22 (24) — El CI falló, y la causa era la conexión única, no el código ✅

Dos pruebas de navegador fallaron en CI sin que lo que vigilan estuviera roto. La causa se encontró reproduciendo la restricción exacta del CI en local: allí la base admite **una sola conexión** (`connection_limit=1`, así viene la URL del secreto) y con dos navegadores pidiendo a la vez la conexión se agota — Prisma espera diez segundos, se rinde, y la página se pinta **vacía**: «Timed out fetching a new connection from the connection pool». La prueba no encuentra el botón que busca y falla por eso, no por el margen o la pestaña que vigila.

Medido con la restricción reproducida (`connection_limit=1`, `CI=1`): con dos procesos, dos o tres inestables por tanda y a veces un fallo (~5–7 min); con **uno**, treinta y nueve de treinta y nueve a la primera (5,0 min). No cuesta tiempo porque los dos procesos tampoco avanzaban en paralelo de verdad: se encolaban en la misma conexión.

Cambios: un solo proceso en CI; **reintento con traza** en CI (el `trace: 'on-first-retry'` estaba configurado desde el principio pero sin reintentos, así que esa traza no se había generado nunca); las aserciones esperan quince segundos en CI en vez de cinco; y tres pruebas endurecidas para que esperen el contenido antes de medirlo. También el reporter de GitHub, que publica cada fallo como anotación legible por API sin credenciales — hoy hubo que reproducir el fallo a ciegas porque el log del job las pide.

**Verificación**: la tanda completa con la restricción del CI reproducida en local, tres veces: la última, 39/39 a la primera.

### 2026-08-22 (23) — Dos cosas que dijeron los registros del servicio ✅

El usuario pegó los registros del servicio recién desplegado. Dijeron dos cosas que no se veían desde fuera.

**«Cannot calculate qualifying results: missing information about deleted laps».** FastF1 avisaba de que él mismo sabe calcular la clasificación, pero le faltaban los **mensajes de dirección de carrera** —que es donde viven las vueltas anuladas—, porque la sesión se cargaba con `messages=False`. Con ellos cargados devuelve el orden oficial con los tiempos de cada tramo, y en esta sesión hubo **1 vuelta anulada**. El orden coincidía esta vez, pero una vuelta borrada por límites de pista podría haber ordenado mal la parrilla. Ahora se usa el cálculo de FastF1 (`from_results`) y el reparto por tramos propio queda como respaldo; la respuesta dice cuál de los dos se usó (`rebuilt`).

**Dos 500 que no eran errores.** `GET /api/laps/2026/12/S/fastest` y `/Q/fastest` respondían 500 con un `DataNotLoadedError`. La causa: esas sesiones **aún no se habían corrido**. FastF1 no falla al pedirlas —carga todo en blanco y termina «for 0 drivers»— y la primera línea que toca las vueltas revienta. Decir «error del servidor» era mentir: no se había roto nada, no era la hora. Ahora hay un ayudante único (`app/utils/loading.py`) que carga cualquier sesión y devuelve **404 con la frase honesta**, y ese 404 viaja intacto hasta la pantalla (`SesionSinDatosError`) en vez de convertirse en un 500 por el camino. Comprobado: la pantalla de análisis dice «La sesión S de 2026 ronda 12 todavía no tiene datos. La cronometría aparece cuando la sesión se corre.»

Salió a la luz por el cambio del día anterior: al meter el fin de semana en curso en el selector de telemetría, elegir el sábado un viernes pasó a ser algo normal de hacer.

**De paso**: la prueba de la ficha de circuito fallaba una de cada dos veces en tanda completa y pasaba aislada — `waitForURL` vuelve en cuanto cambia la dirección, pero el contenido llega después y con el servidor atendiendo a todas las demás los cinco segundos por defecto se quedaban cortos.

**Verificación**: lint 0 · 153 unitarias · 39 de navegador · 41 de pytest · build sin base de datos · las tres rutas comprobadas contra el servicio real.

### 2026-08-22 (22) — La parrilla del sprint, los enlaces que no llevaban a nada, y el parpadeo al retroceder ✅

Tres cosas reportadas desde el teléfono, con una corrección de por medio.

**La pestaña del sprint no enseñaba la parrilla, y debía.** Lo acordado era que una sesión sin correr enseñara la parrilla en vez de un hueco. Para la carrera funcionaba —sale de la clasificación, que está en la base—, pero para el sprint no: **al sprint lo ordena la clasificación al sprint, y esa sesión Jolpica no la publica nunca**. Ergast tampoco la tuvo. Así que el sábado por la mañana la pestaña decía solo «el sprint aún no se ha corrido» con la parrilla decidida desde el viernes.

**Corrección de lo que dije el 21**: afirmé que pedirle `SQ` al servicio exigía tocarlo y volver a desplegarlo. Es falso. `f1_service.get_session` le pasa el código a FastF1 tal cual —nunca validó nada— y FastF1 conoce `SQ` desde siempre: la restricción vivía entera en `SessionType` y en los siete `validSessions` de nuestras rutas. Comprobado contra la sesión real del viernes: 22 pilotos, 254 vueltas, 3 tramos.

Lo que sí hacía falta era **ordenar**, y ordenar no es «por mejor vuelta»: una clasificación va por tramos, y quien cae en SQ1 va detrás de quien llegó a SQ2 aunque su vuelta fuera mejor. FastF1 separa los tramos él mismo (`split_qualifying_sessions`), así que no se reimplementa: el nuevo endpoint `/api/sessions/{año}/{gp}/{sesión}/classification` solo hace el reparto por tramos, que es la parte que puede equivocarse y por eso vive en `app/utils/classification.py` con nueve pruebas sin red. Quien no marcó tiempo sale el último sin tiempo en vez de desaparecer: quien mira cuenta 22 coches.

Verificado contra el GP de Países Bajos: RUS 1:11.567, NOR 1:11.608, LEC 1:11.622… hasta ALO 22.º, con su tramo y su escudería.

**Los enlaces de práctica y clasificación al sprint no llevaban a ninguna parte.** Iban a `/analysis` pelado, y esa pantalla abría con el último Gran Premio **con resultados** ya elegido — el de Hungría. Dos causas: el enlace no llevaba datos, y la lista de sesiones de telemetría pedía `results: { some: {} }`, así que dejaba fuera justo el fin de semana en curso. Ahora el corte es «ya ha empezado algo» —la carrera o la primera sesión—, y el enlace viaja con Gran Premio y sesión (`/analysis?anio=2026&ronda=12&sesion=SQ`).

**El parpadeo al retroceder con el gesto de iOS.** El worker avisaba de «contenido fresco» en **toda** navegación servida desde caché, y de ese aviso cuelga un `router.refresh()`. Retroceder repintaba la página entera sin que hubiera cambiado nada. Medido contra producción: dos peticiones seguidas a portada, análisis y ficha de carrera devuelven un HTML idéntico byte a byte —116.803, 84.214 y 116.989 bytes—, así que ahora se comparan los cuerpos y solo se avisa cuando de verdad cambió algo.

**Verificación**: lint 0 · 153 unitarias · 39 de navegador · 37 de pytest · build sin base de datos.

### 2026-08-21 (21) — Avisos de fin de carrera: el Sprint 5 queda cerrado ✅

La última pieza que faltaba del plan. Quien quiera se suscribe desde Favoritos y recibe un aviso al terminar cada Gran Premio, con quién ganó; al tocarlo se abre esa carrera. Lo manda **el cron semanal** justo después de sembrar, que es cuando el resultado entra en la base — la web no envía nada, así que en EasyPanel no hubo que tocar nada y el único secreto nuevo (`VAPID_PRIVATE_KEY`) vive en GitHub.

**El ensayo destapó un desastre silencioso antes de mandar nada.** Las 400 carreras de la base están sin avisar, así que la primera ejecución habría contado la última, la siguiente la anterior, y semana a semana habría ido enviando resultados de 2010 como si fueran de ayer. Ahora solo avisa de carreras de **los últimos ocho días** —ocho y no siete porque el cron corre los lunes y una carrera del domingo tiene que caber aunque el reloj vaya justo—, y la marca `notifiedAt` hace que repetir el cron no repita el aviso.

**Qué se pudo verificar sin un teléfono, que es más de lo que parecía:**

- La petición sale **firmada con VAPID y cifrada en `aes128gcm`**, comprobado pidiendo a `web-push` la petición ya construida: 210 bytes cifrados para 105 de texto, y el nombre del ganador no aparece a la vista.
- Una dirección muerta **se borra sola**: apuntando una suscripción a una URL propia que responde 404, el envío devolvió `caducados: 1` y la fila desapareció. Sin eso, cada envío arrastraría para siempre a quien desinstaló la app.
- Las rutas aguantan **alta repetida y baja repetida** sin error, que es lo que pasa de verdad cuando alguien reactiva los avisos.
- **El código del propio service worker se ejecuta en las pruebas**, con un `self` de mentira: enseña título, cuerpo y etiqueta, cae al aviso genérico si el contenido llega ilegible, y al tocarlo reutiliza la ventana abierta en vez de abrir una segunda. Esto no se puede comprobar en un navegador automatizado: se entrega el push por CDP y llega, pero un Chromium sin escritorio no tiene dónde enseñar la notificación y `getNotifications()` vuelve vacío.

**Lo que solo se comprueba en el iPhone**: recibirlo. En iOS el push únicamente funciona con la app instalada, y el control lo explica —con las instrucciones de Compartir → Añadir a pantalla de inicio— en vez de dejar un botón que no haría nada. Lo mismo con el permiso denegado: el navegador no vuelve a preguntar, así que se dice dónde cambiarlo en lugar de insistir.

La tabla nace con **RLS activado** como las demás, y aquí importa más que en las tablas de F1: esas son datos públicos, una dirección de push es de alguien.

### 2026-08-21 (20b) — Dos comprobaciones que cierran pendientes sin escribir código ⚪

**El `williams.webp` no era un problema.** Estaba anotado como deuda por ser el único logo en mapa de bits entre SVG. Medido en las dos temáticas: se pinta igual que los demás —103×36, silueta monocroma— porque todos pasan por el mismo tratamiento, y a 1163×408 le sobra resolución once veces para ese hueco. Se cierra sin tocar nada.

**Las 5 vulnerabilidades «altas» no son alcanzables.** Vienen de `effect`, que entra por `@prisma/config` —la línea de comandos de Prisma, no el camino de consultas— y el aviso es sobre pérdida de contexto en fibras bajo **RPC concurrente**, algo que ni Prisma ni esta app ejecutan. Queda anotado: son reales como aviso y no como riesgo aquí, así que no justifican por sí solas la actualización mayor.

### 2026-08-20 (20) — La pantalla negra al abrir: medida y quitada ✅

**Lo que el usuario veía**: tres o cuatro segundos de negro al abrir la app instalada, luego un parpadeo, luego la animación del logo y por fin los datos. Y una comparación que dio en el clavo: Flashscore arranca enseñando ya su color de fondo, el logo en el centro y el contenido, sin huecos.

**El parpadeo eran dos marcas, no una.** iOS enseñaba su imagen de arranque con el logo **ya dibujado**; después venía el hueco; y al pintar el HTML, la pantalla de apertura **borraba ese logo y lo volvía a dibujar desde cero**. Arreglado dejando las imágenes de arranque **solo con el fondo**: el color es el mismo de principio a fin y la marca se dibuja una sola vez, ya dentro de la app. De paso se generan también en claro —solo había juego oscuro, así que en tema claro se pasaba de una pantalla negra a una app blanca—, las consultas llevan `orientation: portrait` como pide Apple, y con paleta de color las veintiséis pasan de 1,7 MB a 108 KB.

**Los segundos en negro eran el documento viajando por la red.** El service worker atendía las navegaciones con estrategia red-primero, así que no se podía pintar **nada** hasta que llegara el HTML. Medido con red lenta y el servidor en la misma máquina: **2.051 ms esperando el documento y 2.108 hasta el primer pintado**. Contra el VPS desde un teléfono, los tres o cuatro segundos que se veían.

Ahora las páginas se sirven **de la caché primero** y la red va por detrás; cuando llega la copia fresca, el worker avisa a la página y esta vuelve a pedir sus datos al servidor con `router.refresh()`, sin recargar ni perder el sitio. Medido igual, misma red lenta:

| | Antes | Ahora |
|---|---|---|
| Primer pintado | 2.108 ms | **64 ms** |
| Respuesta del documento | 2.051 ms | **3 ms** |
| Transferido | 116 KB | **0 bytes** |

También se precachea la portada al instalar, que es el `start_url`: sin eso, la primera apertura después de instalar seguía esperando a la red.

**La contrapartida, dicha en claro**: durante ese momento se ven los datos de la última visita. Para una app de resultados compensa —la alternativa era esperar en negro—, y el HTML viejo no puede quedarse pegado, porque el aviso de versión nueva ya existía y se dispara con el ciclo del propio worker.

**Un apunte de método.** Este hueco se había dejado fuera del cambio anterior como «decisión con contrapartida», pero el usuario ya había delegado la decisión al pedir lo que se recomendara: **la evaluación tocaba hacerla antes de implementar, no después**. Y sobre el iPhone 17: se comprobó que su geometría (402×874 a 3×) **sí estaba** cubierta, así que la culpa no era de la imagen de arranque sino de la red.

**Verificado**: 26 pruebas de navegador, 96 unitarias, y comprobado a mano que el worker avisa, que la página vuelve a pedir sus datos y que sin conexión se sigue viendo la pantalla de siempre.

### 2026-08-20 (19) — Un respaldo que se restaura solo para demostrar que sirve ✅

**El plan gratuito de Supabase no hace copias.** Hasta hoy, si algo se borraba no había de dónde recuperarlo — y no es teórico: esta misma sesión descubrió que a 2025 le faltaban dos carreras enteras sin que nadie lo hubiera notado.

Ahora, el día 1 de cada mes: `pg_dump` del esquema `public` en formato `custom`, guardado 90 días como artefacto. **973 KB** para los 21 MB que ocupa la base. Los esquemas internos de Supabase se quedan fuera porque esta app no los usa y solo añaden ruido al restaurar.

**Lo que lo convierte en respaldo y no en un archivo**: el mismo trabajo levanta un Postgres de usar y tirar, restaura el volcado allí y **compara las filas de cuatro tablas contra el origen**. Si no cuadran, falla el mes que toca y no el día que haga falta de verdad. El código de salida de `pg_restore` no vale como prueba —una base de Supabase trae extensiones que un Postgres limpio no tiene—, así que la prueba son las filas.

**Falló a la primera, y el fallo enseña algo.** `pg_dump: server version 17.6, pg_dump version 16.15`. Instalar `postgresql-client-17` no basta: sus binarios quedan en `/usr/lib/postgresql/17/bin` y el `pg_dump` del `PATH` es un envoltorio que seguía eligiendo el 16. Pero lo importante es **por qué no se cazó antes**: el paso de instalación terminaba con `pg_dump --version`, que imprimía «16.15» y pasaba en verde. **Imprimir no es comprobar.** Ahora hay un paso que falla si la versión no es la que hace falta.

**Y el workflow se ejecuta al cambiar su propio archivo**, porque verificar un respaldo no puede depender de que alguien se acuerde de pulsar un botón: la primera versión solo se descubrió rota al ejecutarla a mano.

De paso, `upload-artifact` v4 → v7 también en el CI: era deuda de mantenimiento y salía como aviso de Node 20 en cada ejecución.

### 2026-08-20 (18b) — Sin logo, el nombre del equipo hace de logo ✅

Diecisiete de los veinticinco equipos de la base no tienen archivo de logo, y la mayoría no lo tendrá nunca: son escuderías desaparecidas. De los once actuales faltan cinco —Ferrari, Red Bull, Aston Martin, RB y Cadillac— y tampoco es descuido: **sus marcas están registradas y no viven en Wikimedia con licencia libre**, que es de donde el script baja las demás. Buscarlas por internet no lo arregla; es una decisión sobre marcas, no una búsqueda.

Lo que había eran dos letras en verde oliva —«FE», «RE»— dentro de un recuadro: parecía un hueco. Ahora es el nombre del equipo en la tipografía de títulos con **su** color, derivado legible por tema, porque el color de marca crudo no vale como tinta. Se recorta la coletilla: lo que identifica es «Cadillac», no «Team».

Esto no sustituye a los archivos —cuando los haya, se dejan en `public/images/constructors/` y el seeder los recoge—, pero hace que su ausencia parezca una decisión y no un fallo. Y para las diecisiete escuderías históricas es la solución definitiva.

### 2026-08-20 (18) — Chip y Sheet: los dos primitivos que faltaban del S3 ✅

Con estos se cierra el entregable «primitivos UI (Card/Table/Chip/Sheet)» que el informe 3 marcó como parcial: Card existía, Table quedó cubierto por `PriorityRows` el 2026-08-19, y hoy entran los dos últimos.

**Chip: refactor invisible, con tres tonos que salen de tres papeles reales.** No lo pide la estética sino la repetición: «HOY» y «FINALIZADO» en el calendario y el código del piloto en su tarjeta se dibujaban cada uno con su mezcla de `rounded-*`, `px-*` y `text-xs`. Tonos: `solido` para el estado que hay que ver primero, `apagado` para lo que ya pasó, `suave` para identificar sin alarmar. Y `ChipSeleccionable`, que es un botón de verdad con `aria-pressed` —lo que distingue «elegido» de «pulsado» para quien no ve la pantalla— y 44 px de alto. Adoptado en cuatro sitios; verificado en navegador: 11 etiquetas en el calendario, el código del piloto en 46×24 y los 12 chips del selector de equipo, ninguno por debajo de 44 px.

**Sheet: una hoja inferior, y el motivo no era estético.** El menú de secciones cerraba con `Escape` y devolvía el foco —eso ya estaba bien—, pero **no atrapaba el foco**: tabulando se salía hacia la página de detrás sin cerrarlo, y tampoco cerraba al tocar fuera. Va sobre `<dialog>` con `showModal()`, que da de fábrica lo que habría que escribir a mano y equivocarse: foco atrapado, `Escape`, foco devuelto al botón, velo y el fondo inerte.

**Elegido sobre mockup, con cuatro comportamientos funcionando.** El usuario preguntó por el cajón lateral que usa X, así que se añadieron sus dos versiones al mockup con lo que implican: en X el disparador vive arriba a la izquierda y por eso el panel entra por ahí, mientras que aquí el botón está a la derecha —copiar el lado obligaría a mover el botón—; y en el iPhone instalado **el borde izquierdo está reservado al gesto de volver atrás**, así que un cajón por ahí compite con él. Elegida la hoja inferior; el cajón queda anotado como opción para otra función.

**Medido, no supuesto**: doce tabulaciones seguidas con la hoja abierta y **ninguna cae en la página de detrás** —la única salida es el `<body>`, que es el punto donde el navegador cierra su propio ciclo—, `Escape` cierra y el foco vuelve al botón, y tocar el velo cierra. El relleno inferior da 20 px en el navegador, que es el mínimo de la regla de zona segura; en el iPhone instalado crece solo.

**Una decisión que conviene no deshacer**: la hoja **solo se anima al entrar**. Animar también el cierre obliga a esperar al final de la animación antes de cerrar el diálogo, y una hoja que tarda en irse se siente rota. Con «reducir movimiento» no se anima nada.

**Verificado**: 96 unitarias, **24 de navegador** (2 nuevas) y 28 de Python.

### 2026-08-20 (17) — El sembrador completo, dos carreras que faltaban y el acento del equipo ✅

**El comando de reconstrucción cubría 4 de las 17 temporadas.** `seed:all` llevaba «2023 2024 2025 2026» escrito a mano y repetido en dos comandos, así que el procedimiento documentado para levantar la base de cero reproducía menos de una cuarta parte de lo que hay en producción. Ahora las temporadas salen de un único módulo con pruebas —de 2010 al año en curso, así que en enero entra la nueva sin tocar código— y los dos sembradores aceptan `--todas`, `--current`, años sueltos o `--listar`, que enseña qué harían sin tocar nada. De paso dejan de pedirse los sprints anteriores a 2021, que no existían: **215 de las 1.562 peticiones** que cuesta la reconstrucción completa.

**Verificado sin escribir en la base, porque la única configurada es la de producción.** `scripts/seed/comparar.ts` contrasta una temporada de Jolpica contra lo guardado. Pasado por las diecisiete: **7.153 resultados comparados**, y dieciséis temporadas con **cero diferencias**.

**Y la diecisiete destapó un agujero real: a 2025 le faltaban las dos últimas carreras.** Qatar y Abu Dabi, 22 de 24, sin resultados ni clasificación. El calendario sí estaba, así que la app las mostraba como carreras existentes y vacías. Nadie lo había notado —y no había forma de notarlo: **como el comando solo sembraba cuatro temporadas, nadie podía contrastar lo que había**. Es exactamente el daño que esta deuda estaba causando en silencio, no una molestia teórica.

Sembrada 2025 de verdad, que además probó el camino de escritura: 24 carreras, 479 resultados y **cero diferencias** al volver a compararla; la clasificación llega ya hasta la ronda 24, con Norris campeón con 423 puntos.

**El acento por equipo favorito (§8.7 del plan), elegido sobre mockup.** Se propusieron cuatro grados de teñido sobre la misma pantalla con datos reales, y el usuario eligió **acento y ambiente**: el equipo tiñe botones, enlaces, cifras y anillo de foco, y además vela la barra superior, las cifras de las fichas y sus filas en la clasificación.

**La medida que decidió cómo se implementa**: `--primary` hace dos trabajos en esta app —relleno de botón y tinta de texto—, y el color de marca crudo no sirve para lo segundo. **Seis de los once equipos actuales están por debajo de 3:1 sobre el fondo claro**: Mercedes 1,31, Audi 1,48, Williams 1,80, Alpine 2,08, McLaren 2,35, RB 2,75. Así que el acento se deriva a grado texto (4,5:1) por tema, y el color puro queda solo para el ambiente, que se pinta al 12 %. Medido en la página real con Mercedes: **de 1,31:1 a 4,88:1 en claro** y 13,99:1 en oscuro.

**Dos cosas que las pruebas pillaron y la vista no:**

1. El dorado de Cadillac se quedaba en **4,39:1 en oscuro**: los valores `onDark` de la paleta se escribieron para rayas (3:1), no para texto. Ahora también se derivan.
2. El mismo dorado se derivaba correcto a 4,51:1 y **llegaba al documento con 4,39:1**, porque redondear los canales HSL del token al entero movía la luminancia. Los tokens llevan un decimal.

**Un apunte de método**: teñir la app entera no tocó ni un componente. Los tokens de ApexData son canales HSL, así que reescribir cuatro variables en el documento basta para que el acento recorra botones, enlaces, gráficas y focos. Lo único que no se puede hacer así es teñir *las filas de tu equipo*, porque exige **comparar** el equipo de la fila con el elegido y CSS no compara atributos: eso va como una regla escrita a la medida del equipo elegido.

**Verificado**: 96 pruebas unitarias (34 nuevas: las once escuderías comprobadas en los dos temas), 22 de navegador (2 nuevas) y 28 de Python. Recorrido real en claro y oscuro.

### 2026-08-20 (16) — La revisión de código que faltaba, y lo que encontró ✅

El cierre de ayer se saltó el paso 1 del método —`code-review` antes de commitear— y quedó anotado como pendiente. Hoy se pasó sobre los tres commits del día anterior: **siete hallazgos, seis reales y arreglados, uno cierto pero sin efecto medible**.

**1. La ficha de circuito descargaba Prisma al navegador.** Es consecuencia directa de la corrección de ayer: al mudar `contarSalida` al módulo que consulta la base, el componente de cliente que la usa se trajo detrás el cliente de Prisma. Medido en la compilación: `/circuits/<id>` pedía un chunk de **64 KB** con `PrismaClient` y su shim de navegador dentro, y **ninguna otra página lo pedía**. Ahora lo puro vive en `circuit-stats.ts` —sin un solo `import` de servidor— y la consulta en `circuit-history.ts`, que es la misma separación que ya tenían `results.ts` y `driver-stats.ts`. Comprobado tras recompilar: ningún chunk de cliente contiene `PrismaClient`.

**2. Cuatro circuitos rompían el historial, y son datos reales**: Red Bull Ring acogió dos carreras en 2020 y otras dos en 2021, y Silverstone y Baréin dos en 2020. Con el año como clave, las dos filas compartían identificador —`detalle-2021` duplicado—, así que desplegar una abría las dos. **Es exactamente el defecto de los `id` repetidos que el CI destapó el 2026-08-19**, otra vez y por otro camino. La clave pasa a ser año + ronda.

**3. Y al enseñarlas por separado apareció lo de fondo**: las dos filas de 2021 se leían idénticas —mismo año, mismo ganador, mismo equipo—, porque el nombre del gran premio no estaba a la vista. Ahora se nombra, **solo en los años con dos carreras**; en los demás sería ruido.

**4. El orden de los dobletes podía bailar entre visitas**: la consulta ordenaba solo por año. Añadido el desempate por ronda, que es lo que el propio módulo ya se cuidaba de hacer en las clasificaciones y no hizo aquí.

**5. El mapa y las trazas se sincronizaban aunque fueran de pilotos distintos.** El aviso que lo anuncia sí comprobaba que el piloto fuera el mismo; el cableado, no. Se puede cambiar de piloto y cargar el trazado sin recargar las trazas, y entonces cada lienzo señalaba un punto de una vuelta distinta. Ahora la condición es una sola y vale para las dos cosas.

**6. Un punto sin distancia podía llegar como `undefined`, no como `null`**, si el servicio devolvía algo guardado en su caché de una hora antes de que el trazado incluyera la distancia. `=== null` no lo veía y acababa escribiéndose en el estado. Comparado por tipo.

**7. El séptimo: cierto en estructura, sin efecto medible.** El efecto que dibuja el mapa dependía del cursor, así que cada movimiento del puntero rehacía el `ResizeObserver` y volvía a trazar los ~600 segmentos. Se separó en dos capas —el trazado debajo, el marcador encima—, pero **la medición no da diferencia**: 60 movimientos del puntero cuestan **4 ms de scripting con una versión y con la otra** (medido dentro de la página con `Performance.getMetrics`, porque el reloj de pared solo mide el ida y vuelta de Playwright: 993 ms en las dos). Se mantiene el cambio por el ciclo de vida del observador —desconectarlo y reconectarlo en cada movimiento puede perderse un cambio de tamaño—, no por velocidad. Queda dicho para no apuntarse una mejora que no existe.

**Lo que la revisión miró y descartó**, que también vale anotarlo: el `dropna` de la distancia en Python (el `cumsum` de pandas ya ignora nulos, así que descarta las mismas filas) y el enlace estirado de la lista de circuitos (el `z-10` del enlace de calendario sí queda por encima de la capa).

**Verificado**: 62 unitarias (2 nuevas), 20 de navegador (2 nuevas: el doblete de Red Bull Ring y que el marcador del mapa se pinta al recorrer las trazas) y 28 de Python. La prueba del cursor ahora cuenta píxeles opacos de la capa del marcador, que es lo único que comprueba de verdad que el mapa responde a las trazas.

### 2026-08-19 (15) — La ficha de circuito, y una pregunta que ninguna especificación responde ✅

Lo último que quedaba del §8: `/circuits/[circuitId]` con su historial de ganadores. Se llega tocando la tarjeta desde la lista —un solo enlace estirado sobre toda la tarjeta, para no anidar controles— y cada año del historial lleva a su carrera.

**Lo que la ficha NO enseña, y por qué.** El esquema tiene cuatro columnas de especificaciones —longitud, curvas, zonas DRS y récord de vuelta— y están **vacías en los 36 circuitos con carreras**. No es un olvido del seed: Jolpica/Ergast, que es de donde salen los circuitos, no las publica; `update-incomplete-circuits.ts` solo rellena ubicación, país, coordenadas y enlace. Una ficha llena de guiones dice menos que una ficha corta, así que no se pintan. Si alguna vez se quieren, hay que buscar otra fuente.

**Lo que sí se puede responder con lo que hay: ¿aquí se adelanta?** La parrilla del ganador lo cuenta mejor que ninguna especificación, y el contraste entre dos circuitos es inmediato:

| | Desde la pole | Parrilla media del ganador |
|---|---|---|
| Monza | 56 % | 2,4 |
| Mónaco | 69 % | 1,4 |

Con eso, cada ficha lleva cuatro cifras, la mayor remontada del circuito —en Monza, Gasly desde el 10.º en 2020—, quién manda aquí entre pilotos y equipos, y el historial completo.

**Una trampa de los datos, cubierta con pruebas**: en los datos de Ergast, salir del pit lane se guarda como **parrilla 0**, no como el último puesto. Hay 56 salidas así en la base. Sin ese cuidado, una victoria desde el pit lane contaría como la mejor parrilla posible y hundiría la media; ahora se ordena por detrás de cualquier parrilla y se nombra «desde el pit lane».

**Dos fallos propios que conviene anotar porque son de familia conocida:**

1. Exporté una función auxiliar desde el módulo de la tabla de móvil —que es `'use client'`— y la llamé desde la página, que es de servidor. **No lo ve el tipado, ni el lint, ni la compilación**: solo estalla al abrir la página, y la primera comprobación en navegador la enseñó en la primera visita. La función se mudó al módulo puro, que es de donde puede leerla el servidor.
2. La prueba de la fila plegable fallaba y parecía un fallo de la pantalla. Era **un localizador que se resolvía a otra fila**: al desplegarse, el botón cambia su nombre accesible de «Ver más de…» a «Ocultar…», así que `.first()` con ese nombre pasaba a apuntar a la siguiente fila sin desplegar y leía su `aria-expanded`. Ahora se agarra por `aria-controls`, que no cambia.

**Anotado, no resuelto**: 8 circuitos con carreras no tienen trazado —`mugello`, `ricard`, `yeongam`, `valencia`, `portimao`, `hockenheimring`, `sochi` y `nurburgring`—, todos retirados del calendario salvo Paul Ricard y Portimão. Su ficha funciona igual, sin la silueta.

**Verificado**: 60 pruebas unitarias (8 nuevas), 19 de navegador (2 nuevas) y 28 de Python. Recorrido en navegador de verdad, claro y oscuro, escritorio y móvil: la lista lleva a la ficha, el historial se pliega en móvil con su detalle enlazado, un circuito inventado da la página de 404 y la primera columna de la tabla es cabecera de fila. De paso, el ordinal «1.º» salió de la monoespaciada, donde se separaba y parecía un símbolo de grados.

### 2026-08-19 (14) — El mapa y las trazas, señalando el mismo punto ✅

La función distintiva de f1-tempo, y no hacía falta ningún dato nuevo salvo uno que ya estaba a mano: **la distancia de vuelta de cada punto del trazado**. El endpoint la descartaba igual que descartaba `Position`.

Ahora, pasar el dedo por la gráfica de velocidad mueve un punto por el asfalto, y tocar el asfalto mueve el cursor de las tres trazas. Verificado en los dos sentidos: tocando el mapa, las trazas leen 1.247 m, 4.604 m y 111 m según dónde; moviendo el cursor por las trazas, el marcador viaja de (383,134) a (733,227) en el lienzo.

**Un fallo de diseño que apareció al probarlo**: al mover el puntero de las trazas al mapa, el `pointerleave` de las primeras llegaba **después** del `pointermove` del segundo y borraba lo que el otro acababa de poner, así que el punto no aparecía nunca al pasar de un gráfico al otro. Se resuelve con una decisión que además es mejor: **el marcador se queda donde lo dejaste** en vez de borrarse al salir, que es exactamente lo que hace el referente («place a marker by clicking on the track map or telemetry graph»).

**Y dos errores de medición míos, encadenados.** El primero: probé el sentido mapa→trazas con las dos cosas cargadas y salía que no funcionaba… porque con las trazas en pantalla **el mapa queda fuera de la ventana**, y el ratón se movía a coordenadas que ya no caían sobre él. El segundo: antes de eso, había dado por bueno que el mapa no reaccionaba, cuando aislado sí lo hacía. Hace falta desplazar el elemento a la vista antes de medir; la prueba de navegador que fija esto lo hace.

Los gráficos siguen sirviendo sueltos: solo pasan a estar gobernados desde fuera si se les da un `onCursor`.

### 2026-08-19 (13) — La latencia, resuelta; y dos pantallas jubiladas ✅

**La conexión directa: entre 2 y 3,5 veces más rápido, y costó una variable.** Medido en producción antes y después del cambio:

| | Pooler (6543) | Directa (5432) |
|---|---|---|
| `/api/health` | 540 ms | **155 ms** |
| `/standings?season=2015` | 2.963 ms | **1.699 ms** |
| `/standings?season=2024` | 2.837 ms | **1.268 ms** |
| Home | ~1.400 ms | **~1.140 ms** |

Antes de tocar producción se comprobó aquí lo que de verdad importaba: que **la concurrencia no reventara**. Ocho peticiones simultáneas a páginas que consultan → las ocho en 200, **cero errores `P2024`** y exactamente cinco conexiones abiertas, que es el límite configurado. Era el escenario que ya mordió en agosto con `connection_limit=1`.

También se quitó `pgbouncer=true`: ese modificador desactiva las *prepared statements* porque el modo transacción no las soporta, y el modo sesión sí.

**`/telemetry` y `/compare`, jubiladas** — las dos retiradas que el plan pedía en §8 y que llevaban desde entonces en la deuda. Una prometía «próximamente» desde diciembre; la otra calculaba estadísticas sobre las últimas cinco carreras, lo que daba comparaciones engañosas, y el cara a cara de la ficha de piloto ya la sustituye con la temporada entera.

**Fusionar no fue borrar.** Lo que `/telemetry` enseñaba de verdad —las condiciones de la sesión— vive ahora en `/analysis`, con dos mejoras: es de **la sesión que el usuario elige** y no de «la última que hubiera», y sale de FastF1 en vez de OpenF1. Para eso se aprovechó el endpoint de meteorología que el servicio tenía **desde el principio y que ninguna pantalla usaba**: era uno de los «endpoints huérfanos sin UI» que la auditoría de agosto listó. Verificado con Baréin 2024: 18,2 °C de aire, 23,7 de pista, 48,8 % de humedad, y «sesión en seco» sobre 157 mediciones.

Las dos rutas **redirigen con 308** en lugar de dar 404, porque puede haber enlaces guardados y un 404 no explica nada.

**Y de paso, el código muerto que el informe 3 mandaba limpiar**: `SpeedChart`, `TelemetryComparison`, `jolpica/transformers.ts` y `src/hooks/` —que solo contenía un README—. Los avisos de lint bajan de 15 a 14.

**Un efecto que conviene decir**: al retirar `/compare` desaparece el único combobox de la app, así que su prueba de teclado se retira con él. El trabajo de ARIA que se hizo esta semana sobre ese componente se va con la pantalla; queda hecho el patrón, por si vuelve a hacer falta.

### 2026-08-19 (12) — Dos identificadores iguales, y un CI que por fin explica ✅

Tres fallos seguidos del job de navegador, y los dos primeros diagnosticados a ciegas: las anotaciones del check solo dicen «exit code 1» y tanto los logs como los artefactos exigen autenticación. **Lo primero fue arreglar eso**: Playwright tiene un reporter que publica cada fallo como anotación del check, legible por API sin credenciales. Con él, el tercer intento dijo exactamente qué pasaba en la primera línea.

**Y lo que pasaba era un fallo real de la app**: `strict mode violation: locator('#season-selector') resolved to 2 elements`. Dos `<select>` con el mismo `id` en el DOM. Es HTML inválido y rompe la asociación con la etiqueta — el `htmlFor` apunta a un id que ya no es único.

Aparece porque durante una transición pueden convivir un instante dos copias de la página, algo que en local no se reproduce —medido: siempre una— y en el CI, más lento, sí. El id fijo pasa a `useId()`, así que el problema desaparece pase lo que pase con el streaming, y las pruebas localizan **por nombre accesible** en vez de por id.

**El segundo fallo, el anterior, era otro**: seis procesos de Playwright contra un servidor con **una sola conexión** a la base (`connection_limit=1`, herencia de cuando el destino era serverless). Las páginas se encolaban hasta pasarse del tiempo límite. El CI pasa a dos procesos y ajusta la URL a `connection_limit=5`, como producción.

**De paso**, `upload-artifact` vuelve a v4: se había subido a v5 para quitar el aviso de retirada de Node 20 y **la v5 también va con Node 20**, así que el aviso seguía saliendo igual. La actual es la v7; se deja anotado en lugar de saltar cuatro versiones mayores sin mirar qué cambia.

### 2026-08-19 (11) — El CI no fallaba por el código, sino por una sola conexión ✅

Segundo fallo del job de navegador en el día, y otra vez **con las 17 pruebas en verde en local**. La reproducción esta vez fue exacta: levantar el servidor con la URL del `.env` —la misma que el secret del CI— en lugar de la retocada que venía usando.

**La causa: `connection_limit=1`.** Esa URL trae una sola conexión a la base, herencia de cuando el destino era serverless, donde cada petición es un proceso aparte. Producción corre con 5 desde agosto, pero el secret del CI no. Con **seis procesos de Playwright** pidiendo a la vez contra un servidor con una conexión, y ~500 ms por consulta, las páginas que consultan se encolan hasta pasarse del tiempo límite: caían «la fila desplegada» y «en escritorio la tabla sigue siendo una tabla», las dos sobre `/results/2024/1`.

Medido: con seis procesos, 1-2 fallos por tanda; **con dos, 17/17 en 48 segundos**.

Arreglado por los dos lados, porque cada uno cubre un flanco distinto: el CI pasa a **dos procesos** —el servidor de pruebas no da para más— y el job **ajusta la URL a `connection_limit=5`** antes de arrancar, para que el servidor de pruebas se parezca a producción y no a un entorno que ya no existe.

Es la tercera vez esta semana que el problema es **contra qué se mide**, no qué se mide: un servidor viejo en el puerto, una máquina rápida con la caché caliente, y ahora un límite de conexiones que no era el de producción.

### 2026-08-19 (10) — La carrera contada en dos gráficos, y cuatro piezas de movimiento ✅

Todo lo elegido por el usuario sobre el mockup, construido con lo que la investigación de los agentes había señalado.

**Los dos gráficos que faltaban salen de una línea.** `python-service/app/routes/laps.py` seleccionaba columnas a mano y **descartaba `Position`**, que FastF1 sí entrega — comprobado contra la sesión real: 31 columnas disponibles, y también `PitInTime`, `PitOutTime`, `TrackStatus` e `IsAccurate`, que igualmente se estaban tirando. Con ese campo aparecen **posiciones vuelta a vuelta** —los cruces son adelantamientos, las caídas en bloque son tandas de paradas— y la **traza de carrera**.

**La traza se rehizo antes de llegar a la app.** La primera versión usaba el ritmo mediano del ganador como referencia y salía ilegible: todas las líneas caían a la vez, porque con depósito lleno las primeras vueltas son más lentas que la mediana. Contra el tiempo acumulado del líder, su línea queda plana en cero y lo que se ve es la distancia real — de 0 a +93 s en Baréin 2024.

**Cada gráfico lleva su «cómo se lee»**, que la investigación señaló como la mejora de mejor retorno de toda la lista: The Field mantiene una página entera dedicada a explicar sus gráficos.

**Cuatro piezas de movimiento**, las cuatro respetando «reducir movimiento»:

- **Respuesta al pulsar** en tarjetas y filas (`scale` de 0,98 en 100 ms). La app desactivaba el resaltado gris de iOS sin poner nada en su lugar.
- **Marcador rodante** en los puntos de la clasificación. Dos detalles que costaron una corrección cada uno: la rueda debe pintarse **primero en la posición vieja** —puesta de una vez en su destino, el navegador no tiene desde dónde interpolar y el dígito cambia sin rodar—; y las ruedas **solo existen mientras algo se mueve**, porque montarlas siempre dejaba **770 nodos parados** en la clasificación. Medido después: 0 en reposo, 63 rodando, 0 al terminar.
- **FLIP al cambiar de temporada**: 22 filas animadas al pasar de 2024 a 2021. Se mide con `offsetTop` y no con `getBoundingClientRect`, porque la segunda es relativa a la ventana y un desplazamiento de la página entre pintados se colaría como un salto inventado.
- **Píldora deslizante** en la barra inferior, medida del DOM porque los anchos los reparte flex.

**Y un fallo que solo apareció midiendo**: la función que separa las etiquetas de las líneas comparaba contra el array original en vez de contra la etiqueta ya movida, así que dos que caían juntas quedaban a **5 px** de los 13 pedidos. Corregido y verificado: separación mínima de 13 px en los dos temas.

**Acción pendiente del usuario**: el cambio de `Position` está en `python-service/`, así que exige **pulsar Deploy a mano** otra vez.

### 2026-08-19 (9) — Las skills que no usé, y lo que escondían ✅

**El usuario señaló que su prompt pedía explícitamente agentes especializados y skills, y que no se habían usado.** Cierto: el método está escrito en dos documentos —`code-review` y `security-review` *antes de cada merge*, `dataviz` antes de tocar un gráfico— y en toda la jornada no se ejecutó ninguna, con **diez commits ya en producción**.

**`code-review` encontró diez defectos reales, todos introducidos ese mismo día.** Los cuatro que rompían uso:

1. **Desde `/results` no se podía llegar a `/calendar`.** El "volver arriba" al tocar la pestaña activa se disparaba también cuando la pestaña estaba marcada por pertenencia o por ruta hija, así que el toque se quedaba en un desplazamiento. Ahora exige estar exactamente en esa ruta.
2. **El velo del indicador podía quedarse puesto.** El oyente iba en captura, antes que el del enlace, así que un clic anulado por otro componente arrancaba la espera igualmente.
3. **Dos temporizadores sin cancelar** dejaban uno huérfano al pulsar dos veces: `stop()` solo alcanzaba al último.
4. **El enlace de la tarjeta de piloto no cubría su relleno**, porque el pseudoelemento se anclaba al envoltorio interno que existe para apilar contenido sobre el dorsal; la tarjeta de equipo, sin ese envoltorio, sí lo cubría. Dos tarjetas gemelas comportándose distinto. Ahora las dos usan una capa explícita.

Y seis más: `?lap=abc` se ignoraba en silencio devolviendo la vuelta rápida como si fuera la pedida; el estado vacío de `/analysis` se colaba bajo el mapa y la estrategia; la fecha de `/results` salía con un día distinto en escritorio y en móvil por no fijar la zona; el botón de reintentar de `/standings` navegaba a la misma URL y no hacía nada; `aria-controls` apuntaba a paneles inexistentes en las pestañas inactivas; y una vuelta de salida de boxes sin compuesto etiquetaba UNKNOWN el stint entero.

**El arreglo del punto 2 rompió lo que arreglaba, y lo cazó la prueba.** Pasar el oyente a burbuja descartaba *todas* las navegaciones, porque `Link` llama a `preventDefault()` para navegar del lado del cliente: un clic anulado y una navegación son indistinguibles desde el evento. Se vuelve a captura y se acota el daño — plazo de rendición de 10 s y cualquier toque posterior retira el indicador.

**`security-review`: sin hallazgos.** Comprobados el flujo de los parámetros de URL hasta la URL saliente del servicio (solo controlan la ruta, nunca el host ni el protocolo), `event_key` y la caché de disco —que hashea la clave antes de tocar el sistema de archivos—, los mensajes de error del servicio, `error.digest`, y la ausencia de sinks de XSS. Una nota: el job `e2e` expone los secrets de base de datos, pero el disparador es `pull_request` y GitHub no los entrega a PRs de forks; solo sería un problema si algún día se cambia a `pull_request_target`.

**`dataviz` destapó un fallo que ninguna captura muestra.** Su validador, ejecutado sobre los colores Pirelli, da **1,11:1 para el HARD** y 1,42:1 para el MEDIUM sobre la tarjeta clara: barras blancas sobre fondo blanco. Los colores son los que manda la convención del deporte y no se tocan, así que se añade el relieve que el propio método exige — aro por segmento y separación de 2 px—, y la identidad sigue estando en la inicial, la leyenda y la tabla equivalente.

**Y la rampa del mapa de velocidad estaba mal elegida.** La escogí a ojo con luminosidad HSL constante, y medida resultó que **en cada tema desaparecía un extremo**: el amarillo a 1,61:1 sobre blanco, el azul a 1,53:1 sobre carbón. La causa es que un barrido de tono a "L" constante no mantiene la luminancia: el verde y el amarillo son mucho más luminosos que el azul. Rehecha resolviendo una **luminancia objetivo por tono**, con una lista de paradas por tema —la oscura no es la clara invertida—: peor paso **3,39:1 en claro y 3,53:1 en oscuro**, medido después sobre el lienzo real (3,38 y 3,45), y luminancia creciente para que el orden se lea en escala de grises.

**El repo pasa a tener sus propias skills** en `.claude/skills/`: `verificar` (build como el CI sin base de datos, medir contra el proceso correcto, los cinco errores de medición ya cometidos), `desplegar` (cutover por `buildId`, nunca disparar el webhook a mano, y el Deploy manual del servicio) y `cerrar-sesion` (revisión antes de merge, qué debe contener la bitácora, y las reglas de trato acordadas). El método deja de depender de que alguien se acuerde.

### 2026-08-19 (8) — La ronda que cargaba otra carrera ✅

**El usuario reportó que en telemetría «a cada rato salía que no había información de Verstappen» y que comparar daba error.** No era un problema de datos: era un fallo de identificación de la sesión que llevaba ahí desde el principio.

`fastf1.get_session(year, gp, session)` decide **por el tipo** del segundo argumento: entero, número de ronda; texto, nombre de Gran Premio. La ronda llega por la URL, así que llegaba como **texto** — y FastF1, en vez de fallar, hacía coincidencia por parecido y lo registraba en su log: `Correcting user input '11' to 'Australian Grand Prix'`. Es decir: **al elegir Hungría, la app cargaba Australia**. Verificado en el propio intérprete: `get_session(2026, '11', 'Q')` → ronda 1, Australia; `get_session(2026, 11, 'Q')` → ronda 11, Hungría.

El síntoma no era un error, que se habría visto: eran **datos de otra carrera**. Verstappen «sin vueltas» en una sesión donde sí corrió, comparaciones imposibles, y tiempos que no eran los de la sesión elegida. Cualquiera de mis verificaciones anteriores pasó porque usé nombres —«Bahrain»—, no rondas.

Corregido en las **10 llamadas** del servicio con `event_key()`, que convierte a entero lo que son dígitos y deja el resto como texto, con dos tests. Comprobado después: la ronda 11 de 2026 carga el **Gran Premio de Hungría** y Verstappen aparece con su vuelta 14 en 1:17.725.

**Tres defectos visuales más, también del usuario:**

**El trazado del circuito no se veía.** 23 de los 36 archivos SVG vienen con `stroke="white"` —la variante blanca del repositorio del que se descargaron—, así que en tema claro eran blanco sobre blanco, y el `dark:invert` que llevaban los volvía **negros** sobre carbón. El comentario del código decía «son line art oscuro», dando por hecho lo contrario de lo que hay en disco. Ahora se fuerzan a silueta monocroma como los logos: negra en claro, blanca en oscuro, venga el archivo como venga.

**El marco de la foto del piloto era una cápsula** que ocupaba todo el ancho con la foto pegada a un lado: el contenedor era un `div` de bloque dentro de una columna flex, así que se estiraba, y `rounded-full` sobre una caja ancha da una píldora. Ceñido al tamaño del avatar: 192×192.

**El conmutador de tema nunca funcionaba al primer clic.** Comparaba `theme`, que vale `'system'` mientras el usuario no elige: con el sistema en oscuro, el primer clic ponía `'dark'` —lo que ya se veía— y solo el segundo hacía algo. Ahora lee `resolvedTheme`, que es el tema que se está viendo, y de paso la etiqueta dice a dónde va («Cambiar a tema claro»).

**Y la barra inferior**, revisada tras el aviso del usuario. Lo esencial estaba bien —pestaña activa correcta incluso en rutas profundas, objetivos de 79×47 px, sin solaparse con el footer— pero había dos cosas: en `/results`, `/circuits`, `/compare` y `/constructors` **no se marcaba ninguna pestaña**, y el toque **no producía ninguna señal**, porque la app desactiva el resaltado gris de iOS y no puso nada en su lugar. Ahora esas rutas marcan la pestaña a la que pertenecen, pulsar tiene estado de pulsación, y tocar la pestaña en la que ya estás vuelve arriba, como en cualquier app nativa.

### 2026-08-19 (7) — La primera prueba de navegador que falla en CI y no en local ✅

El CI tumbó el commit del mapa de velocidad, y **no por el código nuevo**: falló la prueba «una navegación rápida no interrumpe con el coche», que afirma que el indicador no aparece al ir a una ficha de piloto. En esta máquina esa navegación ronda los **70 ms**, con la página cacheada; en el runner, con caché fría y la base de datos a 500 ms por consulta, tarda **más de los 250 ms del umbral**, así que el coche aparece — correctamente— y la prueba falla.

**La prueba estaba escrita contra un entorno rápido, no contra la propiedad.** Lo que quiere comprobarse es «no aparece antes de 250 ms», y eso se mide mirando poco después de pulsar, no al terminar la navegación. Reescrita así, y **verificada en las dos condiciones**: con la navegación normal y con la respuesta frenada a propósito, donde a los 120 ms no hay nada y a los 520 ms el coche ya está cruzando.

Es la misma lección de la semana con otra cara: **medir contra el entorno equivocado**. Antes fue un servidor viejo en el puerto y un build sin base de datos; ahora, una máquina rápida con la caché caliente.

**De paso**, `actions/upload-artifact` sube a v5: el propio log del CI avisaba de que aún iba con Node 20.

**Nota de secuencia**: como el job de despliegue depende de las pruebas, la web **no llegó a desplegarse** con ese commit. El servicio de telemetría sí se desplegó a mano, así que durante un rato producción tuvo el servicio nuevo y la web antigua — inofensivo, porque la web vieja no llama a los endpoints nuevos.

### 2026-08-19 (6) — El mapa de velocidad y la estrategia de neumáticos ✅

Los dos arrastres del Sprint 4, que llevaban declarados como deuda desde el 16 de agosto. Ambos necesitaban datos que solo tiene FastF1, así que **el servicio Python crece por primera vez desde que está en producción**.

**Dos endpoints nuevos.** `/api/telemetry/{año}/{evento}/{sesión}/{piloto}/track` devuelve el trazado que recorrió el coche con la velocidad en cada punto, y `/api/laps/{año}/{evento}/{sesión}/stints`, los tramos de neumático de cada piloto. La lógica que convierte lo que da FastF1 —miles de muestras por vuelta, una fila por vuelta— en algo que quepa en una respuesta vive en `app/utils/track.py`, separada de las rutas **para poder probarla sin bajar una sesión entera de internet**: 10 tests nuevos (24 en total en Python).

**Tres decisiones dentro de esa conversión.** El trazado se **submuestrea a 600 puntos** conservando el primero y el último —a partir de ahí la línea no gana forma y sí peso, y ese peso viaja hasta el móvil: 29 KB para una vuelta de Baréin—; las coordenadas se devuelven **sin girar ni escalar**, con la rotación aparte, porque quien dibuja es el único que sabe el tamaño del lienzo; y los tramos se agrupan **en el orden de llegada**, no alfabético, porque una estrategia se lee comparando al ganador con los de atrás.

**El mapa, en canvas y con una escala de color que no depende de distinguir rojo y verde.** Va de azul frío a amarillo cálido y la luminosidad crece con la velocidad, así que el gradiente se sigue leyendo en escala de grises. El gráfico de estrategia tampoco codifica el compuesto solo con color: cada tramo lleva su inicial dentro, la leyenda los nombra y hay una tabla equivalente en `sr-only` — que era justo el defecto que la auditoría señaló en la tabla de vueltas.

**Verificado de punta a punta contra datos reales**, con el servicio corriendo en local: Verstappen, vuelta 16 de la Q de Baréin 2024 en **1:29.179** —el mismo tiempo con el que se validó el despliegue en agosto—, rotación 92°, de 71 a 322 km/h en 600 puntos; y la estrategia real de la carrera: **VER SOFT 1-17 | HARD 18-37 | SOFT 38-57**, 20 pilotos. En el navegador, el lienzo pinta 18.039 píxeles con 4.138 colores distintos: el gradiente existe, no es una línea de un solo tono.

**De paso**, el venv local queda creado desde `requirements-dev.txt` con **FastF1 3.8.3**, que era otra deuda anotada: la máquina tenía la 3.7.

**Acción pendiente del usuario**: el servicio de telemetría **no tiene despliegue automático**. Hasta que se pulse *Deploy* en el panel, los dos botones nuevos de `/analysis` responderán con error en producción, porque la web ya estará desplegada y el servicio no.

### 2026-08-19 (5) — Cierre del Sprint 6, contrastado punto por punto ✅

El método que exigió la auditoría de veracidad: **contrastar el cierre contra la lista de alcance original**, no contra lo que uno recuerda haber hecho. Esto es ese contraste.

**Informe 1 — retroalimentación: completo.** Selector de temporada con estado, los 8 `loading.tsx` que faltaban, `<Suspense>` en home, ficha de piloto y `/standings`, caché en las históricas, y los seis bugs funcionales: Favoritos más allá del piloto 50, la precedencia de `DriverSelector`, `/standings` distinguiendo fallo de vacío, la carrera sin resultados, las consultas sin `take` y `PageTransition`. Este último **se recorta con motivo**: se le atribuían 300 ms de retraso en los esqueletos y medidos son ~20 ms, con un arreglo que hace convivir en el flujo la página que sale y la que entra.

**Informe 2 — accesibilidad: completo salvo dos recortes.** Reducir movimiento, foco visible, zoom, tokens de timing, gráficos legibles en claro, tablas priority+, nombres accesibles, inputs a 16 px, objetivos táctiles, controles fuera de los enlaces, `aria-live` donde hacía falta, `scope` y `caption`, pestañas, combobox, compuesto de neumático, semántica de tiempos, contraste de tokens, bordes de control a 3:1, foco del menú del header, `overscroll-contain`, paneo del gráfico en móvil, reflow del canvas, idioma, `h1` estable, posición en las medallas, contraste del calendario, enlace para saltar al contenido y alternativa textual del gráfico del campeonato. **Se recortan**: la alternativa textual de `TelemetryChart` —una vuelta son miles de muestras por canal y una tabla equivalente no sería legible por nadie— y la «golden rule» de safe-area en `Header`, que se desvía de la receta del plan pero funciona por su altura fija.

**Lo último de este bloque**, hecho hoy: el `<button>` dentro del `<a>` en las tarjetas de piloto y equipo —HTML inválido y dos paradas de teclado por tarjeta— se resuelve con el enlace cubriendo la tarjeta por pseudoelemento y el favorito por encima; el menú del header cierra con Escape y devuelve el foco; el borde de los controles sube a **3,13:1 en claro y 3,73:1 en oscuro** —solo el de los controles: subir el de los separadores convertiría cada tarjeta y cada fila en una caja marcada—; `getComputedStyle` sale del bucle de dibujo del canvas, que era el único punto que forzaba reflow en cada movimiento del dedo; y el gráfico del campeonato gana una tabla equivalente en `sr-only`.

**Informe 3 — veracidad: sigue abierto, y se declara.** Quedan sin hacer: ~~personalización por equipo favorito~~ (hecha el 2026-08-20), ~~los primitivos Chip y Sheet~~ (hechos el 2026-08-20; Table ya existía como `PriorityRows`), ~~la ficha de circuito `/circuits/[circuitId]`~~ (hecha el 2026-08-19), la animación FLIP y el *number ticking* en standings, `seed:all` reproduciendo solo 4 de las 17 temporadas, y el código muerto sin limpiar. No desaparecen: están en la deuda técnica con su nombre.

**Verificación de cierre**: build reproduciendo el CI sin base de datos, 52 tests unitarios, 17 de navegador, y comprobación en ejecución de lo añadido hoy —bordes medidos en los dos temas, primer tabulador de la home, cero controles anidados en enlaces, y el menú cerrando con Escape con el foco de vuelta en su botón—.

### 2026-08-19 (4) — Las tablas, en un teléfono ✅

**Decidido sobre un mockup, no por escrito.** Cuatro tratamientos con los datos reales de Baréin 2024 dentro de un teléfono de 390 px y funcionando de verdad: expandir la fila, congelar las dos primeras columnas, una tarjeta por piloto, y como estaba. Cada uno con su medida honesta al pie —cuánto ancho ocupa y cuánto hay que arrastrar—. El usuario eligió **expandir la fila**, que es también lo que pide §6 del plan.

**Qué cambia.** En móvil, la fila enseña posición, piloto y tiempo, con la barra de color del equipo —que estas tablas no mostraban pese a estar en el sistema de diseño— y despliega equipo, dorsal, vueltas, puntos y parrilla al tocarla. A partir de `md` no cambia nada: la tabla de siete columnas cabe de sobra y ahí apunta un ratón.

**Un primitivo, cuatro tablas.** `PriorityRows` concentra el plegado, el `aria-expanded`, el foco y el detalle como lista de definiciones —cada dato con su etiqueta, que es lo que sustituye a la cabecera cuando esta ya no está a la vista—. Con él quedan cubiertas `/results`, las dos de la ficha de carrera y la de vueltas de `/analysis`. Es además el primero de los «primitivos Table/Chip/Sheet» que el informe 3 señalaba como prometidos y no hechos.

**Una restricción que decidió la forma del componente**: `/results` es una página de servidor y `PriorityRows` recibe funciones para pintar cada fila, que no cruzan la frontera servidor→cliente. De ahí `SeasonResultRows`, un componente de cliente al que solo llegan datos planos; la tabla de escritorio se queda en la página. Las otras tres tablas ya vivían en componentes de cliente y lo usan directamente.

**Y una regla dentro del primitivo que conviene no romper**: en la parte visible de la fila no van enlaces ni botones, porque es el contenido de un `<button>` y anidar controles produce HTML inválido y paradas de teclado duplicadas — el mismo defecto que la auditoría señaló en las tarjetas de piloto. Los enlaces viven en el detalle.

**Verificación**: el ancho del documento pasa de ~900 px a **390** en las dos rutas, en escritorio sigue habiendo una tabla con sus `scope`, y tres pruebas de navegador nuevas lo fijan (17 en total).

### 2026-08-19 (3) — Semántica, teclado, dedos e idioma ✅

**Las pestañas de sesión eran seis botones sueltos.** Un lector de pantalla los anunciaba sin decir que forman un grupo, cuál está activa ni qué cambian al pulsarlas. Ahora son `tablist`/`tab`/`tabpanel` con `aria-selected` y `aria-controls`, solo la activa recibe tabulación y las flechas recorren las pestañas, que es lo que espera quien navega con teclado.

**Cuarenta y tres cabeceras de tabla sin `scope` y ni una leyenda.** Con siete u ocho columnas, eso significa que VoiceOver no puede decir a qué cabecera pertenece la celda que está leyendo. Añadidos los `scope="col"` en las seis tablas y una `<caption>` en `sr-only` por tabla, describiendo lo que contiene. (Un tropiezo por el camino: el reemplazo automático también convirtió `<thead>` en `<th scope="col"ead>`; lo cazó el compilador al instante.)

**El buscador de `/compare` era un `div` con botones dentro**: sin `role="combobox"`, sin `aria-expanded`, sin decir qué opción está activa y sin flechas — solo se podía usar tabulando por cada resultado. Y el botón de quitar al piloto elegido no tenía nombre: se anunciaba como «botón» a secas. Como el marcado estaba **duplicado** para el piloto 1 y el 2, se extrajo un único componente: arreglar uno arregla los dos, y de paso desaparecen ~90 líneas repetidas. Lleva también el `overscroll-contain` que el plan pedía en §5 y no estaba.

**Objetivos táctiles: 44 px en móvil, densidad de escritorio a partir de `md`.** El plan pide ≥44 pt y había controles de 24, 28 y 36 px. Subirlos a secas habría engordado la interfaz de escritorio, donde apunta un ratón; con `min-h-11 md:min-h-0` se cumple donde importa sin tocar lo demás. Verificado con una prueba que recorre todos los botones visibles en un viewport de móvil y falla si alguno baja de 44.

**Idioma.** `GRAND PRIX`, `DATE`, `CAR`, `LAPS`, `TIME`, `Lap`, `Driver`, `Tyre`, `Max Speed`, `Toggle theme`, `Image not available`, `No lap data available` y las fechas en `en-US` convivían con una app declarada `lang="es"`. Un lector de pantalla en español las pronuncia mal. Traducidas.

**Cuatro pruebas de navegador nuevas** (14 en total): las pestañas con flechas, las tablas con `scope` y leyenda, el combobox con teclado, y que ningún control baje de 44 px en móvil.

**Y otra medición mal montada, la tercera de la jornada**: al comprobar los `scope` conté las cabeceras *después* de haber cambiado de pestaña con la flecha, y ese panel no tiene tabla. Salía «0 scope» con el HTML servido lleno de ellos.

### 2026-08-19 (2) — Los estados que no existían, y una auditoría desmentida ✅

**`global-error.tsx`, que no existía.** `error.tsx` vive *dentro* del layout raíz, así que no puede atrapar lo que rompa el layout mismo — `ThemeProvider`, `FavoritesProvider`, las fuentes—: eso daba la pantalla en blanco del navegador, sin una palabra ni forma de salir. Probado de verdad, rompiendo el layout a propósito con una variable de entorno para no dejar código de prueba en el build.

Y ahí aparecieron dos cosas que solo se ven ejecutándolo. La primera: como el fallo ocurre en el servidor, Next devuelve su documento mínimo de error y **la pantalla nuestra solo aparece tras la hidratación**, en el navegador; con `curl` no se ve. La segunda: la hoja de estilos de la app **sí** se carga ahí, y su regla `body { bg-background text-foreground }` pintaba la pantalla siempre en tema claro, porque el tema lo decide `ThemeProvider`, que es justo lo que no ha llegado a ejecutarse. Ahora esta pantalla trae sus propios colores con `prefers-color-scheme`, que además la salvan si el CSS de la app tampoco carga —escenario perfectamente posible cuando se llega hasta aquí—. Verificado en las dos preferencias: **18,04:1 en oscuro y 17,01:1 en claro**.

**`/standings` confundía un fallo de base de datos con una temporada vacía.** El `catch` devolvía listas vacías, indistinguibles de una temporada sin sembrar, y el usuario leía *«no hay datos de clasificación para 2024»* cuando lo cierto era que Supabase no respondía. Ahora son dos mensajes distintos, con reintento. Comprobado levantando el servidor contra una base de datos inexistente.

**Una carrera sin resultados pintaba una tabla fantasma**: cabeceras sin una sola fila, un «VUELTAS: 0» y un «Podio» con el título y nada debajo — el aspecto de un fallo, sin serlo. Ahora avisa de que aún no se ha disputado. Comprobado con el GP de Países Bajos de 2026, que está en el calendario y todavía no tiene resultados.

**Y una acusación de la auditoría que no se sostiene.** Decía que `PageTransition` retrasaba **300 ms** la aparición de todos los esqueletos, por su `mode="wait"`. Medido en navegador contra la alternativa: **96-123 ms antes y 81-85 ms después**. La penalización real es de ~20 ms. Además, quitar `mode="wait"` hace que la página que sale y la que entra convivan en el flujo del documento, con riesgo de duplicar el alto un instante. Veinte milisegundos no pagan eso: **el cambio se revierte** y el punto queda cerrado como medido, no como pendiente.

**Tres mediciones mal montadas antes de dar con la buena**, que conviene recordar porque las tres parecían razonables: (1) esperar `.animate-pulse` casaba con los esqueletos de las imágenes de la página en la que ya se estaba; (2) frenar la respuesta entera con Playwright impide que el servidor mande el esqueleto, así que jamás podía aparecer y salía «3.050 ms» en ambos casos; y (3) un `<a>` creado a mano provoca recarga completa, no navegación de cliente, y destruye el contexto. La medida válida usa lentitud real de base de datos, un enlace real de la cabecera y sondeo del DOM.

**Verificación**: build sin base de datos, 52 tests unitarios, 10 de navegador, y las cuatro pantallas nuevas vistas en ejecución —incluida la de fallo total, en sus dos temas—.

### 2026-08-19 — Las consultas encadenadas, desencadenadas ✅

**El bucle de `/standings` costaba 16 segundos.** Para poner el equipo al lado de cada piloto, la página pedía los resultados **ronda por ronda** hasta cubrirlos a todos: hasta 24 viajes en serie a una base que está a ~500 ms por consulta. Medido contra producción: la temporada **2015 tardaba 16,5 s** y la **2024, 10,0 s**.

El primer arreglo fue una sola consulta con toda la temporada, y **empeoró 2019**: el bucle terminaba en una o dos vueltas en las temporadas sin cambios de piloto, y traer 400 filas de golpe salía más caro que dos consultas pequeñas. La versión que quedó pide **la parrilla de la última ronda junto con las tablas** —así no cuesta un viaje aparte— y solo si falta alguien —un lesionado, un sustituto, alguien que se fue a mitad de año— hace una segunda consulta con el resto. Dos viajes en el peor caso. **2015: 16,5 s → 2,8 s. 2024: 10,0 s → 3,0 s. 2019: 3,0 s → 2,1 s.**

**La ficha de piloto encadenaba seis consultas antes de pintar nada**, y la primera de ellas ya traía todo lo necesario para la cabecera. Ahora el equipo y el color de acento salen del resultado más reciente, que ya venía en esa primera consulta, y las estadísticas, el cara a cara y la tabla por temporada viven en su propio `<Suspense>`. Medido en frío: **cabecera a los 514 ms, estadísticas a los 4.062 ms**. Antes no se veía nada hasta el final.

**La ficha de equipo pedía la historia entera para enseñar tres números.** Todos los resultados del equipo con su carrera, su circuito y su piloto anidados —676 filas en Ferrari— para calcular victorias, podios y puntos, y mostrar diez filas. Ahora se cuentan y se suman en la base de datos, y las filas se piden con `take`. Verificado que los contadores coinciden exactamente con el cálculo antiguo: 676 carreras, 40 victorias, 217 podios, 6.702,5 puntos. El tiempo apenas cambia —era un solo viaje— pero deja de arrastrar mil filas para nada, y con ello deja de escalar mal.

**Y en `/compare`, carga muerta pura**: la consulta traía la carrera, la temporada y el equipo de cada resultado de cada piloto, y **el comparador no lee ninguno de los tres**. Pedidos solo los campos que usa: **160-220 ms → 15-47 ms**. De regalo desaparece el apaño de `Result.milliseconds`, el `BigInt` que rompía la caché: si no se pide, no hay nada que descartar.

**Dos avisos sobre las mediciones**, porque casi me llevan a conclusiones falsas. El primero: **el TTFB dejó de servir** en cuanto hay streaming — mide el armazón, no los datos, y daba 20 ms en páginas que tardaban 4 segundos en estar completas; hay que medir el tiempo total. El segundo: **`connection_limit=1` en el `.env` local serializa las consultas**, así que las primeras comparaciones daban al código nuevo por más lento; producción usa 5, y midiendo con 5 se ve lo que de verdad pasa.

**Verificación**: build sin base de datos, 52 tests unitarios, 10 de navegador, y contraste de contenido página por página contra lo que mostraba antes — Rosberg con sus 136 carreras y 1.519 puntos, Ferrari con sus contadores idénticos, el gráfico del campeonato con sus cinco líneas y el comparador buscando.

### 2026-08-18 (6) — El coche en pista, los logos y la factura del pooler ✅

**Los estados de carga se eligieron viéndolos, no leyéndolos.** El indicador del selector de temporada que se había puesto por la mañana —un spinner y un «Cargando temporada…» colgados a la derecha del control— le pareció al usuario horrible, con razón: además de ruido, empujaba el layout al aparecer. De ahí una regla nueva de método: **lo visual se propone en un mockup navegable**, con las variantes lado a lado y animadas, y se decide sobre lo que se ve.

**Al navegar entre páginas: el coche.** Era una idea del usuario registrada el 2026-08-17 y sin decidir; ahora es la elegida, en su versión completa — coche grande cruzando el centro, barra de avance arriba y la página anterior velada detrás. Tres decisiones que conviene no perder: **solo cambios de ruta**, porque cambiar de temporada ya lo señala el selector y anunciarlo dos veces sería ruido; **no aparece antes de 250 ms**, porque una navegación resuelta en 70 ms con un coche por encima se siente más lenta, no más informada; y el arranque se detecta **interceptando el clic**, porque el router del App Router no emite eventos.

**Al cambiar de temporada: indicador en la caja y contenido velado.** El hueco de la flecha del desplegable ya estaba reservado, así que el indicador no mueve nada. El velo es un pseudoelemento sobre `main` y no `opacity` sobre el contenedor, para que el propio selector quede por encima, nítido: es la señal de «te he oído» y atenuarla sería quitarle el sentido. El texto visible pasa a `sr-only`, que era lo único que aportaba de verdad.

**Y la verificación pagó dos veces.** La primera medición dijo que el coche no aparecía nunca: la navegación real tardaba **69 ms** porque Next la había *prefetcheado*, así que el indicador estaba haciendo justo lo correcto — y la prueba estaba mal montada, con el retardo puesto en una petición que nunca llegaba a ocurrir. Repetida anulando el prefetch, el coche sale, cruza y se mueve. Las dos situaciones quedan como pruebas de navegador: **que aparece cuando la página tarda** y **que no interrumpe cuando es rápida**.

**Logos de equipo: tres defectos, no uno.** El usuario los vio mal en `/constructors`. (1) Seis marcas sin logo — marcas registradas, sigue siendo acción manual. (2) Invisibles en tema oscuro, porque el archivo trae la tinta fija. (3) «Súper chiquitos», que tenía una causa concreta: `TeamLogo` metía todos los logos en una **caja cuadrada de 48 px** y ninguno es cuadrado — `alfa` es 4,8:1 y se dibujaba a **48×10 px**. Ahora manda el alto, el ancho acompaña, y se pintan como **silueta monocroma**: la identidad del equipo ya la lleva su barra de color, que es donde el sistema de diseño dice que debe vivir. Al hacerlo apareció otro defecto que solo se ve mirando: **`sauber.svg` traía un fondo blanco que cubría el lienzo**, así que la silueta salía como un rectángulo macizo. Eliminado del archivo.

**Un dato que di mal y corrijo**: inspeccionando los logos con `grep` leí el primer `viewBox` de cada archivo y dije que `sauber` era vertical (916×1958). Su elemento raíz declara 722×193, que es lo que el navegador usa: es apaisado como los demás. El síntoma era el mismo; el motivo, no.

**Contrastes que faltaban por cerrar**: `--primary` en claro baja de 24% a 20% de luminosidad —los badges de dorsal y posición pasan de 3,52:1 a 4,51:1, y el blanco sobre el verde sólido de 4,86 a 6,45— y `--live` de 44% a 35% (3,27 → 4,59). Mismo tono; solo se mueve la luminosidad.

**Las pruebas de navegador entran en CI.** El job construye con credenciales falsas, como el de siempre, para no perder la garantía de que la app compila sin base de datos, y sirve la app con el secret que ya existía para el cron. De paso, `actions/checkout` y `setup-node` suben a v5, que era el aviso de retirada de Node 20.

**La lentitud tenía nombre, y no era Supabase.** El usuario preguntó si los tiempos de carga venían de Supabase y si un Postgres en el VPS iría más rápido. Medido: sobre el **mismo host**, una `SELECT 1` por el **pooler (6543)** cuesta **506 ms** y por la **conexión directa (5432)**, **101 ms** — que es exactamente el ida y vuelta de red hasta Virginia. La distancia pone 101 ms; **la configuración pone los otros 400**. Con `connection_limit=1`, además, cinco consultas en paralelo tardan lo mismo que en serie. Se ve en la app: la home, con 4 consultas encadenadas, tarda 1,4 s, y `/api/health`, con una sola, 540 ms, mientras las páginas con caché responden en 55-90 ms y tapaban el problema. **No se ha cambiado nada**: el usuario pidió saberlo primero y decidir después.

**Verificación**: build reproduciendo el CI sin base de datos, 52 tests unitarios, **10 de navegador**, y recorrido real en los dos temas con capturas — que es donde salió el rectángulo blanco de Sauber, algo que ninguna comprobación automática habría visto.

### 2026-08-18 (5) — Los tokens que nadie usaba, y una edad mal contada ✅

**La infraestructura de diseño llevaba desde el S3 sin consumirse**, que es el diagnóstico transversal de la auditoría. Los tokens `--fastest/--personal-best/--slower` existían y ningún componente los usaba: los tiempos se pintaban con `text-purple-400` a pelo, que en tema claro da **2,34:1**. Migrados en `LapTimesTable` y `AnalysisClient`.

**Pero sustituir el color por el token no bastaba: dos de los tres tokens tampoco cumplían.** `--personal-best` daba 4,21:1 y `--slower` 3,61:1 sobre la tarjeta blanca. Y menos aún en su uso real, porque los badges ponen la tinta **sobre un tinte de sí misma al 20 %**, que resta ~1,3 puntos. Oscurecidos hasta cumplir en ese peor caso: **6,88:1** y **6,60:1** sobre blanco, **4,73** y **4,60** sobre el tinte. Se ven más profundos que antes; es el precio de leerse.

**La semántica de broadcast estaba invertida.** `LapTimesTable` pintaba de morado el *mejor personal*, cuando morado es el mejor absoluto y verde el personal. Arreglarlo destapó que la tabla **no sabía cuál era la vuelta más rápida**: solo recibía el flag `IsPersonalBest`. De ahí `src/lib/lap-times.ts`, con la trampa que justifica un módulo aparte y sus tests: comparados como texto, `"59.900"` ordena *después* de `"1:29.165"`.

**Los gráficos desaparecían en tema claro** porque pintaban la variante `onDark` sobre lienzo blanco: Mercedes 1,40:1, Renault 1,15:1. Añadido el tercer valor `onLight`, **derivado y no escrito a mano** — oscurecer la identidad hasta superar 3:1 conserva el tono y garantiza que un equipo añadido mañana no llegue sin variante legible. Ferrari y Red Bull se quedan igual, porque ya se leían.

**Cómo lo consumen los dos gráficos, que era la decisión de fondo.** El SVG (`PointsEvolution`) lo hace **sin JavaScript**: el elemento lleva las dos variantes como variables CSS y la clase `.team-ink` deja que el tema elija, así que no hay parpadeo del color equivocado durante la hidratación. El canvas (`TelemetryChart`) no puede heredar una variable CSS, así que es el único sitio que lee el tema en código — y al hacerlo apareció un fallo latente: **no redibujaba al cambiar de tema**, de modo que rejilla y etiquetas se quedaban con los colores del tema anterior.

**Decisión del usuario: tokens de podio.** El oro estaba escrito a mano en cinco sitios y daba 2,58:1. Se valoró contra la alternativa barata (tonos de Tailwind más oscuros) y se eligió el sistema: `--podium-gold/silver/bronze`, un solo sitio donde se define qué es "oro". Ahora 4,77–5,00:1.

**La edad de los pilotos era `año − año`**, así que todo el que no había cumplido salía un año más viejo: Verstappen, nacido el 30/09/1997, aparecía con 29. Corregido en las dos pantallas y añadida la fecha de nacimiento junto a la edad, que era la otra mitad de la petición. Al medirlo apareció un tercer fallo, latente: la fecha se guarda a **medianoche UTC** y `/compare` la renderizaba en hora local, **mostrando el día anterior** (29/9/1997) para cualquiera al oeste de Greenwich. Los tres pasan ahora por `src/lib/driver-age.ts`, con tests del día del cumpleaños, del 29 de febrero y de la zona horaria.

**Dos decisiones delegadas por el usuario**: `TelemetryComparison.tsx` **no se migra** —es código muerto que ninguna página importa y que debe morir en la limpieza, no repintarse—, y el `COMPOUND_COLORS` duplicado de `LapTimesTable` **sí se centraliza**, porque no era solo duplicación: el mapa local usaba colores de Tailwind y el central tiene los valores Pirelli exactos. Al centralizarlo salió otro dato invisible: el compuesto HARD es `#F0F0EC`, un punto casi blanco sobre tarjeta blanca (**1,14:1**); lleva anillo, y el nombre del compuesto en `sr-only` porque el color era su única codificación.

**Verificación, y la lección de la sesión.** Build reproduciendo el CI **sin base de datos**; recorrido real en navegador **midiendo el color computado**, no a ojo; 52 tests unitarios, las 8 pruebas de navegador, y una pasada en tema oscuro para comprobar que no había regresión (las líneas siguen usando exactamente los valores `onDark`). **El navegador desmintió una suposición propia**: `onLight` se derivó contra blanco puro, pero el gráfico se dibuja sobre `--background` (`#F7F7F8`), que es más oscuro; McLaren pasaba el umbral en el cálculo (3,08) y lo fallaba en la página real (**2,88**). Retocado el suelo de referencia al que la app usa de verdad. Es el mismo patrón que el servidor viejo en el puerto: el cálculo era correcto, el entorno contra el que se medía no era el real.

**Detectado y no abordado** (queda anotado, no desaparece): el token `--live` no cumple sobre su propio tinte (3,48:1), y `text-primary` sobre `bg-primary/20` da 3,75:1 en los badges de dorsal y posición. Ninguno es de timing; no se tocan sin decisión.

### 2026-08-18 (4) — El cron, probado; y Next 16.3.1 por una vulnerabilidad crítica ✅

**El cron se ejecutó por primera vez y terminó en éxito**, lanzado a mano desde Actions: sembró la temporada 2026 completa (calendario, resultados, clasificación y sprints) y después calentó el caché de telemetría de la última carrera. Con esto queda cerrado lo último que faltaba del Sprint 5.

**Y su log traíia, casi de pasada, `16 vulnerabilities … 1 critical`.** La crítica era de **Next.js**: la 16.0.3 que corría en producción está afectada por *RCE in React flight protocol* —ejecución remota de código—, además de una lista larga de denegaciones de servicio, *bypass* de middleware y envenenamiento de caché. Actualizado a **16.3.1**, dentro de la misma versión mayor: la crítica desaparece y los avisos bajan de 16 a 13; los que quedan son herramientas de construcción y desarrollo, mucho menos expuestas.

Conviene distinguirlo de la contraseña de Supabase que se decidió no rotar: allí el peor caso era que alguien leyera datos públicos de Fórmula 1; aquí, que alguien ejecutara código en el VPS donde viven otros aplicativos.

**Verificado con la versión nueva**: lint sin errores, tipos limpios, 36 tests unitarios y **las ocho pruebas de navegador**.

**Pendiente menor**, detectado en el mismo log: GitHub está retirando Node 20 de sus acciones y `actions/checkout@v4` y `setup-node@v4` todavía lo usan. Hoy solo avisa, pero conviene subirlas a la v5.

### 2026-08-18 (3) — Accesibilidad, y por fin un navegador de verdad ✅

**Playwright, ocho pruebas** contra el servidor de producción local (`npm run test:e2e`). Existen por lo que originó este sprint: lint, tipos y build **no pueden ver un hueco de comportamiento**, y hasta hoy toda la verificación del proyecto era eso. Cada prueba cita el hallazgo del informe que cubre, para que se sepa qué defiende.

**Prioridad 1 del informe 2, reducir movimiento.** No había **ni un solo** soporte de `prefers-reduced-motion` en el proyecto, con framer-motion animando en seis componentes: cada navegación desplazaba la página entera y las listas entraban en cascada, sin escape posible para quien sufre trastorno vestibular. Resuelto en dos frentes: `MotionProvider` con `MotionConfig reducedMotion=“user”` para todo lo de framer-motion, y un bloque `@media (prefers-reduced-motion: reduce)` para lo escrito en CSS.

**Prioridad 2, el foco de teclado.** Diez controles tenían el anillo al 20 % de alfa —1,2:1 de contraste, invisible— o directamente `focus:outline-none` sin sustituto. Todos pasan al patrón de `button.tsx`, que ya lo hacía bien.

**Prioridad 3, el zoom.** `maximumScale: 1` y `userScalable: false` salían del `viewport`: incumplían WCAG 1.4.4 y no hacían falta, porque el zoom al enfocar un campo ya se evita dando 16 px a inputs y selects.

**Punto 7, nombres accesibles.** Los cuatro `<select>` de `/analysis` se atan a su etiqueta con `htmlFor`/`id` —VoiceOver los anunciaba como “menú emergente”, sin decir de qué— y suben a 16 px en móvil.

**Y las pruebas se pagaron solas el mismo día en que se escribieron, con dos fallos reales:**

1. **La media query de `prefers-reduced-motion` no llegaba al CSS servido.** Estaba dentro de `@layer base` y Tailwind no la emitía: la regla sencillamente no existía. El código fuente parecía correcto, así que sin navegador se habría dado por hecha — exactamente el patrón de omisión que este sprint persigue.
2. **La caché de `/compare` lanzaba un `unhandledRejection`** al serializar `Result.milliseconds`, que es un `BigInt` y JSON no sabe representar. Lo había introducido ese mismo día al añadir `unstable_cache`, y afectaba a un campo que esa pantalla ni siquiera usa.

Y una suposición propia desmentida: **`MotionConfig` global no basta para `PageTransition`**. Se dio por bueno, la prueba lo negó mostrando que la página seguía desplazándose, y hubo que anular el salto explícitamente con `useReducedMotion`.

**Verificación**: ocho pruebas en verde en tres tandas seguidas, una de ellas desde caché fría tras reconstruir, más tipos limpios, lint sin errores y los 36 tests unitarios.

**Queda abierto**: las pruebas de navegador **no corren en CI**, porque el CI construye sin base de datos a propósito. Con el secret que ya existe para el cron sería viable; está anotado como decisión pendiente, sin tomar.

### 2026-08-18 (2) — Sprint 6: retroalimentación al navegar 🟡

Los seis puntos del “Orden de ataque sugerido” del informe 1, uno a uno.

**1. El selector de temporada** pasa a `useTransition` con `useOptimistic`: al elegir un año, el desplegable muestra ya el elegido en vez de revertir visiblemente al anterior, se deshabilita y aparece un indicador. Arregla las cinco páginas que lo usan de una sola edición. La navegación es solo de query dentro del mismo segmento, así que no era fiable que el `loading.tsx` de la ruta volviera a mostrarse: el aviso tenía que salir del propio componente.

**2. Los seis `loading.tsx`** que faltaban, con el esqueleto **espejando la página real** — la auditoría había señalado que los existentes no se parecían a su página y producían un salto visual al resolverse. Cada uno anuncia además la carga a los lectores de pantalla, que hasta ahora no se enteraban de nada.

**3. Un paréntesis en `/compare`**: `!driver1 || !driver2 && (...)` se agrupaba como `!driver1 || (!driver2 && jsx)`, así que el mensaje “Selecciona dos pilotos” no aparecía nunca al entrar.

**4. Favoritos deja de mentir dos veces.** Las rutas de API aceptan ahora `?ids=`, así que la página pide exactamente los favoritos guardados en lugar de traer los 50 primeros por orden alfabético y filtrarlos en el cliente: con 84 pilotos en la base, Verstappen o Zhou eran **inalcanzables desde Favoritos**. Y un fallo de red ya no se disfraza de “No hay favoritos”: hay aviso con reintento, y el estado de carga son tarjetas esqueleto en vez de texto centrado.

**5. Caché de una hora — de los datos, no de las páginas.** El primer intento fue declarar `revalidate` en `/circuits`, `/analysis` y `/compare`, y **tumbó el CI**: al marcarlas como estáticas, Next las prerenderiza durante el build, y el build se ejecuta a propósito **sin base de datos**. `/analysis` reventó el prerenderizado y las otras dos se habrían horneado con su contenido de reserva. La forma correcta es dejar la página dinámica y envolver la consulta en `unstable_cache`: Supabase recibe una consulta por hora en vez de una por visita, y el build no toca la base. Efecto colateral bueno: **`/compare` deja de ser estática**, que era justo el defecto señalado por la auditoría —quedarse congelada en el Full Route Cache—. Las fichas de carrera, de equipo y de piloto sí llevan `revalidate`: son rutas con parámetro y no se prerenderizan en el build. `/favorites` se deja estática a propósito, porque es un armazón que carga en cliente. Y las páginas con `?season=` no se tocan: son dinámicas por definición.

**La segunda lección del día, encadenada con la anterior**: el build local pasaba porque esta máquina **sí** tiene base de datos. Reproducir el CI exige construir con sus mismas credenciales falsas, y así fue como se localizó el fallo en un intento en vez de a ciegas. Dos veces en la misma sesión, verificar en un entorno que no era el real dio un resultado que no valía.

**6. La home transmite el campeonato aparte**, en un `<Suspense>`: la próxima carrera ya no espera por dos o tres viajes más a la base de datos. **La otra mitad de este punto, los `<Suspense>` de la ficha de piloto (5 consultas secuenciales), no está hecha** y es lo primero de la próxima sesión.

**Una lección de verificación, porque estuvo a punto de colarse.** Las primeras mediciones dieron dos falsos negativos —el campeonato “no se transmitía” y `?ids=` “se ignoraba”— y ambos eran mentira: **el servidor local anterior seguía escuchando en el puerto**, así que se estaba midiendo el build viejo. Se descubrió porque el arranque del servidor nuevo falló con `EADDRINUSE`. Verificar contra un proceso vivo obliga a comprobar que es el proceso que uno cree.

**Sigue sin verificarse en un navegador** lo que solo se ve pulsando: el indicador del selector en movimiento, el foco de teclado y las animaciones. No hay Playwright instalado y no se instaló sin decisión previa. Es justo el hueco que originó este sprint.

### 2026-08-18 — Telemetría en producción, cron de datos y un fallo de concurrencia ✅

**El servicio de telemetría ya sirve datos reales.** Desplegado en EasyPanel como app aparte (`apexdata-telemetry`, proyecto `ditto`), con volumen en `/app/cache` y **sin dominio público**: solo accesible por la red interna, porque la web le habla de servidor a servidor y exponerlo únicamente añadiría superficie de ataque sobre un servicio que todavía no tiene *rate limiting*. Verificado de punta a punta contra producción: Leclerc 1:29.165 y Verstappen 1:29.179 en la Q de Bahréin 2024. La primera llamada tardó 36 s y la segunda 78 ms — el volumen cumple exactamente su función.

**La guía estaba equivocada justo en el punto que más importaba.** `DEPLOY.md` mandaba construir con la ruta `./python-service/Dockerfile` desde la raíz, y eso no puede funcionar: el Dockerfile del servicio hace `COPY requirements.txt .`, así que su contexto tiene que ser esa carpeta, y además el `.dockerignore` de la raíz excluye `python-service` entero. Lo correcto es **Build Path `/python-service`** con File `/Dockerfile`. Se detectó leyendo el Dockerfile *antes* de tocar el panel, así que no costó ni un intento fallido: es la lección de la sesión anterior —leer el Dockerfile de plastik habría ahorrado tres intentos— aplicada esta vez a tiempo.

**Un fallo real de producción, encontrado al abrir la consola del contenedor**: `P2024 Timed out fetching a new connection from the connection pool (connection limit: 1)`, repetido, sobre `prisma.race.findUnique()`. La causa era `connection_limit=1`, un valor heredado del plan cuando el destino era Vercel: en serverless cada invocación es un proceso aparte y una conexión por proceso es lo correcto, pero aquí hay **un contenedor permanente** atendiendo a todos los visitantes, y las peticiones concurrentes se encolaban hasta morir a los 10 segundos con la pantalla de “Algo salió mal” en las fichas de carrera. Subido a 5 y verificado con seis peticiones simultáneas: las seis en 200, ningún `P2024`. No podía detectarse en local ni en CI; solo aparece con concurrencia real.

**Cutover del CI: resuelto.** La instrumentación añadida el día anterior cumplió su función y las dos últimas ejecuciones del job de despliegue terminan en verde.

**Cron semanal de datos** (`.github/workflows/data-refresh.yml`): los lunes a las 06:00 UTC siembra la temporada en curso y calienta el caché de telemetría de la última carrera; de paso, esa escritura semanal evita que Supabase vuelva a pausar el proyecto. Tres decisiones que conviene recordar: el año se **deriva** (`date -u +%Y`), porque uno fijo seguiría sembrando en enero una temporada terminada; el caché se calienta **a través de las rutas proxy de la web**, no llamando al servicio, porque este ya no es accesible desde internet; y el calentamiento es *best effort*, para que su lentitud no invalide el sembrado. Validado antes de commitear: YAML, sintaxis bash de los cuatro bloques, la rama de “secrets ausentes”, la extracción de temporada y ronda contra `/api/standings/current` (2026, ronda 11) y el paso completo ejecutado contra producción.

**Aviso de seguridad de Supabase, atendido el mismo día.** Llegó un correo marcando las tablas como *publicly accessible* por no tener Row Level Security. Comprobado con una consulta directa: **las 11 tablas sin RLS y sin una sola política**. La exposición real era menor de lo que sugiere el aviso —ninguna clave JWT del proyecto ha estado nunca en el repositorio (`git log -S'eyJ'` no devuelve nada) y la app no usa el cliente de Supabase, solo Prisma con usuario y contraseña—, pero en el modelo de Supabase la clave anónima **está pensada para ser pública**: que no se haya filtrado es suerte, no diseño. Resuelto con la migración `20260818153000_enable_rls`, versionada en lugar de aplicada a mano en el panel, para que se reproduzca sola en cada despliegue.

**El riesgo de esa migración era silencioso, así que se ensayó antes.** Si el rol de la app no fuera propietario de las tablas, activar RLS devolvería **cero filas sin ningún error** y la web quedaría vacía sin que nada lo delatara en los logs. Se ejecutaron las diez sentencias contra la base de datos real **dentro de una transacción revertida**: la app sigue leyendo (84 pilotos, 352 carreras, 7.113 resultados) y el rol `postgres` tiene `bypassrls`. `_prisma_migrations` se deja fuera a propósito: el contenedor arranca con `migrate deploy && node server.js`, así que un problema de permisos en esa tabla impediría arrancar la app entera, y a cambio solo protegenía nombres y checksums de migraciones. Queda el script `npm run db:rls` para auditar el estado cuando haga falta.

**Contraste con el alcance original del Sprint 5**, que es el método que exigió la auditoría de veracidad: hechos el despliegue de ambas apps, el cutover y el cron semanal. **Se recortan explícitamente** el push post-GP, la pantalla de administración y el resto del checklist de seguridad —el RLS sí se hizo, empujado por el aviso—, y quedan registrados arriba como deuda con su motivo. No desaparecen sin dejar rastro, que era justo el fallo diagnosticado.

### 2026-08-17 (5) — Auditoría triple de experiencia de uso 🔍

A raíz del hallazgo de los estados de carga, el usuario pidió auditar el proyecto con agentes expertos en busca de más omisiones del mismo tipo. Tres agentes en paralelo: **retroalimentación al usuario**, **accesibilidad/móvil contra las reglas del propio plan**, y **veracidad de la documentación** (contrastó lo declarado contra el código y la BD reales — los conteos declarados son exactos y los 36 tests pasan).

**Los tres informes íntegros están en `docs/AUDITORIA_UX_2026-08-17.md`** (guardados en el repo precisamente para poder trabajar desde cualquier máquina sin el contexto de la conversación). El alcance consolidado y priorizado, en la sección **"S6 — alcance completo"** del plan de referencia.

Diagnóstico transversal: **la infraestructura de diseño se construyó bien, pero las páginas no la consumen** (tokens sin usar, componentes modelo que el resto no imita). Y una segunda corrección de método: la documentación es veraz en lo que afirma pero incompleta en lo que omite — 9 promesas del plan desaparecieron sin quedar registradas como deuda, y eso solo lo detecta **contrastar el cierre de cada sprint contra su lista de alcance original**, que desde ahora es parte del cierre junto con el recorrido real de la app.

También del usuario, mismo día: mostrar la **fecha de nacimiento** de los pilotos junto a la edad (ya está en BD; `/compare` ya la muestra). Al verificarlo se encontró que el cálculo de edad es `año − año`: todo piloto que no ha cumplido aparece un año más viejo. Ambos en S6.

### 2026-08-17 (4) — La web, en producción 🟡

**ApexData está publicada en https://apexdata.meeks.fun**, servida desde el VPS vía EasyPanel, con HTTPS y consultando Supabase (`/api/health` responde `database: ok`). Queda pendiente el servicio de telemetría.

**Dominio propio.** El usuario descartó `apexdata.izistoreperu.com`: el dominio es de la empresa donde trabaja y la app es suya. Tampoco quiso pagar por uno. Se revisó qué opciones gratuitas existen (subdominios de terceros tipo `is-a.dev`, `eu.org`, DuckDNS) y se aclaró que Cloudflare no regala dominios: solo gestiona zonas que ya poseas. Finalmente **compró `meeks.fun` en Hostinger**, lo delegó a Cloudflare y creó `apexdata.meeks.fun` → `161.132.4.18`, **con el proxy desactivado (nube gris)**, sin lo cual Let's Encrypt no puede validar el dominio.

**Cinco fallos encadenados antes de que arrancara.** El `Dockerfile` se había escrito el día anterior copiando el patrón de plastik, pero **nunca se había construido**. Cada intento destapó el siguiente:

1. `prisma migrate deploy` salía por el pooler y **se colgaba sin error**. Causa: el `datasource` de `prisma.config.ts` tiene precedencia sobre el schema y **descartaba su `directUrl`**, añadido en su día justo para esto. Como el arranque es `migrate deploy && node server.js`, el servidor no se habría ejecutado nunca.
2. `prisma generate` moría en el build con `Missing required environment variable`: el helper `env()` resuelve al cargar la config, y en la construcción no hay variables de base de datos. EasyPanel las pasa como *build args*, pero el `Dockerfile` no declara ningún `ARG`.
3. Al arrancar: `Cannot find module 'dotenv/config'`.
4. Y después: `Cannot find module 'prisma/config'`.
5. Ya arrancado, **502**: el contenedor escuchaba en el puerto 80 y el dominio apuntaba al 3000. Faltaba `PORT=3000` entre las variables.

Los fallos 2, 3 y 4 eran **el mismo problema**: `prisma.config.ts` viaja dentro de la salida `standalone`, que solo incluye lo que la aplicación importa, y la CLI lo carga al arrancar exigiendo dependencias de desarrollo que la imagen no lleva. Se resolvió **borrándolo en el runner**, con lo que la CLI cae en `prisma/schema.prisma` — que ya declara `url` (pooler) y `directUrl` (directa). **Es exactamente lo que hace plastik, que no tiene ese archivo.** Leer su Dockerfile antes habría ahorrado tres intentos.

**Despliegue automático a medias.** El *Deployment Trigger* (así se llama en el panel, al final de la pestaña *Deployments*) se guardó como secret. Dos incidencias: se copió por error **el de plastik**, lo que provocó un despliegue no solicitado de esa app — se verificó que quedó sana y que, al no haber cambios en su código, un despliegue equivale a un reinicio. Y la comprobación de cutover **falla sin explicar por qué**: repite `no response yet` treinta veces aunque `/api/health` responda 200 desde fuera. Descartados por comprobación directa: la variable `APP_URL` (correcta, con `https`), la barra final, y el certificado (cadena completa, `Verify return code: 0`). **El paso mandaba los errores de `curl` a `/dev/null`**, así que se instrumentó para que la próxima ejecución diga la causa real. **Pendiente de resolver.**

**Seguridad**: el *Deployment Trigger* se ofrece como `http://<ip>:3000/...` con el token en claro; se comprobó que el mismo endpoint responde por HTTPS en `panel.dittochatbot.com` y se usa esa forma. Nota aparte: el panel está expuesto sin cifrar en el puerto 3000 del VPS.

**`DEPLOY.md` reescrito** con lo aprendido: casi todos sus pasos del panel eran inexactos (nombre del webhook, pestaña de origen, ruta del Dockerfile, `PORT`), y la tabla de diagnóstico incorpora seis síntomas reales de esta sesión.

**Recursos del VPS**: 6,6 GB de 15,3 GB en uso y 30,9 GB de 298,9 GB de disco. El tope de heap de 2048 MB del `Dockerfile` queda muy por debajo de lo disponible; no hubo que tocarlo.

### 2026-08-17 (3) — Revisión de seguridad previa al despliegue ✅

Pasada con la skill `security-review` sobre los cambios de despliegue y los tests. **Un hallazgo real** y dos notas de endurecimiento, todas corregidas:

- **Proxy de imágenes abierto** (`next.config.ts`): `remotePatterns` con `hostname: '**'` aceptaba cualquier host, así que cualquiera podía servir su propia imagen **desde tu dominio** (phishing con tu certificado y tu reputación) y el servidor haría peticiones salientes a hosts elegidos por terceros. Como **ninguna imagen de la app es remota**, se eliminó por completo. Verificado: las locales siguen dando 200 y un host externo devuelve 400.
- **Detalles internos en errores** del servicio Python: los `500` incluían el texto de la excepción, que el proxy de Next reenviaba al cliente y podía revelar rutas del servidor. Ahora se registra en el log y se devuelve un mensaje genérico.
- **Docs de la API** (`/docs`, `/redoc`, `/openapi.json`): visibles en desarrollo, ocultas cuando `ENVIRONMENT=production`. Además CORS pasa a `allow_credentials=False` y solo `GET`, porque el servicio no maneja cookies ni sesiones.

Verificado y descartado por el revisor: inyección SQL (las tres `$queryRaw` son *tagged templates* con parámetros vinculados), secretos versionados (ninguno), inyección de comandos en el workflow, XSS (cero `dangerouslySetInnerHTML`), deserialización, y que `/api/health` no filtra la URL del servicio ni errores de base de datos.

### 2026-08-17 (2) — Tests: la Fase 6 que nunca se empezó ✅

El proyecto tenía **cero tests** y el CI solo verificaba que compilara. Antes de exponerlo a internet con despliegue automático en cada push, se añade la red de seguridad que faltaba — y que en plastik ya bloquea despliegues.

**Vitest, 36 tests** sobre lógica pura (sin BD ni red, así corren en CI en segundos):
- `classifiedPosition` — los seis marcadores de abandono de Jolpica, y el caso que demuestra el bug original: el mismo registro trae `position: "18"` y `positionText: "R"`.
- `raceStart` / `isUpcoming` — que a las 09:00 UTC del domingo la carrera de las 13:00 **sigue siendo futura**, que era exactamente el fallo de la home.
- `aggregateSeasons` — victorias, podios, cambio de equipo a mitad de temporada, orden.
- `compareDuels` — solo cuentan las rondas donde ambos fueron clasificados.
- Colores de equipo (los 11 de 2026 con color propio y distinto), compuestos, y que cada nacionalidad tenga bandera descargada.

**Pytest, 14 tests** sobre la serialización del servicio Python: `NaN` → null, tiempos formateados como `1:29.165` y no como duración ISO, y que el resultado sea codificable con `allow_nan=False` (lo que FastAPI exige de facto).

**Refactor para poder probar**: la lógica delicada sale a `src/lib/results.ts`, un módulo puro que comparten el seeder y la app, así ambos leen un resultado igual.

**Verificación de que los tests sirven**: se reintrodujo el bug original de los abandonos a propósito y **5 tests fallaron de inmediato**; restaurado el código, los 36 vuelven a pasar.

**CI**: `npm test` y `pytest -q` ahora son requisito para que el job de despliegue se ejecute.

### 2026-08-17 — Preparación del despliegue en EasyPanel

El usuario preguntó por qué desplegar en Vercel si el VPS ya estaba decidido, y tenía razón: la recomendación partía de una suposición equivocada. Plastik ya se despliega en ese VPS con `git push` → GitHub Actions → webhook de EasyPanel, y **EasyPanel es un panel web**, así que no hace falta acceso SSH ni estar en una red concreta. Se adopta el mismo patrón para ApexData.

Preparado en el repo (siguiendo el Dockerfile de plastik y sus lecciones documentadas):
- **`Dockerfile`** con `output: 'standalone'` y el tope de heap en 2048 MB, deliberadamente **por debajo** de la RAM del host: ponerlo por encima hace que el OOM killer mate el build sin mensaje, y el síntoma se confunde con otra cosa.
- **`/api/health`** que reporta `buildId` y `startedAt`, para que "¿está mi código en producción?" sea una comparación y no una suposición.
- **Job `deploy` en CI** que dispara el webhook solo si lint, tipos y build pasan, y espera el cutover comparando el arranque del contenedor con la marca de tiempo del push. Documentado el aviso de plastik: **la integración nativa de EasyPanel con GitHub debe quedar desactivada**, o las dos construcciones se cancelan entre sí.
- `.dockerignore` que excluye `python-service` (será una app aparte en EasyPanel).

Pendiente del usuario en el panel: crear las dos apps, configurar variables, obtener el webhook y añadirlo como secret.

### 2026-08-16 (9) — Preparación para despliegue

El usuario no tiene acceso al VPS desde casa, así que se adelanta la parte del Sprint 5 que **no lo necesita**: el frontend en Vercel (Vercel y Supabase son ambos servicios en la nube; el VPS solo aloja el microservicio Python).

- **`DIRECT_URL`** añadida al datasource de Prisma: el pooler de Supabase no soporta los prepared statements que necesitan las migraciones.
- **La telemetría deja de ser un punto único de fallo**: sin `FASTF1_SERVICE_URL` configurada, el cliente lanza `TelemetryUnavailableError`, las rutas proxy responden **503 con un mensaje legible** y la página de análisis avisa de que esa sección está pendiente. Verificado simulando producción: las 6 páginas responden 200 sin el servicio Python levantado.
- **Encabezados de seguridad** en `next.config.ts` (HSTS, nosniff, Referrer-Policy, Permissions-Policy, `frame-ancestors 'none'`) y `Cache-Control: must-revalidate` en `/sw.js`, para que un service worker cacheado no siga sirviendo la app antigua tras un despliegue.
- `.env.example` reescrito y documentado.
- **Backfill histórico completado**: 2010–2026 con resultados y clasificación.

### 2026-08-16 (8) — Sprint 4: Telemetría 2.0 y perfiles ✅

**Perfil de piloto**: pasa de mostrar 10 resultados sueltos a una ficha completa — carreras, victorias, podios, poles, vueltas rápidas y puntos calculados desde la BD (Hamilton: 298/89/165/81), tabla por temporada con posición final y equipo, y **cara a cara con el compañero** en carrera y clasificación (`src/lib/driver-stats.ts`).

**Gráfico de evolución del campeonato** (`PointsEvolution`): puntos acumulados ronda a ronda de los cinco primeros, con crosshair y lectura fuera del área de trazado para que el dedo no tape el dato. El color sigue al equipo, no al puesto, y el segundo compañero va con línea discontinua — la convención de F1 que resuelve que dos pilotos compartan color.

**Telemetría en canvas** (`TelemetryChart`): sustituye los SVG hechos a mano. Velocidad, acelerador y freno apilados con **un solo crosshair compartido**, para leer los tres canales en el mismo punto de la pista. Canvas porque una vuelta son miles de muestras por canal, muy por encima de lo que SVG repinta con fluidez en un móvil.

**Fin de los datos hardcodeados**: `/analysis` se divide en shell de servidor + cliente, y los selectores salen de la base de datos (sesiones desde 2018, que es donde empieza FastF1, y la parrilla de la última carrera) en vez de las 5 sesiones y los 20 pilotos de 2024 escritos a mano.

**Tres bugs del servicio Python, encontrados al probarlo de verdad**:
- La telemetría contiene `NaN` legítimos (p. ej. distancia al coche de delante cuando vas líder), que **no son JSON válido**: la respuesta moría con 500. Resuelto con `app/utils/serialization.py`.
- El caché guardaba la respuesta **antes** de que fallara la serialización, así que devolvía el error una y otra vez hasta borrar el archivo. Ahora valida antes de guardar.
- Los tiempos salían como duraciones ISO (`P0DT0H1M29.165S`) en lugar de `1:29.165`.

Con esto **la comparación de pilotos funciona por primera vez**: Verstappen 1:29.179 vs Leclerc 1:29.165 en Bahréin 2024, delta 0.014.

**Correcciones de la revisión de código** (5 hallazgos): el guardián del caché rechazaba de más y habría desactivado el caché de dos endpoints (30s–2min por petición); la evolución se indexaba por posición en vez de por ronda, desplazando la línea de un piloto que se incorpore a mitad de temporada; `/analysis` reventaba con la lista de sesiones vacía; y las estadísticas por temporada dependían de un orden no garantizado.

**Verificación**: lint 0 errores · type-check limpio · build correcto · servicio Python levantado y probado de punta a punta (telemetría, comparación y vueltas rápidas, también a través del proxy de Next).

### 2026-08-16 (7) — Corrección de identidad: vuelve el verde

El rediseño había sustituido el verde lima original por rojo F1. Revisada la decisión con el usuario, se restaura el verde, que además era la opción correcta técnicamente:
- El rojo **choca con Ferrari**: el mismo color significaría marca de la app y equipo.
- El rojo tampoco podía ser el estado "en vivo" si ya era la marca; ahora `--live` es rojo en exclusiva.
- **Contraste**: `#CCFF00` sobre carbon da 16.7:1 (nivel AAA) frente a ~4:1 del rojo, que obligaba a inventar una variante clara solo para textos.
- Ningún equipo de 2026 usa verde lima, así que es un color que la app puede hacer suyo.

Detalle importante: en **modo claro** el lima como tinta sobre blanco solo alcanza 2:1, así que ese tema usa `hsl(72 100% 24%)` (4.9:1, mismo tono reconocible). Verificado con cálculo de contraste real y comprobado en el CSS servido. El icono de la app también pasa a verde.

### 2026-08-16 (6) — Sprint 3: Rediseño visual ✅

**Sistema de diseño**: paleta carbon (`#0B0B0F`) con el **verde lima `#CCFF00` como acento de ApexData** y el rojo F1 reservado al estado en vivo; tokens semánticos de timing (morado vuelta rápida, verde mejor personal, amarillo más lento — la convención de broadcast) con valores distintos por tema para mantener contraste. Todo pasa por variables CSS, así que el modo claro y oscuro se derivan del mismo sistema.

**Tipografía**: fuera Orbitron. Ahora **Chakra Petch** para titulares (carácter motorsport sin el cliché sci-fi), **Inter** para interfaz y **JetBrains Mono** para tiempos de vuelta.

**Colores de equipo** (`src/lib/team-colors.ts`): los 11 equipos de 2026 más las identidades históricas, cada uno con su color de identidad y una variante legible sobre fondo oscuro. Se usan como **barra vertical** en las filas de timing, nunca como tinta — por eso funcionan el negro de Mercedes o el blanco de Haas. Incluye los colores de compuesto de FastF1.

**Componentes nuevos**: `Card` (cada página reimplementaba el mismo borde y fondo), `TimingRow` (fila de torre de tiempos con barra de equipo, posición y valor) y `CountryFlag`.

**Race Hub**: la home deja de ser una landing de marketing y pasa a mostrar la próxima carrera con cuenta atrás en tu zona horaria, los horarios del fin de semana, el trazado del circuito, el podio de la última carrera y el top 5 de ambos campeonatos.

**Página de circuitos**: sección nueva con los 36 trazados descargados, contador de carreras e historial.

**Renombrado `Constructor` → `Team`**: la colisión con `Object.prototype.constructor` que arrastrábamos desde el S0 queda eliminada de raíz. El modelo mantiene `@@map("constructors")`, así que la base de datos no cambió; se actualizaron 22 archivos y desapareció el workaround de `src/lib/prisma.ts`.

**Correcciones de la revisión de código** (8 hallazgos):
- La home se habría **congelado en el momento del build** (sin `dynamic`), dejando la "próxima carrera" fija hasta el siguiente despliegue.
- `Race.date` se guarda a medianoche UTC y la hora real vive en `Race.time`: la carrera se anunciaba con un día de antelación y la cuenta atrás expiraba ~15h antes. Resuelto con `src/lib/race-time.ts`.
- Las fechas mostraban guiones en el HTML servido hasta la hidratación (y en la copia offline); ahora se renderiza UTC en servidor y se ajusta a la zona local en cliente.
- La navegación de escritorio con 11 enlaces desbordaba en iPad; ahora `site.ts` es la única fuente de verdad y solo los principales van en la barra.
- Consultas más ligeras en circuitos (`_count` en vez de traer 1.100 filas) y en el equipo actual de cada piloto.

**Verificación**: lint 0 errores · type-check limpio · build correcto · páginas comprobadas en la app real (home, circuitos, equipos, detalle de equipo, clasificación, resultados históricos y ficha de piloto).

### 2026-08-16 (5) — Sprint 2: PWA para iOS ✅

**Instalable y con identidad propia**:
- Icono maestro `public/icon.svg` (la línea de trazada por el apex con la traza de telemetría) y `scripts/pwa/generate-icons.ts`, que rasteriza los PNG del manifest, el `apple-touch-icon` **opaco** (iOS rechaza transparencia) y **13 splash screens** de Apple con su media query exacta por dispositivo — el hueco de mayor severidad que la auditoría de plastik dejó documentado.
- `manifest.webmanifest` con `id`, modo standalone, colores carbon y accesos directos a Calendario, Clasificación y Resultados.

**Comportamiento nativo**:
- **Barra de pestañas inferior** (`MobileTabBar`) con blur, safe area para el home indicator y objetivos táctiles de 44px. Es la navegación principal en móvil, imprescindible porque en modo standalone no hay botón atrás del navegador.
- Cabecera con safe area para la Dynamic Island; `overscroll-behavior-y: none` para eliminar el rebote de página; sin resaltado gris al tocar; inputs y selects a 16px para evitar el zoom automático de iOS.
- `ThemeColorSync`: la barra de estado sigue el tema de la app y no el del sistema.

**Service worker** (`public/sw.js`, artesanal, sin librerías): estáticos cache-first, imágenes stale-while-revalidate, API siempre en red, navegación network-first con página `/offline` precacheada.
- `PwaRegister` avisa con un botón "Actualizar" cuando hay versión nueva y revisa al volver al foreground — evita quedarse clavado en HTML viejo, el incidente que plastik sufrió dos veces en producción.
- `IosInstallHint`: Safari nunca ofrece botón de instalar, así que se explica la ruta por el menú Compartir.

**Correcciones de la revisión de código** (7 hallazgos, todos reales):
- El selector de `ThemeColorSync` nunca casaba (Next emite el meta sin atributo `media`), dejando el componente inerte.
- El aviso de actualización saltaba en la primera instalación: hay que comprobar en estado `installed`, porque `clients.claim()` ya ha fijado el controlador al llegar a `activated`.
- El footer quedaba debajo de la barra de pestañas, intocable en móvil.
- El service worker no registraba en desarrollo (cacheaba chunks para siempre), `cache.addAll` atómico podía dejar la app sin worker, la revalidación podía cortarse sin `waitUntil`, y con caché fría y red caída devolvía `undefined` (rompe `respondWith`).

**Verificación**: lint 0 errores · type-check limpio · build correcto · comprobado sirviendo la app real: manifest, service worker, iconos, splash y `/offline` responden 200, las etiquetas de iOS están presentes y el `apple-touch-icon` es RGB opaco.

### 2026-08-16 (4) — Sprint 1: Datos e imágenes ✅

**Pipeline de imágenes** (`scripts/images/`, todo autoalojado, nada de hotlinks):
- `drivers.ts` — 29 headshots oficiales vía OpenF1 → media service de F1. Resuelve el roster por sesiones (el endpoint no admite filtro por año) y casa nombres contra la BD con tabla de excepciones.
- `circuits.ts` — 36 trazados SVG: repo CC0 (nombres ya en formato Ergast) con F1DB como respaldo. Incluye **Madrid 2026**.
- `flags.ts` — 36 banderas circulares (MIT). Los mapas nacionalidad/país→ISO viven en `src/lib/countries.ts`, compartidos con el componente `CountryFlag`.
- `logos.ts` — 8 logos vía API de Commons (`imageinfo`) con User-Agent. Faltan 6 marcas no libres (Ferrari, Red Bull, Aston Martin, RB, Cadillac, AlphaTauri) → colocación manual en `public/images/constructors/<constructorId>.svg`.
- `seed-paths.ts` — vincula lo que exista en disco con la BD; limpia rutas huérfanas.

**Datos**:
- **Temporada 2026 cargada**: 23 carreras, 11 con resultados y clasificación, 4 sprints.
- **Seeder unificado** `scripts/seed/season.ts <años...>`: sustituye 10 archivos casi idénticos (uno por temporada y tipo). Añade User-Agent (Jolpica devuelve 403 sin él), control de ritmo con reintento ante 429, y rellena por fin las fechas de FP/quali/sprint que el schema tenía vacías.
- **Standings oficiales** (`scripts/seed/standings.ts`): nuevo modelo `DriverStanding` + `ConstructorStanding` poblados desde Jolpica. La página `/standings` ya no recalcula toda la temporada en memoria (además resolvía mal los desempates).

**Correcciones de modelo**:
- `permanentNumber` y `code` dejan de ser únicos: el **#1 pasa al campeón** cada año (Norris lo lleva en 2026) y los códigos se reutilizan entre épocas. Rompía el seed de 2026.
- `position` en standings pasa a nullable: los pilotos sin clasificar llegan como `positionText: "-"`.

**Interfaz**: fotos reales en la ficha de piloto (antes un icono genérico), banderas en tarjetas de piloto y calendario.

**Limpieza**: eliminados 16 scripts obsoletos (10 seeds por temporada + 6 de imágenes), `public/drivers/` con las 20 fotos manuales de diciembre y sus 3 documentos de instrucciones.

**Verificación**: lint 0 errores · type-check limpio · build correcto.

### 2026-08-16 (3) — Sprint 0: Saneamiento ✅
**Acción del usuario**: rotó la contraseña de la base de datos en Supabase (la anterior estuvo expuesta en el historial de git desde noviembre). Antes hubo que restaurar el proyecto, que Supabase había pausado por inactividad.

**Correcciones aplicadas**:
- `.env` actualizado con la nueva contraseña; conexión verificada (6 temporadas, 28 pilotos, 12 equipos intactos).
- **Bug DNF corregido** en los 6 seeds (results y sprint de 2023/2024/2025): ahora se evalúa `positionText` (que trae 'R'/'D'/'W'...) en vez de `position`. Además se creó `scripts/fix-dnf-positions.ts`, que **reparó 174 filas ya guardadas** (150 results + 24 sprint_results). Verificado: todas las carreras tienen exactamente un ganador.
- **Servicio Python**: `/compare` movido antes de `/{driver}` (Starlette lo capturaba como un piloto llamado "compare"); corregido el uso de `pick_fastest()`, que devuelve una vuelta y se estaba indexando con `.iloc[0]` (tomaba el primer valor de columna) — esto rompía la comparación aunque se arreglara el orden; prints de debug eliminados; los 404 ya no se convierten en 500; `fastf1>=3.8.0` (soporte 2026).
- **Nueva página `/constructors/[constructorId]`**: los enlaces desde 4 sitios daban 404. Incluye victorias, podios, puntos, pilotos e historial de resultados.
- **Configs duplicadas**: eliminados `tailwind.config.js` y `postcss.config.js`. El `.ts` superviviente hardcodeaba colores (habría roto el dark mode), así que ahora resuelve todo con `hsl(var(--token))` y se añadieron a `globals.css` las variables que faltaban (`--card`, `--popover`, `--destructive`, `--secondary`) en ambos temas.
- **Colisión `SessionType`** resuelta: el enum de `common.ts` pasa a llamarse `SessionName`.
- **ESLint migrado a flat config** (`eslint.config.mjs`): `next lint` ya no existe en Next 16, así que el CI habría fallado siempre. `npm run lint` → `eslint .`; los 4 errores existentes corregidos.
- `prisma/seed.ts` con import arreglado; singleton de Prisma en `/standings`; `error.tsx` y `not-found.tsx` globales; página `/test` de debug eliminada; `src/config/site.ts` con las rutas reales; scripts npm `seed:*` con el orden correcto documentado.
- **`/telemetry` blindada**: reventaba el build cuando OpenF1 no devuelve sesión (pausa entre carreras).
- **CI** (`.github/workflows/ci.yml`): lint + type-check + build para la web, e import smoke test para el servicio Python.

**Verificación**: lint 0 errores · type-check limpio (primera vez en el proyecto) · build correcto con las 23 rutas.

*Nota de método*: se usó la skill `code-review` sobre el diff completo, que detectó 5 problemas reales — incluidos el bug de `pick_fastest()`, que `next lint` ya no existe, y que borrar `tailwind.config.js` rompía el dark mode. Todos corregidos antes de commitear.

### 2026-08-16 (2) — Ajustes al plan
- Renombrado `PROGRESO.md` → `PROGRESO_RELANZAMIENTO_2026.md` para vincularlo explícitamente al plan de referencia.
- Aclarado el modelo de costes: Jolpica (API de datos históricos) y FastF1 (librería de telemetría) son ambos gratuitos; el único gasto era el hosting del servidor Python. Decidido: se usará el VPS propio del usuario → coste total $0/mes.

### 2026-08-16 — Auditoría y plan de relanzamiento
- Auditoría multiagente completa del repo: frontend, capa de datos, servicio Python, historia del proyecto.
- Investigación: ecosistema F1 2026 (Jolpica vivo, FastF1 3.8.x, parrilla de 11 equipos), PWA iOS 26, patrones PWA de plastik, diseño/UX, fuentes verificadas de imágenes (misterio de los 403 de Wikimedia resuelto: faltaba header User-Agent), deployment y seguridad.
- Plan de relanzamiento en 6 sprints documentado en `AUDITORIA_Y_PLAN_RELANZAMIENTO_2026.md` y como artifact visual: https://claude.ai/code/artifact/cd85e848-c8ea-465b-bd14-0a5f48603e50
- Commits: `efb0843` (trabajo WIP de imágenes de dic-2025 que estaba sin commitear), `4238f8c` (documento de auditoría y plan). Pusheados a `origin/main`.
- Creado este documento de progreso y acordadas las reglas de trabajo.

### 2025-12-28 — (histórico) Último trabajo antes de la pausa
- Commits `dee09b9` (servicio Python FastF1) y `20eb8af` (saneo de credenciales). Por la tarde: sprint de imágenes que quedó incompleto y sin commitear (recuperado el 2026-08-16 en `efb0843`).
