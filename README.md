# A toda talanquera · La creciente

Guía a Alma y a Lucero desde una finca de Arauca hasta el potrero de tierra alta. La campaña tiene ocho etapas, tres dificultades y puntos de control. Al terminar se habilitan la práctica por tramos y la contrarreloj completa.

## Jugar

Con Node.js 22.12 o posterior, abre una terminal en esta carpeta.

```sh
npm ci
npm run dev -- --host 127.0.0.1 --port 5174
```

Abre la dirección que imprime Vite. Para servir la compilación local, usa `npm run build` y luego `npm run preview`.

## Controles

- **→** para empezar y correr más rápido mientras la mantienes. Suelta para volver al trote automático.
- **Espacio, ↑ o W** para saltar. Mantén la tecla para ganar altura.
- **↓ o S** para deslizarte. **Shift** activa el impulso cuando está cargado.
- **E** cierra talanqueras, iza redes y enciende faroles. **Escape** pausa.
- En móvil horizontal puedes mantener **Correr** con un pulgar y saltar con el otro. Los ajustes y las marcas se guardan en el navegador.

## Editar y probar

Los recorridos, terrenos y bifurcaciones se editan en `src/levels.js`. Las secuencias de obstáculos por etapa y sus reglas están en `src/encounters.js`, con sus dibujos en `src/encounterArt.js`. La física está en `src/player.js` y `src/pursuer.js`.

`npm test` simula la campaña, las rutas alternativas, los puntos de control y las nuevas maniobras. Con el servidor de desarrollo en el puerto 5174 y Microsoft Edge instalado, `node tests/browser.mjs` recorre la campaña con teclado automatizado y verifica el guardado y los controles táctiles emulados.
Las etapas cortas duran alrededor de 40 segundos. En Jugadores y récords puedes crear o elegir un nombre. Cada perfil conserva en este navegador su progreso y su mejor tiempo por etapa y dificultad. Las marcas de los antiguos recorridos largos se conservan en el guardado anterior, fuera de la clasificación nueva.

## Historia y persecución

Cada etapa abre con dos viñetas que duran 6,4 segundos en total. Saltar, Espacio o Enter inician la carrera de inmediato. Las viñetas quedan fuera del cronómetro. Repetir etapa y los puntos de práctica entran directamente al recorrido.

Los diálogos y el reparto se editan en `src/story.js`; `src/cinematic.js` dibuja las viñetas. `src/pursuer.js` calcula las reacciones del perseguidor y `src/chaseArt.js` dibuja personajes y espectadores. En la sabana y la plaza, correr sobre rodillos da un empujón. En el camino nocturno, caer sobre un chinchorro hace rebotar a Alma. La mejor racha cuenta maniobras limpias consecutivas y un tropiezo rompe la cadena.
Los toldos y tejados de la plaza se diseñan en `src/highRoutes.js`. Salta al toldo rojo para rebotar automáticamente, corre por la plataforma superior y vuelve a saltar hacia el tejado. `src/alma.js` contiene las poses vectoriales y `src/architecture.js` las fachadas y superficies transitables.

Las talanqueras requieren pulsar **E** (o **Cerrar** en el móvil) cuando aparece **[E]**, incluso en las rutas altas. Si Alma deja una abierta, vuelve al último punto de control con Reintentar. El portón final conserva su señal después de que entra Lucero.

Los grupos de obstáculos y los intervalos de reacción y descanso se editan en `src/patterns.js`. Cada etapa combina sus patrones en un orden reproducible para comparar récords. Las señales, dibujos y colisiones de los obstáculos regionales se editan en `src/regional.js`; el alcance de interacción y el margen de cruce, en `src/gates.js`.

En El paso del río, entra a la barca desde el embarcadero. Alma viaja hasta la otra orilla y retoma la carrera al desembarcar.
