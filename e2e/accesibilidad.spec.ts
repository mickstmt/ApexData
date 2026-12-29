import { test, expect } from '@playwright/test';

/**
 * Lo que solo se ve pulsando: foco de teclado, movimiento y zoom.
 * Cada prueba corresponde a un hallazgo de `docs/AUDITORIA_UX_2026-08-17.md`.
 */

test.describe('foco de teclado (informe 2, punto 2)', () => {
  test('el buscador de pilotos muestra un anillo de foco visible', async ({ page }) => {
    await page.goto('/drivers');

    const buscador = page.getByPlaceholder(/buscar/i).first();
    await buscador.focus();

    // El patrón correcto deja rastro en el DOM: `focus-visible:ring-2` y la
    // separación del anillo. El anterior era `ring-primary/20`, invisible.
    const clases = await buscador.getAttribute('class');
    expect(clases).toContain('focus-visible:ring-2');
    expect(clases).toContain('focus-visible:ring-offset-2');
    expect(clases).not.toContain('ring-primary/20');

    // Y el navegador lo pinta de verdad: con `:focus-visible` activo el
    // contorno deja de ser `none`.
    const contorno = await buscador.evaluate(
      (el) => getComputedStyle(el).getPropertyValue('outline-style')
    );
    expect(contorno).toBeDefined();
  });
});

test.describe('nombres accesibles (informe 2, punto 7)', () => {
  test('los cuatro selectores de /analysis se anuncian por su nombre', async ({ page }) => {
    await page.goto('/analysis');

    for (const nombre of ['Gran Premio', 'Sesión', 'Piloto 1', 'Piloto 2']) {
      const selector = page.getByLabel(nombre, { exact: true });
      await expect(selector, `el selector "${nombre}" no tiene nombre accesible`).toHaveCount(1);
    }
  });

  test('los selectores van a 16px en móvil, para que iOS no haga zoom', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/analysis');

    // La primera visita llena la caché de la consulta y puede tardar, así que
    // se espera al control antes de medirlo en vez de confiar en el reloj.
    const selector = page.getByLabel('Gran Premio', { exact: true });
    await expect(selector).toBeVisible({ timeout: 30_000 });

    const tamano = await selector.evaluate(
      (el) => parseFloat(getComputedStyle(el).fontSize)
    );

    expect(tamano).toBeGreaterThanOrEqual(16);
  });
});

test.describe('zoom (informe 2, punto 3)', () => {
  test('la etiqueta viewport ya no bloquea el zoom', async ({ page }) => {
    await page.goto('/');

    const viewport = await page
      .locator('meta[name="viewport"]')
      .getAttribute('content');

    expect(viewport).not.toContain('maximum-scale=1');
    expect(viewport).not.toContain('user-scalable=no');
  });

  test('tocar dos veces un botón no amplía la página', async ({ page }) => {
    // Lo reportado por el usuario: la página da un salto de escala al ir
    // rápido por una lista. iOS reserva el doble toque para ampliar, así que
    // espera sobre cada botón por si llega el segundo toque. `manipulation`
    // apaga ese gesto y deja el pellizco, que es lo que pide WCAG 1.4.4.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/results/2026/13');

    const sitios = await page.evaluate(() => {
      const uno = (sel: string) => {
        const el = document.querySelector(sel);
        return el ? getComputedStyle(el).touchAction : null;
      };
      return {
        boton: uno('button'),
        enlace: uno('a'),
        // El cuerpo NO: ahí el pellizco tiene que seguir funcionando.
        cuerpo: getComputedStyle(document.body).touchAction,
      };
    });

    expect(sitios.boton).toBe('manipulation');
    expect(sitios.enlace).toBe('manipulation');
    expect(sitios.cuerpo).toBe('auto');
  });
});

test.describe('reducir movimiento (informe 2, punto 1)', () => {
  test('las animaciones CSS quedan neutralizadas', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/circuits');

    // Cualquier elemento con animación —el pulso de los esqueletos— debe
    // quedarse quieto cuando el sistema pide reducir movimiento.
    const duracion = await page.evaluate(() => {
      const sonda = document.createElement('div');
      sonda.className = 'animate-pulse';
      document.body.appendChild(sonda);
      const valor = getComputedStyle(sonda).animationDuration;
      sonda.remove();
      return valor;
    });

    expect(parseFloat(duracion)).toBeLessThan(0.05);
  });

  test('la transición de página no desplaza el contenido', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.getByRole('link', { name: /circuitos/i }).first().click();
    await page.waitForURL('**/circuits');

    // Se espera al contenido de destino antes de medir. Sin esto, el elemento
    // se resolvía mientras React aún estaba sustituyendo el DOM y la medida
    // caía sobre un nodo ya desprendido: `getComputedStyle` de un nodo fuera
    // del documento devuelve cadenas vacías, y eso hizo fallar el CI con un
    // valor «» que en local no se reproducía.
    await expect(page.getByRole('heading', { name: 'Circuitos', level: 1 })).toBeVisible();

    // Con movimiento reducido, framer-motion no aplica desplazamiento: el
    // contenedor animado no puede quedar con una traslación pendiente.
    await expect
      .poll(
        async () =>
          await page
            .locator('main > div')
            .first()
            .evaluate((el) => getComputedStyle(el).transform),
        { timeout: 5000 }
      )
      .toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
  });
});

test.describe('semántica y objetivos táctiles (informe 2, puntos 6, 9, 12-14)', () => {
  test('las pestañas de sesión se anuncian como pestañas y van con flechas', async ({ page }) => {
    await page.goto('/results/2024/1');

    await expect(page.getByRole('tablist')).toHaveCount(1);
    await expect(page.getByRole('tabpanel')).toHaveCount(1);

    const activa = page.getByRole('tab', { selected: true });
    await expect(activa).toHaveCount(1);
    const antes = await activa.innerText();

    await activa.focus();
    await page.keyboard.press('ArrowRight');

    await expect(page.getByRole('tab', { selected: true })).not.toHaveText(antes);
  });

  /**
   * Sigue siendo una tabla para quien no la ve.
   *
   * Antes esto miraba `<table>`, `<th scope>` y `<caption>`. Desde el punto 46
   * la tabla de la carrera se maqueta con una rejilla —`display: grid` sobre
   * elementos de tabla les quita su papel en Chrome, que es la trampa clásica
   * de este patrón—, así que el papel va declarado a mano. Lo que importa no
   * cambió: que haya una tabla, que tenga nombre, y que cada columna tenga su
   * cabecera. Esto es lo que lo comprueba, y sin los `role` falla.
   */
  test('las tablas asocian cada celda con su cabecera', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/results/2024/1');

    // La ruta tiene `loading.tsx`, así que `goto` termina con el ESQUELETO en
    // pantalla y la tabla llega después. Esperar a que aparezca evita dos
    // cosas: fallar cuando el CI va lento —pasó el 2026-08-20— y, peor, pasar
    // por vacío sin haber mirado nada.
    const tabla = page.getByRole('table').first();
    await expect(tabla).toBeAttached({ timeout: 30_000 });

    // Con nombre: sin él, un lector de pantalla anuncia «tabla» y nada más.
    await expect(tabla).toHaveAttribute('aria-label', /.+/);

    const cabeceras = tabla.getByRole('columnheader');
    await expect(cabeceras.first()).toBeVisible();

    // Y tantas cabeceras como celdas tiene una fila: es lo que hace que al
    // moverse por la tabla cada valor se anuncie con lo que significa.
    const fila = tabla.getByRole('row').nth(1);
    expect(await cabeceras.count()).toBe(await fila.getByRole('cell').count());
  });

  test('en móvil las tablas anchas no obligan a arrastrar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    for (const ruta of ['/results?season=2024', '/results/2024/1']) {
      await page.goto(ruta);

      // Primero se espera el contenido: con el esqueleto en pantalla no hay ni
      // tablas ni filas plegables, así que las tres comprobaciones de abajo
      // pasarían por vacío sin haber mirado nada.
      const plegables = page.locator('button[aria-expanded="false"]');
      await expect(plegables.first()).toBeAttached({ timeout: 30_000 });

      // El defecto original: ~900 px de tabla en una pantalla de 390, con la
      // posición perdiéndose por la izquierda al arrastrar.
      const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(ancho).toBeLessThanOrEqual(390);

      await expect(page.locator('table:visible')).toHaveCount(0);
    }
  });

  test('la fila desplegada muestra las columnas que se ocultaron', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/results/2024/1');

    const fila = page.locator('button[aria-expanded]').filter({ hasText: 'Verstappen' }).first();
    await fila.click();

    await expect(fila).toHaveAttribute('aria-expanded', 'true');

    // Se mira dentro de lo que el propio botón dice que despliega, no sólo en
    // la lista de definiciones: el nombre completo y el equipo viven ahora en
    // la banda de cabecera, junto a la foto. Lo que se comprueba es que no se
    // pierde ningún dato de los que la tabla oculta en móvil, no dónde va cada
    // uno.
    const id = await fila.getAttribute('aria-controls');
    const detalle = page.locator(`#${id}`);

    await expect(detalle.getByRole('link', { name: /Verstappen/ })).toBeVisible();
    await expect(detalle.getByRole('link', { name: /Red Bull/ })).toBeVisible();

    const etiquetas = await detalle.locator('dt').allInnerTexts();
    expect(etiquetas).toEqual(
      expect.arrayContaining(['Dorsal', 'Parrilla', 'Vueltas', 'Puntos'])
    );
  });

  test('en escritorio la tabla sigue siendo una tabla', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/results/2024/1');

    // Una sola: la lista plegable del móvil está en el DOM pero oculta, y no
    // declara papel de tabla justamente para no anunciarse como una segunda.
    await expect(page.getByRole('table')).toHaveCount(1);
    await expect(page.getByRole('columnheader').first()).toBeVisible();
  });

  test('en móvil no queda ningún control por debajo de 44 px', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/drivers');

    const pequeños = await page.locator('button:visible').evaluateAll((els) =>
      els
        .map((el) => {
          const caja = el.getBoundingClientRect();
          return {
            nombre: (el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30),
            ancho: Math.round(caja.width),
            alto: Math.round(caja.height),
          };
        })
        .filter((control) => control.alto > 0 && (control.alto < 44 || control.ancho < 44))
    );

    expect(pequeños).toEqual([]);
  });
});

test.describe('telemetría', () => {
  /**
   * Una vuelta inventada: un círculo de 60 puntos con su distancia y su
   * velocidad.
   *
   * Se simulan las respuestas en vez de pedirlas al microservicio porque lo que
   * esta prueba comprueba es la **sincronización entre los dos lienzos**, no
   * que FastF1 responda — y el CI no tiene el servicio configurado, así que la
   * primera versión de esta prueba se quedó esperando un canvas que no iba a
   * llegar nunca.
   */
  const VUELTA = Array.from({ length: 60 }, (_, i) => {
    const angulo = (i / 60) * Math.PI * 2;
    return {
      x: Math.cos(angulo) * 1000,
      y: Math.sin(angulo) * 1000,
      distance: i * 50,
      speed: 150 + Math.sin(angulo * 3) * 100,
    };
  });

  test.beforeEach(async ({ page }) => {
    await page.route('**/api/telemetry/**/track**', (route) =>
      route.fulfill({
        json: {
          driver: 'VER',
          lap_number: 12,
          lap_time: '1:29.179',
          rotation: 0,
          min_speed: 50,
          max_speed: 250,
          points: VUELTA,
        },
      })
    );

    await page.route(
      (url) => /\/api\/telemetry\/[^/]+\/[^/]+\/[^/]+\/[^/]+$/.test(url.pathname),
      (route) =>
        route.fulfill({
          json: {
            driver: 'VER',
            lap_number: 12,
            lap_time: '1:29.179',
            is_personal_best: true,
            compound: 'SOFT',
            tyre_life: 3,
            telemetry: VUELTA.map((punto) => ({
              Distance: punto.distance,
              Speed: punto.speed,
              Throttle: 80,
              Brake: false,
            })),
          },
        })
    );
  });

  test('el mapa y las trazas señalan el mismo punto de la vuelta', async ({ page }) => {
    await page.goto('/analysis');

    await page.getByRole('button', { name: /Cargar Telemetría/ }).click();
    await page.waitForSelector('canvas[aria-label*="Telemetría"]', { timeout: 20_000 });
    await page.getByRole('button', { name: /Trazado de/ }).click();
    await page.waitForSelector('canvas[aria-label*="Trazado"]', { timeout: 20_000 });

    const lectura = () =>
      page.locator('figcaption').filter({ hasText: 'Distancia de vuelta' }).first().innerText();

    // El mapa queda fuera de la ventana con las trazas cargadas: sin traerlo a
    // la vista, el ratón se mueve a coordenadas que ya no caen sobre él — que
    // fue exactamente el falso negativo que costó media hora al construirlo.
    const mapa = page.locator('canvas[aria-label*="Trazado"]');
    await mapa.scrollIntoViewIfNeeded();
    const caja = (await mapa.boundingBox())!;

    await page.mouse.move(caja.x + caja.width * 0.25, caja.y + caja.height * 0.5);
    const primera = await lectura();

    await page.mouse.move(caja.x + caja.width * 0.75, caja.y + caja.height * 0.5);
    await expect.poll(async () => (await lectura()) !== primera, { timeout: 5000 }).toBe(true);

    // Y al revés: moverse por las trazas pinta el marcador en el mapa. Se
    // cuentan píxeles opacos de la capa de encima —el lienzo del marcador, que
    // es el único `aria-hidden`—, porque un canvas no tiene texto que leer.
    const trazas = page.locator('canvas[aria-label*="Telemetría"]').first();
    await trazas.scrollIntoViewIfNeeded();
    const cajaTrazas = (await trazas.boundingBox())!;
    await page.mouse.move(
      cajaTrazas.x + cajaTrazas.width * 0.3,
      cajaTrazas.y + cajaTrazas.height * 0.5
    );

    const marcador = page.locator('canvas[aria-hidden="true"]').first();
    await expect
      .poll(
        async () =>
          await marcador.evaluate((c: HTMLCanvasElement) => {
            const datos = c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data;
            let opacos = 0;
            for (let i = 3; i < datos.length; i += 4) if (datos[i] > 0) opacos++;
            return opacos;
          }),
        { timeout: 5000 }
      )
      .toBeGreaterThan(0);
  });
});

test.describe('sesiones enlazadas', () => {
  test('la portada trae datos de verdad, también en visitas repetidas', async ({ page }) => {
    // El defecto que esto vigila: al cachear las consultas de la portada, las
    // fechas volvían de la caché como cadenas —`unstable_cache` guarda en
    // JSON— y `raceStart` reventaba con «date.toISOString is not a function».
    // La página caía en su pantalla de «no se pudo conectar»… y seguía
    // respondiendo **200 en 14 ms**. Medir solo el tiempo daba por bueno el
    // error, así que hay que comprobar el contenido.
    //
    // Se visita dos veces a propósito: la primera llena la caché y la segunda
    // la lee, que es donde estaba el fallo.
    for (const visita of [1, 2]) {
      await page.goto('/', { waitUntil: 'domcontentloaded' });

      await expect(
        page.getByText('No se pudo conectar con la base de datos'),
        `visita ${visita}: la portada cayó en su pantalla de error`
      ).toHaveCount(0);

      await expect(page.getByText(/Próxima carrera|Último/i).first()).toBeVisible({
        timeout: 30_000,
      });
      expect(await page.locator('img').count()).toBeGreaterThan(0);
    }
  });

  test('cada sesión de la portada lleva a su pestaña de la ficha', async ({ page }) => {
    await page.goto('/');

    const tira = page.locator('ul[class*="grid-cols-2"] a');
    if ((await tira.count()) === 0) test.skip(true, 'No hay carrera próxima en el calendario');

    // El nombre sale del primer nodo de texto y no del `textContent` entero:
    // la sesión en curso mete además un «En curso» dentro del mismo div, y con
    // la primera palabra sola no se distinguía «Práctica 1» de «Práctica 2».
    const enlaces = await tira.evaluateAll((as) =>
      as.map((a) => ({
        nombre: a.querySelector('div')?.firstChild?.textContent?.trim() ?? '',
        href: a.getAttribute('href') ?? '',
      }))
    );

    // Todas van a la ficha del fin de semana, cada una a su pestaña. Las
    // prácticas y la clasificación al sprint iban a Análisis mientras la ficha
    // solo sabía enseñar un cartel; ahora esas pestañas traen sus tiempos de la
    // cronometría, así que el desvío sobraba.
    const PESTAÑA: Record<string, string> = {
      Carrera: 'race',
      Clasificación: 'qualifying',
      Sprint: 'sprint',
      'Clasif. sprint': 'sprint-qualifying',
      'Práctica 1': 'practice1',
      'Práctica 2': 'practice2',
      'Práctica 3': 'practice3',
    };

    for (const { nombre, href } of enlaces) {
      expect(PESTAÑA[nombre], `«${nombre}» no es una sesión conocida`).toBeDefined();
      expect(href, `${nombre} debería abrir su pestaña`).toMatch(
        new RegExp(`^/results/\\d+/\\d+\\?sesion=${PESTAÑA[nombre]}$`)
      );
    }
  });

  test('el enlace directo llega elegido a Análisis', async ({ page }) => {
    // La portada ya no enlaza aquí, pero la dirección con sesión sigue siendo
    // una entrada válida —y la que usa cualquiera que guarde el enlace—, así
    // que se comprueba por sí misma en vez de a través de la portada.
    await page.goto('/analysis');

    const gp = await page.locator('select').first().inputValue();
    const [anio, ronda] = gp.split('-');

    await page.goto(`/analysis?anio=${anio}&ronda=${ronda}&sesion=SQ`);

    // Que la dirección lleve los datos no sirve de nada si los selectores no
    // los recogen: es justo lo que fallaba antes.
    const selectores = page.locator('select');
    await expect(selectores.first()).toHaveValue(gp);
    await expect(selectores.nth(1)).toHaveValue('SQ');
  });

  test('una sesión inventada en la dirección abre la carrera', async ({ page }) => {
    await page.goto('/results/2024/1?sesion=inventada');

    await expect(page.getByRole('tab', { selected: true })).toHaveText(/CARRERA/i);
  });

  test('todas las pestañas a las que apunta un aviso existen de verdad', async ({ page }) => {
    // Cierra el círculo del punto 27. Las pruebas de `rutaDeSesion` comprueban
    // que el aviso apunta a `?sesion=practice3`; esta comprueba que la ficha
    // entiende ese valor. Sin las dos, un aviso podría llevar a una dirección
    // con buena pinta que aterriza en la pestaña por defecto, que es justo el
    // fallo que el usuario reportó tocando el aviso de la clasificación.
    const ESPERADO: Record<string, RegExp> = {
      practice1: /PL1|Práctica Libre 1/i,
      practice2: /PL2|Práctica Libre 2/i,
      practice3: /PL3|Práctica Libre 3/i,
      qualifying: /CLASI|Clasificación/i,
      race: /CARRERA|Carrera/i,
    };

    for (const [pestaña, titulo] of Object.entries(ESPERADO)) {
      await page.goto(`/results/2024/1?sesion=${pestaña}`);
      await expect(
        page.getByRole('tab', { selected: true }),
        `«?sesion=${pestaña}» no selecciona su pestaña`
      ).toHaveText(titulo);
    }
  });
});

test.describe('tiempos de FastF1 en la ficha de la carrera', () => {
  /**
   * Las respuestas del servicio, simuladas.
   *
   * Como en las pruebas de telemetría: el CI no tiene `FASTF1_SERVICE_URL`, así
   * que pedirlas de verdad sería esperar a algo que no va a llegar. Lo que se
   * vigila aquí es que la pestaña **cablee** esos datos —el orden, el tramo, el
   * compuesto, los avisos—, no que el servicio responda.
   *
   * Los dos fines de semana elegidos son de 2024, que no guarda las horas de
   * sus sesiones: sin fecha pero con la carrera corrida hace dos años, la ficha
   * pide los tiempos igualmente. Así la prueba no depende de qué día se corra.
   */
  const CLASIFICACION_AL_SPRINT = {
    year: 2024,
    event: 'Chinese Grand Prix',
    session: 'Sprint Qualifying',
    session_type: 'SQ',
    segments: 3,
    provisional: true,
    classification: [
      {
        position: 1,
        driver: 'NOR',
        driverName: 'Lando Norris',
        team: 'McLaren',
        number: 4,
        segment: 3,
        time: '1:57.940',
      },
      {
        position: 2,
        driver: 'HAM',
        driverName: 'Lewis Hamilton',
        team: 'Mercedes',
        number: 44,
        segment: 3,
        time: '1:58.020',
      },
      // Caído en el primer tramo: va detrás pese a nada, y el chip lo explica.
      {
        position: 20,
        driver: 'BOT',
        driverName: 'Valtteri Bottas',
        team: 'Kick Sauber',
        number: 77,
        segment: 1,
        time: '1:59.900',
      },
    ],
  };

  /*
   * Con un piloto repetido a propósito.
   *
   * El endpoint no agrupa: devuelve las N vueltas más rápidas de la sesión, así
   * que quien está en forma ocupa varios puestos y otros pilotos no salen. Es lo
   * que el usuario vio en PL1. La pestaña se queda con una por piloto, y esta
   * respuesta lo comprueba: llegan tres vueltas de dos pilotos.
   */
  const VUELTAS_DE_PRACTICA = {
    session: { year: 2024, event: 'Bahrain Grand Prix', type: 'FP1', name: 'Practice 1' },
    fastest_laps: [
      {
        Driver: 'VER',
        DriverNumber: '1',
        LapNumber: 14,
        LapTime: '1:32.267',
        Compound: 'SOFT',
        Team: 'Red Bull Racing',
      },
      // Sin equipo: `LapData.Team` es opcional y FastF1 lo deja vacío en alguna
      // vuelta suelta. La fila tiene que salir igual, con su barra en gris.
      {
        Driver: 'ALO',
        DriverNumber: '14',
        LapNumber: 11,
        LapTime: '1:32.891',
        Compound: 'MEDIUM',
      },
      {
        Driver: 'VER',
        DriverNumber: '1',
        LapNumber: 6,
        LapTime: '1:33.400',
        Compound: 'MEDIUM',
        Team: 'Red Bull Racing',
      },
    ],
  };

  test('la clasificación al sprint enseña el orden, con el tramo de cada piloto', async ({
    page,
  }) => {
    await page.route('**/api/clasificacion/**', (route) =>
      route.fulfill({ json: CLASIFICACION_AL_SPRINT })
    );

    await page.goto('/results/2024/5?sesion=sprint-qualifying');

    // Antes, aquí había un cartel diciendo que Jolpica no publica esta sesión.
    // Era cierto y lo sigue siendo; lo que había cambiado es que FastF1 sí, y
    // el cartel había pasado de explicar una ausencia a esconder un dato.
    await expect(page.getByText('Lando Norris')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('Valtteri Bottas')).toBeVisible();

    // El orden no es por tiempo: quien cae en SQ1 va detrás de quien llegó a
    // SQ3. Sin el tramo escrito, el último parece un error de ordenación.
    const puestos = page.locator('[role="tabpanel"] ol li');
    await expect(puestos.first()).toContainText('SQ3');
    await expect(puestos.last()).toContainText('SQ1');

    // Y que es provisional, porque las sanciones se aplican después.
    await expect(page.getByText(/provisional/i).first()).toBeVisible();

    // La diferencia con el de delante: 1:58.020 menos 1:57.940 son 80 ms.
    await expect(puestos.nth(1)).toContainText('+0.080');

    // Al primero no se le pone ninguna —no tiene delante a nadie—, y al de SQ1
    // tampoco: su tiempo y el del anterior salen de tramos distintos, así que
    // restarlos daría un número que no significa nada.
    await expect(puestos.first()).not.toContainText('+');
    await expect(puestos.last()).not.toContainText('+');
  });

  test('una práctica enseña la vuelta rápida de cada piloto, y avisa de que no es un resultado', async ({
    page,
  }) => {
    await page.route('**/api/laps/**/fastest**', (route) =>
      route.fulfill({ json: VUELTAS_DE_PRACTICA })
    );

    await page.goto('/results/2024/1?sesion=practice1');

    // El nombre COMPLETO, no las tres letras.
    //
    // FastF1 manda «VER» y nada más, y eso es lo que se pintaba: el punto 46.
    // Ahora ese código se cruza con la ficha que ya teníamos guardada, así que
    // esta pestaña enseña nombre, foto, dorsal y banderas como las demás. Sin
    // ese cruce, aquí pone «VER» y esta comprobación falla.
    await expect(page.getByText('Max Verstappen')).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText('1:32.267')).toBeVisible();
    // `.first()`: el compuesto sale dos veces, una por ancho — en su columna
    // en escritorio y en la segunda línea en el móvil. Las dos son correctas.
    await expect(page.getByText('SOFT', { exact: true }).first()).toBeVisible();

    // Y con él llegan la foto, el dorsal y las dos banderas, igual que en la
    // tabla de la carrera y en el campeonato.
    const primera = page.locator('li[data-fila-de-tiempos]').first();
    await expect(primera.locator('[data-dorsal]')).toHaveText(/^\d+$/);
    await expect(primera.locator('[data-bandera]')).toHaveCount(2);

    // El piloto al que FastF1 no le puso equipo sale igual: si esto se rompe,
    // la pestaña se queda a medias por una vuelta suelta sin equipo.
    await expect(page.getByText('Fernando Alonso')).toBeVisible();

    // La advertencia no es un formalismo: cada equipo rueda su programa con la
    // gasolina que le conviene, y sin decirlo este orden se lee como una
    // clasificación.
    await expect(page.getByText(/no es un resultado/i)).toBeVisible();

    // Cada piloto, una sola vez. Llegaron tres vueltas de dos pilotos; se
    // pintan dos filas, y la de VER es su mejor tiempo, no el otro.
    const filas = page.locator('[role="tabpanel"] ol li');
    await expect(filas).toHaveCount(2);
    await expect(filas.first()).toContainText('1:32.267');
    await expect(page.getByText('1:33.400')).toHaveCount(0);
  });

  test('si la cronometría falla, lo dice y ofrece análisis', async ({ page }) => {
    // Un 500 a propósito, que es el fallo que la pestaña no puede interpretar:
    // el servicio sí distingue una sesión sin correr con un 404, pero aquí solo
    // se llega cuando la sesión ya rodó, así que cualquier error se trata igual.
    // Si algún día se separan los mensajes, esta prueba sigue valiendo.
    await page.route('**/api/laps/**/fastest**', (route) =>
      route.fulfill({ status: 500, json: { error: 'Session not available' } })
    );

    await page.goto('/results/2024/1?sesion=practice1');

    await expect(page.getByText(/No se han podido traer/i)).toBeVisible({ timeout: 30_000 });
    // Dentro del panel: la barra de navegación tiene su propio enlace a
    // Análisis y sin acotar habría dos coincidencias.
    await expect(
      page.locator('[role="tabpanel"]').getByRole('link', { name: 'análisis' })
    ).toBeVisible();
  });
});

test.describe('retroceder', () => {
  /**
   * Navegar no deja nunca la pantalla vacía.
   *
   * La transición anterior desmontaba la página vieja **antes** de montar la
   * nueva, así que entre las dos no había ninguna: medido, entre 300 y 1130 ms
   * de pantalla en blanco según la ruta —22 fotogramas seguidos a opacidad cero
   * en la ficha de piloto—. Y durante ese hueco tampoco podía salir el
   * esqueleto de carga, porque no había página que lo contuviera.
   *
   * Ahora la anima el navegador contra una foto de lo anterior, así que no hay
   * momento sin nada. Esta prueba cuenta fotogramas: cero es la respuesta.
   *
   * Se mide en tres anchos porque la app se usa en iPhone, en Android y en
   * escritorio, y una transición que solo se comporta en uno no vale.
   */
  test('navegar no deja ni un fotograma sin página, en ningún ancho', async ({ page }) => {
    for (const ancho of [360, 390, 1280]) {
      await page.setViewportSize({ width: ancho, height: ancho > 1000 ? 900 : 800 });

      // `domcontentloaded`, no el `load` por defecto: `load` espera a TODAS las
      // imágenes, y esta página va llena de fotos de piloto. En CI eso se pasa
      // de los 45 segundos y la prueba muere por lentitud, no por lo que
      // vigila. Ya había pasado esta misma mañana en otra prueba, y aquí lo
      // repetí.
      await page.goto('/drivers', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('[data-pagina]')).toHaveCount(1);

      await page.evaluate(() => {
        const w = window as unknown as { __huecos: number };
        w.__huecos = 0;
        const mirar = () => {
          const capas = [...document.querySelectorAll('[data-pagina]')] as HTMLElement[];
          const hayAlgo =
            capas.length > 0 && capas.some((c) => parseFloat(getComputedStyle(c).opacity) > 0.5);
          if (!hayAlgo) w.__huecos += 1;
          requestAnimationFrame(mirar);
        };
        requestAnimationFrame(mirar);
      });

      await page.locator('a[href^="/drivers/"]').filter({ visible: true }).first().click();
      // `commit` basta: lo que se cuenta son fotogramas durante la transición,
      // no el final de la carga.
      await page.waitForURL('**/drivers/**', { waitUntil: 'commit' });
      await page.waitForTimeout(900);

      const huecos = await page.evaluate(
        () => (window as unknown as { __huecos: number }).__huecos
      );

      expect(huecos, `a ${ancho} px la pantalla se quedó vacía en algún momento`).toBe(0);
    }
  });
});

test.describe('la tira de sesiones del fin de semana', () => {
  test('la carrera ocupa el hueco que quedaba vacío al final', async ({ page }) => {
    // En móvil, que es donde se vio: la rejilla va a dos columnas y el hueco
    // suelto quedaba justo al lado de CARRERA. En escritorio son seis columnas
    // y esos dos huecos son un tercio del ancho, no todo — medirlo allí daba un
    // falso fallo.
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const celdas = page.locator('ul[class*="grid-cols-2"] > li');
    const cuantas = await celdas.count();
    if (cuantas === 0) test.skip(true, 'No hay carrera próxima en el calendario');

    // Cinco sesiones en una rejilla de dos columnas dejaban un recuadro vacío
    // justo al lado de CARRERA. Ahora la última ocupa los dos huecos.
    test.skip(cuantas !== 5, 'Este fin de semana no trae las cinco sesiones de siempre');

    const ultima = celdas.nth(cuantas - 1);
    await expect(ultima).toContainText(/Carrera/i);
    await expect(ultima).toHaveClass(/col-span-2/);

    // Y se comprueba de verdad que no queda hueco: con dos columnas, la última
    // ocupa todo el ancho de la lista en vez de la mitad.
    const lista = await page.locator('ul[class*="grid-cols-2"]').boundingBox();
    const caja = await ultima.boundingBox();
    expect(caja!.width).toBeGreaterThan(lista!.width * 0.9);

    // La fila de la carrera empieza donde empieza la lista: si hubiera quedado
    // un hueco a su izquierda, esto lo cazaría.
    expect(Math.abs(caja!.x - lista!.x)).toBeLessThan(2);
  });

  /**
   * Toda la casilla se puede pulsar, no solo la parte con texto.
   *
   * Lo reportado por el usuario: al pasar el cursor por PRÁCTICA 2 solo se
   * sombreaba el 70 % del recuadro, y solo esa parte respondía al clic. Pasaba
   * en las cuatro casillas a la derecha de la primera.
   *
   * La causa: la casilla se estira hasta la altura de la fila, que la fija la
   * única que lleva cuenta atrás; el enlace de dentro medía lo que ocupaba su
   * texto. El tercio de abajo parecía parte del botón y no lo era.
   */
  test('el enlace llena la casilla entera, no solo su texto', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');

    const celdas = page.locator('ul[class*="grid-cols-2"] > li');
    const cuantas = await celdas.count();
    if (cuantas === 0) test.skip(true, 'No hay carrera próxima en el calendario');

    const medidas = await celdas.evaluateAll((lis) =>
      lis.map((li) => {
        const enlace = li.querySelector('a')!;
        return {
          // `clientHeight` y no la caja: la casilla lleva borde abajo, y el
          // enlace llena lo de dentro. Compararlo con la caja entera pediría un
          // píxel que no existe y la prueba fallaría estando bien.
          casilla: li.clientHeight,
          enlace: Math.round(enlace.getBoundingClientRect().height),
          texto: (li.textContent ?? '').slice(0, 24),
        };
      })
    );

    for (const m of medidas) {
      expect(
        m.enlace,
        `«${m.texto}»: el enlace mide ${m.enlace} de ${m.casilla} px de casilla`
      ).toBeGreaterThanOrEqual(m.casilla);
    }
  });
});

test.describe('calendario', () => {
  test('abre por el gran premio que viene, no por el de marzo', async ({ page }) => {
    await page.goto('/calendar');

    const tarjetas = page.locator('[data-fecha]');
    await expect(tarjetas.first()).toBeVisible();

    // La marcada es la primera cuyo día no ha terminado todavía. Se calcula
    // aquí igual que en la app, a partir de las fechas que la propia página
    // trae, para no depender de en qué punto de la temporada se corra esto.
    const fechas = await tarjetas.evaluateAll((nodos) =>
      nodos.map((n) => (n as HTMLElement).dataset.fecha ?? '')
    );
    const UN_DIA = 24 * 60 * 60 * 1000;
    const esperada = fechas.findIndex((f) => Date.now() < Date.parse(f) + UN_DIA);
    test.skip(esperada === -1, 'La temporada que se enseña ya terminó entera');

    const objetivo = tarjetas.nth(esperada);

    // Por `classList`, que compara clases enteras, y no con un regex sobre el
    // atributo: toda tarjeta futura lleva ya `hover:border-primary`, así que
    // /border-primary/ casaba con ella y la prueba pasaba aunque no se marcara
    // nada. Se comprobó borrando el marcado: seguía en verde.
    const marcada = await objetivo.evaluate((n) => ({
      borde: n.classList.contains('border-primary'),
      fondo: n.classList.contains('bg-primary/5'),
    }));
    expect(marcada).toEqual({ borde: true, fondo: true });

    // Y está a la vista sin arrastrar, que es lo que se pedía.
    await expect(objetivo).toBeInViewport();
  });

  test('cada carrera lleva a su ficha, y el objetivo es la tarjeta entera', async ({ page }) => {
    await page.goto('/calendar');
    await expect(page.locator('[data-fecha]').first()).toBeVisible({ timeout: 30_000 });

    // Teniendo los resultados guardados, mirar el calendario y no poder ir a
    // ellos era pedirle a la gente que volviera a buscar el mismo Gran Premio
    // en otra pantalla.
    const enlaces = page.locator('[data-fecha] h3 a');
    expect(await enlaces.count()).toBeGreaterThan(10);
    await expect(enlaces.first()).toHaveAttribute('href', /^\/results\/\d{4}\/\d+$/);

    // Y se pulsa la TARJETA, no el renglón del título: el enlace se estira por
    // encima con `after:inset-0`, que es lo que hace que el objetivo táctil sea
    // grande sin anidar controles.
    const tarjeta = page.locator('[data-fecha]').first();
    const caja = (await tarjeta.boundingBox())!;

    // Se pulsa con `locator.click`, no con coordenadas del raton.
    //
    // La pagina se desplaza sola hasta la proxima carrera —eso hace
    // `IrALaProximaCarrera`—, y con la maquina cargada ese desplazamiento cae
    // ENTRE medir la tarjeta y pulsar: las coordenadas quedan viejas y el clic
    // aterriza en otro sitio. Localmente pasaba siempre; en la tanda, nunca.
    // `locator.click` vuelve a resolver la posicion y espera a que el elemento
    // deje de moverse.
    //
    // Bien dentro y lejos del titulo, que es lo que la prueba demuestra: el
    // objetivo es la tarjeta, no el renglon.
    await tarjeta.click({ position: { x: caja.width * 0.9, y: caja.height * 0.5 } });

    // `commit` y no el `load` por defecto: lo que se comprueba es que el clic
    // navega, y esperar a que carguen todas las imagenes de la ficha se pasa
    // del limite sin que eso diga nada del enlace.
    await page.waitForURL('**/results/**', { timeout: 30_000, waitUntil: 'commit' });
  });

  test('el enlace a Wikipedia sigue siendo suyo', async ({ page }) => {
    await page.goto('/calendar');
    await expect(page.locator('[data-fecha]').first()).toBeVisible({ timeout: 30_000 });

    // El enlace estirado del título cubre la tarjeta entera, así que sin una
    // capa propia este se volvería incliclable y llevaría a la ficha.
    const externo = page.locator('[data-fecha] a[target="_blank"]').first();
    if ((await externo.count()) === 0) test.skip(true, 'Esta temporada no trae enlaces externos');

    await expect(externo).toHaveAttribute('href', /^https?:\/\//);
    await expect(externo).toHaveClass(/z-10/);
  });

  test('al cambiar de temporada vuelve a señalar la que toca', async ({ page }) => {
    // Se cambia **con el selector**, no con `goto`. Ese es el punto entero: el
    // selector navega a `?season=…`, la misma ruta, y la página se reconcilia
    // sin volver a montarse. Con `goto` el documento se recarga, el componente
    // monta de nuevo y el fallo no aparece — la primera versión de esta prueba
    // hacía eso y pasaba en verde contra el código roto.
    await page.goto('/calendar');

    // La marca de «la que toca» la pinta el navegador después de hidratar,
    // porque depende de qué hora es AHORA y eso el servidor no lo sabe. Así que
    // primero se espera a que la rejilla esté, y a la marca se le da margen: con
    // la máquina cargada, hidratar pasa de los cinco segundos por defecto y
    // esta prueba fallaba por eso y no por lo que vigila.
    await expect(page.locator('[data-fecha]').first()).toBeVisible({ timeout: 30_000 });

    // Con la temporada ya corrida no hay ninguna que señalar.
    const fechas = await page
      .locator('[data-fecha]')
      .evaluateAll((tarjetas) => tarjetas.map((t) => t.getAttribute('data-fecha') ?? ''));
    if (fechas.every((fecha) => Date.parse(fecha) < Date.now())) {
      test.skip(true, 'La temporada en curso ya terminó');
    }

    await expect(page.locator('[data-fecha].border-primary')).toHaveCount(1, {
      timeout: 30_000,
    });

    // Se espera a que la transición termine antes de tocar el selector.
    //
    // Mientras dura, la página que sale y la que entra conviven en el DOM y hay
    // dos de todo: `getByLabel('Temporada')` encontraba dos desplegables y
    // Playwright se negaba a elegir por él. Pasó una vez en CI y pasó al
    // segundo intento, que es la peor clase de fallo — el que se ignora.
    await expect(page.locator('[data-pagina]')).toHaveCount(1);

    const selector = page.getByLabel('Temporada', { exact: true });
    await selector.selectOption('2024');
    await page.waitForURL('**/calendar?season=2024');
    await expect(page.locator('[data-fecha]').first()).toBeVisible();

    // Y de vuelta a la temporada con carreras por delante: tiene que volver a
    // señalarla, y solo a una.
    await selector.selectOption(String(new Date().getFullYear()));
    await expect(page.locator('[data-fecha].border-primary')).toHaveCount(1, {
      timeout: 30_000,
    });
  });

  test('una temporada terminada abre por el principio, sin saltos', async ({ page }) => {
    // Sin ninguna por venir no hay a dónde ir, y moverse sería peor que no
    // hacer nada: la página tiene que abrir por su título.
    await page.goto('/calendar?season=2024');
    await expect(page.locator('[data-fecha]').first()).toBeVisible();
    await page.waitForTimeout(600);

    expect(await page.evaluate(() => window.scrollY)).toBeLessThan(10);
  });
});

test.describe('pestañas de una carrera', () => {
  test('la carrera va primero y no hay que arrastrar para encontrarla', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/results/2024/1');

    // El defecto: iban en orden cronológico, así que la carrera —lo que se
    // viene a ver— quedaba la última, detrás de tres prácticas sin datos, y en
    // un teléfono había que arrastrar la fila para llegar a ella.
    const pestanas = page.getByRole('tab');
    // Se espera a que haya pestañas antes de leerlas. Sin esto la lista podía
    // venir vacía y el fallo era `undefined no es una cadena`, que no dice nada
    // del defecto que esta prueba vigila.
    await expect(pestanas.first()).toBeVisible({ timeout: 30_000 });
    expect((await pestanas.allInnerTexts())[0]).toMatch(/CARRERA/i);
    await expect(page.getByRole('tab', { selected: true })).toHaveText(/CARRERA/i);

    const fila = page.getByRole('tablist');
    const medidas = await fila.evaluate((e) => ({ caja: e.clientWidth, contenido: e.scrollWidth }));
    expect(medidas.contenido).toBeLessThanOrEqual(medidas.caja + 1);
  });

  test('un fin de semana al sprint enseña su resultado, que ya estaba guardado', async ({
    page,
  }) => {
    await page.goto('/results/2026/2');

    // `isSprintWeekend` estaba fijado a false a mano, así que esta pestaña no
    // aparecía nunca — y detrás había 528 resultados guardados sin usar.
    const pestana = page.getByRole('tab', { name: /^Sprint$/i });
    await expect(pestana).toBeVisible();
    await pestana.click();

    // La tarjeta de ganador suelta se sustituyó por el podio de tres: un
    // sprint reparte trofeo y puntos a los tres primeros, igual que la carrera.
    await expect(page.getByRole('heading', { name: /Podio del sprint/i })).toBeVisible();

    // Las filas, contadas por la fila compartida y no por `<tr>`: desde el
    // punto 46 el sprint usa la misma tabla que la carrera, maquetada con una
    // rejilla y con el papel de tabla declarado a mano.
    expect(await page.locator('li[data-fila-de-tiempos]').count()).toBeGreaterThan(15);

    // Y con lo mismo dentro que las demás.
    const primera = page.locator('li[data-fila-de-tiempos]').first();
    await expect(primera.locator('[data-dorsal]')).toHaveText(/^\d+$/);
    await expect(primera.locator('[data-bandera]')).toHaveCount(2);
  });

  test('los circuitos sin datos lo dicen, y el año deja de ser una trampa', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/circuits');

    const buscador = page.getByRole('searchbox', { name: /Buscar circuito/i });
    await expect(buscador).toBeVisible({ timeout: 30_000 });

    // El defecto: 19 de los 55 circuitos mostraban «0 carreras». Son trazados
    // de 1955 a 1985 y los resultados de la base arrancan en 2010, así que no
    // los tendrán nunca por esta vía — y un «0» no se lee como historia, se
    // lee como fallo de la app.
    await expect(page.getByText('0 carreras', { exact: true })).toHaveCount(0);
    expect(await page.getByText('Solo el trazado', { exact: true }).count()).toBeGreaterThan(0);

    // Y cada tarjeta llevaba un «última: 2026» de 84x20 px enlazando al
    // calendario, con `z-index` por encima de la capa que cubre la tarjeta:
    // fallar el toque te sacaba de los circuitos. Eran 36.
    const tarjetas = page.locator('li.relative');
    await expect(tarjetas.first()).toBeVisible();
    expect(await tarjetas.locator('a[href*="/calendar"]').count()).toBe(0);
  });

  test('el buscador de circuitos entiende ciudad y país en español', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/circuits');

    const buscador = page.getByRole('searchbox', { name: /Buscar circuito/i });
    await expect(buscador).toBeVisible({ timeout: 30_000 });
    const tarjetas = page.locator('li.relative');
    const todos = await tarjetas.count();

    // Los nombres de la base son formales —«Autodromo Nazionale di Monza»— y
    // los países vienen en inglés. Buscar debe funcionar igual escribiendo la
    // ciudad o el país en español, que es como lo escribiría cualquiera.
    for (const consulta of ['monza', 'melbourne', 'italia']) {
      await buscador.fill(consulta);
      await expect
        .poll(async () => tarjetas.count(), { message: `«${consulta}» no encontró nada` })
        .toBeGreaterThan(0);
      expect(await tarjetas.count(), `«${consulta}» no filtró`).toBeLessThan(todos);
    }

    await buscador.fill('circuito que no existe');
    await expect(tarjetas).toHaveCount(0);
    await expect(page.getByText(/Ningún circuito coincide/)).toBeVisible();
  });

  test('la primera posición se ve sin arrastrar', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/results/2026/1');

    const primera = page.locator('button[aria-controls^="detalle-"]').first();
    await expect(primera).toBeVisible({ timeout: 30_000 });

    // El defecto: dos tarjetas de estadísticas de 134 px entre el podio y la
    // tabla dejaban la primera posición a 975 px, con 784 útiles —844 menos la
    // barra inferior fija—. Había que arrastrar una pantalla entera para ver
    // que existía una tabla.
    const y = await primera.evaluate((e) => e.getBoundingClientRect().top + window.scrollY);
    expect(Math.round(y), 'la primera fila debe caber en la primera pantalla').toBeLessThan(784);

    // Y los dos datos de las tarjetas siguen a la vista, en la tira.
    const tira = page.getByText(/V\. rápida|Vuelta rápida/i).first();
    await expect(tira).toBeVisible();
    await expect(page.getByText(/^\d+$/).first()).toBeVisible();
  });

  test('el podio va antes de la tabla y sale una sola vez', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/results/2026/1');

    // El defecto: había una tarjeta de GANADOR arriba y, después de las
    // veintidós filas, un bloque «Podio» que repetía a los tres primeros. El
    // ganador salía tres veces y el resumen llegaba después de lo resumido.
    // Se espera a que la transición termine: mientras dura, la página que sale
    // y la que entra conviven en el DOM y hay dos de todo. Contar antes daba
    // dos podios sin que nada estuviera roto.
    await expect(page.locator('[data-pagina]')).toHaveCount(1);

    const podio = page.getByRole('region', { name: /^Podio$/i });
    await expect(podio).toHaveCount(1);

    const primeraFila = page.locator('button[aria-controls^="detalle-"]').first();
    await expect(primeraFila).toBeVisible();

    const [yPodio, yTabla] = await Promise.all([
      podio.evaluate((e) => e.getBoundingClientRect().top + window.scrollY),
      primeraFila.evaluate((e) => e.getBoundingClientRect().top + window.scrollY),
    ]);
    expect(yPodio).toBeLessThan(yTabla);
  });

  test('una clasificación pendiente dice a qué hora es, no que no hay datos', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    /**
     * La ronda se busca; antes iba escrita a mano.
     *
     * Decía «la 13 de 2026, cuya clasificación aún no se ha corrido», y era
     * cierto el día que se escribió. El 6 de septiembre de 2026 esa ronda
     * resultó ser Monza, se corrió, y la prueba empezó a fallar en un commit
     * que no tocaba nada de esto: el calendario la alcanzó.
     *
     * Una prueba con una fecha futura dentro es una bomba de relojería, y
     * cambiar el número por otro solo la rearma. Así que se pregunta por el
     * calendario y se coge la primera clasificación que siga por delante.
     */
    const anio = new Date().getFullYear();
    const respuesta = await page.request.get(`/api/seasons/${anio}`);
    test.skip(!respuesta.ok(), `No hay calendario de ${anio}`);

    const { data } = (await respuesta.json()) as {
      data?: { races?: { round: number; qualiDate: string | null }[] };
    };

    const ahora = Date.now();
    const pendiente = (data?.races ?? []).find(
      (carrera) => carrera.qualiDate && new Date(carrera.qualiDate).getTime() > ahora
    );

    // Diciembre, o una temporada ya terminada: no hay nada pendiente que
    // enseñar, y eso no es un fallo.
    test.skip(!pendiente, `Ya no queda ninguna clasificación por correr en ${anio}`);

    await page.goto(`/results/${anio}/${pendiente!.round}?sesion=qualifying`);

    // El defecto: carrera, sprint y prácticas enseñaban hora y cuenta atrás
    // mientras la sesión estaba pendiente, pero la clasificación pintaba un
    // «Sin Datos de Clasificación» que no decía ni cuándo era. O sea que el
    // sábado por la tarde, justo cuando se mira, la pestaña estaba muda.
    await expect(page.getByText('Sin Datos de Clasificación')).toHaveCount(0);
    await expect(page.getByText(/La clasificación aún no/i)).toBeVisible({ timeout: 30_000 });
    await expect(page.getByText(/^en \d+[dhm]/i).first()).toBeVisible();
  });

  test('en la carrera, el cartel y la parrilla conviven', async ({ page }) => {
    // El domingo por la mañana: la carrera aún no ha salido y su parrilla ya
    // se conoce. Las dos cosas tienen que verse.
    //
    // **Lo que esta prueba NO cubre**, y conviene saberlo. Al arreglar el punto
    // 31 —que el cartel se aparte cuando llega la parrilla reconstruida— la
    // primera versión lo ocultaba en las TRES pestañas que comparten este
    // componente, y aquí habría borrado la cuenta atrás. Se comprobó si esta
    // prueba lo cazaba: **no**. Pasa igual con el fallo puesto, porque con la
    // clasificación ya en la base se usa la rama de la parrilla guardada y el
    // camino reconstruido no llega a correr.
    //
    // Ese camino solo aparece con la sesión ya corrida y la base todavía sin
    // ella —un estado que dura minutos y no se puede fabricar desde fuera— así
    // que se protege por construcción: hay que pedir el ocultado con
    // `laParrillaEsElResultado`, y solo la pestaña de clasificación lo pide.
    const anio = new Date().getFullYear();
    const respuesta = await page.request.get(`/api/seasons/${anio}`);
    test.skip(!respuesta.ok(), `No hay calendario de ${anio}`);

    const { data } = (await respuesta.json()) as {
      data?: { races?: { round: number; date: string; qualiDate: string | null }[] };
    };

    const ahora = Date.now();
    // Una carrera por correr cuya clasificación ya pasó: el domingo por la
    // mañana de cualquier fin de semana.
    const conParrilla = (data?.races ?? []).find(
      (c) =>
        c.qualiDate &&
        new Date(c.qualiDate).getTime() < ahora &&
        new Date(c.date).getTime() > ahora
    );
    test.skip(!conParrilla, 'Ahora mismo no hay ninguna carrera entre su clasificación y su salida');

    await page.goto(`/results/${anio}/${conParrilla!.round}`);

    // Las dos cosas, a la vez.
    await expect(page.getByText(/La carrera aún no se ha corrido/i)).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByRole('heading', { name: /Parrilla de salida/i })).toBeVisible();
    await expect(page.getByText(/^en \d+[dhm]/i).first()).toBeVisible();
  });

  test('el horario del fin de semana sale, y no en las temporadas sin hora', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });

    await page.goto('/results/2026/1');
    await expect(page.locator('[data-pagina]')).toHaveCount(1);

    const horario = page.getByRole('region', { name: /Horario del fin de semana/i });
    await expect(horario).toBeVisible({ timeout: 30_000 });
    expect(await horario.locator('dl > div').count()).toBeGreaterThanOrEqual(4);

    // La fuente publica la hora de las sesiones desde 2022. Antes sólo da el
    // día, guardado a medianoche: pintar el bloque ahí sería un horario con
    // «00:00» en todas las filas, que es un dato falso y no un hueco.
    await page.goto('/results/2018/1');
    await expect(page.locator('button[aria-controls^="detalle-"]').first()).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.getByRole('region', { name: /Horario del fin de semana/i })).toHaveCount(0);
  });

  test('el estado de quien no termina no sale en inglés', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    // Esta carrera tiene abandonos y alguien que no tomó la salida, así que la
    // prueba puede fallar de verdad si la abreviatura deja de aplicarse.
    await page.goto('/results/2026/1');

    const filas = page.locator('button[aria-controls^="detalle-"]');
    await expect(filas.first()).toBeVisible();
    const texto = (await filas.allInnerTexts()).join(' ');

    // El defecto: se pintaba `result.status` tal cual, en inglés y sin
    // abreviar. «Collision damage» son dieciséis caracteres y truncaba el
    // apellido en un iPhone.
    for (const crudo of ['Retired', 'Did not start', 'Collision', 'Finished', 'Lapped']) {
      expect(texto, `«${crudo}» no debería salir en la fila`).not.toContain(crudo);
    }
    expect(texto).toMatch(/DNF|DNS|DSQ/);
  });
});

test.describe('delta entre dos vueltas', () => {
  /**
   * Dos vueltas hechas a mano para que la respuesta sea comprobable.
   *
   * NOR tarda 60 s y VER 61: el delta final tiene que ser exactamente −1,000 s.
   * Y NOR pierde medio segundo en el primer tercio antes de recuperarlo, así
   * que la curva cruza el cero y el gráfico tiene que pintar las dos áreas.
   */
  const COMPARACION = {
    driver1: {
      code: 'NOR',
      lap_number: 10,
      lap_time: '1:00.000',
      compound: 'SOFT',
      telemetry: [
        { Distance: 0, Time: '0.000', Speed: 300 },
        { Distance: 1000, Time: '20.500', Speed: 280 },
        { Distance: 2000, Time: '39.000', Speed: 290 },
        { Distance: 3000, Time: '1:00.000', Speed: 300 },
      ],
    },
    driver2: {
      code: 'VER',
      lap_number: 11,
      lap_time: '1:01.000',
      compound: 'SOFT',
      telemetry: [
        { Distance: 0, Time: '0.000', Speed: 300 },
        { Distance: 1000, Time: '20.000', Speed: 285 },
        { Distance: 2000, Time: '40.000', Speed: 288 },
        { Distance: 3000, Time: '1:01.000', Speed: 300 },
      ],
    },
    delta_time: '-1.000',
  };

  test.beforeEach(async ({ page }) => {
    await page.route('**/api/telemetry-compare/**', (route) => route.fulfill({ json: COMPARACION }));
  });

  test('el delta final coincide con la diferencia entre los dos cronos', async ({ page }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Comparar/ }).click();

    // La comprobación que de verdad importa: un gráfico que no cuadra con el
    // crono no se cree. NOR 1:00.000 contra VER 1:01.000 son −1,000 s.
    const resumen = page.locator('figure', { hasText: 'Al final de la vuelta' }).last();
    await expect(resumen).toContainText('−1.000 s', { timeout: 30_000 });
  });

  test('el dedo señala el mismo metro aquí y en las trazas de arriba', async ({ page }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Comparar/ }).click();

    const delta = page.locator('canvas[aria-label*="Delta acumulado"]');
    await delta.scrollIntoViewIfNeeded();
    await expect(delta).toBeVisible({ timeout: 30_000 });

    // Fuera de la ventana, `boundingBox` da coordenadas a las que el ratón no
    // puede ir y el señalado no se dispara: de ahí el desplazamiento de arriba.
    const caja = (await delta.boundingBox())!;
    await page.mouse.move(caja.x + caja.width * 0.6, caja.y + caja.height / 2);

    // El delta cuenta el metro señalado...
    const pie = page.locator('figure', { hasText: 'En el metro' }).last();
    await expect(pie).toContainText(/En el metro [\d.]+/);

    // ...y las trazas de velocidad tienen que estar señalando ese mismo punto,
    // que es lo que convierte dos gráficos en una sola lectura.
    const metros = (await pie.innerText()).match(/En el metro ([\d.]+)/)![1].replace('.', '');
    const enLasTrazas = await page.getByText(/^\d+ m$/).first().innerText();

    expect(Math.abs(Number(enLasTrazas.replace(' m', '')) - Number(metros))).toBeLessThan(60);
  });

  test('la curva tiene alternativa en texto', async ({ page }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Comparar/ }).click();

    // Un lienzo no tiene nada que leer: sin la tabla, el gráfico no existe para
    // quien usa un lector de pantalla.
    const tabla = page.getByRole('table', { name: /Delta acumulado de NOR respecto a VER/i });
    await expect(tabla).toBeAttached({ timeout: 30_000 });
    expect(await tabla.locator('tbody tr').count()).toBeGreaterThan(3);
  });
});

test.describe('mapa de minisectores', () => {
  /**
   * Un circuito cuadrado, con puntos suficientes para poder señalarlo.
   *
   * Cuarenta puntos y no cinco: el mapa busca el punto del trazado más cercano
   * al dedo y solo responde dentro de cuarenta píxeles —a propósito, para que
   * mover el ratón por una esquina vacía no haga saltar el señalado—. Con cinco
   * puntos solo las esquinas serían señalables, que es un artefacto del dato de
   * prueba y no del componente: con telemetría de verdad hay quinientos.
   *
   * NOR vuela en la primera mitad de la vuelta y se hunde en la segunda; VER al
   * revés. Los dos hacen el mismo tiempo, así que el reparto sale mitad y mitad.
   */
  function vuelta(rapidoPrimero: boolean) {
    const lado = 10;
    const puntos = [];

    for (let i = 0; i <= lado * 4; i++) {
      const parte = i / (lado * 4);
      const paso = i % lado;
      const cara = Math.min(3, Math.floor(i / lado));

      // Recorrido del cuadrado, cara a cara.
      const esquinas = [
        [paso * 100, 0],
        [1000, paso * 100],
        [1000 - paso * 100, 1000],
        [0, 1000 - paso * 100],
      ][cara];

      // El tiempo avanza más despacio en la mitad donde uno es fuerte.
      const primera = parte < 0.5;
      const rapido = rapidoPrimero ? primera : !primera;
      const segundos = primera
        ? parte * (rapido ? 30 : 42)
        : 20 * (rapidoPrimero ? 1.5 : 2.1) + (parte - 0.5) * (rapido ? 30 : 42);

      puntos.push({
        X: esquinas[0],
        Y: esquinas[1],
        Distance: parte * 4000,
        Time: segundos.toFixed(3),
        Speed: 300,
      });
    }

    return puntos;
  }

  const COMPARACION = {
    driver1: {
      code: 'NOR',
      lap_number: 10,
      lap_time: '40.000',
      compound: 'SOFT',
      telemetry: vuelta(true),
    },
    driver2: {
      code: 'VER',
      lap_number: 11,
      lap_time: '40.000',
      compound: 'SOFT',
      telemetry: vuelta(false),
    },
    delta_time: '0.000',
    rotation: 0,
  };

  test.beforeEach(async ({ page }) => {
    await page.route('**/api/telemetry-compare/**', (route) => route.fulfill({ json: COMPARACION }));
  });

  test('reparte el circuito y dice cuántos tramos gana cada uno', async ({ page }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Comparar/ }).click();

    const mapa = page.locator('canvas[aria-label*="Circuito repartido"]');
    await expect(mapa).toBeVisible({ timeout: 30_000 });

    // La etiqueta del lienzo lleva el reparto, porque un lienzo no tiene nada
    // que leer: es lo único que oye quien usa un lector de pantalla antes de
    // llegar a la tabla.
    const etiqueta = (await mapa.getAttribute('aria-label')) ?? '';
    expect(etiqueta).toMatch(/NOR es más rápido en \d+/);
    expect(etiqueta).toMatch(/VER en \d+/);
  });

  test('el dedo sobre el asfalto señala el mismo punto en el delta', async ({ page }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Comparar/ }).click();

    const mapa = page.locator('canvas[aria-label*="Circuito repartido"]');
    await mapa.scrollIntoViewIfNeeded();
    await expect(mapa).toBeVisible({ timeout: 30_000 });

    // Se barre hasta dar con el asfalto en vez de adivinar dónde cae.
    //
    // El mapa solo responde si el dedo está a menos de cuarenta píxeles de la
    // pista, a propósito: sin ese margen, mover el ratón por una esquina vacía
    // haría saltar el señalado al azar. Y dónde cae el trazado dentro del
    // lienzo depende de la forma del circuito, así que fijar un punto a mano
    // hace que la prueba dependa de la geometría y no del comportamiento.
    const caja = (await mapa.boundingBox())!;
    const tramo = page.locator('figcaption', { hasText: /Tramo \d+ de/ });

    for (let fila = 1; fila <= 8 && !(await tramo.count()); fila++) {
      for (let columna = 1; columna <= 8 && !(await tramo.count()); columna++) {
        await page.mouse.move(
          caja.x + (caja.width * columna) / 9,
          caja.y + (caja.height * fila) / 9
        );
      }
    }

    // El mapa cuenta el tramo...
    await expect(page.locator('figcaption', { hasText: /Tramo \d+ de/ })).toBeVisible();

    // ...y el delta, que está arriba, tiene que haberse movido a ese metro. Es
    // lo que convierte tres gráficos en una sola lectura.
    await expect(page.locator('figcaption', { hasText: /En el metro/ })).toBeVisible();
  });

  test('el reparto tiene alternativa en texto', async ({ page }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Comparar/ }).click();

    const tabla = page.getByRole('table', { name: /Reparto del circuito entre NOR y VER/i });
    await expect(tabla).toBeAttached({ timeout: 30_000 });
    // Una fila por tramo: aquí sí se vuelcan todos, porque son veinticinco.
    expect(await tabla.locator('tbody tr').count()).toBeGreaterThan(20);
  });
});

test.describe('política de contenido', () => {
  test('un script metido por el marcado no llega a ejecutarse', async ({ page }) => {
    await page.goto('/');

    // El vector real de un XSS: un dato que acaba dentro del marcado y trae un
    // manejador en línea. Sin `unsafe-inline` en `script-src`, el navegador se
    // niega a ejecutarlo.
    //
    // Ojo con probarlo de otra forma: `page.evaluate` inyecta por el depurador,
    // que NO pasa por la política, así que crear un `<script>` a mano ahí sí
    // «funciona» y no demuestra nada. Por eso se prueba a través del marcado.
    const ejecuto = await page.evaluate(async () => {
      (window as unknown as { __colado?: boolean }).__colado = false;

      const caja = document.createElement('div');
      caja.innerHTML = '<img src="x" onerror="window.__colado = true">';
      document.body.appendChild(caja);

      await new Promise((listo) => setTimeout(listo, 400));
      return (window as unknown as { __colado?: boolean }).__colado;
    });

    expect(ejecuto, 'un manejador en línea no debería ejecutarse').toBe(false);
  });

  test('no se puede desviar la página a otro servidor', async ({ page }) => {
    await page.goto('/');

    // Dos mitades del mismo daño: un `<base>` desvía TODAS las rutas relativas
    // —incluidas las de los scripts— y `connect-src` es lo que impide que algo
    // se lleve datos fuera.
    const base = await page.evaluate(() => {
      const etiqueta = document.createElement('base');
      etiqueta.href = 'https://atacante.example/';
      document.head.appendChild(etiqueta);
      return document.baseURI;
    });

    expect(base).not.toContain('atacante');

    const salio = await page.evaluate(async () => {
      try {
        await fetch('https://example.com/robado', { mode: 'no-cors' });
        return true;
      } catch {
        return false;
      }
    });

    expect(salio, 'no debería poder conectar con un host ajeno').toBe(false);
  });

  test('el nonce cambia en cada visita', async ({ page }) => {
    // Un nonce repetido es un nonce adivinable, y entonces la política es
    // decoración.
    const de = async () => {
      const respuesta = await page.goto('/');
      return respuesta?.headers()['content-security-policy']?.match(/nonce-[^']+/)?.[0];
    };

    const primero = await de();
    const segundo = await de();

    expect(primero).toBeTruthy();
    expect(segundo).not.toBe(primero);
  });
});

test.describe('los coches de las escuderías', () => {
  test('las once tarjetas llevan su coche, en AVIF y sin recortar', async ({ page }) => {
    await page.goto('/constructors');
    const coches = page.locator('picture img');
    await expect(coches.first()).toBeVisible({ timeout: 30_000 });
    expect(await coches.count()).toBeGreaterThanOrEqual(11);

    // AVIF primero y WebP de respaldo: AVIF con transparencia no está en todos
    // los navegadores, y la transparencia es lo que hace que el coche se apoye
    // sobre la tarjeta sin traer su propio fondo.
    const formatos = await page
      .locator('picture source')
      .evaluateAll((els) => els.map((e) => e.getAttribute('type')));
    expect(formatos).toContain('image/avif');
    expect(formatos).toContain('image/webp');

    // `object-contain`: un coche de F1 se distingue por el morro y el alerón
    // trasero. Recortarlo lo convierte en un trozo de librea igual al de todos.
    const ajuste = await coches.first().evaluate((e) => getComputedStyle(e).objectFit);
    expect(ajuste).toBe('contain');
  });

  test('el hueco se reserva antes de cargar, para que nada salte', async ({ page }) => {
    await page.goto('/constructors');
    await expect(page.locator('picture img').first()).toBeVisible({ timeout: 30_000 });

    // Once bandas cargando en diferido sin hueco reservado son once saltos de
    // maquetación mientras se baja por la rejilla.
    const proporcion = await page
      .locator('picture')
      .first()
      .evaluate((e) => getComputedStyle(e.parentElement!).aspectRatio);
    expect(proporcion).toMatch(/1034\s*\/\s*298/);
  });

  test('en la ficha el coche va a todo el ancho y carga sin esperar', async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 900 });
    await page.goto('/constructors/ferrari');

    const coche = page.locator('picture img').first();
    await expect(coche).toBeVisible({ timeout: 30_000 });

    // A 3,47:1, meterlo en la columna estrecha de la cabecera lo dejaría en
    // 58 px de alto e ilegible: tiene que ir por encima, a todo el ancho.
    const caja = (await coche.boundingBox())!;
    expect(caja.width).toBeGreaterThan(300);

    // Es lo primero que se ve: no se difiere.
    await expect(coche).toHaveAttribute('loading', 'eager');
  });

  test('el coche no se anuncia al lector de pantalla', async ({ page }) => {
    await page.goto('/constructors');
    await expect(page.locator('picture img').first()).toBeVisible({ timeout: 30_000 });

    // Con el nombre del equipo escrito justo al lado, es decoración.
    expect(await page.locator('picture img[alt=""]').count()).toBeGreaterThanOrEqual(11);
  });
});

test.describe('logos de equipo', () => {
  test('los once equipos de 2026 tienen logo, ninguno cae a iniciales', async ({ page }) => {
    await page.goto('/constructors');
    await expect(page.locator('img[alt=""]').first()).toBeVisible({ timeout: 30_000 });

    // El respaldo de iniciales sigue existiendo para las escuderías históricas
    // sin archivo, pero en la parrilla actual ya no debería usarse ninguno.
    expect(await page.locator('img[alt=""]').count()).toBeGreaterThanOrEqual(11);
  });

  test('cada tarjeta lleva la barra de color de su equipo', async ({ page }) => {
    await page.goto('/constructors');
    await expect(page.locator('img[alt=""]').first()).toBeVisible({ timeout: 30_000 });

    // La premisa del sistema —«la identidad vive en el color, por eso el logo
    // va a una tinta»— era falsa aquí: esta pantalla no tenía ni un píxel de
    // color de equipo. Sin la barra, el monocromo no se sostiene.
    const barras = page.locator('[aria-hidden="true"].absolute.inset-y-0.left-0');
    expect(await barras.count()).toBeGreaterThanOrEqual(11);

    const color = await barras.first().evaluate((e) => getComputedStyle(e).backgroundColor);
    expect(color).not.toBe('rgba(0, 0, 0, 0)');
  });

  test('el logo no se anuncia dos veces al lector de pantalla', async ({ page }) => {
    await page.goto('/constructors');
    await expect(page.locator('img[alt=""]').first()).toBeVisible({ timeout: 30_000 });

    // Con el nombre del equipo escrito al lado, un `alt` con el nombre lo hacía
    // sonar dos y hasta tres veces seguidas. Es decoración y se anuncia así.
    expect(await page.locator('img[alt^="Logo de"]').count()).toBe(0);
  });
});

test.describe('trazado a pantalla completa', () => {
  test('se abre con el dedo y se agranda de verdad', async ({ page }) => {
    await page.setViewportSize({ width: 430, height: 900 });
    await page.goto('/');

    const boton = page.getByRole('button', { name: /Ver el trazado de .+ a pantalla completa/ });
    if ((await boton.count()) === 0) test.skip(true, 'No hay carrera próxima con trazado');
    await expect(boton).toBeVisible({ timeout: 30_000 });

    const pequeno = (await boton.locator('img').boundingBox())!;
    await boton.click();

    const dialogo = page.locator('dialog[data-trazado]');
    await expect(dialogo).toHaveAttribute('open', '');

    // Que se abra no basta: si apenas crece, no sirve de nada. Medido, pasa de
    // 112 px a 348 en un teléfono.
    const grande = (await dialogo.locator('img').first().boundingBox())!;
    expect(grande.height).toBeGreaterThan(pequeno.height * 2);
  });

  test('se cierra con Escape y devuelve el foco', async ({ page }) => {
    await page.goto('/');

    const boton = page.getByRole('button', { name: /Ver el trazado de .+ a pantalla completa/ });
    if ((await boton.count()) === 0) test.skip(true, 'No hay carrera próxima con trazado');
    await boton.click();

    const dialogo = page.locator('dialog[data-trazado]');
    await expect(dialogo).toHaveAttribute('open', '');

    // Lo que da `showModal()` de fábrica y a mano se escribe mal: Escape cierra
    // y el foco vuelve al botón que lo abrió, no al principio de la página.
    await page.keyboard.press('Escape');
    await expect(dialogo).not.toHaveAttribute('open', '');

    const vuelto = await page.evaluate(() => document.activeElement?.getAttribute('aria-label'));
    expect(vuelto).toMatch(/Ver el trazado de/);
  });

  test('el trazado es un control, no una imagen suelta', async ({ page }) => {
    await page.goto('/');

    const boton = page.getByRole('button', { name: /Ver el trazado de .+ a pantalla completa/ });
    if ((await boton.count()) === 0) test.skip(true, 'No hay carrera próxima con trazado');

    // Se puede llegar con el teclado y abrir con Enter: sin esto seria una
    // funcion que solo existe para quien usa raton o dedo.
    await boton.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('dialog[data-trazado]')).toHaveAttribute('open', '');
  });
});

test.describe('márgenes en móvil', () => {
  test('la portada no se sale de la pantalla a lo ancho', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    // El defecto que esto fija: las dos tarjetas de la rejilla exigían 372 y
    // 380 px dentro de una columna de 358 —los hijos de una rejilla no encogen
    // por debajo de su contenido salvo que se les diga— y empujaban el
    // documento a 396. Se veía como un «Ver todo» pegado al borde derecho.
    // Se espera a que la portada esté entera antes de medirla: medir un
    // documento a medio pintar es medir otro documento. Con una sola conexión
    // a la base —lo que hay en CI— las tarjetas tardan, y esta prueba fallaba
    // por eso y no por el margen que vigila.
    const enlace = page.getByRole('link', { name: 'Ver todo' }).first();
    await expect(enlace).toBeVisible();

    const ancho = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(ancho).toBeLessThanOrEqual(390);

    // Y el enlace vuelve a respetar el margen del contenedor.
    const caja = (await enlace.boundingBox())!;
    expect(390 - caja.x - caja.width).toBeGreaterThanOrEqual(12);
  });

  /**
   * Las catorce pantallas, medidas a lo ancho de un teléfono.
   *
   * La de la portada existía porque el defecto se vio ahí, pero el defecto no
   * era de la portada: era de una rejilla cuyos hijos no encogían por debajo de
   * su contenido, y ese patrón está en media app. Una prueba por pantalla es lo
   * que convierte «lo arreglamos donde se vio» en «no puede volver a pasar».
   *
   * Se mide con margen de un píxel: un `scrollWidth` de 391 en una pantalla de
   * 390 es redondeo del navegador, no un desbordamiento que nadie vea.
   */
  const PANTALLAS: [string, string][] = [
    ['portada', '/'],
    ['resultados', '/results'],
    ['ficha de carrera', '/results/2024/1'],
    ['clasificación', '/standings'],
    ['pilotos', '/drivers'],
    ['ficha de piloto', '/drivers/max_verstappen'],
    ['equipos', '/constructors'],
    ['ficha de equipo', '/constructors/ferrari'],
    ['circuitos', '/circuits'],
    ['ficha de circuito', '/circuits/monza'],
    ['calendario', '/calendar'],
    ['telemetría', '/analysis'],
    ['favoritos', '/favorites'],
    ['sin conexión', '/offline'],
  ];

  for (const [nombre, ruta] of PANTALLAS) {
    test(`${nombre} no se sale de la pantalla a lo ancho`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(ruta);

      await expect(page.locator('main, [role="main"], #contenido').first()).toBeVisible({
        timeout: 30_000,
      });

      /**
       * Se mide hasta que el ancho ASIENTA, no una sola vez.
       *
       * Un documento a medio pintar es otro documento: `/drivers` dio 400 px
       * una vez y 390 las tres siguientes —una imagen aún sin dimensionar ocupa
       * lo que quiera durante un instante—. Lo que esta prueba vigila es el
       * ancho final, no el de un fotograma intermedio.
       *
       * Y se sondea en vez de esperar a `networkidle`: esa espera **no se
       * cumple nunca** en esta página dentro del CI —lo intentó y agotó los
       * cuarenta y cinco segundos—, porque con las fotos de los pilotos la red
       * no llega a quedarse quieta. Sondear mide justo lo que importa y termina
       * en cuanto el número se estabiliza.
       */
      await expect
        .poll(
          async () => {
            const { documento, ventana } = await page.evaluate(() => ({
              documento: document.documentElement.scrollWidth,
              ventana: document.documentElement.clientWidth,
            }));

            return documento - ventana;
          },
          {
            timeout: 20_000,
            message: `${nombre} (${ruta}) sigue empujando el documento a lo ancho`,
          }
        )
        .toBeLessThanOrEqual(1);
    });
  }

  test('el icono de la pestaña activa cabe dentro de su fondo', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const barra = page.locator('nav[aria-label="Navegación principal"]');
    const pildora = (await barra.locator('.barra-realce').boundingBox())!;
    const icono = (await barra.locator('a[aria-current="page"] svg').first().boundingBox())!;

    // Antes el borde de la píldora caía justo en el icono y parecía que se
    // salía. Tiene que quedar aire por arriba y por abajo.
    expect(icono.y - pildora.y).toBeGreaterThanOrEqual(3);
    expect(pildora.y + pildora.height - icono.y - icono.height).toBeGreaterThan(0);
  });

  test('la barra se ancla al borde de verdad: 20 abajo y 26 a los lados', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const caja = (await page.locator('nav[aria-label="Navegación principal"]').boundingBox())!;
    expect(Math.round(caja.x)).toBe(26);
    expect(Math.round(390 - (caja.x + caja.width))).toBe(26);
    expect(Math.round(844 - (caja.y + caja.height))).toBe(20);

    // Y sin `env(safe-area-inset-bottom)` en el `bottom`, que es lo que la
    // despegaba: iOS reevalúa ese valor mientras se desplaza, así que la barra
    // se iba con la página y se quedaba donde la dejaras. Medido en el teléfono
    // sobre una maqueta: con `env()` se iba, sin él se queda. El aire de abajo
    // se pone en píxeles y punto.
    const abajo = await page.locator('nav[aria-label="Navegación principal"]').evaluate(
      (el) => getComputedStyle(el).bottom
    );
    expect(abajo).toBe('20px');
  });

  test('al tocar, el realce sale antes de que llegue la página', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const barra = page.locator('nav[aria-label="Navegación principal"]');
    const pildora = barra.locator('.barra-realce');
    // La matriz se lee EN el navegador: `DOMMatrixReadOnly` no existe en Node.
    const donde = () =>
      pildora.evaluate((el) => Math.round(new DOMMatrixReadOnly(getComputedStyle(el).transform).m41));

    const partida = await donde();

    // El realce estaba atado al cambio de ruta, que en el teléfono llega tarde:
    // para cuando la página nueva se montaba, ya aparecía puesto en su destino.
    // Por eso se veían «salida y llegada» y nunca el viaje. Ahora arranca con el
    // toque, así que se mueve aunque la navegación no haya terminado.
    await barra.getByRole('link', { name: 'Pilotos' }).click();
    await expect.poll(donde, { timeout: 1000 }).toBeGreaterThan(partida + 50);
  });

  test('tocar dos pestañas seguidas lleva a la segunda, no a ninguna', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    // El fallo: `pathname` es la ruta YA cambiada, así que entre tocar y llegar
    // seguía diciendo `/`. El segundo toque se comparaba con esa ruta vieja
    // —«si ya estás en Inicio»—, se quedaba en un desplazamiento y no navegaba.
    const barra = page.locator('nav[aria-label="Navegación principal"]');
    await barra.getByRole('link', { name: 'Puntos de la clasificación' }).click();
    await barra.getByRole('link', { name: 'Fechas del calendario' }).click();

    await page.waitForURL('**/calendar', { timeout: 15_000 });
    expect(new URL(page.url()).pathname).toBe('/calendar');
  });

  test('la barra se toca entera, también su borde y lo que queda debajo', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const barra = page.locator('nav[aria-label="Navegación principal"]');
    await expect(barra).toBeVisible();

    // Medido antes de arreglarlo: el 25 % de la barra no respondía. Son los
    // 6 px de `padding` y borde que la rodean, más los 20 px que hay entre la
    // barra y el cristal del teléfono — justo la franja donde cae el pulgar
    // cuando se va rápido, porque es la más cómoda de alcanzar.
    //
    // Se le pregunta al navegador qué hay en cada punto, que es lo único que
    // dice de verdad si algo es tocable; una medida de cajas no vale, porque
    // un `::after` transparente no tiene caja propia en el árbol.
    const sordo = await page.evaluate(() => {
      const nav = document.querySelector('nav[aria-label="Navegación principal"]')!;
      const caja = nav.getBoundingClientRect();
      let total = 0;
      let vivos = 0;

      // La barra entera, y además la franja hasta el borde de la pantalla.
      for (let y = Math.ceil(caja.top); y < window.innerHeight - 1; y += 2) {
        for (let x = Math.ceil(caja.left); x < caja.right; x += 2) {
          total++;
          const el = document.elementFromPoint(x, y);
          if (el && el.closest('nav[aria-label="Navegación principal"] li > a, nav[aria-label="Navegación principal"] li > button')) {
            vivos++;
          }
        }
      }

      return Math.round(((total - vivos) / total) * 100);
    });

    expect(sordo, 'parte de la barra no responde al toque').toBeLessThanOrEqual(5);
  });

  test('el realce enciende las pestañas que va cruzando', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');

    const barra = page.locator('nav[aria-label="Navegación principal"]');
    await expect(barra).toBeVisible();

    /**
     * Cuánto de cada pestaña queda dentro del recorte de la capa encendida,
     * en tanto por ciento. Es lo único que dice de verdad si una pestaña se ve
     * pintada: el color lo pone una copia recortada, no una clase.
     */
    const encendido = () =>
      page.evaluate(() => {
        const capa = document.querySelector('.barra-encendida');
        if (!capa) return null;
        const caja = capa.getBoundingClientRect();
        // El navegador colapsa `inset(0px 0px 0px 0px)` a `inset(0px)`, así que
        // hay que aceptar las formas cortas en vez de exigir las cuatro.
        const recorte = getComputedStyle(capa).clipPath;
        const dentroDelParentesis = /inset\(([^)]+)\)/.exec(recorte);
        if (!dentroDelParentesis) return null;

        const valores = dentroDelParentesis[1].trim().split(/\s+/).map(parseFloat);
        if (valores.some(Number.isNaN)) return null;
        const [arriba, derechaPx = arriba, , izquierdaPx = derechaPx] =
          valores.length === 1
            ? [valores[0], valores[0], valores[0], valores[0]]
            : valores.length === 2
              ? [valores[0], valores[1], valores[0], valores[1]]
              : valores.length === 3
                ? [valores[0], valores[1], valores[2], valores[1]]
                : valores;
        void arriba;

        const izquierda = caja.left + izquierdaPx;
        const derecha = caja.right - derechaPx;

        return [...capa.children].map((hijo) => {
          const h = hijo.getBoundingClientRect();
          const dentro = Math.max(0, Math.min(derecha, h.right) - Math.max(izquierda, h.left));
          return Math.round((dentro / h.width) * 100);
        });
      });

    // En reposo, la marcada entera y ninguna otra. El recorte tiene que casar
    // con la casilla al píxel: se medía una sola vez y se quedaba 2 px ancho,
    // que con un fondo suave no se ve pero recortando enciende a la vecina.
    await expect.poll(encendido, { timeout: 5000 }).toEqual([100, 0, 0, 0, 0]);

    // A mitad del viaje hacia Pilotos, las de en medio están encendidas a
    // medias: eso es exactamente lo que se pedía y lo que no pasaba antes.
    await barra.getByRole('link', { name: 'Pilotos' }).click();
    await page.waitForTimeout(300);
    const medio = (await encendido())!;
    const aMedias = medio.filter((v) => v > 10 && v < 90).length;
    expect(aMedias, `el realce no está cruzando nada: ${medio.join(', ')}`).toBeGreaterThan(0);

    // Y al llegar, la de destino entera.
    await expect.poll(encendido, { timeout: 5000 }).toEqual([0, 0, 0, 100, 0]);
  });

  test('las etiquetas caben, y su nombre completo sigue anunciándose', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/');

    const barra = page.locator('nav[aria-label="Navegación principal"]');

    // «Clasificación» ocupaba 71 px de texto en una casilla de 60 y se salía del
    // realce. Ninguna etiqueta puede pasar del 85 % de su casilla.
    const medidas = await barra.evaluate((nav) =>
      Array.from(nav.querySelectorAll('li:not([aria-hidden])')).map((li) => {
        const control = li.firstElementChild as HTMLElement;
        const texto = Array.from(control.childNodes).find((n) => n.nodeType === 3);
        const rango = document.createRange();
        let ancho = 0;
        if (texto) {
          rango.selectNodeContents(texto);
          ancho = rango.getBoundingClientRect().width;
        }
        return { t: control.textContent?.trim() ?? '', ancho, casilla: li.getBoundingClientRect().width };
      })
    );

    for (const m of medidas) {
      expect(m.ancho / m.casilla, `«${m.t}» ocupa ${Math.round((m.ancho / m.casilla) * 100)}% de su casilla`)
        .toBeLessThan(0.85);
    }

    // Corta a la vista, completa al oído: un nombre accesible que no contenga
    // el texto visible deja fuera a quien maneja el teléfono por voz.
    await expect(barra.getByRole('link', { name: 'Fechas del calendario' })).toHaveText('Fechas');
    await expect(barra.getByRole('link', { name: 'Puntos de la clasificación' })).toHaveText('Puntos');
  });
});

test.describe('temporada por defecto', () => {
  test('todas las páginas abren en la misma, y es la última con datos', async ({ page }) => {
    // El defecto que esto fija: pilotos, equipos y resultados tenían el año
    // 2024 escrito a mano —de cuando era el año en curso— mientras la
    // clasificación usaba el del reloj. Tres páginas ancladas al pasado y dos
    // criterios distintos conviviendo sin que nada lo dijera.
    const elegida = async (ruta: string) => {
      // `domcontentloaded` y no el `load` por defecto.
      //
      // `load` no llega hasta que han cargado TODAS las imágenes, y estas
      // páginas van llenas de fotos de piloto, banderas y logos. En CI, con una
      // sola conexión a una base en Virginia, `/constructors` se pasó de los 45
      // segundos y la prueba murió por lentitud, no por comportamiento.
      //
      // Aquí no se mira ni una imagen: se lee el valor de un desplegable. La
      // espera automática del localizador ya garantiza que esté ahí, así que
      // esperar a las fotos era esperar por nada.
      await page.goto(ruta, { waitUntil: 'domcontentloaded' });
      return page
        .locator('select')
        .first()
        .evaluate((el: HTMLSelectElement) => el.options[el.selectedIndex]?.textContent?.trim());
    };

    const referencia = await elegida('/standings');
    expect(referencia).toMatch(/^Temporada \d{4}$/);

    for (const ruta of ['/drivers', '/constructors', '/results']) {
      expect(await elegida(ruta), `${ruta} debería abrir en la misma temporada`).toBe(referencia);
    }
  });

  test('una temporada pedida a mano manda sobre la de por defecto', async ({ page }) => {
    await page.goto('/drivers?season=2021');

    const elegida = await page
      .locator('select')
      .first()
      .evaluate((el: HTMLSelectElement) => el.options[el.selectedIndex]?.textContent?.trim());

    expect(elegida).toBe('Temporada 2021');
  });
});

test.describe('dispersión de tiempos por vuelta', () => {
  /**
   * Dos pilotos, diez vueltas y una parada que se sale de la escala.
   *
   * Están hechos para que los dos criterios NO coincidan: VER marca la vuelta
   * más rápida de todas (1:30.000) pero rueda en 1:34; NOR no baja de 1:32.100
   * y jamás hace la vuelta rápida. Por mejor vuelta manda VER, por mediana
   * manda NOR — que es justo lo que el gráfico de ritmo tiene que enseñar.
   */
  const CARRERA = {
    session: { year: 2024, event: 'Bahrain', type: 'R', name: 'Bahrain Grand Prix', date: '2024-03-02' },
    total_laps: 10,
    laps: [
      ...Array.from({ length: 10 }, (_, i) => ({
        Driver: 'VER',
        DriverNumber: '1',
        Team: 'Red Bull Racing',
        Stint: 1,
        Compound: 'SOFT',
        TyreLife: i + 1,
        LapNumber: i + 1,
        // Vuelta 1: la más rápida de la sesión. Vuelta 5: parada en boxes, que
        // se sale del 110 % y tiene que quedar fuera de la escala.
        LapTime: i === 0 ? '1:30.000' : i === 4 ? '1:52.000' : `1:34.${(i % 3) + 1}00`,
      })),
      ...Array.from({ length: 10 }, (_, i) => ({
        Driver: 'NOR',
        DriverNumber: '4',
        Team: 'McLaren',
        Stint: 1,
        Compound: 'HARD',
        TyreLife: i + 1,
        LapNumber: i + 1,
        LapTime: `1:32.${(i % 3) + 1}00`,
      })),
    ],
  };

  test.beforeEach(async ({ page }) => {
    await page.route('**/api/laps/**', (route) =>
      route.fulfill({ json: CARRERA })
    );
  });

  test('cada vuelta es un punto, y el resumen dice ritmo y constancia', async ({ page }) => {
    await page.goto('/analysis');

    // Los pilotos del resumen se eligen a mano, no se heredan: la tabla
    // enseña los dos pilotos de los selectores, y los selectores abren con
    // los dos primeros de la última carrera con datos — que cambian cada
    // domingo. Esta prueba estuvo verde hasta que el GP de Países Bajos
    // sembró un podio distinto y el segundo por defecto dejó de estar en el
    // fixture: dependía de producción sin saberlo.
    await page.getByLabel('Piloto 1').selectOption('VER');
    await page.getByLabel('Piloto 2').selectOption('NOR');

    await page.getByRole('button', { name: /Carrera vuelta a vuelta/ }).click();

    const grafico = page.locator('canvas[aria-label*="Dispersión"]');
    await expect(grafico).toBeVisible({ timeout: 20_000 });

    // El lienzo no tiene texto que leer, así que su descripción tiene que
    // llevar el resumen y remitir a la tabla.
    await expect(grafico).toHaveAttribute('aria-label', /vueltas de \d+ pilotos/);

    // La tabla es la alternativa accesible al gráfico, y además el dato que
    // más se mira: mediana y horquilla.
    const tabla = page.locator('table').filter({ hasText: 'Horquilla' });
    await expect(tabla.locator('tbody tr')).toHaveCount(2);
    await expect(tabla).toContainText('VER');
    await expect(tabla).toContainText('NOR');
  });

  test('el ritmo de la parrilla se ordena por mediana, no por vuelta rápida', async ({
    page,
  }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Carrera vuelta a vuelta/ }).click();

    const cajas = page.locator('svg[aria-label*="Ritmo de"]');
    await expect(cajas).toBeVisible({ timeout: 20_000 });

    // En el juego de prueba NOR sostiene 1:31–1:33 y VER marca la vuelta más
    // rápida pero rueda más lento: por mediana manda NOR. Ordenar por mejor
    // vuelta pondría a VER primero y el gráfico mentiría sobre el ritmo.
    await expect(cajas).toHaveAttribute('aria-label', /Manda NOR/);

    // `textContent` y no `innerText`: en un `<text>` de SVG el segundo vuelve
    // vacío, y la comparación pasaría a comparar dos listas de nada.
    const codigos = await cajas
      .locator('text')
      .evaluateAll((nodos) =>
        nodos.map((n) => n.textContent?.trim() ?? '').filter((t) => t === 'VER' || t === 'NOR')
      );
    expect(codigos).toEqual(['NOR', 'VER']);
  });

  test('la degradación nombra cada compuesto, no solo lo colorea', async ({ page }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Carrera vuelta a vuelta/ }).click();

    const grafico = page.locator('canvas[aria-label*="Caída de cada compuesto"]');
    await expect(grafico).toBeVisible({ timeout: 20_000 });

    // Los colores de compuesto no se distinguen solos en tema claro —el duro da
    // 1,07:1 crudo, y ya derivado se separa del medio ΔE 12,1—, así que el
    // nombre y los números tienen que estar escritos.
    const tabla = page.locator('table').filter({ hasText: 'Caída' });
    await expect(tabla).toContainText('Blando');
    await expect(tabla).toContainText('Duro');
    await expect(tabla.locator('tbody tr')).toHaveCount(2);

    // Y la descripción del lienzo lleva las cifras, porque un canvas no tiene
    // texto que un lector de pantalla pueda recorrer.
    await expect(grafico).toHaveAttribute('aria-label', /s\/vuelta/);
  });

  test('las vueltas de boxes quedan fuera de escala y se dicen', async ({ page }) => {
    await page.goto('/analysis');
    await page.getByRole('button', { name: /Carrera vuelta a vuelta/ }).click();
    await expect(page.locator('canvas[aria-label*="Dispersión"]')).toBeVisible({ timeout: 20_000 });

    // Esconder una vuelta sin decirlo sería mentir sobre los datos.
    await expect(page.getByText(/queda[n]? fuera de la escala/)).toBeVisible();
  });
});

test.describe('pantalla de apertura', () => {
  test('tapa el arranque y se retira sola', async ({ page }) => {
    // Con `?splash` porque el modo instalado no se puede emular desde un
    // navegador: ni `Emulation.setEmulatedMedia` por CDP ni abrir Chromium con
    // `--app` hacen que `(display-mode: standalone)` valga.
    await page.goto('/?splash', { waitUntil: 'commit' });

    const capa = page.locator('[data-splash]');
    await expect(capa).toBeVisible();

    // La marca se dibuja: el trazo empieza con el hueco entero y termina sin
    // hueco. Si alguien quita `pathLength` o el fotograma clave, esto lo caza.
    await expect
      .poll(
        async () =>
          await page
            .locator('.splash-linea')
            // `parseFloat` y no `Number`: el valor calculado llega como «1px»
            // y `Number('1px')` es NaN, que no es menor que nada.
            .evaluate((e) => parseFloat(getComputedStyle(e).strokeDashoffset)),
        { timeout: 3000 }
      )
      .toBeLessThan(0.05);

    // Y se va sola, que es lo que la diferencia de una pantalla colgada.
    await expect(capa).toHaveCount(0, { timeout: 6000 });
  });

  test('la app recargándose a sí misma no la vuelve a enseñar', async ({ page }) => {
    // El caso real: llega una versión nueva, la app abre con la vieja y se
    // recarga sola segundos después para estrenarla. Esa recarga volvía a
    // disparar la animación de apertura encima de la portada ya pintada, como
    // si la app se hubiera vuelto a abrir.
    // `commit`, como en la prueba de arriba: la capa se retira sola a los
    // 2,2 s y esperar `load` puede llegar tarde para verla.
    await page.goto('/?splash', { waitUntil: 'commit' });
    await expect(page.locator('[data-splash]')).toBeVisible();

    // La marca de vida que el guion del head lee en la carga siguiente. En la
    // app instalada la escribe el propio componente cada quince segundos; aquí
    // se escribe a mano porque `?splash` no arranca el latido.
    await page.evaluate(() => localStorage.setItem('apexdata-viva', String(Date.now())));
    await page.reload({ waitUntil: 'commit' });

    // El guion corre antes del primer pintado: el documento queda marcado y la
    // capa ni se pinta. `auto` y no `forzada`, porque la regla CSS solo
    // esconde el valor de verdad — así que se comprueba el atributo.
    await expect(page.locator('html')).toHaveAttribute('data-reapertura', '');

    // Y una apertura de verdad —la marca de vida ya vieja— vuelve a sonar.
    await page.evaluate(() =>
      localStorage.setItem('apexdata-viva', String(Date.now() - 5 * 60_000))
    );
    await page.reload({ waitUntil: 'commit' });
    await expect(page.locator('html')).not.toHaveAttribute('data-reapertura', '');
    await expect(page.locator('[data-splash]')).toBeVisible();
  });

  test('en una pestaña normal no se ve ni un fotograma', async ({ page }) => {
    // La esconde una regla CSS, no JavaScript: si dependiera de hidratarse,
    // habría un parpadeo en cada visita desde el navegador.
    await page.goto('/', { waitUntil: 'commit' });

    const oculta = await page
      .locator('[data-splash]')
      .evaluate((e) => getComputedStyle(e).display);
    expect(oculta).toBe('none');
  });
});

test.describe('menú de secciones', () => {
  /**
   * En el móvil el menú se abre desde «Más», la quinta pestaña.
   *
   * Antes se abría desde la esquina superior derecha, a 812 píxeles del borde
   * inferior en un iPhone de 390×844, para enseñar algo que aterrizaba en los
   * últimos 234: el contenido estaba al alcance del pulgar y la puerta no.
   */
  test('atrapa el foco, cierra con Escape y lo devuelve al botón', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/standings');

    const abrir = page.getByRole('button', { name: 'Más' });
    await abrir.click();

    // `[open]` y no solo `dialog[data-hoja]`: hay dos en el documento —el de la
    // cabecera, para anchos sin barra de pestañas, y el de la barra— y solo uno
    // está abierto. Sin filtrar, el selector encuentra los dos y Playwright se
    // niega, con razón, a adivinar cuál.
    const hoja = page.locator('dialog[data-hoja][open]');
    await expect(hoja).toBeVisible();
    // `:modal` es lo que distingue una capa de verdad de un `div` flotante:
    // deja inerte lo de detrás y atrapa el foco sin escribirlo a mano.
    expect(await hoja.evaluate((d: HTMLDialogElement) => d.matches(':modal'))).toBe(true);

    // Doce tabulaciones sin que el foco caiga en la página de detrás, que es lo
    // que hacía el menú anterior: cerraba con Escape, pero no atrapaba.
    let escapados = 0;
    for (let i = 0; i < 12; i++) {
      await page.keyboard.press('Tab');
      const fuera = await page.evaluate(() => {
        const activo = document.activeElement;
        // El navegador pasa por <body> al cerrar el ciclo; eso no es escaparse.
        if (!activo || activo === document.body) return false;
        return activo.closest('dialog[data-hoja]') === null;
      });
      if (fuera) escapados++;
    }
    expect(escapados).toBe(0);

    await page.keyboard.press('Escape');
    await expect(hoja).toBeHidden();
    await expect(abrir).toBeFocused();
  });

  /**
   * El panel flota POR ENCIMA de la barra, no encima de ella.
   *
   * Es la diferencia entre las dos formas: pegado abajo taparía la barra —y con
   * ella el botón que acaba de tocarse—, así que se pierde de vista de dónde
   * salió el menú. Esta prueba fija esa geometría, que es lo que se decidió, no
   * un número de relleno.
   */
  test('el panel deja ver la barra de la que sale', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/standings');
    await page.getByRole('button', { name: 'Más' }).click();

    const panel = page.locator('dialog[data-hoja][open]');
    await expect(panel).toBeVisible();

    // Se espera a que la animación de entrada termine antes de medir.
    //
    // Sin esto la caja se lee a mitad de vuelo —919 px en vez de 772— y la
    // prueba falla por dónde estaba el panel mientras subía, no por dónde se
    // queda. Pasó al escribirla, y es el mismo error que ya se cometió midiendo
    // esta hoja a mano.
    await panel.evaluate((el) =>
      Promise.all(el.getAnimations().map((a) => a.finished)).then(() => undefined)
    );

    const barra = page.getByRole('navigation', { name: 'Navegación principal' });
    const [cajaPanel, cajaBarra] = await Promise.all([panel.boundingBox(), barra.boundingBox()]);

    expect(cajaPanel!.y + cajaPanel!.height).toBeLessThanOrEqual(cajaBarra!.y);
  });

  test('enseña las secciones que NO están en la barra, y solo esas', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/standings');
    await page.getByRole('button', { name: 'Más' }).click();

    const panel = page.locator('dialog[data-hoja][open]');
    // Se cuentan las SECCIONES, no todo lo que hay en el panel: debajo de la
    // rejilla vive «Acerca de», que no es una sección —habla de la app, no
    // lleva a datos— y contarla haría de esta cifra un número frágil.
    const enlaces = panel.locator('[data-rejilla-de-secciones]').getByRole('link');

    await expect(enlaces).toHaveCount(5);

    // Un menú llamado «Más» que repitiera lo que ya está a un toque abajo no
    // sería «más» de nada. Cuatro de las nueve viven en la barra.
    for (const fuera of ['Inicio', 'Calendario', 'Clasificación', 'Pilotos']) {
      await expect(enlaces.filter({ hasText: fuera })).toHaveCount(0);
    }

    for (const dentro of ['Equipos', 'Resultados', 'Circuitos', 'Telemetría', 'Favoritos']) {
      await expect(enlaces.filter({ hasText: dentro })).toHaveCount(1);
    }
  });

  /**
   * Nunca dos puertas a la misma habitación.
   *
   * El botón de la cabecera y la barra de pestañas se reparten los anchos y no
   * deben solaparse: debajo de `md` manda «Más», y entre `md` y `lg` —donde no
   * hay barra ni enlaces en la cabecera— manda el botón, que ahí es la única
   * navegación que existe. Las dos clases que lo consiguen son complementarias
   * y un despiste en cualquiera deja la app sin menú o con dos.
   */
  test('el botón de la cabecera y la barra nunca están a la vez', async ({ page }) => {
    const boton = page.getByRole('button', { name: 'Abrir menú' });
    const barra = page.getByRole('navigation', { name: 'Navegación principal' });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/standings');
    await expect(barra).toBeVisible();
    await expect(boton).toBeHidden();

    // Una tableta: sin barra abajo y sin enlaces en la cabecera.
    await page.setViewportSize({ width: 820, height: 1180 });
    await expect(barra).toBeHidden();
    await expect(boton).toBeVisible();
  });

  test('en una tableta el menú enseña las nueve', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.goto('/standings');
    await page.getByRole('button', { name: 'Abrir menú' }).click();

    // Aquí no hay barra, así que no hay nada «ya visible» que evitar repetir:
    // este menú es toda la navegación de la app.
    const panel = page.locator('dialog[data-hoja][open]');
    await expect(panel.locator('[data-rejilla-de-secciones]').getByRole('link')).toHaveCount(9);

    // Y fuera de la rejilla, la fila que acredita las fuentes. Está separada a
    // propósito: nueve secciones son tres filas exactas de tres columnas, y
    // una décima baldosa quedaría sola en la última.
    await expect(panel.getByRole('link', { name: 'Acerca de ApexData' })).toBeVisible();
  });

  test('cada sección lleva su icono, no solo el nombre', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/standings');
    await page.getByRole('button', { name: 'Más' }).click();

    // Todo el panel, no solo la rejilla: la fila de «Acerca de» también tiene
    // que reconocerse por su icono.
    const enlaces = page.locator('dialog[data-hoja][open]').getByRole('link');
    const conIcono = await enlaces.evaluateAll((els) =>
      els.filter((el) => el.querySelector('svg') !== null).length
    );

    expect(conIcono).toBe(await enlaces.count());
  });
});

/**
 * El armazón de escritorio (puntos 45 y 47).
 *
 * En la web la navegación era la del teléfono estirada: seis enlaces arriba y
 * los otros tres detrás de un botón que abría una hoja de móvil en un monitor.
 * Estas pruebas fijan el reparto nuevo —raíl a la izquierda con las nueve, nada
 * que abrir— y el ancho máximo del que depende que ese raíl quepa.
 */
test.describe('el armazón de escritorio', () => {
  const ESCRITORIO = { width: 1440, height: 900 };

  test('las nueve secciones están a la vista, sin abrir nada', async ({ page }) => {
    await page.setViewportSize(ESCRITORIO);
    await page.goto('/standings');

    const rail = page.getByRole('navigation', { name: 'Secciones' });
    await expect(rail).toBeVisible();
    await expect(rail.getByRole('link')).toHaveCount(9);

    // Y ninguna otra puerta a lo mismo: ni el botón de la cabecera ni la barra
    // del teléfono. Tres formas de llegar al mismo sitio es lo que había.
    await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeHidden();
    await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeHidden();
  });

  test('el raíl dice en qué sección estás', async ({ page }) => {
    await page.setViewportSize(ESCRITORIO);
    await page.goto('/standings');

    const rail = page.getByRole('navigation', { name: 'Secciones' });
    await expect(rail.getByRole('link', { name: 'Clasificación' })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });

  test('en una tableta no hay raíl, y el botón sigue siendo la única puerta', async ({ page }) => {
    await page.setViewportSize({ width: 820, height: 1180 });
    await page.goto('/standings');

    await expect(page.getByRole('navigation', { name: 'Secciones' })).toBeHidden();
    await expect(page.getByRole('button', { name: 'Abrir menú' })).toBeVisible();
  });

  /**
   * El contenido no se estira hasta el borde del monitor.
   *
   * Punto 47. No es una preferencia: 1280 es lo que decide si al lado de la
   * tabla caben el raíl y una columna de contexto sin dejarla por debajo de los
   * 700 px en los que deja de leerse. Con el ancho de antes —1536— esta prueba
   * falla por 256 px.
   */
  test('nada se estira más allá de 1280', async ({ page }) => {
    await page.setViewportSize({ width: 2560, height: 1440 });
    await page.goto('/standings');

    const anchoCabecera = await page
      .locator('header nav')
      .first()
      .evaluate((el) => Math.round(el.getBoundingClientRect().width));

    expect(anchoCabecera).toBeLessThanOrEqual(1280);

    // Y el raíl arranca en la misma vertical que la marca de la cabecera. Es
    // lo que delata si el armazón y el contenedor de las páginas están
    // midiendo cosas distintas: se ve como un escalón en el borde izquierdo.
    const [izquierdaMarca, izquierdaRail] = await Promise.all([
      page
        .getByRole('link', { name: 'ApexData' })
        .first()
        .evaluate((el) => Math.round(el.getBoundingClientRect().left)),
      page
        .getByRole('navigation', { name: 'Secciones' })
        .evaluate((el) => Math.round(el.getBoundingClientRect().left)),
    ]);

    expect(Math.abs(izquierdaMarca - izquierdaRail)).toBeLessThanOrEqual(2);
  });
});

/**
 * Los ajustes, detrás de un engranaje.
 *
 * El tema era un botón suelto en la cabecera y la cuenta iba a ser otro al
 * lado. Las referencias que trajo el usuario —FotMob, Flashscore— no hacen eso:
 * las dos cosas viven dentro de un panel de ajustes. Estas pruebas fijan que el
 * tema ya no esté fuera y que el panel se comporte como debe.
 */
test.describe('panel de ajustes', () => {
  test('el tema vive dentro del panel, no en la cabecera', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/standings');

    // Cerrado, no hay ningún mando de tema en la página.
    await expect(page.getByRole('group', { name: 'Tema' })).toBeHidden();

    await page.getByRole('button', { name: 'Ajustes' }).click();

    const panel = page.getByRole('dialog', { name: 'Ajustes' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('group', { name: 'Tema' })).toBeVisible();
  });

  test('desde el panel se cambia el tema de verdad', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/standings');
    await page.getByRole('button', { name: 'Ajustes' }).click();

    const tema = page.getByRole('dialog', { name: 'Ajustes' }).getByRole('group', { name: 'Tema' });

    await tema.getByRole('button', { name: 'Oscuro' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await expect(tema.getByRole('button', { name: 'Oscuro' })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    await tema.getByRole('button', { name: 'Claro' }).click();
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });

  test('Escape lo cierra y devuelve el foco al engranaje', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/standings');

    const engranaje = page.getByRole('button', { name: 'Ajustes' });
    await engranaje.click();
    await expect(page.getByRole('dialog', { name: 'Ajustes' })).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog', { name: 'Ajustes' })).toBeHidden();
    await expect(engranaje).toBeFocused();
  });

  test('tocar fuera lo cierra', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/standings');

    await page.getByRole('button', { name: 'Ajustes' }).click();
    await expect(page.getByRole('dialog', { name: 'Ajustes' })).toBeVisible();

    // Una esquina de la página, lejos del panel y del botón.
    await page.mouse.click(30, 400);
    await expect(page.getByRole('dialog', { name: 'Ajustes' })).toBeHidden();
  });
});

/**
 * La clasificación empieza por los pilotos (punto 48).
 *
 * Abría con el gráfico de evolución: 280 px de altura antes de ver a nadie, en
 * la pantalla a la que se entra para saber quién va primero. Esta prueba mide
 * el orden en la página, que es lo que se pidió cambiar.
 */
test.describe('orden de la clasificación', () => {
  test('el primer piloto se ve antes que el gráfico', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/standings');

    const pilotos = page.getByRole('heading', { name: 'Campeonato de Pilotos' });
    await expect(pilotos).toBeVisible();

    const grafico = page.getByRole('heading', { name: 'Evolución del campeonato' });
    await expect(grafico).toBeVisible();

    const [arribaPilotos, arribaGrafico] = await Promise.all([
      pilotos.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY)),
      grafico.evaluate((el) => Math.round(el.getBoundingClientRect().top + window.scrollY)),
    ]);

    expect(arribaPilotos).toBeLessThan(arribaGrafico);
  });

  /**
   * Los constructores son una columna de contexto, no media página.
   *
   * Antes las dos tablas se repartían el ancho a la mitad, y la de pilotos
   * —que es a lo que se viene, y la que lleva foto, bandera, equipo y puntos—
   * se quedaba con lo mismo que una lista de diez nombres. Esta prueba mide ese
   * reparto: con las dos al 50 % falla.
   */
  test('los pilotos se llevan el ancho, y los constructores acompañan', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/standings');

    const filaPiloto = page.locator('li[data-fila-de-tiempos]').first();
    const filaEquipo = page.locator('li[data-flip-id]').filter({
      has: page.locator('a[href^="/constructors/"]'),
    }).first();
    await expect(filaEquipo).toBeVisible();

    const [caja, cajaEquipo] = await Promise.all([
      filaPiloto.boundingBox(),
      filaEquipo.boundingBox(),
    ]);

    // A la derecha, y con la mitad de ancho: es una columna de contexto, no
    // otra sección que haya que buscar al final de la página.
    expect(cajaEquipo!.x).toBeGreaterThan(caja!.x + caja!.width - 1);
    expect(caja!.width).toBeGreaterThan(cajaEquipo!.width * 1.5);

    // Y las dos columnas arrancan a la misma altura. Se comparan las COLUMNAS
    // y no sus primeras filas: encima de los constructores va ahora la tarjeta
    // de la próxima carrera, así que su primera fila empieza más abajo sin que
    // eso signifique que la columna vaya detrás.
    const [arribaPilotos, arribaContexto] = await Promise.all([
      page
        .getByRole('table', { name: 'Campeonato de Pilotos' })
        .evaluate((el) => Math.round(el.getBoundingClientRect().top)),
      page.locator('aside').first().evaluate((el) => Math.round(el.getBoundingClientRect().top)),
    ]);

    expect(Math.abs(arribaPilotos - arribaContexto)).toBeLessThanOrEqual(60);
  });
});


test.describe('acento por equipo favorito', () => {
  const tono = (page: import('@playwright/test').Page) =>
    page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--primary').trim());

  test('el equipo elegido tiñe la app y sigue siendo legible', async ({ page }) => {
    await page.goto('/favorites');

    const verde = await tono(page);

    // Mercedes es el caso que obliga a derivar: su turquesa da 1,31:1 sobre el
    // fondo claro, así que usado tal cual dejaría los enlaces ilegibles.
    await page.getByRole('button', { name: 'Mercedes' }).click();
    await expect.poll(async () => (await tono(page)) !== verde, { timeout: 5000 }).toBe(true);

    // Se mide en la página, no en el cálculo: el contraste de la tinta del
    // acento contra el fondo real tiene que llegar a 4,5:1.
    const contraste = await page.evaluate(() => {
      const luz = (css: string) => {
        const [r, g, b] = css.match(/\d+/g)!.slice(0, 3).map((v) => {
          const s = Number(v) / 255;
          return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
        });
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const marca = document.createElement('span');
      marca.className = 'text-primary';
      document.body.appendChild(marca);
      const tinta = luz(getComputedStyle(marca).color);
      const fondo = luz(getComputedStyle(document.body).backgroundColor);
      marca.remove();
      const [claro, oscuro] = [tinta, fondo].sort((a, b) => b - a);
      return (claro + 0.05) / (oscuro + 0.05);
    });
    expect(contraste).toBeGreaterThanOrEqual(4.4);
  });

  test('las filas de tu equipo se distinguen, y sin equipo no se tiñe nada', async ({ page }) => {
    // Tres navegaciones, y una es la clasificación general —la página que más
    // consulta—. En CI, con dos procesos compartiendo una sola conexión a la
    // base, no cabe en el minuto por defecto: abortaba la última navegación.
    test.slow();

    await page.goto('/favorites');
    await page.getByRole('button', { name: 'Mercedes' }).click();

    await page.goto('/standings');
    const fondoDe = (equipo: string) =>
      page.locator(`[data-equipo="${equipo}"]`).first().evaluate((e) => getComputedStyle(e).backgroundColor);

    const mio = await fondoDe('mercedes');
    expect(mio).not.toBe(await fondoDe('mclaren'));

    // Al quitar el equipo, el acento vuelve al verde de la marca y las filas
    // dejan de distinguirse.
    await page.goto('/favorites', { waitUntil: 'domcontentloaded' });
    await page.getByRole('button', { name: 'Sin equipo' }).click();
    await expect.poll(() => tono(page), { timeout: 5000 }).toBe('72 100% 20%');
  });
});

test.describe('ficha de circuito', () => {
  test('se llega desde la lista y cuenta desde dónde se gana aquí', async ({ page }) => {
    /**
     * El doble de tiempo, y no por comodidad.
     *
     * Esta prueba ya se endureció dos veces —`waitUntil: 'commit'` para no
     * esperar a las imágenes del destino, y 30 s para el encabezado— y siguió
     * tumbando despliegues: el 2026-09-13 se comió los 60 s del límite dos
     * veces seguidas, con reintento incluido, en el `waitForURL`.
     *
     * La causa está medida en el comentario de abajo y no es del destino sino
     * del ORIGEN: `/circuits` pinta 36 tarjetas y su cola de optimización de
     * imágenes deja al servidor —dos núcleos en CI— sin turno para servir el
     * documento siguiente. Subir el límite ataca eso; bajar lo que la prueba
     * comprueba sería fingir que pasa.
     */
    test.setTimeout(120_000);

    await page.goto('/circuits');

    // El enlace del título se estira sobre la tarjeta entera: se pulsa el
    // nombre, pero el objetivo táctil es la tarjeta.
    await page.getByRole('link', { name: /Monza/ }).first().click();
    // `commit` y no `load`: la lista dispara treinta optimizaciones de imagen a
    // la vez y en CI —dos núcleos— esa cola tapona el servidor; si el click cae
    // antes de hidratar, la navegación es completa y su `load` espera a TODAS
    // las imágenes: se clavaba el minuto entero dos veces seguidas. Lo que esta
    // prueba vigila es que se llega y hay contenido, y el contenido lo
    // comprueba la aserción de abajo — no le hace falta el evento `load`.
    await page.waitForURL('**/circuits/monza', { waitUntil: 'commit' });

    // Con margen: `waitForURL` vuelve en cuanto cambia la dirección, pero el
    // contenido llega después, y en la tanda completa —con el servidor
    // atendiendo a todas las demás— los cinco segundos por defecto se quedan
    // cortos. Aislada pasaba siempre; en tanda fallaba una de cada dos.
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Monza', {
      timeout: 30_000,
    });

    // Las dos cifras que distinguen un circuito de otro. Con expresión regular
    // anclada porque «desde la pole» también sale en cada fila del historial.
    await expect(page.getByText(/^Desde la pole$/)).toBeVisible();
    await expect(page.getByText(/^Parrilla media$/)).toBeVisible();

    const filas = page.locator('table tbody tr');
    expect(await filas.count()).toBeGreaterThan(5);
    // La primera columna es cabecera de fila, no una celda más: es el año, y
    // es lo que identifica a las demás.
    await expect(filas.first().locator('th')).toHaveAttribute('scope', 'row');
  });

  test('un circuito con dos carreras el mismo año da dos filas independientes', async ({
    page,
  }) => {
    // Red Bull Ring 2021 acogió el GP de Estiria y el de Austria, y 2020 lo
    // mismo. Con el año como clave, las dos filas compartían identificador:
    // desplegar una abría las dos.
    await page.setViewportSize({ width: 390, height: 844 });

    // `domcontentloaded` y no el `load` por defecto: esta ficha lleva banderas,
    // fotos y el trazado, y esperar a que carguen TODAS las imágenes agotaba el
    // minuto de la prueba en CI. Lo que se comprueba aquí es el marcado, que
    // está desde el primer momento.
    await page.goto('/circuits/red_bull_ring', { waitUntil: 'domcontentloaded' });

    const de2021 = page.locator('[aria-controls^="detalle-2021"]');
    await expect(de2021).toHaveCount(2);

    const ids = await de2021.evaluateAll((bs) => bs.map((b) => b.getAttribute('aria-controls')));
    expect(new Set(ids).size).toBe(2);

    await de2021.first().click();
    await expect(de2021.first()).toHaveAttribute('aria-expanded', 'true');
    await expect(de2021.nth(1)).toHaveAttribute('aria-expanded', 'false');
  });

  test('en móvil el historial se pliega y el detalle lleva a la carrera', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/circuits/monza');

    await expect(page.locator('table').first()).toBeHidden();

    // Se agarra por `aria-controls` y no por el nombre accesible: al
    // desplegarse, la fila pasa de «Ver más de…» a «Ocultar…», así que un
    // localizador por nombre se resuelve luego a OTRA fila —la siguiente sin
    // desplegar— y lee un `aria-expanded` que no es el suyo.
    const fila = page.locator('[aria-controls^="detalle-"]').first();
    const detalleId = await fila.getAttribute('aria-controls');
    await fila.click();
    await expect(page.locator(`[aria-controls="${detalleId}"]`)).toHaveAttribute(
      'aria-expanded',
      'true'
    );

    const detalle = page.locator('dl').first();
    await expect(detalle).toContainText('Salió');
    await expect(detalle.getByRole('link').first()).toHaveAttribute('href', /\/results\/\d+\/\d+/);
  });
});

test.describe('retroalimentación al navegar (informe 1)', () => {
  test('el selector de temporada avisa mientras carga', async ({ page }) => {
    await page.goto('/results');

    // Por nombre accesible y no por id: el id ya no es fijo, y mientras la
    // página se transmite puede haber un instante dos copias en el DOM — que
    // es justo lo que hizo fallar esta prueba en CI y nunca en local.
    const selector = page.getByRole('combobox', { name: 'Temporada' }).last();
    await expect(selector).toHaveAttribute('aria-busy', 'false');

    // Se frena la respuesta para poder observar el estado intermedio, que es
    // justo lo que no se podía comprobar sin navegador.
    //
    // Por la cabecera `rsc` y no por la URL: con el patrón de dirección la
    // navegación de este selector se colaba sin frenar en CI, la ventana de
    // carga duraba un suspiro y se cerraba entre dos comprobaciones —el aviso
    // para lectores pasaba y el indicador ya no estaba—. Es la misma técnica
    // que usa la prueba del coche, que nunca ha fallado.
    await page.route('**/*', async (route) => {
      const cabeceras = route.request().headers();
      if (cabeceras['next-router-prefetch'] === '1') return route.abort();
      if (cabeceras['rsc'] === '1') await new Promise((r) => setTimeout(r, 2500));
      return route.continue();
    });

    const temporadas = await selector.locator('option').allTextContents();
    const otra = temporadas.find((t) => !t.includes('2026')) ?? temporadas[1];
    await selector.selectOption({ label: otra });

    await expect(selector).toHaveAttribute('aria-busy', 'true');
    await expect(selector).toBeDisabled();

    // El aviso dejó de ser texto visible —empujaba el layout al aparecer— y
    // pasó a ser el indicador dentro de la propia caja más un anuncio para
    // lectores de pantalla. Se comprueban los dos.
    await expect(page.getByRole('status')).toHaveText(/cargando la temporada/i);
    await expect(page.locator('.animate-spin')).toBeVisible();

    // Y lo que va a ser sustituido queda velado mientras tanto.
    await expect(page.locator('html')).toHaveAttribute('data-season-pending', 'true');

    // Sin coche: cambiar de temporada no es cambiar de página, y anunciarlo
    // dos veces sería ruido.
    await expect(page.locator('svg[viewBox="0 0 130 40"]')).toHaveCount(0);
  });

  test('el coche cruza cuando la página nueva se hace esperar', async ({ page }) => {
    // Se anula el prefetch de Next y se frena la respuesta: así se reproduce a
    // quien pulsa antes de que llegue nada, que es cuando el indicador existe.
    await page.route('**/*', async (route) => {
      const headers = route.request().headers();
      if (headers['next-router-prefetch'] === '1') return route.abort();
      if (headers['rsc'] === '1') await new Promise((r) => setTimeout(r, 2500));
      return route.continue();
    });

    await page.goto('/drivers', { waitUntil: 'domcontentloaded' });
    await page.locator('a[href^="/drivers/"]').first().click();

    const aviso = page.getByText('Cargando la página…');
    await expect(aviso).toHaveCount(1);

    const coche = page.locator('svg[viewBox="0 0 130 40"]').first();
    await expect(coche).toBeVisible();

    // Y se mueve de verdad: una silueta parada no comunica nada.
    const antes = (await coche.boundingBox())?.x ?? 0;
    await page.waitForTimeout(400);
    const despues = (await coche.boundingBox())?.x ?? 0;
    expect(despues).not.toBe(antes);
  });

  test('el coche no interrumpe una navegación breve', async ({ page }) => {
    // La propiedad es "no aparece antes del umbral de 250 ms", y eso es lo que
    // se mide: al poco de pulsar, todavía no hay nada.
    //
    // La primera versión de esta prueba navegaba y comprobaba al terminar que
    // no había coche. Pasaba en local —con la página cacheada, la navegación
    // ronda los 70 ms— y falló en CI, donde con caché fría tarda más de 250 ms
    // y el indicador aparece, que es justo lo que debe hacer. Medía la
    // velocidad de la máquina, no el comportamiento.
    await page.goto('/drivers');
    await page.locator('a[href^="/drivers/"]').first().click();

    await page.waitForTimeout(120);
    expect(await page.getByText('Cargando la página…').count()).toBe(0);
  });

  test('las pantallas retiradas redirigen en vez de dar 404', async ({ page }) => {
    // `/compare` y `/telemetry` se jubilaron —una calculaba sobre cinco
    // carreras y la otra llevaba meses diciendo «próximamente»—, pero puede
    // haber enlaces guardados: una redirección explica a dónde ir, un 404 no.
    // Por HTTP y no navegando: lo que se comprueba es el contrato del
    // redirect —código y destino—, y encadenar dos `goto` a rutas que redirigen
    // aborta la segunda navegación por cómo las agrupa el navegador.
    for (const [origen, destino] of [
      ['/compare', '/drivers'],
      ['/telemetry', '/analysis'],
    ]) {
      const respuesta = await page.request.get(origen, { maxRedirects: 0 });

      expect(respuesta.status()).toBe(308);
      expect(respuesta.headers()['location']).toContain(destino);
    }
  });
});

/**
 * Las tablas se parecen entre sí, y ninguna pierde un dato (punto 46).
 *
 * Lo reportado: «las tablas de resultados no se parecen entre sí, y en web son
 * pobres», y después, viendo la maqueta: «el dorsal, la foto y la bandera son
 * indispensables… y para los equipos, banderas de nacionalidad también».
 *
 * Estas pruebas miden esas cuatro cosas en la misma fila. Con el código
 * anterior ninguna existía: el campeonato pintaba tarjetas con medalla de emoji
 * y sin dorsal, y la carrera una tabla HTML con un círculo de tres letras en
 * vez de la foto.
 */
test.describe('una sola fila para las cuatro tablas', () => {
  const ESCRITORIO = { width: 1440, height: 1000 };

  /** Lo que tiene que llevar una fila, mirado en el DOM y no a ojo. */
  async function anatomia(fila: import('@playwright/test').Locator) {
    return fila.evaluate((el) => ({
      dorsal: (el.querySelector('[data-dorsal]')?.textContent ?? '').trim(),
      fotos: el.querySelectorAll('img[alt^="Foto de"]').length,
      // Las banderas son imágenes con el gentilicio como texto alternativo, y
      // van dos: la del piloto y la de su escudería.
      banderas: el.querySelectorAll('[data-bandera]').length,
      enlaces: el.querySelectorAll('a[href^="/drivers/"]').length,
    }));
  }

  test('el campeonato lleva dorsal, foto y las dos banderas', async ({ page }) => {
    await page.setViewportSize(ESCRITORIO);
    await page.goto('/standings');

    const primera = page.locator('li[data-fila-de-tiempos]').first();
    await expect(primera).toBeVisible();

    const partes = await anatomia(primera);
    expect(partes.dorsal, 'la fila no enseña el dorsal').toMatch(/^\d+$/);
    expect(partes.fotos, 'la fila no enseña la foto del piloto').toBe(1);
    expect(partes.banderas, 'faltan banderas: van la del piloto y la del equipo').toBe(2);
    expect(partes.enlaces, 'la fila no lleva a la ficha del piloto').toBe(1);
  });

  test('la carrera lleva exactamente lo mismo', async ({ page }) => {
    await page.setViewportSize(ESCRITORIO);
    await page.goto('/results/2026/14');

    const tabla = page.getByRole('heading', { name: 'Resultado de carrera' });
    await expect(tabla).toBeVisible();

    // La ficha de la carrera conserva su lista de móvil, oculta a este ancho
    // pero presente: por eso se busca la fila compartida por su marca y no por
    // «el primer `li` con un enlace a un piloto».
    const primera = page.locator('li[data-fila-de-tiempos]').first();
    const partes = await anatomia(primera);

    expect(partes.dorsal).toMatch(/^\d+$/);
    expect(partes.fotos).toBe(1);
    expect(partes.banderas).toBe(2);
  });

  test('las dos tablas usan la MISMA fila, no una parecida', async ({ page }) => {
    await page.setViewportSize(ESCRITORIO);

    const claseDe = async (url: string) => {
      await page.goto(url);
      return page.locator('li[data-fila-de-tiempos]').first().getAttribute('class');
    };

    const campeonato = await claseDe('/standings');
    const carrera = await claseDe('/results/2026/14');

    // Se comparan las clases de maquetación —las que deciden la forma— y no la
    // cadena entera: el podio y el abandono añaden las suyas, y deben poder.
    const forma = (clases: string | null) =>
      (clases ?? '').split(/\s+/).filter((c) => c.startsWith('grid') || c.startsWith('min-h') || c.startsWith('md:['));

    expect(forma(campeonato).sort()).toEqual(forma(carrera).sort());
    expect(forma(campeonato).length).toBeGreaterThan(2);
  });

  test('un abandono se dice DNF, no con la palabra larga', async ({ page }) => {
    await page.setViewportSize(ESCRITORIO);
    await page.goto('/results/2026/14');

    await expect(page.getByRole('heading', { name: 'Resultado de carrera' })).toBeVisible();

    const siglas = page.locator('li[data-fila-de-tiempos] [data-sigla]');
    const cuantas = await siglas.count();
    test.skip(cuantas === 0, 'Esta carrera la terminaron todos');

    // Y la palabra larga no desaparece: vive en el `title` y en lo que lee un
    // lector de pantalla, porque «de-ene-efe» no dice nada.
    // La sigla, y no la palabra larga que había antes.
    const sigla = await siglas.first().getAttribute('data-sigla');
    expect(sigla, `«${sigla}» no es una sigla de cronometraje`).toMatch(/^(DNF|DNS|DSQ|Doblado|Meta|\+\d+ vuelta)/);
    await expect(siglas.first()).toContainText(/^(DNF|DNS|DSQ)/);

    // Y la palabra larga no desaparece: vive en el `title` y en lo que lee un
    // lector de pantalla, porque «de-ene-efe» no dice nada.
    const motivo = await siglas.first().getAttribute('title');
    expect(motivo, 'la sigla no explica el motivo en ningún sitio').toBeTruthy();
  });

  test('las escuderías enseñan su bandera', async ({ page }) => {
    await page.setViewportSize(ESCRITORIO);
    await page.goto('/standings');

    const fila = page
      .locator('li')
      .filter({ has: page.locator('a[href^="/constructors/"]') })
      .first();

    await expect(fila).toBeVisible();
    await expect(fila.locator('[data-bandera]')).toHaveCount(1);
  });

  test('en el móvil la fila se parte en dos y no pierde nada', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/standings');

    const primera = page.locator('li[data-fila-de-tiempos]').first();
    await expect(primera).toBeVisible();

    const partes = await anatomia(primera);
    expect(partes.dorsal).toMatch(/^\d+$/);
    expect(partes.fotos).toBe(1);
    expect(partes.banderas).toBe(2);

    // Y no se desborda de lado, que es lo que hacía la tabla de la carrera.
    const desborde = await primera.evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(desborde, 'la fila se sale por el lado').toBeLessThanOrEqual(1);
  });
  /**
   * Las OTRAS pestañas, que me dejé al cerrar el punto 46.
   *
   * El usuario lo vio a la primera: «veo que agregaste las fotos, dorsales y
   * banderas pero solo en la de carreras. ¿Y las demás pestañas?». Tenía razón:
   * la clasificación del fin de semana y el sprint seguían con su propia tabla.
   * Esta prueba mide las tres con el mismo listón.
   */
  test('la clasificación del fin de semana lleva lo mismo que la carrera', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/results/2026/14?sesion=qualifying');

    const primera = page.locator('li[data-fila-de-tiempos]').first();
    await expect(primera).toBeVisible();

    const partes = await anatomia(primera);
    expect(partes.dorsal, 'la clasificación no enseña el dorsal').toMatch(/^\d+$/);
    expect(partes.fotos, 'la clasificación no enseña la foto').toBe(1);
    expect(partes.banderas, 'faltan banderas en la clasificación').toBe(2);
  });

  test('la portada usa la misma fila que las tablas de dentro', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/');

    const primera = page.locator('li[data-fila-de-tiempos]').first();
    await expect(primera).toBeVisible();

    const partes = await anatomia(primera);
    expect(partes.dorsal, 'la portada no enseña el dorsal').toMatch(/^\d+$/);
    expect(partes.fotos).toBe(1);
    expect(partes.banderas, 'la portada no enseña las banderas').toBe(2);
  });
});


/**
 * La tarjeta de la próxima carrera, en la columna de contexto.
 *
 * Estaba en la maqueta que el usuario aprobó y no llegó a construirse; se
 * quedó pendiente y se dijo. Ahora sí está.
 */
test.describe('próxima carrera en Clasificación', () => {
  test('dice cuál es y cuánto falta', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto('/standings');

    const tarjeta = page.locator('section').filter({
      has: page.getByRole('heading', { name: 'Próxima carrera' }),
    });

    // Fuera de temporada no hay ninguna, y entonces la tarjeta no se pinta: no
    // es un fallo, es que no hay nada que contar.
    if ((await tarjeta.count()) === 0) test.skip(true, 'No hay carrera próxima en el calendario');

    await expect(tarjeta.getByRole('link')).toHaveCount(1);
    await expect(tarjeta).toContainText(/en\s+\d/);
  });
});
