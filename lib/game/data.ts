// @ts-nocheck
/* Código extraído del juego original. No reescribir en React. */
/* partes = cards del menú. after: partes que hay que superar (niveles + desafío extra) para abrirla.
   code: código que da el profe para abrirla (sin importar mayúsculas, espacios ni tildes) */
/* mundos = carrusel del menú (cada uno es una página con sus partes). Cada edición tiene los suyos (applyKids, applyPython).
   parts: partes del mundo (setWorlds les pone PARTS[].world). theme: aspecto (data-world en el body, ver game.css; también elige el dibujo).
   lock: bloqueado para los alumnos (sin código; ?profe lo abre). Sin partes en la edición = «Próximamente».
   Los mundos se eligen libres; adentro, la primera parte está abierta y las demás van en orden (PARTS[].after) */
export const WORLDS=[];
export const NORMAL_WORLDS=[
 {id:1,theme:"seq",title:"Secuencia",sub:"el robot sigue tus órdenes, paso a paso",c:"#3B82F0",l:"#DCE9FF",parts:[1,2,3]},
 {id:2,theme:"opt",title:"Optimización",sub:"menos bloques: repetir y funciones",c:"#FF9A2E",l:"#FFE2C2",parts:[4,4.5,5,5.5]},
 {id:3,theme:"cond",title:"Condicionales",sub:"el robot mira el mapa y decide solo",c:"#0EA5A4",l:"#CCF5F0",parts:[6,7,7.5,8,8.5]},
 {id:4,theme:"ev",title:"Eventos",sub:"el robot reacciona a las teclas",c:"#8B5CF6",l:"#E9DEFF",parts:[9,10,11],lock:true},
 {id:5,theme:"studio",title:"Tu mundo",sub:"creá tus propios niveles",c:"#F5B800",l:"#FFF3C4",parts:[12,13,14],lock:true}
];
/* parte del mundo «Tu mundo»: no tiene niveles ni grupos, su card abre el estudio de niveles (ui.ts, openStudio). Es la misma en las tres ediciones.
   El mundo arranca con lock (cerrado para los alumnos; ?profe lo abre): se le saca cuando estén listos los repasos */
export const STUDIO_PART={id:14,title:"Mi nivel",sub:"creá hasta 5 niveles con todo lo que aprendiste",c:"#F5B800",l:"#FFF3C4",after:[13],studio:true,icon:"pencil"};
/* repasos del mundo «Tu mundo» (partes 12 y 13): niveles de otras partes copiados con ids nuevos, un poco de todo para ver para qué sirve cada cosa antes de crear.
   Normal: tm1–tm12 · Chicos: tk1–tk10 · Python: tp1–tp12 (las estrellas se guardan por id). Cada edición arma los suyos con el repaso de abajo */
export const REVIEW_PARTS=[
 {id:12,title:"Repaso",sub:"un poco de todo, para ver para qué sirve cada cosa",c:"#3B82F0",l:"#DCE9FF",after:[],icon:"blocks"},
 {id:13,title:"Repaso avanzado",sub:"lo mismo, un poquito más difícil",c:"#FF9A2E",l:"#FFE2C2",after:[12],icon:"star"}];
export const REVIEW_GROUPS=[
 {id:"TA",part:12,cls:1,tools:"",title:"Un poco de todo",sub:"mover, pintar, bailar, repetir y más",need:0,c:"#3B82F0",l:"#DCE9FF"},
 {id:"TB",part:13,cls:2,tools:"r",title:"Más difícil",sub:"todo junto",need:0,c:"#FF9A2E",l:"#FFE2C2"}];
/* copia niveles de `pool` ([idNuevo, idOriginal]) a un grupo y una parte; conserva cls, tools, strict, worlds, sol... (si falta el original, lo saltea y selfTest avisa) */
function reviewLevels(pool,list,grp,part){
  return list.map(([id,src])=>{ const s=pool.find(m=>m.id===src); if(!s) return null; const m={...s,id,grp,part}; delete m.num; return m; }).filter(Boolean); }
export const REVIEW_NORMAL=[["tm1","b1"],["tm2","h1"],["tm3","m2"],["tm4","d3"],["tm5","o4"],["tm6","pt1"],["tm7","e1"],["tm8","ll1"],["tm9","cv1"],["tm10","cm1"],["tm11","p1"],["tm12","pt7"]];
export const REVIEW_KIDS=[["tk1","b1"],["tk2","h1"],["tk3","m2"],["tk4","d3"],["tk5","pt1"],["tk6","r4"],["tk7","pt4"],["tk8","ll1"],["tk9","ll4"],["tk10","ll7"]];
export const REVIEW_PY=[["tp1","pa1"],["tp2","pa2"],["tp3","pa3"],["tp4","pc3"],["tp5","pw5"],["tp6","pt1"],["tp7","py4"],["tp8","py5"],["tp9","py11"],["tp10","py14"],["tp11","pw8"],["tp12","ll1"]];
export const PARTS=[
 {id:1,title:"Secuencia",sub:"un bloque después del otro",c:"#3B82F0",l:"#DCE9FF",after:[]},
 {id:2,title:"Pintar",sub:"usar el pincel y guardarlo",c:"#A35BD6",l:"#F0E1FF",after:[1]},
 {id:3,title:"Bailar",sub:"pintar, bailar y juntar baterías",c:"#EC4899",l:"#FCE0EF",after:[2]},
 {id:4,title:"Repetir",sub:"el bloque que repite",c:"#FF9A2E",l:"#FFE2C2",after:[]},
 {id:5,title:"Funciones",sub:"poné nombre a un grupo de pasos",c:"#5B6CF0",l:"#E3E6FF",after:[4]}
 /* las partes 6, 7 y 7.5 (Condicionales) se agregan más abajo */
];
/* cls: reglas (1 = meta de bloques, 2 = máximo de bloques).
   tools: bloques extra (r repetir, n pincel, p pintar de un toque, b bailar, i si).
   strict: pintar o bailar en la celda equivocada es error. need: estrellas de la parte para abrir el grupo */
export const GROUPS=[
 {id:"A",part:1,cls:1,tools:"",title:"Primeros pasos",sub:"sin baterías",need:0,c:"#3B82F0",l:"#DCE9FF"},
 {id:"B",part:1,cls:1,tools:"",title:"Con batería",sub:"primero la batería, después la estrella",need:8,c:"#1EC48C",l:"#D2F6E8"},
 {id:"C",part:1,cls:1,tools:"",title:"Dos baterías",sub:"juntá las dos",need:16,c:"#8B6CF0",l:"#E6DFFF"},
 {id:"G",part:2,cls:1,tools:"n",title:"Llegar pintando",sub:"el pincel pinta todo por donde pasa",need:0,c:"#A35BD6",l:"#F0E1FF"},
 {id:"H",part:2,cls:1,tools:"n",title:"Solo las rojas",sub:"guardá el pincel en las blancas",need:6,c:"#FF4F7A",l:"#FFDCE5"},
 {id:"D",part:4,cls:2,tools:"r",title:"Repetir",sub:"pocos bloques, muchos pasos",need:0,c:"#FF9A2E",l:"#FFE2C2"},
 {id:"E",part:4,cls:2,tools:"r",title:"Repetir con batería",sub:"repetir y juntar",need:8,c:"#FF6FB5",l:"#FFDCEC"},
 {id:"F",part:4,cls:2,tools:"r",title:"Repetir con 2 baterías",sub:"el gran desafío",need:12,c:"#E64C55",l:"#FFD9DB"},
 /* ===== Bailar (inicio) ===== */
 {id:"L",part:3,cls:1,tools:"b",strict:true,title:"Bailar",sub:"bailá en la celda verde",need:0,c:"#EC4899",l:"#FCE0EF"},
 {id:"M",part:3,cls:1,tools:"pb",strict:true,title:"Pintar y bailar",sub:"rojas: pintar · verdes: bailar",need:3,c:"#D946EF",l:"#F8DDFB"},
 {id:"W",part:3,cls:1,tools:"pb",strict:true,title:"Con batería",sub:"pintá, bailá y juntá la batería",need:8,c:"#F472B6",l:"#FFE0EE"},
 {id:"R",part:4,cls:2,tools:"rpb",strict:true,title:"Repetir, pintar y bailar",sub:"repetí el baile y la pintura",need:12,c:"#6366F1",l:"#E0E1FF"},
 /* ===== Bailar (fin) ===== */
 /* ===== Funciones (inicio) ===== */
 {id:"O",part:5,cls:3,tools:"rf",title:"Primeras funciones",sub:"un grupo de pasos con nombre",need:0,c:"#5B6CF0",l:"#E3E6FF"},
 {id:"P",part:5,cls:3,tools:"rpbf",strict:true,title:"Funciones y colores",sub:"pintar y bailar con funciones",need:6,c:"#8B6CF0",l:"#E6DFFF"},
 {id:"Q",part:5,cls:3,tools:"rpbf",strict:true,title:"Armá tu función",sub:"armala desde cero",need:12,c:"#3E6FA8",l:"#D7E6F8"}
 /* ===== Funciones (fin) ===== */
];
/* ===== Repetir avanzado (inicio) ===== */
/* PARTE 4.5: repetir avanzado, opcional para los que terminan Repetir rápido. Se abre al superar la parte 4, no cuenta para abrir
   otras partes y no tiene desafío. No está en la edición chicos. */
PARTS.push({id:4.5,title:"Repetir avanzado",sub:"repetir con colores, baterías y repetir adentro",c:"#F97316",l:"#FFE4CC",after:[4],extra:true});
GROUPS.push(
 {id:"I",part:4.5,cls:2,tools:"rpb",strict:true,title:"Repetir con todo",sub:"pintar, bailar y juntar adentro del repetir",need:0,c:"#F97316",l:"#FFE4CC"},
 {id:"X",part:4.5,cls:2,tools:"rpb",strict:true,title:"Mapas grandes",sub:"un repetir adentro de otro",need:8,c:"#DC2626",l:"#FFD9D9"});
/* ===== Repetir avanzado (fin) ===== */
/* ===== Funciones avanzadas (inicio) ===== */
/* PARTE 5.5: funciones avanzadas (recursión). Se abre al superar la parte 5, no cuenta para abrir otras partes. No está en la edición chicos.
   */
PARTS.push({id:5.5,title:"Funciones avanzadas",sub:"una función que se llama a sí misma",c:"#7C3AED",l:"#EDE4FF",after:[5],extra:true});
GROUPS.push(
 {id:"Y",part:5.5,cls:3,adv:true,tools:"pf",strict:true,title:"Se llama a sí misma",sub:"la función se repite hasta llegar a la estrella",need:0,c:"#7C3AED",l:"#EDE4FF"},
 {id:"Z",part:5.5,cls:3,adv:true,tools:"rpbf",strict:true,title:"Recursión con todo",sub:"repetir, pintar y bailar",need:6,c:"#C026D3",l:"#FAE1FD"},
 {id:"N",part:5.5,cls:3,adv:true,tools:"rpbf",strict:true,title:"Para pensar",sub:"un arranque, dos carriles y una serpiente",need:10,c:"#0EA5E9",l:"#D3F0FC"});
/* ===== Funciones avanzadas (fin) ===== */
/* ===== Condicionales (inicio) ===== */
/* Mundo Condicionales: 6 «Si», 7 «Si avanzado», 7.5 «Colores con repetir» (extra, opcional), 8 «Si no». Todo con colores (sin paredes).
   El mapa cambia: cada nivel trae worlds (rows = worlds[0], mismo tamaño, robot y estrella) y el programa tiene que ganar en TODOS.
   reveal: se muestran los mapas antes de correr. conds: lo que se puede elegir en el si (sin conds: roja o verde).
   pool+show: se sortean show mundos del pool. norep: el nivel no pide repetir (3 estrellas sin él) */
PARTS.push(
 {id:6,title:"Si",sub:"si la celda es roja, pintala",c:"#6366F1",l:"#E0E1FF",after:[]},
 {id:7,title:"Si avanzado",sub:"rojas y verdes: pintar o bailar",c:"#14B8A6",l:"#CCF5EF",after:[6]},
 {id:7.5,title:"Colores con repetir",sub:"pasillos y escaleras: el si adentro del repetir",c:"#FF9A2E",l:"#FFE2C2",after:[7],extra:true}, /* opcional, como 4.5 y 5.5: sin desafío y no abre nada */
 {id:8,title:"Si no",sub:"si es roja… si no…",c:"#0EA5E9",l:"#D3F0FC",after:[7]},
 {id:8.5,title:"El color dice el camino",sub:"roja: bajá · verde: subí",c:"#E11D48",l:"#FFE0E6",after:[8],extra:true}); /* opcional, como 7.5: sin desafío y no abre nada */
GROUPS.push(
 {id:"CA",part:6,cls:2,norep:true,tools:"pi",strict:true,title:"Una celda",sub:"¿es roja o no? el si decide",need:0,c:"#6366F1",l:"#E0E1FF"},
 {id:"CB",part:6,cls:2,tools:"rpi",strict:true,title:"Si y repetir",sub:"el si adentro del repetir",need:6,c:"#FF9A2E",l:"#FFE2C2"},
 {id:"CV",part:7,cls:2,norep:true,tools:"pbi",strict:true,title:"Roja o verde",sub:"rojas: pintar · verdes: bailar",need:0,c:"#14B8A6",l:"#CCF5EF"},
 {id:"CW",part:7,cls:2,norep:true,tools:"pbi",strict:true,title:"Dos celdas",sub:"dos celdas cambian: un si para cada una",need:8,c:"#0EA5A4",l:"#CCF5F0"},
 {id:"CR",part:7.5,cls:2,tools:"rpbi",strict:true,title:"Pasillos",sub:"el si adentro del repetir",need:0,c:"#FF9A2E",l:"#FFE2C2"},
 {id:"CS",part:7.5,cls:2,tools:"rpbi",strict:true,title:"Escaleras",sub:"subir, bajar y doblar con colores",need:6,c:"#E2671A",l:"#FFE4CC"},
 {id:"CN",part:8,cls:2,norep:true,tools:"ptie",strict:true,conds:["x"],title:"Si no",sub:"si es roja, pintá; si no, voltereta",need:0,c:"#0EA5E9",l:"#D3F0FC"},
 {id:"CO",part:8,cls:2,norep:true,tools:"ptie",strict:true,conds:["x"],title:"Muchos colores",sub:"varias celdas: un si no para cada una",need:4,c:"#8B5CF6",l:"#E9DEFF"},
 {id:"DA",part:8.5,cls:2,tools:"rpbi",strict:true,title:"Escaleras",sub:"avanzá y mirá el color",need:0,c:"#E11D48",l:"#FFE0E6"},
 {id:"DB",part:8.5,cls:2,tools:"rpbie",strict:true,title:"Los dos colores",sub:"rojas abajo, verdes arriba y zigzag",need:6,c:"#DB2777",l:"#FCE0EE"},
 {id:"DC",part:8.5,cls:2,tools:"rpbie",strict:true,title:"Si no",sub:"roja, verde o nada: tres caminos",need:12,c:"#9333EA",l:"#F0E2FF"});
/* ===== Condicionales (fin) ===== */
export const MISSIONS=[
 {id:"a1",grp:"A",title:"Primer paseo",rows:[".....","..#..","R....","..E..","....."],sol:"r r d"},
 {id:"a2",grp:"A",title:"La esquina",rows:[".....","#....",".##E.",".##..","R...."],sol:"r r r u u"},
 {id:"a3",grp:"A",title:"Esquivar las cajas",rows:["#...#","..#..","R.#.E","..#..","#...#"],sol:"u r u r r d d r"},
 {id:"a4",grp:"A",title:"Zigzag",rows:["R.#..","#..#.",".#..#","..#..","...#E"],sol:"r d r d r d r d"},
 {id:"b1",grp:"B",title:"Primero la batería",rows:["..B..","##.##","R...E",".#.#.","....."],sol:"r r u u d d r r"},
 {id:"b2",grp:"B",title:"La batería de arriba",rows:[".B.#.",".#...","R..#E","..#..","#...."],sol:"u u r r d r r d"},
 {id:"b3",grp:"B",title:"La batería del medio",rows:["E.#..",".#..#","..B..","#..#.","R.#.."],sol:"r u u r l l u u"},
 {id:"b4",grp:"B",title:"El laberinto",rows:[".#...","B..#E","#.#..","..#.#","R...."],sol:"u r u u l r r u r r d"},
 {id:"c1",grp:"C",title:"Abajo y arriba",rows:["..#.B",".#...","R..#E","...#.","B#..."],sol:"d d u u r r u r u r d d"},
 {id:"c2",grp:"C",title:"El gran recorrido",rows:["B.#...","..#.#.","R...#E","..#...","#...#B"],sol:"u u d r d r r d r r d u u"},
 {id:"g1",grp:"G",title:"Primer pincelazo",need:3,rows:["..#..","R...E","..#.."],sol:"n r r r r"},
 {id:"g2",grp:"G",title:"Caminito pintado",need:5,rows:[".#...","R..#.","#...E"],sol:"n r r d r r"},
 {id:"g3",grp:"G",title:"Pintar y juntar",need:6,rows:["..B..","R.#.E","....."],sol:"n u r r r d r"},
 {id:"h1",grp:"H",title:"Tres rojas",rows:["..#..","RXXXE","..#.."],sol:"r n r r r"},
 {id:"h2",grp:"H",title:"Rojas y blancas",rows:["#.#.#..","RXX.XXE","#...#.."],sol:"r n r f r r n r r"},
 {id:"h3",grp:"H",title:"Bajar pintando",rows:["R.#..","X.#..","X..XE","#.#.."],sol:"d n d f r r r n r"},
 {id:"h4",grp:"H",title:"Rojas y batería",rows:[".B#..","X..#E","R.#X.","....."],sol:"u n f u r d d d r r u n f r u"},
 {id:"h5",grp:"H",title:"La gran mancha",rows:["..#...","XX..#.","..#XX.","R..#.X","#....X","...#.E"],sol:"u u n r f r r d n r f d r n d d"},
 {id:"d1",grp:"D",title:"El pasillo largo",max:3,rows:["..#...#","#######","R.....E","#######","#...#.."],sol:"6(r)"},
 {id:"d2",grp:"D",title:"La vuelta grande",max:5,rows:["R......",".#####.",".#...#.",".#.#.#.",".#...#.",".#####.","......E"],sol:"6(r) 6(d)"},
 {id:"d3",grp:"D",title:"La escalera",max:4,rows:["...#E","..#..",".#..#","#..#.","R.#.."],sol:"4(r u)"},
 {id:"d4",grp:"D",title:"Pasillo y escalera",max:6,rows:[".....#E","....#..","####..#","R....#."],sol:"3(r) 3(r u)"},
 {id:"e1",grp:"E",tools:"rp",strict:true,title:"Ida y vuelta pintando",max:8,rows:["R.....X",".######",".#.....",".#.##..","E#....."],sol:"6(r) p 6(l) 4(d)"},
 {id:"e2",grp:"E",title:"Escalera a la batería",max:6,rows:["##.#...","#..B..E","##..#.#","#..#..#","R.#...."],sol:"3(r u) 3(r)"},
 {id:"f1",grp:"F",tools:"rb",strict:true,title:"Dos puntas y baile",max:8,rows:["B..R..V","######.","######.","#.....E"],sol:"3(l) 6(r) b 3(d)"},
 /* ===== Bailar (inicio) ===== */
 {id:"l1",grp:"L",title:"El primer baile",rows:["#####","#...#","R.V.E","#...#","#####"],sol:"r r b r r"},
 {id:"l2",grp:"L",title:"Dos bailes",rows:["#.###","R.V.#","#.#V.","###.E"],sol:"r r b r d b d r"},
 {id:"m1",grp:"M",title:"Pintar y bailar",rows:["#####","RXV.E","#####"],sol:"r p r b r r"},
 {id:"m2",grp:"M",title:"Roja y verde",rows:["R.X.#","#.#V.","#...E"],sol:"r r p r d b d r"},
 {id:"m3",grp:"M",title:"Dos y dos",rows:["R.X#...","#.V.#.#","#.#X.V.","...#.#E"],sol:"r r p d b r d p r r b r d"},
 {id:"m4",grp:"M",title:"La pista de baile",rows:["R.X#.","#.V.#","..#XE","#V..."],sol:"r r p d b l d d b r r u p r"},
 {id:"w1",grp:"W",title:"Baile con batería",rows:["R.#..","#.V.B","#.#.#","..#.E"],sol:"r d r b r r l d d r"},
 {id:"w2",grp:"W",title:"La fiesta",rows:["R.X#.","#.#V.","#B.XE","#.#V."],sol:"r r p l d d r r u b d d b u p r"},
 {id:"r4",grp:"R",title:"Escalera de baile",max:9,rows:["####.E","###.V#","##.X##","#.V###","RX####"],sol:"2(r p u r b u) r"},
 /* ===== Bailar (fin) ===== */
 /* ===== Funciones (inicio) =====
    cls 3: máximo de bloques (el «al tocar» cuenta) y hay que usar una función. sol: «A=(r r u); A A» define y llama.
    pre: cuerpos ya armados; lock: funciones que no se pueden editar; fns: cuántas funciones hay (1 por defecto) */
 {id:"o1",grp:"O",title:"Llamá a la función",max:7,pre:{A:"r r u"},lock:["A"],rows:["######E","####...","##...##","R..####"],sol:"A=(r r u); A A A"},
 {id:"o2",grp:"O",title:"Falta un bloque",max:7,pre:{A:"r r"},rows:["R..####","##...##","####...","######E"],sol:"A=(r r d); A A A"},
 {id:"o4",grp:"O",title:"Tu primera función",max:7,rows:["####E","####.","##...","R..##"],sol:"A=(r r u); A A u"},
 {id:"p2",grp:"P",title:"La función que pinta",max:9,rows:["##..X.XE","R.X#####"],sol:"A=(r r p); A u A A r"},
 {id:"p3",grp:"P",title:"La función que baila",max:9,rows:["#####V.R","EV.V..##"],sol:"A=(l l b); A d A A l"},
 {id:"q1",grp:"P",title:"Arreglá la función",max:11,pre:{A:"d p"},rows:["R####",".####","X.###","#.###","#X..#","###.#","###XE"],sol:"A=(d d p); A r A r r A r"},
 {id:"o3",grp:"Q",title:"Función y pasos",max:10,rows:["#########","########E","####.....","##...####","##.######","R..######"],sol:"A=(r r u); A u A r r A"},
 {id:"p1",grp:"Q",title:"Función en repetir",max:8,rows:["########E","########.","######...","####...##","####.####","##...####","R..######"],sol:"A=(r r u); 2(A A u)"},
// q2 y q3 sacados de momento (Funciones quedó en 8 niveles)
// {id:"q2",grp:"Q",title:"Una llama a otra",max:10,fns:2,rows:["RX####","#.X.X#","####.X","#####E"],sol:"A=(r p); B=(A d A); B r B d"},
// {id:"q3",grp:"Q",title:"Gran final",max:12,rows:["####.#VE","##..X.X#","R.X#####"],sol:"A=(r r p); 2(A u) d A u b r"},
 /* ===== Funciones (fin) ===== */
 /* ===== Repetir avanzado (inicio) ===== */
 {id:"ra1",grp:"I",title:"Pasillo de colores",max:7,rows:["########","RXVXVXVE","########"],sol:"3(r p r b) r"},
 {id:"ra2",grp:"I",title:"Escalera bailarina",max:7,rows:["####E","###V.","##V.#","#V.##","R.###"],sol:"3(r u b) r u"},
 {id:"ra3",grp:"I",title:"Torres de baterías",max:9,rows:["##B#B#B#","##.#.#.#","R......E"],sol:"3(2(r) 2(u) 2(d)) r"},
 {id:"ra4",grp:"I",title:"Montaña de colores",max:10,rows:["###X.###","##X.V.##","#X.##V.#","R.####VE"],sol:"3(r u p) 3(r d b) r"},
 {id:"ra5",grp:"X",title:"Escalones de baile",max:8,rows:["R..V######","###.######","###...V###","######.###","######...V","#########.","#########E"],sol:"3(3(r) b 2(d))"},
 {id:"ra6",grp:"X",title:"Repetir adentro",max:6,rows:["R..B...","#.#.###","#...#..","##....B","#..###.","#..#...","#.....E"],sol:"2(3(r) 3(d))"},
 {id:"ra7",grp:"X",title:"El gran recorrido",max:9,rows:["R.B.#####","###.#####","###V.B.##","######.##","######V.E"],sol:"2(3(r) 2(d) b) 2(r)"},
 /* ===== Repetir avanzado (fin) ===== */
 /* ===== Funciones avanzadas (inicio) =====
    adv: hay que ganar con una función que se llama a sí misma (la recursión termina al llegar a la estrella). El alumno crea las
    funciones desde cero (sin pre). goal: bloques de la meta (la 2.ª estrella), max = goal + 2.
    rep: el nivel pide usar repetir para la 2.ª estrella. Estrellas (hasta 3, como todos): 1 llegó con recursión, +1 dentro de la meta
    de bloques (y con repetir si el nivel lo pide), +1 por el camino más corto */
 {id:"v1",grp:"Y",title:"El eco",goal:5,max:7,rows:["###########","R.........E","###########"],sol:"A=(r r A); A"},
 {id:"v2",grp:"Y",title:"La escalera sin fin",goal:5,max:7,rows:["R.#####","#..####","##..###","###..##","####..#","#####.E"],sol:"A=(r d A); A"},
 {id:"v3",grp:"Y",title:"El collar rojo",goal:6,max:8,rows:["###########","RX.X.X.X.XE","###########"],sol:"A=(r p r A); A"},
 {id:"v4",grp:"Z",title:"Escalera de fiesta",goal:6,max:8,rows:["RV#####","#.V####","##.V###","###.V##","####.V#","#####.E"],sol:"A=(r b d A); A"},
 {id:"v5",grp:"Z",title:"La ola",goal:7,max:9,rep:true,rows:["R...#########","###X...######","######X...###","#########X..E"],sol:"A=(3(r) d p A); A"},
 {id:"v6",grp:"Z",title:"Gran final recursivo",goal:9,max:11,rep:true,fns:2,rows:["RXX#####","##VXX###","####VXX#","######VE"],sol:"A=(r p); B=(2(A) d b B); B"},
 /* arranque irregular y después la recursión; dos carriles (hay que descubrir el ciclo); serpiente: repetir adentro de la recursión */
 {id:"v7",grp:"N",title:"Primero el arranque",goal:10,max:12,rows:["R..########","##.########","##..X######","####..X####","######..X##","########..E"],sol:"r r d A; A=(d r r p A)"},
 {id:"v8",grp:"N",title:"Dos carriles",goal:12,max:14,rows:["RX...X...XE","...V...V..."],sol:"r A; A=(p r r d b r r u A)"},
 {id:"v9",grp:"N",title:"La serpiente",goal:13,max:15,rep:true,rows:["RXX","##.","XX.",".##",".XX","##.","EX."],sol:"C=(2(r p) 2(d) 2(l p) 2(d) C); C"}
 /* ===== Funciones avanzadas (fin) ===== */
].map(m=>{ const g=GROUPS.find(x=>x.id===m.grp); return Object.assign(m,{cls:g.cls,part:g.part,tools:m.tools??g.tools,strict:m.strict??!!g.strict,adv:!!g.adv}); });
/* ===== Condicionales (inicio) =====
   Muy simples: dos mapas por nivel y una sola celda que cambia. Primero solo pintar y sin repetir (pasillo, pasillo que dobla,
   pasillo para abajo), después un repetir mínimo (escalera y pasillo). Los ids (ci…, cv…, cn…) no se renombran */
const CONDS=[
 {id:"ci1",grp:"CA",title:"¿Es roja?",max:7,reveal:true,sol:"r r ?x(p) r r",
  tip:["¿Es roja?","Mirá los dos mapas: la celda del medio a veces es roja. Poné un si (tocá el color para elegir roja) y adentro, pintar"],
  worlds:[["#####","R.X.E","#####"],["#####","R...E","#####"]]},
 {id:"ci2",grp:"CA",title:"El pasillo dobla",max:8,reveal:true,sol:"r r ?x(p) r d d",
  worlds:[["R.X.","###.","###E"],["R...","###.","###E"]]},
 {id:"ci3",grp:"CA",title:"Para abajo",max:8,reveal:true,sol:"d ?x(p) d r r r",
  worlds:[["R###","X###","...E"],["R###",".###","...E"]]},
 {id:"ci4",grp:"CA",title:"Escalera con si",max:13,reveal:true,sol:"r d r d ?x(p) r d", /* sin repetir: paso a paso (alcanza para un si en cada escalón) */
  worlds:[["R.##","#..#","##X.","###E"],["R.##","#..#","##..","###E"]]},
 {id:"ci5",grp:"CB",title:"Pasillo con si",max:5,reveal:true,sol:"7(r ?x(p))",
  worlds:[["########","R.X....E","########"],["########","R....X.E","########"]]},
 /* parte 7: rojas y verdes, sin repetir (la celda es roja en un mapa y verde en el otro) */
 {id:"cv1",grp:"CV",title:"¿Roja o verde?",max:9,reveal:true,sol:"r r ?x(p) ?v(b) r r",
  tip:["¿Roja o verde?","La celda cambia de color: un si para la roja (pintar) y otro para la verde (bailar). Tocá el color del si para cambiarlo"],
  worlds:[["#####","R.X.E","#####"],["#####","R.V.E","#####"]]},
 {id:"cv2",grp:"CV",title:"El pasillo dobla",max:10,reveal:true,sol:"r r ?x(p) ?v(b) r d d",
  worlds:[["R.X.","###.","###E"],["R.V.","###.","###E"]]},
 {id:"cv3",grp:"CV",title:"Para abajo",max:10,reveal:true,sol:"d ?x(p) ?v(b) d r r r",
  worlds:[["R###","X###","...E"],["R###","V###","...E"]]},
 {id:"cv4",grp:"CV",title:"Color en la esquina",max:9,reveal:true,sol:"r r ?x(p) ?v(b) d d",
  worlds:[["R.X","##.","##E"],["R.V","##.","##E"]]},
 {id:"cv5",grp:"CW",title:"Dos celdas",max:13,reveal:true,sol:"r ?x(p) ?v(b) r r ?x(p) ?v(b) r",
  tip:["Dos celdas","Ahora cambian dos celdas: poné los dos si en cada una"],
  worlds:[["#####","RX.VE","#####"],["#####","RV.XE","#####"]]},
 {id:"cv6",grp:"CW",title:"Dos colores y una esquina",max:14,reveal:true,sol:"r r ?x(p) ?v(b) r d ?x(p) ?v(b) d",
  worlds:[["R.X.","###V","###E"],["R.V.","###X","###E"]]},
 {id:"cv7",grp:"CW",title:"Bajada de dos colores",max:13,reveal:true,sol:"d ?x(p) ?v(b) d d ?x(p) ?v(b) d",
  worlds:[["R##","X##",".##","V##","E##"],["R##","V##",".##","X##","E##"]]},
 /* parte 7.5: rojas y verdes con repetir: pasillos y escaleras */
 {id:"ca1",grp:"CR",title:"Pasillo de colores",max:7,reveal:true,sol:"6(r ?x(p) ?v(b))",
  tip:["El si adentro del repetir","Cada vuelta el robot avanza y mira la celda: poné los dos si adentro del repetir"],
  worlds:[["#######","R.X.V.E","#######"],["#######","R.V.X.E","#######"]]},
 {id:"ca2",grp:"CR",title:"Pasillo largo",max:7,reveal:true,sol:"9(r ?x(p) ?v(b))",
  worlds:[["##########","RX.VX..V.E","##########"],["##########","RV.XV..X.E","##########"]]},
 {id:"ca3",grp:"CR",title:"Bajada de colores",max:7,reveal:true,sol:"5(d ?x(p) ?v(b))",
  worlds:[["R#","X#","V#",".#","X#","E#"],["R#","V#",".#","X#","V#","E#"]]},
 {id:"ca4",grp:"CS",title:"Escalera de colores",max:8,reveal:true,sol:"3(r d ?x(p) ?v(b))",
  worlds:[["R.##","#X.#","##V.","###E"],["R.##","#V.#","##X.","###E"]]},
 {id:"ca5",grp:"CS",title:"Escalera hacia arriba",max:8,reveal:true,sol:"3(r u ?x(p) ?v(b))",
  worlds:[["###E","##V.","#X.#","R.##"],["###E","##X.","#V.#","R.##"]]},
 {id:"ca6",grp:"CS",title:"Escalera larga",max:8,reveal:true,sol:"4(r d ?x(p) ?v(b))",
  worlds:[["R.###","#X.##","##V.#","###X.","####E"],["R.###","#V.##","##X.#","###V.","####E"]]},
 {id:"ca7",grp:"CS",title:"Pasillo y bajada",max:13,reveal:true,sol:"3(r ?x(p) ?v(b)) 3(d ?x(p) ?v(b))",
  worlds:[["RX.V","###X","###V","###E"],["RV.X","###V","###.","###E"]]},
 /* parte 8: si no, con celdas de colores (sin repetir, solo gestos). Rojas X: pintar; amarillas Y, azules A y marrones M: voltereta.
    En el si solo se pregunta «roja» (conds:["x"]): el si no es lo que cubre todos los otros colores */
 {id:"cm1",grp:"CN",title:"Si no",max:9,reveal:true,sol:"r r ?x(p) !(t) r r",
  tip:["Si… si no…","Si la celda es roja, pintá; si no (amarilla, azul, marrón…), ¡voltereta! El si no va justo debajo del si"],
  worlds:[["#####","R.X.E","#####"],["#####","R.Y.E","#####"]]},
 {id:"cm2",grp:"CN",title:"Tres colores",max:9,reveal:true,sol:"r r ?x(p) !(t) d d",
  tip:["Un si no para todos","No hace falta un si por cada color: lo que no es rojo, lo hace el si no"],
  worlds:[["R.X","##.","##E"],["R.A","##.","##E"],["R.M","##.","##E"]]},
 {id:"cm3",grp:"CN",title:"Para arriba",max:9,reveal:true,sol:"r r ?x(p) !(t) u u",
  worlds:[["##E","##.","R.X"],["##E","##.","R.Y"],["##E","##.","R.A"]]},
 {id:"cm4",grp:"CO",title:"Dos celdas",max:15,reveal:true,sol:"r r ?x(p) !(t) r r ?x(p) !(t) r r",
  worlds:[["#######","R.X.Y.E","#######"],["#######","R.A.X.E","#######"],["#######","R.M.A.E","#######"]]},
 {id:"cm5",grp:"CO",title:"Esquina de colores",max:14,reveal:true,sol:"r r ?x(p) !(t) d d ?x(p) !(t) r",
  worlds:[["R.X#","##.#","##YE"],["R.A#","##.#","##XE"],["R.M#","##.#","##AE"]]},
 {id:"cm6",grp:"CO",title:"Fila de colores",max:17,reveal:true,sol:"r ?x(p) !(t) r ?x(p) !(t) r ?x(p) !(t) r",
  worlds:[["#####","RXYAE","#####"],["#####","RYXME","#####"],["#####","RAMXE","#####"]]},
 /* parte 8.5 (extra): el color dice el camino, siempre adentro de un repetir (la regla se escribe una vez y sirve en cada paso).
    Roja: pintá y bajá · verde: bailá y subí · si no, seguí. Fáciles: avanzar y mirar un color · medios: los dos colores y «la celda decide»
    (si es roja, bajá; si no, derecha) · difíciles: caminos largos y tres caminos (un si adentro del si no) */
 {id:"cd11",grp:"DA",title:"Roja: bajá",max:6,reveal:true,sol:"4(r ?x(p d))",
  tip:["La regla en cada paso","Adentro del repetir: avanzá y, si es roja, pintá y bajá"],
  worlds:[["RX###","#...E"],["R.X##","##..E"]]},
 {id:"cd8",grp:"DA",title:"Escalera roja",max:6,reveal:true,sol:"5(r ?x(p d))",
  worlds:[["RX####","#..X##","###..E"],["R.X###","##..X#","####.E"],["RX####","#...X#","####.E"]]},
 {id:"cd13",grp:"DA",title:"Escalera verde",max:6,reveal:true,sol:"5(r ?v(b u))",
  worlds:[["###..E","#..V##","RV####"],["####.E","##..V#","R.V###"],["####.E","#...V#","RV####"]]},
 {id:"cd9",grp:"DB",title:"Sube y baja",max:9,reveal:true,sol:"6(r ?x(p d) ?v(b u))",
  tip:["Los dos colores","Avanzá · si es roja, pintá y bajá · si es verde, bailá y subí"],
  worlds:[["#######","RX##..E","#...V##"],["##...X#","R.V##.E","#######"],["#######","R..X#.E","###..V#"]]},
 {id:"cd10",grp:"DB",title:"El camino largo",max:9,reveal:true,sol:"9(r ?x(p d) ?v(b u))",
  worlds:[["##########","RX#..X#..E","#..V#..V##"],["#...X#####","RV##..X..E","######.V##"],["##########","R.X#.X...E","##..V.V###"]]},
 {id:"cd18",grp:"DB",title:"Zigzag",max:8,reveal:true,sol:"5(r ?x(p d) !(u))",
  tip:["El si no también mueve","Avanzá · si es roja, pintá y bajá · si no, subí"],
  worlds:[["######","RX.X.E","#....#","######"],["#.X.X#","R....E","######","######"],["######","RX##.E","#.X..#","##..##"]]},
 {id:"cd16",grp:"DC",title:"Tres caminos",max:11,reveal:true,sol:"9(?x(p d) !(?v(b u) !(r)))",
  tip:["Un si adentro del si no","Si es roja, bajá · si no: si es verde, subí · si no, derecha"],
  worlds:[["######","RX##.E","#.X.V#","##.V##"],["#.X###","RV.X.E","###.V#","######"],["######","R.X.XE","##.V.V","######"]]},
 {id:"cd19",grp:"DC",title:"La roja te frena",max:7,reveal:true,sol:"6(r ?x(p) !(d))",
  tip:["Al revés","Avanzá · si es roja, pintala y quedate en la fila · si no, bajá"],
  worlds:[["RX.####","##.XX.#","#####.E"],["R.#####","#.XX.##","####.XE"],["RXX.###","###..##","####.XE"]]},
 {id:"cd17",grp:"DC",title:"Bajadas y subidas",max:11,reveal:true,sol:"11(?x(p d) !(?v(b u) !(r)))",
  worlds:[["RX#..E","#X#V##","#.XV##","##.V##"],["RX#..E","#.XV##","##XV##","##.V##"],["RX.X#E","#.V.XV","####.V","######"]]},
 {id:"cd20",grp:"DC",title:"Avanzá y decidí",max:12,reveal:true,sol:"7(r ?x(p d) !(?v(b u) !(r)))",
  tip:["El desafío final","Avanzá · si es roja, bajá · si no: si es verde, subí · si no, otra a la derecha"],
  worlds:[["##########","RX##...X.E","#...V##.V#","##########"],["#...X##.X#","RV##...V.E","##########","##########"],["##########","RX####...E","#.X##.V###","##...V####"]]}
].map(m=>{ const g=GROUPS.find(x=>x.id===m.grp); if(m.show) m.pool=m.worlds;
  return Object.assign(m,{rows:m.worlds[0],cls:g.cls,part:g.part,tools:g.tools,strict:!!g.strict,norep:m.norep??!!g.norep,conds:m.conds??g.conds}); });
MISSIONS.push(...CONDS);
/* ===== Condicionales (fin) ===== */
/* ===== Eventos (inicio) ===== */
/* Robot de eventos: lugares donde el robot guarda los eventos que escucha (tecla + acciones). Arranca con EV_CAP0 y crece al superar
   niveles: [id del nivel, lugares que da]. Cada nivel de eventos tiene que poder resolverse con los lugares que ya ganó (selfTest «evcap») */
export const EV_CAP0=2, EV_CAP=[["ev2",4],["ev5",5]], EV_CAP_MAX=5;
export function evCapOf(stars){ let c=EV_CAP0; for(const [id,n] of EV_CAP) if((stars[id]||0)>=1) c=Math.max(c,n); return c; }
/* PARTE 9 (Mundo 4, experimental): eventos. Los bloques «al apretar [tecla]» son bloques de inicio (como «al tocar»): se ponen donde se quiera,
   uno por tecla, y cada uno lleva su pila de hasta 3 acciones. Tras Ir, cada tecla (teclado o botones en pantalla) hace toda la pila de su evento.
   keys: teclas del nivel (u d l r flechas, s espacio). sol: «tecla:acciones» (una letra por acción). play: teclas que ganan con la sol.
   goal: bloques de la meta («al tocar» + cada evento + cada acción), max = goal + 2. Estrellas (starsAdv): 1 llegó, +1 dentro de goal,
   +1 sin acciones de más (camino más corto) */
PARTS.push({id:9,title:"Eventos",sub:"al apretar una tecla, el robot actúa",c:"#8B5CF6",l:"#E9DEFF",after:[]});
GROUPS.push(
 {id:"EV",part:9,cls:2,tools:"k",title:"Una tecla, una acción",sub:"asociá cada tecla con lo que hace el robot",need:0,c:"#8B5CF6",l:"#E9DEFF"},
 {id:"EW",part:9,cls:2,tools:"kp",strict:true,title:"Colores",sub:"una tecla para mover y otra para pintar",need:6,c:"#EC4899",l:"#FCE0EF"});
MISSIONS.push(...[
 {id:"ev1",grp:"EV",title:"Una tecla",goal:3,max:5,keys:"r",rows:["#######","R.....E","#######"],sol:"r:r",play:"rrrrrr",
  tip:["Al apretar una tecla, GENI actúa","Entrá al taller con «Mi robot»: poné la tecla → y que el robot vaya a la derecha · Poné «escuchar eventos» debajo de «al tocar», tocá Ir y apretá la flecha"]},
 {id:"ev2",grp:"EV",title:"Dos teclas",goal:5,max:7,keys:"rd",rows:["R.##","#..#","##.E"],sol:"r:r d:d",play:"rdrdr",
  tip:["Una tecla para cada acción","Tu robot tiene 2 lugares: en «Mi robot» poné → para ir a la derecha y ↓ para bajar"]},
 {id:"ev3",grp:"EV",title:"Mapa libre",goal:9,max:11,keys:"udlr",rows:["..#..","B.R.E","...#.","..B.."],sol:"l:l d:d r:r u:u",play:"lldd" + "rr" + "rruu",
  tip:["Cuatro flechas, cuatro eventos","¡Tu robot ahora escucha 4 eventos! Poné las cuatro flechas en «Mi robot» · Juntá las dos baterías y andá a la estrella"]},
 {id:"ev4",grp:"EW",title:"Mover y pintar",goal:5,max:7,keys:"rs",rows:["######","RXXXXE","######"],sol:"r:r s:p",play:"rsrsrsrsr",
  tip:["Un evento puede hacer varias cosas","Una tecla para moverse y otra para pintar · Poné → para ir a la derecha y Espacio para pintar · Rojas: pintar"]},
 {id:"ev5",grp:"EW",title:"Todo en un mapa",goal:9,max:11,keys:"udlrs",rows:["..X.E",".#.#.","R.X.B"],sol:"r:r l:l u:u s:p",play:"rrsrr" + "ll" + "uusrr",
  tip:["Flechas y espacio juntas","Elegí en «Mi robot» las teclas que necesitás (cuidá cuántos lugares tiene) · Pintá las rojas, juntá la batería y llegá a la estrella"]}
].map(m=>{ const g=GROUPS.find(x=>x.id===m.grp); return Object.assign(m,{cls:g.cls,part:g.part,tools:g.tools,strict:!!g.strict,ev:true}); }));
/* PARTE 10 (Mundo 4, experimental): eventos libres. Igual que la parte 9 pero el alumno elige la tecla de cada evento (selector: apretar una tecla,
   letras, números, flechas o espacio, o tocar una en pantalla) y puede poner hasta evmax eventos. Si dos eventos usan la misma tecla, corren los
   dos (de arriba hacia abajo). free:true. sol/play con teclas u d l r s (el selector acepta más). maxAct: tope de acciones antes de explotar */
PARTS.push({id:10,title:"Eventos libres",sub:"elegí vos qué tecla hace cada cosa",c:"#A855F7",l:"#F1E1FF",after:[9]});
GROUPS.push(
 {id:"EL",part:10,cls:2,tools:"kp",strict:true,title:"Elegí tus teclas",sub:"cada evento con la tecla que quieras",need:0,c:"#A855F7",l:"#F1E1FF"},
 {id:"EM",part:10,cls:2,tools:"kp",strict:true,title:"Mapas grandes",sub:"mapas largos y pocos eventos",need:6,c:"#6366F1",l:"#E0E1FF"});
MISSIONS.push(...[
 {id:"evl1",grp:"EL",title:"Tu primera tecla",goal:3,max:5,evmax:1,maxAct:20,rows:["#######","R.....E","#######"],sol:"r:r",
  tip:["Elegí vos la tecla","Tocá «Mi robot» y elegí la tecla que quieras · «Editar» su evento y poné una acción · Poné «escuchar eventos»"]},
 {id:"evl2",grp:"EL",title:"Tus controles",goal:7,max:9,evmax:3,maxAct:30,rows:["R....","####B","####.","E...."],sol:"r:r d:d l:l",
  tip:["Tres eventos, tres teclas","Elegí una tecla para cada dirección en «Mi robot» · Juntá la batería y llegá a la estrella"]},
 {id:"evl3",grp:"EL",title:"La escalera",goal:5,max:7,evmax:2,maxAct:24,rows:["R.###","#..##","##..#","###..","####E"],sol:"r:r d:d",play:"rdrdrdrd",
  tip:["Dos teclas, una escalera","Una tecla para ir a la derecha y otra para bajar: apretalas una detrás de la otra y bajá la escalera"]},
 {id:"evl4",grp:"EM",title:"Pintá con tu tecla",goal:11,max:13,evmax:5,maxAct:40,rows:["R.X..","#.#.#","X...X","#.#.#","E...."],sol:"u:u d:d l:l r:r s:p",
  tip:["Cinco teclas a tu gusto","Movete, y usá una tecla para pintar las rojas · Después, a la estrella"]},
 {id:"evl5",grp:"EM",title:"El gran recorrido",goal:5,max:7,evmax:2,maxAct:40,rows:["######E","######.","######.","###....","###B###","###.###","R.B.###"],sol:"r:r u:u",play:"rrruuurrruuu",
  tip:["Solo dos teclas","Con dos eventos alcanza: pensá cuántas veces apretar cada una para llegar a la estrella"]}
].map(m=>{ const g=GROUPS.find(x=>x.id===m.grp); return Object.assign(m,{cls:g.cls,part:g.part,tools:g.tools,strict:!!g.strict,ev:true,free:true}); }));
/* PARTE 11 (Mundo 4, experimental): llaves y portales con eventos libres. Puzzles en mapas grandes: la llave («k» dorada, «j» rosa, «c» celeste) se agarra
   sola al pasar y abre la puerta de su color («K», «J», «C»); el portal («O» azul, «U» naranja) lleva al otro del mismo color. Los mapas lo necesitan:
   sin las llaves no se llega a la estrella. La mecánica es la de siempre (engine: tryMove, shortest). Mismas reglas de eventos que la parte 10 (free,
   evmax, goal = «al tocar» + eventos + acciones, max = goal + 2). maxAct alto: los caminos son largos (hasta ~40 acciones) */
PARTS.push({id:11,title:"Llaves y portales",sub:"puzzles: llaves, puertas y portales",c:"#06B6D4",l:"#CFF6FC",after:[10],icon:"key"});
GROUPS.push(
 {id:"LP",part:11,cls:2,tools:"kp",strict:true,title:"Llaves y portales",sub:"una llave, una puerta, un portal",need:0,c:"#06B6D4",l:"#CFF6FC"},
 {id:"LQ",part:11,cls:2,tools:"kp",strict:true,title:"Puzzles grandes",sub:"mapas grandes: pensá el camino antes de apretar",need:6,c:"#F5B800",l:"#FFF3C4"});
MISSIONS.push(...[
 {id:"lq1",grp:"LP",title:"La llave del otro lado",goal:9,max:11,evmax:4,maxAct:45,rows:["R..#..k",".#.#.##",".O.#.O.",".#.####","...K..E"],sol:"u:u d:d l:l r:r",
  tip:["Portal, llave y puerta","El portal te lleva a la llave y la puerta te cierra el camino a la estrella · No te olvides de «escuchar eventos»"]},
 {id:"lq2",grp:"LP",title:"Dos puertas",goal:9,max:11,evmax:4,maxAct:50,rows:["...#E..","##.###.","R#.....",".#####.","...#..J","B#.#.##","k#K...j"],sol:"u:u d:d l:l r:r",
  tip:["Llaves de colores","Cada llave abre la puerta de su color · Juntá la batería y llegá a la estrella"]},
 {id:"lq3",grp:"LP",title:"El camino cortado",goal:9,max:11,evmax:4,maxAct:50,rows:[".#k......",".###.###K",".OB#R#...","##.#####.","E#.#...#.",".#.#.###.",".....#O.."],sol:"u:u d:d l:l r:r",
  tip:["Un camino cortado","Hace falta un portal para cruzar: pensá dónde vas a salir"]},
 {id:"lq4",grp:"LQ",title:"Pintar, llaves y portal",goal:11,max:13,evmax:5,maxAct:60,rows:["...#E......","##.###.###.","k#X...O#.#.","j#X#.###.#.",".#...#...#.",".#####.###.","...#.....#.",".#.#.###.#.","R#..KBO#J#."],sol:"u:u d:d l:l r:r s:p",
  tip:["Todo junto","Pintá las rojas, juntá las llaves y la batería, y cruzá el portal · Cinco teclas a tu gusto"]},
 {id:"lq5",grp:"LQ",title:"El gran puzzle",goal:9,max:11,evmax:4,maxAct:70,rows:["E..........","##.#.#####.","R#.#O......",".#.#######.",".#.......#.",".#######C#.",".....Bc#...",".#######.#.",".K.#J..#.#.","j#.#.#.###.","k#...#.BO.."],sol:"u:u d:d l:l r:r",
  tip:["Tres llaves, un portal y dos baterías","Un mapa grande: mirá todo antes de apretar la primera tecla"]}
].map(m=>{ const g=GROUPS.find(x=>x.id===m.grp); return Object.assign(m,{cls:g.cls,part:g.part,tools:g.tools,strict:!!g.strict,ev:true,free:true}); }));
/* ===== Eventos (fin) ===== */
/* orden: por número de parte (Secuencia, Pintar, Bailar, Repetir, Funciones, Si, Si avanzado, Si no); el sort es estable */
const byPart=(a,b)=>a.part-b.part;
PARTS.push({...STUDIO_PART});
PARTS.sort((a,b)=>a.id-b.id); GROUPS.sort(byPart); MISSIONS.sort(byPart);
function numberMissions(){ PARTS.forEach(p=>MISSIONS.filter(m=>m.part===p.id).forEach((m,i)=>m.num=i+1)); } /* numeración dentro de cada parte */
numberMissions();
/* pone los mundos de la edición y le marca a cada parte su mundo */
function setWorlds(list){ WORLDS.splice(0,WORLDS.length,...list.map(w=>({...w})));
  PARTS.forEach(p=>{ const w=WORLDS.find(x=>x.parts.includes(p.id)); p.world=w?w.id:1; }); }
setWorlds(NORMAL_WORLDS);
export const NORMAL_COUNT={}; PARTS.forEach(p=>NORMAL_COUNT[p.id]=MISSIONS.filter(m=>m.part===p.id).length); /* niveles por parte del juego normal */
/* desafíos extra: 3 niveles seguidos con cronómetro (no hay límite de tiempo, solo se mide).
   Estrellas por el tiempo total: hasta t3 segundos = 3, hasta t2 = 2, más = 1.
   El reloj se pausa entre nivel y nivel. Se abre al terminar todos los niveles de la parte. */
export const CHALLENGES=[
 {id:"x1",part:1,cls:1,tools:"",title:"Desafío de secuencia",t3:150,t2:240,levels:[
   {title:"Calentando motores",rows:["R..#..","##.#.#","#.....","#.##..","#...#E"],sol:"r r d d r r d r d"},
   {title:"La batería escondida",rows:["...#.E",".#.#..",".#B.#.","R..#..","##...#","......"],sol:"r r u d d r r u r u u u"},
   {title:"Dos baterías",rows:["..#..B",".B..#.","#.#...","R..#.#","#.#...","...#.E"],sol:"r u u r r u r r d d l d d r d"}]},
 {id:"x4",part:2,cls:1,tools:"n",title:"Desafío de pintar",t3:150,t2:240,levels:[
   {title:"Rojas en fila",rows:["R.XX.","#.#X.","XX...","E...."],sol:"r r n r d f d l l n l d"},
   {title:"Rojas y estrella",rows:["..X#E","XX#..","R..XX","##..."],sol:"u n r f u r n f l d d r r n r f u u"},
   {title:"La gran pintada",rows:["..#.B","XXX..","R.#.#","#....","EXX.."],sol:"u n r r f r u r d l d d d l n l l"}]},
 {id:"x2",part:4,cls:2,tools:"rpb",strict:true,title:"Desafío de repetir",t3:150,t2:240,levels:[
   {title:"La gran escalera",max:6,rows:["R..#...","##B#.#.","#....##","#.##.#.","#..#B..","#.###..","...#..E"],sol:"3(2(r) 2(d))"},
   {title:"La montaña bailarina",max:8,rows:["R.####E","#..#...","##.....","###V.##"],sol:"3(r d) b 3(r u)"},
   {title:"Dos pasillos",max:10,rows:["RXVXV","####V","####V","####E"],sol:"2(r p r b) 2(d b) d"}]},
 /* ===== Bailar (inicio) ===== */
 {id:"x6",part:3,cls:1,tools:"pb",strict:true,title:"Desafío de bailar",t3:150,t2:240,levels:[
   {title:"Zigzag de baile",rows:["R.V.#.","#.#.V.","#..#.E"],sol:"r r b r d r b d r"},
   {title:"Batería y baile",rows:["R.X.#","#.#V.","#B..E"],sol:"r d d u u r p r d b d r"},
   {title:"La gran fiesta",rows:["R.#B..","#X#.#V","#V..X.","#.#.#E"],sol:"r d p d b r r u u d d r p r u b d d"}]},
 /* ===== Bailar (fin) ===== */
 /* ===== Funciones (inicio) ===== */
 {id:"x7",part:5,cls:3,tools:"rpbf",strict:true,title:"Desafío de funciones",t3:150,t2:240,levels:[
   {title:"Pintar con función",max:10,rows:["EX..X..##","######X.R"],sol:"A=(l l p); A u A l A l"},
   {title:"Bailar con función",max:10,rows:["R.V######","##..V..VE"],sol:"A=(r r b); A d A r A r"},
   {title:"Colores con función",max:12,rows:["####.#XE","##..V.V#","R.V#####"],sol:"A=(r r b); 2(A u) d A u p r"}]}
 /* ===== Funciones (fin) ===== */
];
/* ===== Condicionales (inicio) ===== */
CHALLENGES.push(
 {id:"xsi",part:6,cls:2,tools:"rpi",strict:true,title:"Desafío del si",t3:150,t2:240,levels:[
   {title:"Pasillo rojo",max:5,reveal:true,sol:"5(r ?x(p))",worlds:[["######","R..X.E","######"],["######","R.X..E","######"]]},
   {title:"La bajada",max:5,reveal:true,sol:"3(d ?x(p))",worlds:[["R##",".##","X##","E##"],["R##","X##",".##","E##"]]},
   {title:"La escalera",max:6,reveal:true,sol:"3(r d ?x(p))",worlds:[["R.##","#X.#","##..","###E"],["R.##","#..#","##X.","###E"]]}]},
 {id:"xsa",part:7,cls:2,norep:true,tools:"pbi",strict:true,title:"Desafío de colores",t3:150,t2:240,levels:[
   {title:"Roja o verde",max:9,reveal:true,sol:"r ?x(p) ?v(b) r r r",worlds:[["#####","RX..E","#####"],["#####","RV..E","#####"]]},
   {title:"Bajada",max:8,reveal:true,sol:"d ?x(p) ?v(b) d d",worlds:[["R##","X##",".##","E##"],["R##","V##",".##","E##"]]},
   {title:"Esquina doble",max:13,reveal:true,sol:"r r ?x(p) ?v(b) d ?x(p) ?v(b) d",worlds:[["R.X","##V","##E"],["R.V","##X","##E"]]}]},
 {id:"xsm",part:8,cls:2,norep:true,conds:["x"],tools:"ptie",strict:true,title:"Desafío del si no",t3:150,t2:240,levels:[
   {title:"Pasillo",max:9,reveal:true,sol:"r ?x(p) !(t) r r r",worlds:[["#####","RX..E","#####"],["#####","RM..E","#####"]]},
   {title:"Bajada",max:8,reveal:true,sol:"d ?x(p) !(t) d d",worlds:[["R##","X##",".##","E##"],["R##","A##",".##","E##"],["R##","Y##",".##","E##"]]},
   {title:"Esquina doble",max:13,reveal:true,sol:"r r ?x(p) !(t) d ?x(p) !(t) d",worlds:[["R.X","##Y","##E"],["R.A","##X","##E"],["R.M","##A","##E"]]}]});
CHALLENGES.forEach(c=>c.levels.forEach(m=>{ if(m.worlds) m.rows=m.worlds[0]; if(c.conds) m.conds=c.conds; if(c.norep) m.norep=true; }));
/* ===== Condicionales (fin) ===== */
CHALLENGES.sort(byPart);
CHALLENGES.forEach(ch=>ch.levels.forEach((m,i)=>Object.assign(m,{id:ch.id+"-"+(i+1),num:i+1,cls:ch.cls,part:ch.part,tools:ch.tools,strict:!!ch.strict,ch:ch.id})));
/* edición chicos (?chicos, 6 a 8 años): solo estos niveles (Secuencia 3,4,5,6,7,9, Pintar 4 a 8, Bailar menos el más largo, y de
   Repetir los 4 primeros, «Dos puntas» no, el 9 sí, más los de repetir con baile y pintura), las partes sin niveles desaparecen y los desafíos
   dan extra segundos más para cada estrella. need: estrellas que pide cada grupo en esta edición (2 por nivel anterior de la parte).
   EXTRA: niveles que solo existen en esta edición (f2, r2 y r5), van justo después del nivel `after`.
   REGLA: en cada parte los chicos tienen menos o igual cantidad de niveles que el juego normal (lo controla selfTest con NORMAL_COUNT) */
/* códigos de clase (botón «Código» del menú): marcan como superadas, con 3 estrellas, todas las partes de `parts` (niveles y desafío extra).
   Las estrellas cuentan para comprar en el taller. unlock: partes cuyo código del profe se da por ingresado (Repetir: así se hace Bailar y Repetir de corrido).
   Los códigos de cada parte (PARTS[].code: genIArepetir, funcionesGENia) también se aceptan ahí. Se ignoran las partes que no existen en la edición */
export const CLASS_CODES=[
  {code:"nivel1-clase2",parts:[1,2],unlock:[4]},
  {code:"nivel2-clase2",parts:[1,2,3],unlock:[4]},
  {code:"nivel3-clase2",parts:[1,2,4],unlock:[4]}
];
/* «Repetir adentro» (f2) y «Dos pasillos» (r5) salieron del juego normal (Repetir quedó en 8 niveles; r5 pasó al desafío) pero siguen en chicos */
export const KIDS_EXTRA=[
  {after:"f1",m:{id:"f2",grp:"F",title:"Repetir adentro",max:6,rows:["R..B...","#.#.###","#...#..","##....B","#..###.","#..#...","#.....E"],sol:"2(3(r) 3(d))"}},
  {after:"f2",m:{id:"r2",grp:"R",title:"Baile cada dos",max:6,rows:["##########","R.V.V.V.VE","##########"],sol:"4(r r b) r"}},
  {after:"r4",m:{id:"r5",grp:"R",title:"Dos pasillos",max:10,rows:["RXVXV","####V","####V","####E"],sol:"2(r p r b) 2(d b) d"}}
];
/* desafíos propios de esta edición: reemplazan al del mismo id (el de Repetir sigue como antes, sin pintar ni bailar) */
export const KIDS_CHALLENGES=[
 {id:"x2",part:4,cls:2,tools:"r",title:"Desafío de repetir",t3:150,t2:240,levels:[
   {title:"Escalones dobles",max:5,rows:["R..####","##...##","####...","######E"],sol:"3(r r d)"},
   {title:"Subir y bajar",max:7,rows:["####B.###","###....##","##..##..#","#..####..","R.######E"],sol:"4(r u) 4(r d)"},
   {title:"La gran escalera",max:6,rows:["R..#...","##B#.#.","#....##","#.##.#.","#..#B..","#.###..","...#..E"],sol:"3(2(r) 2(d))"}]}
];
/* ===== Portales y llaves (inicio) =====
   PARTES 5 «Portales», 6 «Llaves» y 6.5 «Portales y llaves» de la edición chicos: solo existen ahí (kidsOnly: no se comparan con el juego
   normal en la regla de cantidad; en el juego normal el 5 es Funciones y el 6 Mundos, que los chicos no tienen).
   Portales se abre al superar Repetir y Llaves al superar Portales. En Llaves no hay portales. 6.5 es extra (Niveles avanzados, sin
   desafío, no abre nada): se abre al superar Llaves y cada nivel necesita portales y llaves. Mapas: «O»/«U» portales (de a pares), «k»/«j»/«c» llaves (dorada, rosa, celeste) que abren «K»/«J»/«C»
   (ver engine.ts). No hay bloques nuevos: lo nuevo está en el mapa. Los 2 últimos niveles de cada parte usan repetir simple.
   icon: ícono de la tarjeta del menú. tip = [título, ayuda] del cartel. Los ids (pt…, ll…, pl…, ge…, xpt, xll) no se renombran */
export const KIDS_PARTS={
 parts:[
  {id:5,title:"Portales",sub:"entrás por uno y salís por el otro",c:"#06B6D4",l:"#CFF6FC",after:[],kidsOnly:true,icon:"portal"},
  {id:6,title:"Llaves",sub:"cada llave abre la puerta de su color",c:"#F5B800",l:"#FFF3C4",after:[5],kidsOnly:true,icon:"key"},
  {id:6.5,title:"Portales y llaves",sub:"viajá por los portales y abrí las puertas",c:"#E64C55",l:"#FFD9DB",after:[6],kidsOnly:true,extra:true,icon:"portal"}],
 groups:[
  {id:"PO",part:5,cls:1,tools:"",title:"Primeros portales",sub:"entrás por uno y salís por el otro",need:0,c:"#06B6D4",l:"#CFF6FC"},
  {id:"PB",part:5,cls:1,tools:"",title:"Portales y baterías",sub:"viajes más largos para juntar baterías",need:6,c:"#1EC48C",l:"#D2F6E8"},
  {id:"PR",part:5,cls:2,tools:"r",title:"Portales con repetir",sub:"el repetir sigue del otro lado",need:12,c:"#8B5CF6",l:"#EDE4FF"},
  {id:"LK",part:6,cls:1,tools:"",title:"Primeras llaves",sub:"la llave abre la puerta",need:0,c:"#F5B800",l:"#FFF3C4"},
  {id:"LC",part:6,cls:1,tools:"",title:"Llaves de colores",sub:"dorada, rosa y celeste",need:6,c:"#FF6FB5",l:"#FFDCEC"},
  {id:"LX",part:6,cls:2,tools:"r",title:"Llaves con repetir",sub:"la escalera pasa por las puertas",need:12,c:"#E64C55",l:"#FFD9DB"},
  {id:"PL",part:6.5,cls:1,tools:"",title:"Llave y portal",sub:"la llave puede estar del otro lado",need:0,c:"#06B6D4",l:"#CFF6FC"},
  {id:"PM",part:6.5,cls:1,tools:"",title:"Viajes con llaves",sub:"dos portales, dos llaves y baterías",need:4,c:"#F5B800",l:"#FFF3C4"},
  {id:"PX",part:6.5,cls:2,tools:"r",title:"Gran escape",sub:"llaves, portales y repetir",need:8,c:"#E64C55",l:"#FFD9DB"}],
 missions:[
  /* Portales */
  {id:"pt1",grp:"PO",title:"Primer portal",rows:["R.##","#O##","####","O..E"],sol:"r d r r r",
   tip:["¡Un portal mágico!","Entrá por un portal y salís por el otro del mismo color"]},
  {id:"pt2",grp:"PO",title:"El atajo",rows:["R.....","O####.","#####.","#####.","####OE"],sol:"d r",
   tip:["¿Caminar o usar el portal?","Por el portal llegás con muchos menos bloques"]},
  {id:"pt3",grp:"PO",title:"¿Azul o naranja?",rows:["O.R.U","#####","O.#U.","..#.E"],sol:"r r d r",
   tip:["Dos portales distintos","Cada portal te lleva al otro de su mismo color: ¿cuál llega a la estrella?"]},
  {id:"pt4",grp:"PB",title:"La batería del otro lado",rows:["R...#B","##O.#.","E...#O"],sol:"r r d u u d d d l l",
   tip:["¡Los portales van y vuelven!","Cruzá a buscar la batería y volvé por el mismo portal"]},
  {id:"pt5",grp:"PB",title:"Dos portales, una batería",rows:["R.#B..",".##.#.","O.#U#.","###.#.","E.U..O"],sol:"d d l l l u u d d l l",
   tip:["Azul y naranja","Usá los dos portales para llegar a la batería y a la estrella"]},
  {id:"pt6",grp:"PB",title:"El gran viaje",rows:["R.O#.B","##.#..","B.U#U.",".####O","E....."],sol:"r r u u u d d l l l d d",
   tip:["Dos baterías, dos portales","Juntá las dos baterías antes de ir a la estrella"]},
  {id:"ge1",grp:"PR",title:"Pasillo mágico",max:4,rows:["R.....O","#######","O..B..E"],sol:"12(r)",
   tip:["¡Usá repetir!","El portal no corta el repetir: del otro lado GENI sigue avanzando"]},
  {id:"pt7",grp:"PR",title:"Escalera mágica",max:7,rows:["R.#####","#..####","##..###","###O###","#######","O.B..E#"],sol:"3(r d) 5(r)",
   tip:["Escalera y portal","Repetí la escalera hasta el portal y seguí del otro lado"]},
  /* Llaves */
  {id:"ll1",grp:"LK",title:"Primera llave",rows:["Rk###","#.###","#.K.E"],sol:"r d d r r r",
   tip:["¡Una puerta con llave!","Pasá por la llave y la puerta se abre sola"]},
  {id:"ll2",grp:"LK",title:"Ir a buscar la llave",rows:["..k#E","R..#K",".#...","....."],sol:"u r r d d r r u u",
   tip:["La llave está lejos","Primero buscá la llave, después andá a la puerta"]},
  {id:"ll4",grp:"LK",title:"Llave y batería",rows:["Rk#B.","#.#.#","#...K","####.","##E.."],sol:"r d d r r u u d d r d d l l",
   tip:["Llave, batería y estrella","La batería no está detrás de la puerta: ¿qué buscás primero?"]},
  {id:"ll3",grp:"LC",title:"Dos puertas",rows:["Rk.#E","##K#J","#j..."],sol:"r r d d l r r r u u",
   tip:["Llave dorada y llave rosa","Cada llave abre la puerta de su color: ¿cuál va primero?"]},
  {id:"ll5",grp:"LC",title:"Tres colores",rows:["Rk#.c","#.#J.","#.K.C","##j#E"],sol:"r d d r d u r u u r d d d",
   tip:["¡La llave celeste!","Dorada, rosa y celeste: cada una abre el camino a la siguiente"]},
  {id:"ll6",grp:"LC",title:"Puertas y batería",rows:["R.k#..","##.#B.","#j..J.","####.#","##EK.."],sol:"r r d d l r r r u d d d l l",
   tip:["Dos llaves y una batería","La batería está detrás de la puerta rosa"]},
  {id:"ll7",grp:"LX",title:"Escalera de llaves",max:6,rows:["Rk#####","#.K####","##.j###","###.J##","####..E"],sol:"4(r d) 2(r)",
   tip:["¡Usá repetir!","La escalera pasa por las llaves y las puertas: repetí el escalón"]},
  /* Portales y llaves */
  {id:"pl1",grp:"PL",title:"Llave y portal",rows:["Rk###","#O###","#####","O.###","#K.E#"],sol:"r d r d r r",
   tip:["¡Portales y llaves juntos!","Agarrá la llave, entrá al portal y abrí la puerta del otro lado"]},
  {id:"pl2",grp:"PL",title:"La llave del otro lado",rows:["R.O#..","##K#.k","##E#O#"],sol:"r r u r l d d d",
   tip:["La llave está lejos","Cruzá el portal, buscá la llave y volvé por el mismo portal"]},
  {id:"pl3",grp:"PM",title:"La batería del portal",rows:["Rk#B..","#O#.#K","###O#E"],sol:"r d u u r r d d",
   tip:["Llave, portal y batería","Juntá la batería antes de abrir la puerta"]},
  {id:"pl4",grp:"PM",title:"Dos portales, dos llaves",rows:["Rk#O.U","#.##K#","#O##j#","U#####",".J.E##"],sol:"r d d r d d u u r d r r r",
   tip:["¡El viaje más largo!","La llave dorada abre el camino a la rosa: ¿en qué orden vas?"]},
  {id:"pl5",grp:"PX",title:"Escalera de la llave",max:4,rows:["Rk##","#.O#","O###",".K##","#..#","##E#"],sol:"4(r d)",
   tip:["¡Usá repetir!","La escalera sigue del otro lado del portal"]},
  {id:"ge2",grp:"PX",title:"Gran escape",max:7,rows:["R.#####","#..####","##.U###","#######","U.j.J.E"],sol:"2(r d) 7(r)",
   tip:["¡El gran escape!","Escalera, portal, llave y puerta: usá repetir"]}],
 challenges:[
  {id:"xpt",part:5,cls:1,tools:"",title:"Desafío de portales",t3:150,t2:240,levels:[
   {title:"Portal rápido",rows:["R.#..","#O#.E","###.#","O...."],sol:"r d r r r u u r"},
   {title:"La batería escondida",rows:["B.O#R","##.#.","E..#O"],sol:"d d l l r r u d d d l l"},
   {title:"Dos colores",rows:["RU#..E","..#.##","O.#.O.","##B.#U"],sol:"d d l d l r u u u r r"}]},
  {id:"xll",part:6,cls:1,tools:"",title:"Desafío de llaves",t3:150,t2:240,levels:[
   {title:"La llave del rincón",rows:["R.k","##.","EK."],sol:"r r d d l l"},
   {title:"La llave celeste",rows:["R.#c.","..#.#","C....","E####"],sol:"d r d r r u u d d l l l d"},
   {title:"Ida y vuelta",rows:["R.#c.","k.#.#","#.K.C","####E"],sol:"d r d r r u u d d r d"}]}]};
/* ===== Portales y llaves (fin) ===== */
/* Repasos del mundo «Tu mundo» (juego normal): los niveles de portales y llaves salen de KIDS_PARTS (todavía sin cls/tools/strict) */
function kidsLevel(id){ const m=KIDS_PARTS.missions.find(x=>x.id===id), g=m&&KIDS_PARTS.groups.find(x=>x.id===m.grp); return m&&{...m,cls:g.cls,tools:g.tools,strict:!!g.strict,adv:false,py:false}; }
{ const pool=[...MISSIONS,...["pt1","pt7","ll1"].map(kidsLevel).filter(Boolean)];
  PARTS.push(...REVIEW_PARTS.map(p=>({...p}))); GROUPS.push(...REVIEW_GROUPS.map(g=>({...g})));
  MISSIONS.push(...reviewLevels(pool,REVIEW_NORMAL.slice(0,6),"TA",12),...reviewLevels(pool,REVIEW_NORMAL.slice(6),"TB",13));
  PARTS.sort((a,b)=>a.id-b.id); GROUPS.sort(byPart); MISSIONS.sort(byPart); numberMissions(); setWorlds(NORMAL_WORLDS);
  PARTS.forEach(p=>{ NORMAL_COUNT[p.id]=MISSIONS.filter(m=>m.part===p.id).length; }); }
/* mundos de chicos: el 3 es Portales (no tienen condicionales) y Eventos queda bloqueado (todavía no tiene niveles acá) */
export const KIDS_WORLDS=[
 {id:1,theme:"seq",title:"Secuencia",sub:"el robot sigue tus órdenes, paso a paso",c:"#3B82F0",l:"#DCE9FF",parts:[1,2,3]},
 {id:2,theme:"opt",title:"Optimización",sub:"menos bloques con repetir",c:"#FF9A2E",l:"#FFE2C2",parts:[4]},
 {id:3,theme:"portal",title:"Portales",sub:"portales, llaves y puertas",c:"#06B6D4",l:"#CFF6FC",parts:[5,6,6.5]},
 {id:4,theme:"ev",title:"Eventos",sub:"el robot reacciona a las teclas",c:"#8B5CF6",l:"#E9DEFF",parts:[],lock:true},
 {id:5,theme:"studio",title:"Tu mundo",sub:"creá tus propios niveles",c:"#F5B800",l:"#FFF3C4",parts:[12,13,14],lock:true}];
export const KIDS={missions:["a3","a4","b1","b2","b3","c1","h1","h2","h3","h4","h5","l1","l2","m1","m2","m3","w1","w2","d1","d2","d3","d4","f2","r2","r4","r5"],need:{B:4,C:10,H:0,F:8,R:10},extra:30};
/* edición activa: "normal", "chicos" (applyKids) o "python" (applyPython). selfTest la mira para sus reglas */
export const ED={kind:"normal"};
export function applyKids(){
  ED.kind="chicos";
  const keep=(arr,f)=>arr.splice(0,arr.length,...arr.filter(f));
  KIDS_EXTRA.forEach(({after,m})=>{ const g=GROUPS.find(x=>x.id===m.grp), i=MISSIONS.findIndex(x=>x.id===after);
    MISSIONS.splice(i+1,0,Object.assign({},m,{cls:g.cls,part:g.part,tools:g.tools,strict:!!g.strict})); });
  keep(MISSIONS,m=>KIDS.missions.includes(m.id));
  keep(GROUPS,g=>MISSIONS.some(m=>m.grp===g.id));
  keep(PARTS,p=>p.studio||GROUPS.some(g=>g.part===p.id));
  keep(CHALLENGES,c=>PARTS.some(p=>p.id===c.part));
  /* Portales, Llaves y Portales y llaves: las partes que solo existen en esta edición (van después de Repetir) */
  const KP=KIDS_PARTS; PARTS.push(...KP.parts); GROUPS.push(...KP.groups);
  MISSIONS.push(...KP.missions.map(m=>{ const g=KP.groups.find(x=>x.id===m.grp); return Object.assign(m,{cls:g.cls,part:g.part,tools:g.tools,strict:!!g.strict,adv:false}); }));
  KP.challenges.forEach(ch=>{ ch.levels.forEach((m,j)=>Object.assign(m,{id:ch.id+"-"+(j+1),num:j+1,cls:ch.cls,part:ch.part,tools:ch.tools,strict:false,ch:ch.id})); CHALLENGES.push(ch); });
  KIDS_CHALLENGES.forEach(ch=>{ const i=CHALLENGES.findIndex(c=>c.id===ch.id); if(i<0) return;
    ch.levels.forEach((m,j)=>Object.assign(m,{id:ch.id+"-"+(j+1),num:j+1,cls:ch.cls,part:ch.part,tools:ch.tools,strict:!!ch.strict,ch:ch.id}));
    CHALLENGES[i]=ch; });
  /* repasos de «Tu mundo»: 5 niveles por parte (menos que en el juego normal) */
  PARTS.push(...REVIEW_PARTS.map(p=>({...p}))); GROUPS.push(...REVIEW_GROUPS.map(g=>({...g})));
  MISSIONS.push(...reviewLevels(MISSIONS.slice(),REVIEW_KIDS.slice(0,5),"TA",12),...reviewLevels(MISSIONS.slice(),REVIEW_KIDS.slice(5),"TB",13));
  GROUPS.forEach(g=>{ if(g.id in KIDS.need) g.need=KIDS.need[g.id]; });
  CHALLENGES.forEach(c=>{ c.t3+=KIDS.extra; c.t2+=KIDS.extra; });
  numberMissions(); setWorlds(KIDS_WORLDS);
}

/* ===== Edición Python (inicio) =====
   ?python, para 13 a 15 años que ya programaron con bloques (VEXcode: secuencias, giros, bucles, «mientras»). Reemplaza todas las
   partes del juego por estas, guarda en robot-bloques-python y se combina con ?profe y ?test. Va de a poco, primero con bloques
   (con el espejo: debajo se arma solo el mismo programa en Python) y después escribiendo lo mismo:
   - Parte 1 «Secuencia»: mover, pintar y bailar con bloques y el espejo (main()).
   - Parte 1.5 «Repetir»: el bloque repetir con bloques y el espejo (repetir(n):), también con colores y uno adentro de otro.
   - Parte 1.7 «Repetir avanzado» (extra): niveles de repetir más difíciles, con bloques (copiados de ra… del juego normal).
   - Parte 2 «Armá el código»: arman el código con lo de las partes 1 y 1.5 eligiendo cada línea con un select (pick:"only":
     no se escribe, así no se equivocan con la sangría ni la ortografía): completar, el main, repetir(n):, pintar() y bailar().
     Desde la parte 4, los niveles de código se pueden escribir o armar con los selects (botón «Escribir / Elegir»).
   - Parte 2.5 «Escribí el código»: lo del mundo 1 escrito desde cero (pick:"write": sin selects), con colores y 2 niveles de un
     repetir adentro de otro (req "for2"); desafío xpw.
   - Parte 2.7 «Código experto» (extra): patrones difíciles (el patrón no empieza al principio, espiral, serpiente), escritos.
   - Parte 3 «Funciones»: los niveles de Funciones del juego de 9 a 12 con bloques (con el espejo: def) y una función que llama a otra.
   - Parte 4 «Escribí funciones»: completar, el main con funciones hechas, crear funciones, colores y funciones que llaman funciones.
   - Parte 5 «Variables y parámetros»: variables (y que cambian) y def avanzar(n).
   - Parte 5.5 «Mientras» (extra): while e if con preguntas (en_estrella(), celda_roja(), pared_derecha()).
   El bloque repetir se escribe repetir(n): (tipo pseudocódigo, no for i in range(n):, aunque el for también se entiende).
   Niveles de bloques (grupo con blocks:true): las reglas de siempre (cls y tools del grupo; max, pre, lock y fns del nivel).
   notes:true pone comentarios de ayuda en el espejo (solo los 3 primeros niveles; después se acostumbran a leerlo sin ayuda).
   Niveles de código: pre = código de arranque (con ___ para completar; no puede ganar solo), sol = solución, goal = meta de líneas
   (sin vacías ni comentarios), req = lo que hay que usar para la 2.ª estrella (ver pyMissing), tip = [título, ayuda] del cartel.
   Estrellas (starsPy): 1 llegó, +1 usó lo que pide req, +1 dentro de goal. selfTest: la sol gana por el camino más corto y saca 3.
   tools de código: f def, r repetir, v variables, w while, i if, p pintar, b bailar (arman la lista de comandos de la izquierda).
   Los ids (pa…, pr…, pc…, pf…, py…, xp…) no se renombran aunque cambie la parte: las estrellas se guardan por id */
const MAIN0="def main():\n    ...\n\nmain()\n";
/* pm(...líneas): el programa con esas líneas adentro de main() (cada línea ya trae su sangría de más si va adentro de un repetir) */
const pm=(...L)=>"def main():\n"+L.map(l=>"    "+l+"\n").join("")+"\nmain()\n";
export const PY_PARTS=[
 {id:1,title:"Secuencia",sub:"mover, pintar y bailar: mirá cómo queda el código",c:"#3776AB",l:"#DCE9F7",after:[],py:true},
 {id:1.5,title:"Repetir",sub:"el bloque repetir se escribe repetir(n):",c:"#FF9A2E",l:"#FFE2C2",after:[1],py:true},
 {id:1.7,title:"Repetir avanzado",sub:"más difícil: colores, baterías y un repetir adentro de otro",c:"#F97316",l:"#FFE4CC",after:[1.5],extra:true,py:true},
 {id:2,title:"Armá el código",sub:"secuencia, repetir, pintar y bailar: ahora armás el código vos",c:"#A35BD6",l:"#F0E1FF",after:[1.5],py:true,pick:"only"},
 {id:2.5,title:"Escribí el código",sub:"repetir, colores y un repetir adentro de otro: todo escrito por vos",c:"#0F766E",l:"#CCF2EC",after:[2],py:true,pick:"write"},
 {id:2.7,title:"Código experto",sub:"muy difícil: encontrá el patrón y escribilo con pocas líneas",c:"#B91C1C",l:"#FFD9D9",after:[2.5],extra:true,py:true,pick:"write"},
 {id:3,title:"Funciones",sub:"crear y llamar funciones (def) con bloques",c:"#5B6CF0",l:"#E3E6FF",after:[],py:true},
 {id:4,title:"Escribí funciones",sub:"tus funciones escritas en Python",c:"#C026D3",l:"#FAE1FD",after:[3],py:true},
 {id:5,title:"Variables y parámetros",sub:"guardar números y pasárselos a las funciones",c:"#C99400",l:"#FFF4C7",after:[4],py:true},
 {id:5.5,title:"Mientras",sub:"while e if: repetir hasta llegar y decidir",c:"#0EA5E9",l:"#D3F0FC",after:[5],extra:true,py:true}];
export const PY_GROUPS=[
 {id:"PA",part:1,blocks:true,cls:1,tools:"",title:"Secuencia",sub:"mover a GENI paso a paso",need:0,c:"#3776AB",l:"#DCE9F7"},
 {id:"PP",part:1,blocks:true,cls:1,tools:"pb",strict:true,title:"Pintar y bailar",sub:"rojas: pintar · verdes: bailar",need:2,c:"#E64C55",l:"#FFD9DB"},
 {id:"PH",part:1.5,blocks:true,cls:2,tools:"r",title:"Repetir",sub:"el bloque repetir se escribe repetir(n):",need:0,c:"#FF9A2E",l:"#FFE2C2"},
 {id:"PQ",part:1.5,blocks:true,cls:2,tools:"rpb",strict:true,title:"Repetir con colores",sub:"pintar y bailar adentro del repetir",need:4,c:"#A35BD6",l:"#F0E1FF"},
 {id:"PR",part:1.7,blocks:true,cls:2,tools:"rpb",strict:true,title:"Repetir con todo",sub:"pintar, bailar y juntar adentro del repetir",need:0,c:"#F97316",l:"#FFE4CC"},
 {id:"PX",part:1.7,blocks:true,cls:2,tools:"rpb",strict:true,title:"Mapas grandes",sub:"un repetir adentro de otro",need:4,c:"#DC2626",l:"#FFD9D9"},
 {id:"PS",part:2,tools:"",title:"Armá los pasos",sub:"una orden por línea",need:0,c:"#3776AB",l:"#DCE9F7"},
 {id:"PT",part:2,tools:"r",title:"El repetir en Python",sub:"repetir(6): y lo de adentro con sangría",need:2,c:"#FF9A2E",l:"#FFE2C2"},
 {id:"PU",part:2,tools:"rpb",strict:true,title:"Colores en el código",sub:"pintar() y bailar() desde el código",need:6,c:"#A35BD6",l:"#F0E1FF"},
 {id:"QA",part:2.5,tools:"r",title:"Escribí el repetir",sub:"desde cero, sin elegir de una lista",need:0,c:"#0F766E",l:"#CCF2EC"},
 {id:"QB",part:2.5,tools:"rpb",strict:true,title:"Colores en el repetir",sub:"pintar() y bailar() adentro del repetir",need:4,c:"#A35BD6",l:"#F0E1FF"},
 {id:"QC",part:2.5,tools:"rpb",strict:true,title:"Repetir adentro de repetir",sub:"un repetir con más sangría adentro de otro",need:8,c:"#DC2626",l:"#FFD9D9"},
 {id:"QX",part:2.7,tools:"rpb",strict:true,title:"Encontrá el patrón",sub:"¿qué es lo que se repite?",need:0,c:"#B91C1C",l:"#FFD9D9"},
 {id:"QY",part:2.7,tools:"rpb",strict:true,title:"Experto",sub:"mapas largos con todo",need:4,c:"#7C2D12",l:"#FFE4CC"},
 {id:"PI",part:3,blocks:true,cls:3,tools:"rf",title:"Primeras funciones",sub:"un grupo de pasos con nombre",need:0,c:"#5B6CF0",l:"#E3E6FF"},
 {id:"PK",part:3,blocks:true,cls:3,tools:"rpbf",strict:true,title:"Funciones y colores",sub:"pintar y bailar con funciones",need:6,c:"#8B6CF0",l:"#E6DFFF"},
 {id:"PL",part:3,blocks:true,cls:3,tools:"rpbf",strict:true,title:"Armá tu función",sub:"armala desde cero",need:12,c:"#3E6FA8",l:"#D7E6F8"},
 {id:"PM",part:3,blocks:true,cls:3,tools:"rpbf",strict:true,title:"Una llama a otra",sub:"funciones adentro de funciones",need:14,c:"#C026D3",l:"#FAE1FD"},
 {id:"PB",part:4,tools:"rf",title:"Completá y llamá",sub:"el código ya está casi listo",need:0,c:"#3776AB",l:"#DCE9F7"},
 {id:"PC",part:4,tools:"rf",title:"Tu función",sub:"creala escribiendo: def nombre():",need:4,c:"#FF9A2E",l:"#FFE2C2"},
 {id:"PJ",part:4,tools:"rfpb",strict:true,title:"Funciones con colores",sub:"pintar y bailar desde el código",need:4,c:"#A35BD6",l:"#F0E1FF"},
 {id:"PD",part:4,tools:"rfpb",strict:true,title:"Una llama a otra",sub:"funciones que usan funciones",need:8,c:"#C99400",l:"#FFF4C7"},
 {id:"PE",part:5,tools:"rfv",title:"Variables",sub:"un nombre que guarda un número",need:0,c:"#FF9A2E",l:"#FFE2C2"},
 {id:"PF",part:5,tools:"rfvpb",strict:true,title:"Parámetros",sub:"def avanzar(n):",need:4,c:"#E64C55",l:"#FFD9DB"},
 {id:"PG",part:5.5,tools:"rfvwipb",strict:true,title:"Mientras",sub:"while not en_estrella():",need:0,c:"#0EA5E9",l:"#D3F0FC"}];
export const PY_MISSIONS=[
 /* Parte 1: secuencia, pintar y bailar con bloques (espejo en Python) */
 {id:"pa1",grp:"PA",notes:true,title:"Tus bloques en Python",rows:["#####","R.#..","#...E","#####"],sol:"r d r r r",
  tip:["Abajo está tu programa en Python","Cada bloque que ponés aparece escrito: derecha(), abajo()… · Llevá a GENI a la estrella"]},
 {id:"pa2",grp:"PP",title:"pintar() y bailar()",rows:["#####","RXV.E","#####"],sol:"r p r b r r",
  tip:["Rojas: pintar · Verdes: bailar","Mirá abajo: en Python se escriben pintar() y bailar()"]},
 /* Parte 1.5: repetir con bloques (espejo en Python) */
 {id:"pa3",grp:"PH",notes:true,title:"El bloque repetir",max:3,rows:["#######","R.....E","#######"],sol:"6(r)",
  tip:["¡Usá el bloque repetir!","Mirá abajo: repetir 6 veces se escribe repetir(6):"]},
 {id:"pa9",grp:"PH",notes:true,title:"Pasillo con vuelta",max:5,rows:["R....#","####.#","####.#","####E#"],sol:"4(r) 3(d)",
  tip:["Dos repetir, uno después del otro","Mirá abajo: lo que está adentro de cada repetir va con sangría"]},
 {id:"pa4",grp:"PQ",title:"Repetir que pinta",max:5,rows:["########","RXXXXXXE","########"],sol:"6(r p) r",
  tip:["Repetí moverte y pintar","Mirá abajo: lo que está adentro del repetir va con sangría (más a la derecha)"]},
 {id:"pa5",grp:"PQ",title:"Escalera bailarina",max:7,rows:["####E","###V.","##V.#","#V.##","R.###"],sol:"3(r u b) r u"},
 {id:"pa6",grp:"PQ",title:"Un repetir adentro de otro",max:6,rows:["R..B...","#.#.###","#...#..","##....B","#..###.","#..#...","#.....E"],sol:"2(3(r) 3(d))",
  tip:["Un repetir adentro de otro","Mirá abajo: el repetir de adentro tiene más sangría"]},
 /* Parte 1.7: repetir avanzado (extra), con bloques: los de Repetir avanzado del juego normal (ra1, ra3, ra4, ra5, ra7) */
 {id:"pr1",grp:"PR",title:"Pasillo de colores",max:7,rows:["########","RXVXVXVE","########"],sol:"3(r p r b) r"},
 {id:"pr2",grp:"PR",title:"Torres de baterías",max:9,rows:["##B#B#B#","##.#.#.#","R......E"],sol:"3(2(r) 2(u) 2(d)) r"},
 {id:"pr3",grp:"PR",title:"Montaña de colores",max:10,rows:["###X.###","##X.V.##","#X.##V.#","R.####VE"],sol:"3(r u p) 3(r d b) r"},
 {id:"pr4",grp:"PX",title:"Escalones de baile",max:8,rows:["R..V######","###.######","###...V###","######.###","######...V","#########.","#########E"],sol:"3(3(r) b 2(d))"},
 {id:"pr5",grp:"PX",title:"El gran recorrido",max:9,rows:["R.B.#####","###.#####","###V.B.##","######.##","######V.E"],sol:"2(3(r) 2(d) b) 2(r)"},
 /* Parte 2: arman el código con selects (pick:"only") con lo de las partes 1 y 1.5 (sin funciones propias: todo adentro de main) */
 {id:"pc1",grp:"PS",title:"Completá los pasos",goal:7,rows:["#####","R.#..","#...E","#####"],
  pre:"def main():\n    derecha()\n    ___\n    derecha()\n    ___\n    derecha()\n\nmain()\n",
  sol:"def main():\n    derecha()\n    abajo()\n    derecha()\n    derecha()\n    derecha()\n\nmain()\n",
  tip:["¡Ahora armás el código vos!","En cada ___ elegí la orden que falta y tocá Ir"]},
 {id:"pc2",grp:"PS",title:"Escribí el main",goal:10,rows:["R.#####","#...###","###...E"],pre:MAIN0,
  sol:"def main():\n    derecha()\n    abajo()\n    derecha()\n    derecha()\n    abajo()\n    derecha()\n    derecha()\n    derecha()\n\nmain()\n",
  tip:["Armá el programa entero","Adentro de main(), una orden por línea · Con ＋ agregás una línea y en cada una elegís la orden"]},
 {id:"pc3",grp:"PT",title:"Escribí el repetir",goal:4,req:["for"],rows:["#######","R.....E","#######"],
  pre:"def main():\n    repetir(___):\n        derecha()\n\nmain()\n",
  sol:"def main():\n    repetir(6):\n        derecha()\n\nmain()\n",
  tip:["repetir(6): repite 6 veces","Elegí cuántas veces y mirá: lo que se repite va abajo, con más sangría"]},
 {id:"pc4",grp:"PT",title:"Dos repetir",goal:6,req:["for"],rows:["R....#","####.#","####.#","####E#"],pre:MAIN0,
  sol:"def main():\n    repetir(4):\n        derecha()\n    repetir(3):\n        abajo()\n\nmain()\n",
  tip:["Uno después del otro","Cuando termina la sangría, termina lo que se repite · Con ← sacás una línea del repetir"]},
 {id:"pc5",grp:"PU",title:"pintar() y bailar()",goal:8,rows:["#####","RXV.E","#####"],pre:MAIN0,
  sol:"def main():\n    derecha()\n    pintar()\n    derecha()\n    bailar()\n    derecha()\n    derecha()\n\nmain()\n",
  tip:["Rojas: pintar() · Verdes: bailar()","pintar() y bailar() van en su propia línea, como los movimientos"]},
 {id:"py16",grp:"PU",title:"El repetir que pinta",goal:6,req:["for"],rows:["########","RXXXXXXE","########"],pre:MAIN0,
  sol:"def main():\n    repetir(6):\n        derecha()\n        pintar()\n    derecha()\n\nmain()\n",
  tip:["El mismo pasillo de la parte 1, ahora escrito","repetir(6): y abajo, con sangría, lo que se repite"]},
 {id:"pc6",grp:"PU",title:"Escalera bailarina",goal:8,req:["for"],rows:["####E","###V.","##V.#","#V.##","R.###"],pre:MAIN0,
  sol:"def main():\n    repetir(3):\n        derecha()\n        arriba()\n        bailar()\n    derecha()\n    arriba()\n\nmain()\n",
  tip:["Repetí el escalón","Moverte y bailar adentro del repetir"]},
 /* Parte 2.5 «Escribí el código» (pick:"write": se escribe, sin el modo «Elegir») con lo del mundo 1. Solo 2 con un repetir adentro de otro (pw7, pw8) */
 {id:"pw1",grp:"QA",title:"Escribí desde cero",goal:8,req:["for"],rows:["R.....#","#####.#","#####.#","E.....#"],pre:MAIN0,
  sol:pm("repetir(5):","    derecha()","repetir(3):","    abajo()","repetir(5):","    izquierda()"),
  tip:["Ahora escribís todo vos","Tocá un comando de la izquierda o escribilo · Lo que se repite va abajo, con 4 espacios de sangría"]},
 {id:"pw2",grp:"QA",title:"Escalera larga",goal:5,req:["for"],rows:["R.####","#..###","##..##","###..#","####..","#####E"],pre:MAIN0,
  sol:pm("repetir(5):","    derecha()","    abajo()")},
 {id:"pw3",grp:"QA",title:"Escalones de dos",goal:8,req:["for"],rows:["######.E","######.#","####...#","####.###","##...###","##.#####","R..#####"],pre:MAIN0,
  sol:pm("repetir(3):","    derecha()","    derecha()","    arriba()","    arriba()","derecha()")},
 {id:"pw4",grp:"QB",title:"Pasillo que alterna",goal:8,req:["for"],rows:["##########","RXVXVXVXVE","##########"],pre:MAIN0,
  sol:pm("repetir(4):","    derecha()","    pintar()","    derecha()","    bailar()","derecha()"),
  tip:["Rojas: pintar() · Verdes: bailar()","Buscá qué se repite y escribilo una sola vez"]},
 {id:"pw5",grp:"QB",title:"Escalera de colores",goal:8,req:["for"],rows:["###VE","##VX#","#VX##","RX###"],pre:MAIN0,
  sol:pm("repetir(3):","    derecha()","    pintar()","    arriba()","    bailar()","derecha()")},
 {id:"pw6",grp:"QB",title:"Ida y vuelta",goal:12,req:["for"],rows:["RXXXX.","#####.","EVVVV."],pre:MAIN0,
  sol:pm("repetir(4):","    derecha()","    pintar()","derecha()","abajo()","abajo()","repetir(4):","    izquierda()","    bailar()","izquierda()")},
 {id:"pw7",grp:"QC",title:"Escalones largos",goal:7,req:["for2"],rows:["R...######","###.######","###....###","######.###","######....","#########.","#########E"],pre:MAIN0,
  sol:pm("repetir(3):","    repetir(3):","        derecha()","    repetir(2):","        abajo()"),
  tip:["Un repetir adentro de otro","El de adentro lleva más sangría: es parte de lo que repite el de afuera"]},
 {id:"pw8",grp:"QC",title:"Filas rojas",goal:7,req:["for2"],rows:["RXXX######","###.XXX###","######.XXX","#########E"],pre:MAIN0,
  sol:pm("repetir(3):","    repetir(3):","        derecha()","        pintar()","    abajo()")},
 /* Parte 2.7 «Código experto» (extra, sin desafío): patrones difíciles de ver y mapas largos. Uno solo con un repetir adentro de otro (pe7) */
 {id:"pe1",grp:"QX",title:"El patrón no empieza al principio",goal:8,req:["for"],rows:["######E","####.X.","##.X.##",".X.####","R######"],pre:MAIN0,
  sol:pm("arriba()","repetir(3):","    derecha()","    pintar()","    derecha()","    arriba()"),
  tip:["¿Qué es lo que se repite?","A veces hay que dar un paso antes de que empiece lo que se repite"]},
 {id:"pe2",grp:"QX",title:"Saltando cajas",goal:10,req:["for"],rows:["#.X.#.X.#.X.#","R.#...#...#.E"],pre:MAIN0,
  sol:pm("repetir(3):","    derecha()","    arriba()","    derecha()","    pintar()","    derecha()","    abajo()","    derecha()")},
 {id:"pe3",grp:"QX",title:"La espiral",goal:13,req:["for"],rows:["R.....","#####.","...E#.",".####.","XXXXX."],pre:MAIN0,
  sol:pm("repetir(5):","    derecha()","repetir(4):","    abajo()","repetir(5):","    izquierda()","    pintar()","repetir(2):","    arriba()","repetir(3):","    derecha()")},
 {id:"pe4",grp:"QY",title:"Fila, columna y fila",goal:12,req:["for"],rows:["RXXXX","####V","####V","#XXXV","#E###"],pre:MAIN0,
  sol:pm("repetir(4):","    derecha()","    pintar()","repetir(3):","    abajo()","    bailar()","repetir(3):","    izquierda()","    pintar()","abajo()"),
  tip:["Sin ayuda","Escribí cada tramo del camino con su repetir"]},
 {id:"pe5",grp:"QY",title:"Arriba y abajo",goal:12,req:["for"],rows:["#B#B#B##","RVXVXVXE","#B#B#B##"],pre:MAIN0,
  sol:pm("repetir(3):","    derecha()","    bailar()","    arriba()","    abajo()","    abajo()","    arriba()","    derecha()","    pintar()","derecha()")},
 {id:"pe6",grp:"QY",title:"Subir y bajar",goal:12,req:["for"],rows:["###.X####","##.X.V###","#.X##.V##",".X####.V#","R######.E"],pre:MAIN0,
  sol:pm("repetir(4):","    arriba()","    derecha()","    pintar()","repetir(3):","    abajo()","    derecha()","    bailar()","abajo()","derecha()")},
 {id:"pe7",grp:"QY",title:"La serpiente",goal:11,req:["for2"],rows:["RXXX","VVV.",".XXX","VVV.","E###"],pre:MAIN0,
  sol:pm("repetir(2):","    repetir(3):","        derecha()","        pintar()","    abajo()","    repetir(3):","        izquierda()","        bailar()","    abajo()"),
  tip:["El último y el más difícil","Ida y vuelta, dos veces: ¿qué va adentro del repetir de afuera?"]},
 /* Parte 3: funciones con bloques (los niveles de Funciones de 9 a 12) y al final una función que llama a otra */
 {id:"pf1",grp:"PI",title:"Llamá a la función",max:7,pre:{A:"r r u"},lock:["A"],rows:["######E","####...","##...##","R..####"],sol:"A=(r r u); A A A",
  tip:["¡Llamá a la función para ahorrar bloques!","Mirá abajo: la función se crea con def y se llama con su nombre y ()"]},
 {id:"pf2",grp:"PI",title:"Falta un bloque",max:7,pre:{A:"r r"},rows:["R..####","##...##","####...","######E"],sol:"A=(r r d); A A A"},
 {id:"py1",grp:"PI",title:"Tu primera función",max:7,rows:["######","#####E","###...","R...##"],sol:"A=(r r u); r A A"},
 {id:"pa7",grp:"PK",title:"La función que pinta",max:10,rows:["##..X..XE","R.X######"],sol:"A=(r r p); A u A r A r"},
 {id:"pf3",grp:"PK",title:"La función que baila",max:10,rows:["######V.R","EV..V..##"],sol:"A=(l l b); A d A l A l"},
 {id:"pf4",grp:"PK",title:"Arreglá la función",max:11,pre:{A:"d p"},rows:["R####",".####","X.###","#.###","#X..#","###.#","###XE"],sol:"A=(d d p); A r A r r A r"},
 {id:"pf5",grp:"PL",title:"Función y pasos",max:10,rows:["#########","########E","####.....","##...####","##.######","R..######"],sol:"A=(r r u); A u A r r A"},
 {id:"pa8",grp:"PL",title:"Función adentro del repetir",max:9,rows:["########.","######..E","####.#.##","##.....##","##.######","R..######"],sol:"A=(r r u); 2(A u A d)"},
 {id:"pf6",grp:"PM",title:"Una llama a otra",max:9,fns:2,rows:["########E","####.....","##...####","R..######"],sol:"A=(r r); B=(A u); B B A B",
  tip:["Una función puede llamar a otra","La función B usa a la A: mirá abajo cómo queda en Python"]},
 {id:"pf7",grp:"PM",title:"Rojas de dos en dos",max:10,fns:2,rows:["RX####","#.X.X#","####.X","#####E"],sol:"A=(r p); B=(A d A); B r B d"},
 /* Parte 4: escriben funciones */
 {id:"py2",grp:"PB",title:"Completá la función",goal:9,req:["def"],rows:["R..####","##...##","####...","######E"],
  pre:"def escalon():\n    derecha()\n    derecha()\n    ___\n\ndef main():\n    escalon()\n    escalon()\n    ___\n\nmain()\n",
  sol:"def escalon():\n    derecha()\n    derecha()\n    abajo()\n\ndef main():\n    escalon()\n    escalon()\n    escalon()\n\nmain()\n",
  tip:["Ahora las funciones las escribís vos","Cambiá cada ___ por lo que falta y tocá Ir"]},
 {id:"py3",grp:"PB",title:"Llamá a las funciones",goal:14,req:["def"],rows:["######...E","######.###","###....###","###.######","R...######"],
  pre:"def avanzar():\n    derecha()\n    derecha()\n    derecha()\n\ndef subir():\n    arriba()\n    arriba()\n\ndef main():\n    ...\n\nmain()\n",
  sol:"def avanzar():\n    derecha()\n    derecha()\n    derecha()\n\ndef subir():\n    arriba()\n    arriba()\n\ndef main():\n    avanzar()\n    subir()\n    avanzar()\n    subir()\n    avanzar()\n\nmain()\n",
  tip:["Escribí el main","Las funciones ya están: adentro de main() llamalas en orden, una por línea"]},
 {id:"py4",grp:"PC",title:"Tu primera función escrita",goal:12,req:["def"],rows:["#########","########E","####.....","##...####","##.######","R..######"],pre:MAIN0,
  sol:"def escalon():\n    derecha()\n    derecha()\n    arriba()\n\ndef main():\n    escalon()\n    arriba()\n    escalon()\n    derecha()\n    derecha()\n    escalon()\n\nmain()\n",
  tip:["Creá tu propia función","Buscá los pasos que se repiten · def nombre(): arriba de main"]},
 {id:"py5",grp:"PJ",title:"La función que pinta",goal:12,req:["def"],rows:["##..X..XE","R.X######"],pre:MAIN0,
  sol:"def pintar_dos():\n    derecha()\n    derecha()\n    pintar()\n\ndef main():\n    pintar_dos()\n    arriba()\n    pintar_dos()\n    derecha()\n    pintar_dos()\n    derecha()\n\nmain()\n",
  tip:["Pintá las rojas con una función","pintar() pinta la celda donde está GENI"]},
 {id:"py6",grp:"PJ",title:"Pintar y bailar",goal:15,req:["def"],rows:["RXX###","##VXX#","####VE"],pre:MAIN0,
  sol:"def pinta():\n    derecha()\n    pintar()\n\ndef baila():\n    abajo()\n    bailar()\n\ndef main():\n    pinta()\n    pinta()\n    baila()\n    pinta()\n    pinta()\n    baila()\n    derecha()\n\nmain()\n",
  tip:["Rojas: pintar() · Verdes: bailar()","Podés crear más de una función"]},
 {id:"py7",grp:"PD",title:"Una llama a otra",goal:12,req:["def2"],rows:["########E","####.....","##...####","R..######"],
  pre:"def dos():\n    derecha()\n    derecha()\n\ndef escalon():\n    ___  # llamá a dos()\n    arriba()\n\ndef main():\n    escalon()\n    escalon()\n    dos()\n    escalon()\n\nmain()\n",
  sol:"def dos():\n    derecha()\n    derecha()\n\ndef escalon():\n    dos()\n    arriba()\n\ndef main():\n    escalon()\n    escalon()\n    dos()\n    escalon()\n\nmain()\n",
  tip:["Una función puede llamar a otra","escalon() usa a dos(): por eso dos() va más arriba"]},
 {id:"py8",grp:"PD",title:"Filas rojas",goal:14,req:["def2"],rows:["RXXX###","###.###","###.XXX","######E"],pre:MAIN0,
  sol:"def pinta():\n    derecha()\n    pintar()\n\ndef fila():\n    pinta()\n    pinta()\n    pinta()\n\ndef main():\n    fila()\n    abajo()\n    abajo()\n    fila()\n    abajo()\n\nmain()\n",
  tip:["Armá una función con otra adentro","Primero la función chica, después la que la usa, al final main()"]},
 /* Parte 5: variables y parámetros */
 {id:"py9",grp:"PE",title:"Guardá un número",goal:9,req:["var"],rows:["R.....#","#####.#","E.....#"],
  pre:"largo = ___\n\ndef main():\n    repetir(largo):\n        derecha()\n    abajo()\n    abajo()\n    ___\n\nmain()\n",
  sol:"largo = 5\n\ndef main():\n    repetir(largo):\n        derecha()\n    abajo()\n    abajo()\n    repetir(largo):\n        izquierda()\n\nmain()\n",
  tip:["Una variable guarda un número","largo = 5 · después usás largo donde iría el 5"]},
 {id:"py10",grp:"PE",title:"La variable crece",goal:8,req:["var2"],rows:["######E","###....","#...###","R.#####"],
  pre:"def main():\n    pasos = 1\n    repetir(3):\n        repetir(pasos):\n            derecha()\n        arriba()\n        ___  # que pasos sea uno más\n\nmain()\n",
  sol:"def main():\n    pasos = 1\n    repetir(3):\n        repetir(pasos):\n            derecha()\n        arriba()\n        pasos = pasos + 1\n\nmain()\n",
  tip:["La variable cambia","Cada escalón es más largo: pasos = pasos + 1"]},
 {id:"py11",grp:"PF",title:"Funciones con parámetros",goal:10,req:["param"],rows:["######...E","####...###","R....#####"],
  pre:"def avanzar(n):\n    repetir(n):\n        derecha()\n\ndef main():\n    avanzar(4)\n\nmain()\n",
  sol:"def avanzar(n):\n    repetir(n):\n        derecha()\n\ndef main():\n    avanzar(4)\n    arriba()\n    avanzar(2)\n    arriba()\n    avanzar(3)\n\nmain()\n",
  tip:["n es un parámetro","avanzar(4) camina 4 · avanzar(2) camina 2"]},
 {id:"py12",grp:"PF",title:"Filas de cada largo",goal:12,req:["param"],rows:["RXXX####","###.XX##","#####.XE"],pre:MAIN0,
  sol:"def fila(n):\n    repetir(n):\n        derecha()\n        pintar()\n\ndef main():\n    fila(3)\n    abajo()\n    fila(2)\n    abajo()\n    fila(1)\n    derecha()\n\nmain()\n",
  tip:["Creá una función con parámetro","def fila(n): pinta n rojas seguidas"]},
 /* Parte 5.5: mientras */
 {id:"py13",grp:"PG",title:"Hasta la estrella",goal:4,req:["while"],rows:["#############","R...........E","#############"],pre:MAIN0,
  sol:"def main():\n    while not en_estrella():\n        derecha()\n\nmain()\n",
  tip:["Mientras no llegues, avanzá","while not en_estrella(): repite hasta llegar"]},
 {id:"py14",grp:"PG",title:"Si es roja, pintá",goal:6,req:["while","if"],rows:["##########","R.XX.X.XXE","##########"],pre:MAIN0,
  sol:"def main():\n    while not en_estrella():\n        derecha()\n        if celda_roja():\n            pintar()\n\nmain()\n",
  tip:["while + if","Avanzá y preguntá: if celda_roja(): pintar()"]},
 {id:"py15",grp:"PG",title:"Seguí el camino",goal:7,req:["while","if"],rows:["R..#####","##.....#","######.#","######.E"],pre:MAIN0,
  sol:"def main():\n    while not en_estrella():\n        if pared_derecha():\n            abajo()\n        else:\n            derecha()\n\nmain()\n",
  tip:["Si hay pared, bajá","if pared_derecha(): … else: …"]}];
/* desafíos: xpr (repetir) y xp0 (funciones) son de bloques, con el espejo; xpc (con selects), xp1 y xp2 son de código. Los ids no cambian aunque cambie la parte */
export const PY_CHALLENGES=[
 {id:"xpr",part:1.5,blocks:true,cls:2,tools:"rpb",strict:true,title:"Desafío de repetir",t3:150,t2:240,levels:[
   {title:"La gran escalera",max:6,rows:["R..#...","##B#.#.","#....##","#.##.#.","#..#B..","#.###..","...#..E"],sol:"3(2(r) 2(d))"},
   {title:"La montaña bailarina",max:8,rows:["R.####E","#..#...","##.....","###V.##"],sol:"3(r d) b 3(r u)"},
   {title:"Dos pasillos",max:10,rows:["RXVXV","####V","####V","####E"],sol:"2(r p r b) 2(d b) d"}]},
 {id:"xpc",part:2,tools:"rpb",strict:true,title:"Desafío de armar el código",t3:240,t2:400,levels:[
   {title:"La gran escalera",rows:["R..#...","##B#.#.","#....##","#.##.#.","#..#B..","#.###..","...#..E"],pre:MAIN0,sol:"def main():\n    repetir(3):\n        repetir(2):\n            derecha()\n        repetir(2):\n            abajo()\n\nmain()\n"},
   {title:"La montaña bailarina",rows:["R.####E","#..#...","##.....","###V.##"],pre:MAIN0,sol:"def main():\n    repetir(3):\n        derecha()\n        abajo()\n    bailar()\n    repetir(3):\n        derecha()\n        arriba()\n\nmain()\n"},
   {title:"Dos pasillos",rows:["RXVXV","####V","####V","####E"],pre:MAIN0,sol:"def main():\n    repetir(2):\n        derecha()\n        pintar()\n        derecha()\n        bailar()\n    repetir(2):\n        abajo()\n        bailar()\n    abajo()\n\nmain()\n"}]},
 {id:"xpw",part:2.5,tools:"rpb",strict:true,title:"Desafío de escribir el código",t3:300,t2:480,levels:[
   {title:"La vuelta",rows:["R....","####.","####.","####.","E...."],pre:MAIN0,sol:pm("repetir(4):","    derecha()","repetir(4):","    abajo()","repetir(4):","    izquierda()")},
   {title:"Escalera bailarina",rows:["R.####","#V.###","##V.##","###V.#","####VE"],pre:MAIN0,sol:pm("repetir(4):","    derecha()","    abajo()","    bailar()","derecha()")},
   {title:"Baterías arriba",rows:["#B#B#B##","RX.X.X.E"],pre:MAIN0,sol:pm("repetir(3):","    derecha()","    pintar()","    arriba()","    abajo()","    derecha()","derecha()")}]},
 {id:"xp0",part:3,blocks:true,cls:3,tools:"rpbf",strict:true,title:"Desafío de funciones",t3:150,t2:240,levels:[
   {title:"Pintar con función",max:10,rows:["EX..X..##","######X.R"],sol:"A=(l l p); A u A l A l"},
   {title:"Bailar con función",max:10,rows:["R.V######","##..V..VE"],sol:"A=(r r b); A d A r A r"},
   {title:"Colores con función",max:12,rows:["####.#XE","##..V.V#","R.V#####"],sol:"A=(r r b); 2(A u) d A u p r"}]},
 {id:"xp1",part:4,tools:"rfpb",strict:true,title:"Desafío de escribir funciones",t3:300,t2:480,levels:[
   {title:"La escalera",rows:["...#E","..#..",".#..#","#..#.","R.#.."],pre:MAIN0,sol:"def escalon():\n    derecha()\n    arriba()\n\ndef main():\n    escalon()\n    escalon()\n    escalon()\n    escalon()\n\nmain()\n"},
   {title:"Pasillo pintado",rows:["#########","R.X.X.X.E","#########"],pre:MAIN0,sol:"def dos():\n    derecha()\n    derecha()\n    pintar()\n\ndef main():\n    dos()\n    dos()\n    dos()\n    derecha()\n    derecha()\n\nmain()\n"},
   {title:"Baile en zigzag",rows:["RV####","#.V###","##.V##","###.V#","####.E"],pre:MAIN0,sol:"def paso():\n    derecha()\n    bailar()\n    abajo()\n\ndef main():\n    paso()\n    paso()\n    paso()\n    paso()\n    derecha()\n\nmain()\n"}]},
 {id:"xp2",part:5,tools:"rfvpb",strict:true,title:"Desafío de variables",t3:300,t2:480,levels:[
   {title:"Avanzar n",rows:["R...#####","###..####","####....E"],pre:MAIN0,sol:"def avanzar(n):\n    repetir(n):\n        derecha()\n\ndef main():\n    avanzar(3)\n    abajo()\n    avanzar(1)\n    abajo()\n    avanzar(4)\n\nmain()\n"},
   {title:"Ida y vuelta",rows:["R....#","####.#","E....#"],pre:MAIN0,sol:"largo = 4\n\ndef main():\n    repetir(largo):\n        derecha()\n    abajo()\n    abajo()\n    repetir(largo):\n        izquierda()\n\nmain()\n"},
   {title:"Filas que crecen",rows:["RX#####","#.XX###","###.XXX","######E"],pre:MAIN0,sol:"def fila(n):\n    repetir(n):\n        derecha()\n        pintar()\n\ndef main():\n    largo = 1\n    repetir(3):\n        fila(largo)\n        abajo()\n        largo = largo + 1\n\nmain()\n"}]}];
/* mundos de Python: solo el 1 se abre de momento */
export const PY_WORLDS=[
 {id:1,theme:"seq",title:"Secuencia",sub:"secuencia y repetir: bloques y su código en Python",c:"#3776AB",l:"#DCE9F7",parts:[1,1.5,1.7,2,2.5,2.7]},
 {id:2,theme:"opt",title:"Funciones",sub:"def, escribir código, variables y while",c:"#5B6CF0",l:"#E3E6FF",parts:[3,4,5,5.5],lock:true},
 {id:3,theme:"ev",title:"Eventos",sub:"el robot reacciona a las teclas",c:"#8B5CF6",l:"#E9DEFF",parts:[],lock:true},
 {id:4,theme:"studio",title:"Tu mundo",sub:"creá tus propios niveles",c:"#F5B800",l:"#FFF3C4",parts:[12,13,14],lock:true}];
/* pasa a la edición Python: reemplaza partes, grupos, niveles y desafíos, y saca los códigos de clase (son del juego de bloques) */
export function applyPython(){
  ED.kind="python";
  const put=(arr,items)=>arr.splice(0,arr.length,...items);
  put(PARTS,[...PY_PARTS,...REVIEW_PARTS.map(p=>({...p})),{...STUDIO_PART}]); put(GROUPS,[...PY_GROUPS,...REVIEW_GROUPS.map(g=>({...g}))]);
  put(MISSIONS,PY_MISSIONS.map(m=>{ const g=GROUPS.find(x=>x.id===m.grp);
    return Object.assign(m,{part:g.part,cls:g.blocks?g.cls:4,py:!g.blocks,tools:m.tools??g.tools,strict:m.strict??!!g.strict,adv:false,pick:PARTS.find(P=>P.id===g.part).pick}); }));
  put(CHALLENGES,PY_CHALLENGES); CHALLENGES.forEach(ch=>ch.levels.forEach((m,i)=>Object.assign(m,{id:ch.id+"-"+(i+1),num:i+1,cls:ch.blocks?ch.cls:4,py:!ch.blocks,part:ch.part,tools:ch.tools,strict:!!ch.strict,ch:ch.id,pick:PARTS.find(P=>P.id===ch.part).pick})));
  CLASS_CODES.length=0;
  /* repasos de «Tu mundo»: mezcla de bloques con espejo y código; los de portales y llaves salen de los niveles de chicos */
  { const pool=[...MISSIONS,...["pt1","ll1"].map(kidsLevel).filter(Boolean)];
    MISSIONS.push(...reviewLevels(pool,REVIEW_PY.slice(0,6),"TA",12),...reviewLevels(pool,REVIEW_PY.slice(6),"TB",13)); }
  numberMissions(); setWorlds(PY_WORLDS);
}
/* ===== Edición Python (fin) ===== */

/* ===== Configuración del profe (inicio) =====
   El profe entra con usuario y contraseña (botón «Configuración», solo con ?profe) y oculta partes por vista. Se guarda en la base
   (tabla game_config, ver lib/server/profe.ts) y page.tsx la pasa a boot(). EDITION_PARTS: partes de cada vista para el panel
   (se calcula acá, antes de applyKids/applyPython). */
const partRow=p=>({id:p.id,title:p.title,extra:!!p.extra});
const KIDS_GRPS=new Set([...MISSIONS.filter(m=>KIDS.missions.includes(m.id)).map(m=>m.grp),...KIDS_EXTRA.filter(x=>KIDS.missions.includes(x.m.id)).map(x=>x.m.grp)]);
export const EDITION_PARTS={
  normal:PARTS.map(partRow),
  chicos:PARTS.filter(p=>p.studio||GROUPS.some(g=>g.part===p.id&&KIDS_GRPS.has(g.id))).map(partRow).concat(KIDS_PARTS.parts.map(partRow),REVIEW_PARTS.map(partRow)),
  python:[...PY_PARTS,...REVIEW_PARTS,STUDIO_PART].map(partRow)};
/* oculta partes de la edición activa. Las que dependían de una oculta pasan a pedir lo que pedía ella (no quedan trabadas).
   mark (modo profe): no saca nada, solo marca p.hidden para mostrar «oculta» en el menú */
export function hideParts(ids,mark){
  const hid=PARTS.filter(p=>ids.includes(p.id)); if(!hid.length) return;
  if(mark){ hid.forEach(p=>p.hidden=true); return; }
  const byId=new Map(PARTS.map(p=>[p.id,p]));
  const expand=(after,seen=new Set())=>after.flatMap(a=>{ if(seen.has(a)) return []; seen.add(a);
    const P=byId.get(a); return P&&ids.includes(a)?expand(P.after,seen):[a]; });
  PARTS.forEach(p=>{ p.after=[...new Set(expand(p.after))]; });
  const keep=(arr,f)=>arr.splice(0,arr.length,...arr.filter(f));
  keep(PARTS,p=>!ids.includes(p.id));
  keep(GROUPS,g=>!ids.includes(g.part));
  keep(MISSIONS,m=>!ids.includes(m.part));
  keep(CHALLENGES,c=>!ids.includes(c.part));
}
/* ===== Configuración del profe (fin) ===== */
