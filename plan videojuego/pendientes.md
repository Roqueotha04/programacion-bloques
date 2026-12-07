# Videojuego: dónde quedamos y qué falta

Fecha: 07/12/2026 · Rama `videojuego` (no se mergea a `main`) · Página `/videojuego`

Para continuar en otra sesión: «seguí con `plan videojuego/pendientes.md`».

## Estado comprobado

- `npm run build`: bien (`/videojuego` sale estática).
- `node scripts/test-videojuego.mjs`: todo bien.
- `node scripts/solver-videojuego.mjs w1`: 8 de 8, con las 3 gemas y sin golpes.
- Nadie lo jugó entero a mano ni en una tablet real.
- Todo está **sin commit**.

## Hecho

- Menú: Aventura, Mis niveles, Mi personaje, Pista de pruebas.
- Editor simple para chicos, con panel «Más» para lo avanzado.
- 6 personajes (se desbloquean con estrellas) y poderes por puntos.
- Zonas, portales, llaves, mapas altos, enemigos, máquinas, 5 jefes, 5 fondos.
- Aventura: carrusel de 5 mundos y **mundo 1 completo** (8 niveles).
- Pista de pruebas: 6 barrios, con selector.

## Falta, en orden

### 1. Probar a mano (antes de hacer más niveles)

- [ ] Editor: ¿un chico lo entiende solo?
- [ ] Mundo 1: dificultad, largo y tono de los 8 niveles.
- [ ] Pista: ¿es entretenida?, ¿hay lugares donde se queda trabado?
- [ ] Tablet: correr y saltar a la vez, mover el mapa con dos dedos, sonido en iPad.

### 2. Niveles de los mundos 2 a 5

Hoy hay un nivel provisorio en cada uno. Archivos: `lib/videojuego/aventura/mundo2.ts` a `mundo5.ts`.
Un subagente por mundo, en paralelo, aplicando lo que salga de la prueba del mundo 1.

| Mundo | Fondo | Qué aparece | Jefe (nivel 8) |
|---|---|---|---|
| 2 | Cueva de cristal | llaves, portales, saltarines | Gólem de cristal |
| 3 | Glaciar | hielo, voladores, plataformas móviles | Yeti |
| 4 | Estación espacial | gravedad baja, ventiladores, láser | Pulpo orbital |
| 5 | Núcleo hiperfuturista | todo junto, sierras, cañones, botones | Máquina central |

Reglas: 8 niveles por mundo, 3 gemas por nivel, jefe solo en el 8 (arena plana), se gana sin poderes.
Formato y ayudante de dibujo en `aventura/build.ts`. Verificar con `node scripts/solver-videojuego.mjs w2`.

### 3. Revisión (se cortó a la mitad)

- [ ] Paleta: los íconos de enemigos, botón y bloques pueden verse como cuadrados de color (`components/videojuego/ToolIcon.tsx`).
- [ ] La barra de vida sigue al primer jefe vivo y no al de la zona (`bossOf` en `lib/videojuego/physics.ts`). En la pista, la meta pide vencer a los 5.
- [ ] En el editor, Enter juega sin mostrar el aviso de problemas.
- [ ] Comprobar que las mejoras de velocidad y salto no rompan el mundo 1.
- [ ] Mirar las pantallas en un navegador: no hubo revisión visual de Aventura ni de la pista.

### 4. Más adelante

- Reglas «Si… entonces» básicas sobre el nivel (monedas, gemas o enemigos → abrir puertas o meta, dar vida).
- Carteles con texto.
- Compartir niveles entre compus.
