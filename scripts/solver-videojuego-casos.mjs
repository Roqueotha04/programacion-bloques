/* Niveles de prueba del solucionador: node scripts/solver-videojuego.mjs --test --tiempo */
export function casos(load) {
  const { zone, lvl } = load("./aventura/build.js");
  const one = (id, chunks, opts) => lvl(id, id, "", zone("city", chunks, opts));

  /** piso de ancho w con huecos [desde, largo] y cosas {x: [carácter, altura sobre el piso]} */
  const strip = (w, put, gaps = [], above = {}) => {
    const rows = Array.from({ length: 12 }, () => Array(w).fill("."));
    rows.push(Array(w).fill("#"), Array(w).fill("#"));
    for (const [x, n] of gaps) for (let i = x; i < x + n; i++) rows[12][i] = rows[13][i] = ".";
    const set = (x, up, ch) => (rows[12 - up][x] = ch);
    for (const [ch, x, up = 1] of put) set(x, up, ch);
    return rows.map((r) => r.join("")).join("\n");
  };
  const gems = (a, b, c, up = 1) => [["*", a, up], ["*", b, up], ["*", c, up]];
  const column = (x, ch, from, to) => Array.from({ length: to - from + 1 }, (_, i) => [ch, x, from + i]);
  const S = ["S", 2];
  const G = (x) => ["G", x];
  const arena = (id, boss) => one(id, strip(48, [S, ...gems(6, 9, 12), [boss, 24], G(44)]));

  // torre: zigzag de plataformas, resorte y ventilador
  const tower = () => {
    const rows = Array.from({ length: 40 }, () => Array(24).fill("."));
    const put = (x, y, text) => [...text].forEach((c, i) => (rows[y][x + i] = c));
    put(0, 39, "#".repeat(24));
    put(2, 38, "S");
    for (let i = 0; i < 6; i++) put(i % 2 ? 4 : 11, 36 - i * 3, "=====");
    put(13, 34, "*");
    put(6, 20, "T");
    put(8, 15, "======");
    put(10, 14, "*");
    put(15, 14, "F");
    put(15, 8, "*");
    put(17, 9, "=====");
    put(20, 8, "G");
    return rows.map((r) => r.join("")).join("\n");
  };

  return [
    one("torre", tower()),
    one("huecos", strip(60, [S, ...gems(11, 24, 40, 3), G(56)], [[10, 3], [23, 4], [38, 3]])),
    one("salto-corriendo", strip(60, [S, ...gems(8, 33, 50, 2), G(56)], [[28, 9]])),
    one("deslizarse", strip(60, [S, ...gems(8, 31, 45), ...column(30, "O", 2, 12), ...column(31, "O", 2, 12), G(56)])),
    one("llave-puerta", strip(60, [S, ["r", 6, 4], ["=", 5, 3], ["=", 6, 3], ["=", 7, 3], ...column(30, "R", 1, 12), ...gems(15, 35, 45), G(56)])),
    one("portal", strip(60, [S, ["1", 20], ["1", 40], ...column(30, "O", 1, 12), ...gems(10, 45, 50), G(56)])),
    one("boton", strip(60, [S, ["o", 8], ...column(30, "X", 1, 12), ...gems(15, 35, 45), G(56)])),
    one("plataforma-movil", strip(60, [S, ["h", 20, 0], ["h", 29, 0], ...gems(10, 28, 45, 2), G(56)], [[20, 18]])),
    one("ascensor", strip(50, [S, ["u", 18, 0], ...Array.from({ length: 24 }, (_, i) => column(21 + i, "#", 1, 6)).flat(), ...gems(8, 30, 40, 8), ["G", 43, 7]])),
    one("enemigos", strip(80, [S, ["w", 18], ["w", 30], ["v", 42, 2], ["j", 54], ["^", 62], ["^", 63], ["s", 66], ...gems(24, 36, 48), G(76)])),
    one("disparos-laser", strip(70, [S, ["K", 30], ["Z", 45, 5], ...gems(15, 40, 55), G(66)])),
    arena("jefe-dron", "5"),
    arena("jefe-golem", "6"),
    arena("jefe-yeti", "7"),
    arena("jefe-pulpo", "8"),
    arena("jefe-central", "9"),
    one("largo", strip(300, [S, ["w", 40], ["w", 120], ["w", 220], ...gems(60, 150, 270, 3), G(296)], [[20, 3], [75, 5], [100, 3], [170, 6], [200, 4], [250, 3]])),
    { ...one("pared-imposible", strip(40, [S, ...gems(6, 8, 10), ...column(20, "O", 1, 12), G(36)])), expect: false },
    { ...one("hueco-imposible", strip(60, [S, ...gems(6, 8, 10), G(56)], [[20, 16]])), expect: false },
  ];
}
