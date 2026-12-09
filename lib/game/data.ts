// @ts-nocheck
/* Código extraído del juego original. No reescribir en React. */
/* partes = cards del menú. after: partes que hay que superar (niveles + desafío extra) para abrirla.
   code: código que da el profe para abrirla (sin importar mayúsculas, espacios ni tildes) */
/* mundos = carrusel del menú (cada uno es una página con sus partes). Cada edición tiene los suyos (applyKids, applyPython).
   parts: partes del mundo (setWorlds les pone PARTS[].world). theme: aspecto (data-world en el body, ver game.css; también elige el dibujo).
   lock: bloqueado para los alumnos (sin código; ?profe lo abre). Sin partes en la edición = «Próximamente».
   Los mundos se eligen libres; adentro, la primera parte está abierta y las demás van en orden (PARTS[].after) */
export const WORLDS=[];
/* pseudomundo «Repaso» (review:true): no va en el carrusel sino en una franja horizontal debajo (renderWorlds en ui.ts). Una parte de repaso
   por mundo (21, 22, 23) y el «Repaso experto» (24, extra). Todo abierto desde el principio (groupState: PARTS[].review). Cada edición
   le pone sus partes (ver «Mundo de repaso» más abajo). El id 9 no es de ningún mundo del carrusel */
export const REP_WORLD={id:9,review:true,theme:"rep",title:"Repaso",sub:"niveles para repasar cada mundo, todos abiertos",c:"#16A34A",l:"#DCFCE7"};
export const NORMAL_WORLDS=[
 {id:1,theme:"seq",title:"Secuencia",sub:"el robot sigue tus órdenes, paso a paso",c:"#3B82F0",l:"#DCE9FF",parts:[1,2,3]},
 {id:2,theme:"opt",title:"Optimización",sub:"menos bloques: repetir y funciones",c:"#FF9A2E",l:"#FFE2C2",parts:[4,4.5,5,5.5]},
 {id:3,theme:"cond",title:"Condicionales",sub:"el robot mira el mapa y decide solo",c:"#0EA5A4",l:"#CCF5F0",parts:[6,7,7.5,8,8.5]},
 {id:4,theme:"ev",title:"Eventos",sub:"el robot reacciona a las teclas",c:"#8B5CF6",l:"#E9DEFF",parts:[9,10,11,11.5,11.7]},
 {id:5,theme:"studio",title:"Tu mundo",sub:"creá tus propios niveles",c:"#C026D3",l:"#FAE8FF",parts:[12,13,14],lock:true},
 {...REP_WORLD,parts:[21,22,23,23.5,24]}
];
/* parte del mundo «Tu mundo»: no tiene niveles ni grupos, su card abre el estudio de niveles (ui.ts, openStudio). Es la misma en las tres ediciones.
   El mundo arranca con lock (cerrado para los alumnos; ?profe lo abre): se le saca cuando estén listos los repasos */
export const STUDIO_PART={id:14,title:"Mi nivel",sub:"creá hasta 5 niveles: elegí cómo se resuelven y sus límites",c:"#A855F7",l:"#F3E8FF",after:[13],studio:true,icon:"pencil"};
/* repasos del mundo «Tu mundo» (partes 12 y 13): niveles de otras partes copiados con ids nuevos, de dificultad media (de los avanzados y
   los más largos de cada tema, sin funciones), para repasar todo antes de crear. Cada lista es [parte 12, parte 13]: 10 y 10 (chicos 8 y 8).
   Normal: tm13–tm32 · Chicos: tk11–tk26 · Python: tp13–tp32 (las estrellas se guardan por id; tm1–tm12, tk1–tk10 y tp1–tp12 eran los
   repasos fáciles de antes y no se vuelven a usar). Para cambiar un repaso se cambia el id original */
export const REVIEW_PARTS=[
 {id:12,title:"Repaso",sub:"lo más largo de cada tema: secuencia, pincel, portales, llaves y si",c:"#22D3EE",l:"#CFFAFE",after:[],icon:"blocks"},
 {id:13,title:"Repaso avanzado",sub:"repetir y si con colores: hay que pensar el patrón",c:"#E879F9",l:"#FAE8FF",after:[12],icon:"star"}];
export const REVIEW_GROUPS=[
 {id:"TA",part:12,cls:1,tools:"",title:"Un poco de todo",sub:"los niveles largos de cada tema",need:0,c:"#22D3EE",l:"#CFFAFE"},
 {id:"TB",part:13,cls:2,tools:"r",title:"Más difícil",sub:"repetir, patrones y colores",need:0,c:"#E879F9",l:"#FAE8FF"}];
/* copia niveles de `pool` ([idNuevo, idOriginal]) a un grupo y una parte; conserva cls, tools, strict, worlds, sol... (si falta el original, lo saltea y selfTest avisa).
   «id|Título» le cambia el título a la copia (dos repasos con el mismo nombre confunden) */
function reviewLevels(pool,list,grp,part){
  return list.map(([id,ref])=>{ const [src,title]=ref.split("|"), s=pool.find(m=>m.id===src); if(!s) return null; const m={...s,id,grp,part}; if(title) m.title=title; delete m.num; return m; }).filter(Boolean); }
/* arma [[idNuevo, idOriginal]...] numerando desde n */
const revList=(pre,n,ids)=>ids.map((src,i)=>[pre+(n+i),src]);
export const REVIEW_NORMAL=[
 revList("tm",13,["c2","h5","w2","pt6","ll6","pl4","e1","ra2","cv6","cm5"]),
 revList("tm",23,["ra4","ra6","ra7|Recorrido con repetir","ll7","ge2","ca6","ca7","cm6","cd9","cd18"])];
export const REVIEW_KIDS=[
 revList("tk",11,["c1","h5","m3","w2","pt5","pt6","ll5","ll6"]),
 revList("tk",19,["f2","r4","r5","ge1","pt7","ll7","pl4","ge2"])];
export const REVIEW_PY=[
 revList("tp",13,["pr1","pr3","pc6","pw4","pw5","pcv6","pcm5","psi7","psn5","ll6"]),
 revList("tp",23,["pr4","pr5","pw7","pw8","pe1","pe4","pca6","pca7","pcd9","pcd18"])];
/* niveles de portales y llaves que usa un repaso (salen de KIDS_PARTS en el juego normal y en Python) */
const revKidsIds=lists=>lists.flat().map(x=>x[1].split("|")[0]).filter(id=>/^(pt|ll|pl|ge)\d/.test(id));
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
/* ===== Eventos (inicio) =====
   Mundo 4. Los eventos son del robot (SAVE.robot) y siguen entre niveles: cada lugar es una tecla y lo que hace GENI (1 acción; en los
   combos hasta 3). Tras Ir, «escuchar eventos» y cada tecla hace su evento. Cada nivel: sol «tecla:acciones» (teclas u d l r s; una letra
   por acción: u d l r p b), evmax (lugares que usa), energy (acciones que aguanta GENI; cada batería la llena), acts y presses (combos:
   acciones por evento y toques que se pueden dar) y play (teclas que ganan; sin play se arma del camino más corto). goal (bloques: «al
   tocar» + cada evento + cada acción) y max = goal + 2 salen de la sol. Estrellas (starsAdv): 1 llegó, +1 dentro de goal (solo cuentan los
   eventos que se apretaron), +1 sin acciones de más */
/* lugares y acciones del robot: arranca con cap0 lugares y 1 acción; superar el nivel o desafío `id` da n. applyKids cambia estos valores */
export const EVR={cap0:2,max:6,cap:[["eb3",4],["ec3",5],["ee4",6]],acts:[["xe3",2],["eg4",3]]};
const evUnlock=(stars,list,base)=>list.reduce((v,[id,n])=>(stars[id]||0)>=1?Math.max(v,n):v,base);
export function evCapOf(stars){ return evUnlock(stars,EVR.cap,EVR.cap0); }
export function evActsOf(stars){ return evUnlock(stars,EVR.acts,1); }
function evGoal(sol){ return 1+sol.trim().split(/\s+/).reduce((a,x)=>a+1+x.split(":")[1].length,0); }
function evLevel(m,groups){ const g=groups.find(x=>x.id===m.grp), goal=evGoal(m.sol);
  return Object.assign(m,{cls:g.cls,part:g.part,tools:g.tools,strict:!!g.strict,ev:true,goal,max:goal+2,evmax:m.evmax??g.evmax,acts:g.acts||1,maxAct:m.maxAct??100,adv:false},g.tricks?{tricks:m.tricks??g.tricks}:{}); }
/* los niveles de un desafío de eventos (ch hace de grupo) */
function evChallenge(ch){ ch.levels.forEach(m=>{ const goal=evGoal(m.sol); Object.assign(m,{ev:true,goal,max:goal+2,evmax:ch.evmax,acts:1,maxAct:100}); }); return ch; }
PARTS.push(
 {id:9,title:"Primeros eventos",sub:"al apretar una tecla, el robot actúa",c:"#8B5CF6",l:"#E9DEFF",after:[]},
 {id:10,title:"Llaves y portales",sub:"puzzles: llaves, puertas y portales",c:"#06B6D4",l:"#CFF6FC",after:[9],icon:"key"},
 {id:11,title:"Energía",sub:"GENI se cansa: cuidá cada paso",c:"#1EC48C",l:"#D2F6E8",after:[10],icon:"bat"},
 {id:11.5,title:"Combos",sub:"una tecla, varios movimientos",c:"#F97316",l:"#FFE4CC",after:[11],extra:true,icon:"blocks"},
 {id:11.7,title:"Combos avanzados",sub:"varias teclas, un truco",c:"#EAB308",l:"#FEF6C7",after:[11.5],extra:true,icon:"blocks"});
const EV_GROUPS=[
 {id:"EA",part:9,cls:2,tools:"k",evmax:2,title:"Derecha y abajo",sub:"tu robot escucha 2 eventos",need:0,c:"#8B5CF6",l:"#E9DEFF"},
 {id:"EB",part:9,cls:2,tools:"k",evmax:2,title:"Izquierda y arriba",sub:"los mismos 2 lugares: cambiá tus eventos",need:6,c:"#6366F1",l:"#E0E1FF"},
 {id:"EC",part:9,cls:2,tools:"k",evmax:4,title:"Las cuatro flechas",sub:"4 lugares para moverte libre",need:12,c:"#3B82F0",l:"#DCE9FF"},
 {id:"ED",part:9,cls:2,tools:"kp",strict:true,evmax:5,title:"Pintar",sub:"un lugar nuevo para el pincel",need:18,c:"#A35BD6",l:"#F0E1FF"},
 {id:"EE",part:9,cls:2,tools:"kb",strict:true,evmax:5,title:"Bailar",sub:"el mismo lugar, ahora para bailar",need:24,c:"#EC4899",l:"#FCE0EF"},
 {id:"EJ",part:9,cls:2,tools:"kpb",strict:true,evmax:6,title:"Pintar y bailar",sub:"un lugar más: entran las dos",need:30,c:"#D946EF",l:"#F8DDFB"},
 {id:"LP",part:10,cls:2,tools:"kpb",strict:true,evmax:6,title:"Llaves y portales",sub:"la llave abre su puerta, el portal te lleva",need:0,c:"#06B6D4",l:"#CFF6FC"},
 {id:"LQ",part:10,cls:2,tools:"kpb",strict:true,evmax:6,title:"Más puertas",sub:"pensá el camino antes de apretar",need:8,c:"#F5B800",l:"#FFF3C4"},
 {id:"EF",part:11,cls:2,tools:"kpb",strict:true,evmax:6,title:"Baterías",sub:"cada paso gasta energía",need:0,c:"#1EC48C",l:"#D2F6E8"},
 {id:"EN",part:11,cls:2,tools:"kpb",strict:true,evmax:6,title:"Energía justa",sub:"casi no se puede desperdiciar",need:4,c:"#F5B800",l:"#FFF3C4"},
 {id:"EX",part:11,cls:2,tools:"kpb",strict:true,evmax:6,title:"Expertos",sub:"ni un paso de más",need:10,c:"#E64C55",l:"#FFD9DB"},
 {id:"EG",part:11.5,cls:2,tools:"kpb",strict:true,acts:2,evmax:6,title:"De a dos",sub:"cada tecla hace hasta 2 acciones y los toques se cuentan",need:0,c:"#F97316",l:"#FFE4CC"},
 {id:"EH",part:11.5,cls:2,tools:"kpb",strict:true,acts:3,evmax:6,title:"De a tres",sub:"hasta 3 acciones por tecla",need:8,c:"#DC2626",l:"#FFD9D9"},
 /* Combos avanzados (trucos): tricks = los trucos que pide el grupo (t voltereta/amarilla, g giro/azul, h salto/marrón). Cada alumno arma la
    secuencia de cada truco en «Mi robot». En los niveles: tr = secuencias de la solución y play con [ ] = lo que se aprieta rápido (el truco
    no mueve a GENI: la solución es el camino más corto). Una flecha que puede empezar un truco espera un momento antes de mover (TRICK_GAP) */
 {id:"TK",part:11.7,cls:2,tools:"k",strict:true,tricks:"t",evmax:4,title:"La voltereta",sub:"varias flechas rápido: ¡voltereta en la amarilla!",need:0,c:"#EAB308",l:"#FEF6C7"},
 {id:"TL",part:11.7,cls:2,tools:"k",strict:true,tricks:"gh",evmax:4,title:"Giro y salto",sub:"el giro va en la azul y el salto en la marrón",need:4,c:"#3B82F0",l:"#DCE9FF"},
 {id:"TM",part:11.7,cls:2,tools:"k",strict:true,tricks:"tgh",evmax:4,title:"Cada color, su truco",sub:"los tres trucos en el mismo mapa",need:8,c:"#A0673A",l:"#F3E4D6"}];
GROUPS.push(...EV_GROUPS);
MISSIONS.push(...[
 {id:"ea1",grp:"EA",title:"Dos teclas",rows:["R...","###.","###E"],sol:"r:r d:d",
  tip:["Al apretar una tecla, GENI actúa","Entrá a «Mi robot»: una tecla para ir a la derecha y otra para bajar · Tocá Ir y, cuando GENI escuche, apretá tus teclas"]},
 {id:"ea2",grp:"EA",title:"La escalera",rows:["R.###","#..##","##..#","###..","####E"],sol:"r:r d:d",
  tip:["Una detrás de la otra","Apretá tus dos teclas turnándolas y bajá la escalera"]},
 {id:"ea3",grp:"EA",title:"El camino largo",rows:["R...###","###.###","###...#","#####..","######E"],sol:"r:r d:d",
  tip:["Mirá antes de apretar","Con dos teclas se llega: contá cuántas veces va cada una"]},
 {id:"eb1",grp:"EB",title:"Para el otro lado",rows:["E###",".###","...R"],sol:"l:l u:u",
  tip:["Ahora hay que cambiar","Tu robot sigue teniendo 2 lugares: en «Mi robot» cambiá tus eventos para ir a la izquierda y subir"]},
 {id:"eb2",grp:"EB",title:"Subir la escalera",rows:["E####","..###","#..##","##..#","###.R"],sol:"l:l u:u"},
 {id:"eb3",grp:"EB",title:"La subida larga",rows:["E..####","##.####","##...##","####...","######R"],sol:"l:l u:u"},
 {id:"ec1",grp:"EC",title:"Ir y volver",rows:["B..#E",".#.#.","##R#.","##..."],sol:"u:u d:d l:l r:r",
  tip:["¡Ganaste 2 lugares!","Ahora tu robot escucha 4 eventos: poné las cuatro direcciones · Primero la batería, después la estrella"]},
 {id:"ec2",grp:"EC",title:"Las vueltas",rows:["R.#B..","#.#.#.","#...#.","###.#.","E....."],sol:"u:u d:d l:l r:r"},
 {id:"ec3",grp:"EC",title:"Dos baterías",maxAct:40,rows:["B...#..",".##...#","..#R#..","#.###.#","E.....B"],sol:"u:u d:d l:l r:r",
  tip:["Un mapa grande","Pensá a cuál batería ir primero para caminar menos"]},
 {id:"ed1",grp:"ED",title:"Pasillo rojo",rows:["######","RXXXXE","######"],sol:"r:r s:p",
  tip:["Un lugar nuevo: el pincel","Agregá en «Mi robot» una tecla para pintar · Las rojas se pintan paso a paso"]},
 {id:"ed2",grp:"ED",title:"Subí y pintá",rows:["..X..","X###.","R###E"],sol:"u:u r:r d:d s:p"},
 {id:"ed3",grp:"ED",title:"La subida roja",rows:["###X.E","#XX.##","R.####"],sol:"u:u r:r s:p",
  tip:["Pintar en la subida","Subí, avanzá y pintá: fijate qué teclas necesitás"]},
 {id:"ee1",grp:"EE",title:"¡A bailar!",rows:["R.V..","###.#","E.V.#"],sol:"r:r d:d l:l w:b",
  tip:["Cambiá el pincel por el baile","Tu robot tiene 5 lugares: en «Mi robot» cambiá la tecla de pintar por una de bailar"]},
 {id:"ee3",grp:"EE",title:"Pista con vueltas",rows:["E.V..","##.#V","##.V.","R..##"],sol:"u:u l:l r:r w:b"},
 {id:"ee4",grp:"EE",title:"Baile largo",rows:["V..V.E",".##.##",".V..##","R#####"],sol:"u:u l:l r:r w:b"},
 {id:"ej1",grp:"EJ",title:"La gran fiesta",rows:["V.X..",".###.",".##E.","R##X.","##V.."],sol:"u:u d:d l:l r:r s:p w:b",
  tip:["¡Ganaste el sexto lugar!","Ahora entran las dos: una tecla para pintar y otra para bailar"]},
 {id:"ej2",grp:"EJ",title:"Pintá y bailá",rows:["R.X.V","####.","E.V.X"],sol:"d:d l:l r:r s:p w:b"},
 {id:"ej3",grp:"EJ",title:"El salón de colores",rows:["R.X..","###V.","E.X.V"],sol:"d:d l:l r:r s:p w:b"},
 {id:"lq1",grp:"LP",title:"La llave del otro lado",rows:["R..#..k",".#.#.##",".O.#.O.",".#.####","...K..E"],sol:"u:u d:d l:l r:r",
  tip:["Portal, llave y puerta","El portal te lleva a la llave y la puerta te cierra el camino a la estrella"]},
 {id:"lq2",grp:"LP",title:"Dos puertas",rows:["...#E..","##.###.","R#.....",".#####.","...#..J","B#.#.##","k#K...j"],sol:"u:u d:d l:l r:r",
  tip:["Llaves de colores","Cada llave abre la puerta de su color"]},
 {id:"lq3",grp:"LP",title:"El camino cortado",rows:[".#k......",".###.###K",".OB#R#...","##.#####.","E#.#...#.",".#.#.###.",".....#O.."],sol:"u:u d:d l:l r:r",
  tip:["Un camino cortado","Hace falta un portal para cruzar: pensá dónde vas a salir"]},
 {id:"lq4",grp:"LP",title:"Pintar, llaves y portal",rows:["...#E......","##.###.###.","k#X...O#.#.","j#X#.###.#.",".#...#...#.",".#####.###.","...#.....#.",".#.#.###.#.","R#..KBO#J#."],sol:"u:u d:d l:l r:r s:p",
  tip:["Todo junto","Pintá las rojas, juntá las llaves y la batería, y cruzá el portal"]},
 {id:"lq5",grp:"LP",title:"El gran puzzle",rows:["E..........","##.#.#####.","R#.#O......",".#.#######.",".#.......#.",".#######C#.",".....Bc#...",".#######.#.",".K.#J..#.#.","j#.#.#.###.","k#...#.BO.."],sol:"u:u d:d l:l r:r",
  tip:["Tres llaves, un portal y dos baterías","Un mapa grande: mirá todo antes de apretar la primera tecla"]},
 {id:"lr1",grp:"LQ",title:"La llave de arriba",rows:["k#.E...",".###K##","..R#.O#","##.###O",".#.....",".#.#.#.","......."],sol:"u:u d:d l:l r:r"},
 {id:"lr2",grp:"LQ",title:"Ida y vuelta",rows:[".#k..O...",".#######R","...#...#.",".#.#.###.","K#..O#.#.",".#####.##",".E......."],sol:"u:u d:d l:l r:r"},
 {id:"lr3",grp:"LQ",title:"Dos llaves",rows:["...O.#.EJ","##K#.###.",".k..#....",".#######.","......##.",".###.#j#.","...R.#.O."],sol:"u:u d:d l:l r:r",
  tip:["Dos llaves","Mirá cuál puerta te hace falta primero"]},
 {id:"lr4",grp:"LQ",title:"Llaves rojas",rows:["K.Ok#....",".#####.#.",".#..##...",".#.#O#.#.","E#.#J#..j",".#.#.#.#.","...#.#..X",".###.###.","...#.X..R"],sol:"u:u d:d l:l r:r s:p"},
 {id:"lr5",grp:"LQ",title:"El castillo",rows:[".#..Ok##...","E#.#.#B###.",".#.##j...O.",".#J###.###.",".#...#.....",".#.#.#####.","K#...#...#.",".###.#.###.",".....#....R"],sol:"u:u d:d l:l r:r",
  tip:["El castillo","Dos llaves, un portal y una batería: pensá el recorrido completo"]},
 {id:"ef1",grp:"EF",title:"GENI se cansa",energy:6,margin:2,rows:["#########","R...B...E","#########"],sol:"r:r",
  tip:["¡Cuidado con la energía!","Cada movimiento gasta 1. Las baterías la llenan: si llega a 0, GENI se queda dormido"]},
 {id:"ef2",grp:"EF",title:"Desviarse conviene",energy:8,margin:2,rows:["R....","##.#.","B..#.","##.#.","##..E"],sol:"u:u d:d l:l r:r",
  tip:["Primero, la batería","El camino derecho no alcanza: buscá el más corto hasta la batería"]},
 {id:"ef3",grp:"EF",title:"Energía y portales",energy:12,margin:2,rows:["R....#.",".#B#.#E",".#..O#.",".#.###.","...B.#K",".###.#.",".#..#kO"],sol:"u:u d:d l:l r:r",
  tip:["Ahora con llaves y portales","Cada paso cuenta: la batería más cercana no siempre es la primera"]},
 {id:"en1",grp:"EN",title:"Justito",energy:10,margin:1,rows:["BR.#.E.","##.#.#.","K..#B..",".#k#O##","O.#....",".#####.","B#....."],sol:"u:u d:d l:l r:r",
  tip:["La energía está justa","Casi no podés desperdiciar pasos: planeá el orden antes de apretar"]},
 {id:"en2",grp:"EN",title:"El atajo engañoso",energy:13,margin:1,rows:[".#O#.....",".#K###.#.","EB.#k#.#.",".#.#.#.#.","...#..O#.",".###.#.#R","#B.B....."],sol:"u:u d:d l:l r:r"},
 {id:"en3",grp:"EN",title:"Llaves contrarreloj",energy:15,margin:1,rows:[".O.#EJ..K",".#k#.#.#.",".#.#B#.#O",".#.###.#.","...B.B##.","j###R#.#.",".....#..."],sol:"u:u d:d l:l r:r"},
 {id:"en4",grp:"EN",title:"El gran laberinto",energy:16,margin:1,rows:["BE......K","########.","...k#BX.O",".#.#B####","...O...#.",".#.###.#.",".........",".#######R","........."],sol:"u:u d:d l:l r:r s:p"},
 {id:"ex1",grp:"EX",title:"Ni un paso de más",energy:15,margin:0,rows:[".#.......",".#.#.#.#O",".#..##E#.","O###j#.#.",".#.Bk#...",".#.#####.","K#.B...#.","J#.#.#.#.","...R.#B#."],sol:"u:u d:d l:l r:r",
  tip:["Experto","La energía es exacta: un solo paso de más y GENI se duerme"]},
 {id:"ex2",grp:"EX",title:"Pintar sin energía de sobra",energy:12,margin:0,rows:[".....B#..",".#E###.#.","...#..O..","##.###J##","K.B..#B..",".###.###R",".OXB#j.X.",".#.#####.","k#..#...."],sol:"u:u d:d l:l r:r s:p"},
 {id:"ex3",grp:"EX",title:"El desafío del cansancio",energy:17,margin:0,rows:["...........",".#.#O#####j",".......#R..",".#####.#B##",".........#B","####.#.#.#O","..B#...##B.","E#######k#.","J......K..."],sol:"u:u d:d l:l r:r"},
 {id:"eg1",grp:"EG",title:"De un toque, dos pasos",presses:5,play:"uuuu",maxAct:60,rows:["####E","###..","##..#","#..##","R.###"],sol:"u:ru",
  tip:["¡Combos!","Ahora una tecla puede hacer 2 acciones, pero los toques se cuentan · En «Mi robot» sumá la segunda acción con ＋"]},
 {id:"eg2",grp:"EG",title:"Escalera y pasillo",presses:7,play:"sssrrr",maxAct:60,rows:["R.########","#..#######","##..######","###......E"],sol:"s:rd r:rr",
  tip:["Dos combos","Una tecla para la escalera y otra para el pasillo"]},
 {id:"eg3",grp:"EG",title:"Pintar de paso",presses:7,play:"sdsdss",maxAct:60,rows:["RX####","#.####","#.X###","##.###","##.XE#"],sol:"s:rp d:dd r:r",
  tip:["Moverse y pintar","Buscá lo que se repite en el camino y metelo en una tecla"]},
 {id:"eg4",grp:"EG",title:"Combo con portal",presses:7,play:"ssrrrr",rows:["R.#######","#..######","##.O#####","#########","O......E#"],sol:"s:rd r:rr"},
 {id:"eh1",grp:"EH",title:"De a tres",presses:4,play:"uuu",maxAct:60,rows:["######E","####...","##...##","R..####"],sol:"u:rru",
  tip:["¡Tres acciones por tecla!","Mirá el escalón: ¿entra entero en una tecla?"]},
 {id:"eh2",grp:"EH",title:"El baile del zigzag",presses:7,play:"sdsdsr",maxAct:60,rows:["RX.X.X..","#.V.V.VE"],sol:"s:rpd d:rbu r:rbr",
  tip:["Combos de color","Armá una tecla para cada tramo que se repite"]},
 {id:"eh3",grp:"EH",title:"El gran combo",energy:11,presses:8,play:"rrrllls",maxAct:60,rows:["R..#######","##...#####","####..B###","#####..###","#####.####","####..####","####.#####","###..#####","###.######","#EXB######"],sol:"r:rrd l:ldd s:lpl",
  tip:["Combos y energía","Pocos toques y poca energía: pensá cada tecla antes de empezar"]},
 {id:"eh4",grp:"EH",title:"El combo con llave",energy:11,presses:7,play:"rrrlls",rows:["R..#######","##.k.#####","####..B###","#####K.###","#####.####","####.B####","####.#####","##EX.#####"],sol:"r:rrd l:ldd s:lpl",
  tip:["El desafío final","Llave, batería y combos: armá teclas que sirvan varias veces"]},
 {id:"tq1",grp:"TK",title:"Mi primera voltereta",rows:["R.Y.E"],sol:"r:r",tr:"t:du",play:"rr[du]rr",
  tip:["¡Trucos!","En «Mi robot» armá la voltereta con 2 flechas, por ejemplo ↓ ↑ · Parado en la amarilla, apretalas rápido: GENI no camina, ¡hace la voltereta!"]},
 {id:"tq2",grp:"TK",title:"La voltereta del rincón",rows:["R..Y","##.#","E..."],sol:"d:d l:l r:r",tr:"t:du",play:"rrr[du]lddll",
  tip:["El truco no mueve a GENI","Aunque la amarilla esté en un rincón, la voltereta sale igual · Si apretás muy lento, GENI camina"]},
 {id:"tq3",grp:"TL",tricks:"g",title:"El giro azul",rows:["R.A.A.E"],sol:"r:r",tr:"g:lr",play:"rr[lr]rr[lr]rr",
  tip:["Un truco nuevo: el giro","Va en las azules · Armalo en «Mi robot» con flechas que no uses para caminar en este mapa"]},
 {id:"tq4",grp:"TL",tricks:"h",title:"Saltos en las esquinas",rows:["R.M","#.#","M.E"],sol:"d:d l:l r:r",tr:"h:ud",play:"rr[ud]lddl[ud]rr",
  tip:["El salto","Va en las marrones · Ojo: si una flecha empieza un truco, GENI espera un momento antes de caminar"]},
 {id:"tq5",grp:"TM",tricks:"tg",title:"Amarilla y azul",rows:["R.Y.#","##.A#","###.E"],sol:"d:d r:r",tr:"t:du g:lr",play:"rr[du]dr[lr]dr",
  tip:["Dos trucos distintos","Cada color tiene su truco: no pueden tener las mismas flechas"]},
 {id:"tq6",grp:"TM",title:"Los tres colores",rows:["R.Y.A.","#....#","#.M..E"],sol:"d:d l:l r:r",tr:"t:du g:lr h:ud",play:"rr[du]rr[lr]dlld[ud]rrr",
  tip:["¡Los tres trucos!","Voltereta en la amarilla, giro en la azul y salto en la marrón"]},
 {id:"tq7",grp:"TM",title:"El pasillo de los trucos",rows:["R.Y.A.M.E"],sol:"r:r",tr:"t:du g:ud h:lr",play:"rr[du]rr[ud]rr[lr]rr",
  tip:["Elegí bien las flechas","Si un truco empieza con → , cada vez que camines a la derecha GENI va a esperar: mejor usá otras"]},
 {id:"tq8",grp:"TM",title:"Trucos con pocos toques",presses:16,rows:["R.Y..","...A.","M...E"],sol:"u:u d:d r:r",tr:"t:du g:lr h:ud",play:"dd[ud]urru[du]dr[lr]rd",
  tip:["Cada flecha cuenta","Las flechas de los trucos también se cuentan: elegí bien el camino"]}
].map(m=>evLevel(m,EV_GROUPS)));
/* desafíos de eventos (uno por parte; se agregan a CHALLENGES más abajo): el reloj corre también mientras se arman las teclas */
const EV_CHALLENGES=[
 {id:"xe1",part:9,cls:2,tools:"kpb",strict:true,evmax:6,title:"Desafío de eventos",t3:240,t2:420,levels:[
   {title:"Calentando teclas",rows:["E..##","##.##","##..R"],sol:"u:u l:l"},
   {title:"Pintando",rows:["R.X.##","###X##","###.XE"],sol:"d:d r:r s:p"},
   {title:"Pintar y bailar",rows:["R.V.#","###X#","E.V.#"],sol:"d:d l:l r:r s:p w:b"}]},
 {id:"xe2",part:10,cls:2,tools:"kpb",strict:true,evmax:6,title:"Desafío de llaves y portales",t3:270,t2:480,levels:[
   {title:"La primera puerta",rows:["...O#O.",".###k#.","...R.#K","##.#.#E",".#.#.#.",".#.#.#.",".....#."],sol:"u:u d:d l:l r:r"},
   {title:"El atajo",rows:[".#.E.K.",".#.###O",".#.#.k#",".#.#.##",".##..#O",".#.#.#.","R......"],sol:"u:u d:d l:l r:r"},
   {title:"Dos llaves",rows:[".#...#j.k",".###.###.","...#.#.#.",".#.#O#.#.",".....#O#.",".###.#J#.","E....#.KR"],sol:"u:u d:d l:l r:r"}]},
 {id:"xe3",part:11,cls:2,tools:"kpb",strict:true,evmax:6,title:"Desafío de energía",t3:360,t2:600,levels:[
   {title:"Cuidá los pasos",energy:11,rows:["k..K...","##R#.#.","B..#...","####B##","...#O#.",".#.###.","..E...O"],sol:"u:u d:d l:l r:r"},
   {title:"Tres baterías",energy:10,rows:[".#.#.E.",".#.#.#K","B#...#.",".#####.","O....#O","##.#.#B","k..R.B#"],sol:"u:u d:d l:l r:r"},
   {title:"El final",energy:14,rows:["...O.#B..","####K#R#.","B..#.....",".#.#.#B#.",".O#k.###.",".#####.#.",".E....#.."],sol:"u:u d:d l:l r:r"}]}];
/* Eventos de la edición chicos (6 a 8): la versión normal simplificada, sin combos. Los eventos se configuran en «Mi robot» como siempre, pero
   solo con las teclas ↑ ↓ ← →, Espacio, P y B, y cada acción va en un solo evento (ui.ts: KPICK, actTaken). En el nivel no hay bloques comunes
   ni «Ir»: las teclas mueven a GENI enseguida (G.simple). El robot arranca con 4 lugares (las flechas, con → armada de ejemplo) y al
   superar kv3 pasa directo a 6 (flechas + pintar + bailar). Una acción por tecla. La parte 11.5 (extra) da el robot secreto «Tecla bot» */
export const KIDS_EV={
 parts:[
  {id:9,title:"Mis teclas",sub:"flechas, pintar y bailar",c:"#8B5CF6",l:"#E9DEFF",after:[],kidsOnly:true,icon:"key"},
  {id:10,title:"Llaves y portales",sub:"abrí puertas y viajá por portales",c:"#06B6D4",l:"#CFF6FC",after:[9],kidsOnly:true,icon:"portal"},
  {id:11,title:"Energía",sub:"las baterías llenan a GENI",c:"#1EC48C",l:"#D2F6E8",after:[10],kidsOnly:true,icon:"bat"},
  {id:11.5,title:"Gran aventura",sub:"los más difíciles: ganá un robot secreto",c:"#6D28D9",l:"#EDE4FF",after:[11],kidsOnly:true,extra:true,icon:"star"}],
 groups:[
  {id:"KA",part:9,cls:2,tools:"k",evmax:4,title:"Mis flechas",sub:"armá las flechas que faltan",need:0,c:"#8B5CF6",l:"#E9DEFF"},
  {id:"KC",part:9,cls:2,tools:"kpb",strict:true,evmax:6,title:"Pintar y bailar",sub:"dos lugares nuevos: pintar y bailar",need:6,c:"#D946EF",l:"#F8DDFB"},
  {id:"KD",part:10,cls:2,tools:"kpb",strict:true,evmax:6,title:"Llaves y portales",sub:"la llave abre la puerta",need:0,c:"#06B6D4",l:"#CFF6FC"},
  {id:"KE",part:10,cls:2,tools:"kpb",strict:true,evmax:6,title:"Más puertas",sub:"mapas un poco más grandes",need:4,c:"#F5B800",l:"#FFF3C4"},
  {id:"KB",part:11,cls:2,tools:"kpb",strict:true,evmax:6,title:"Con energía",sub:"cada paso gasta un poquito",need:0,c:"#1EC48C",l:"#D2F6E8"},
  {id:"KF",part:11,cls:2,tools:"kpb",strict:true,evmax:6,title:"Aventuras",sub:"juntá las baterías en orden",need:4,c:"#E64C55",l:"#FFD9DB"},
  {id:"KG",part:11.5,cls:2,tools:"kpb",strict:true,evmax:6,title:"Todo junto",sub:"llaves, portales, colores y energía",need:0,c:"#6D28D9",l:"#EDE4FF"},
  {id:"KH",part:11.5,cls:2,tools:"kpb",strict:true,evmax:6,title:"Pocos toques",sub:"cada tecla que apretás se cuenta",need:6,c:"#C026D3",l:"#FAE8FF"}],
 missions:[
 {id:"kv1",grp:"KA",title:"La flecha de ejemplo",rows:["#####","R...E","#####"],sol:"r:r",
  tip:["Tu robot ya sabe ir a la derecha","Apretá la flecha → hasta llegar a la estrella"]},
 {id:"kv2",grp:"KA",title:"Ahora bajá",rows:["R..##","##.##","##..E"],sol:"r:r d:d",
  tip:["Armá tu flecha","Tocá «Mi robot» y agregá la flecha para bajar"]},
 {id:"kv14",grp:"KA",title:"Ida y vuelta",rows:["E...","###.","R..."],sol:"u:u l:l r:r",
  tip:["Más flechas","En «Mi robot» armá la de subir y la de ir a la izquierda"]},
 {id:"kv3",grp:"KA",title:"Las cuatro flechas",rows:["B.#E","#.#.","#R#.","#..."],sol:"u:u d:d l:l r:r",
  tip:["Cuatro flechas","Armá las que faltan · Primero la batería, después la estrella"]},
 {id:"kv6",grp:"KC",title:"Tecla para pintar",rows:["#####","RXXXE","#####"],sol:"r:r p:p",
  tip:["¡Tu robot tiene 6 lugares!","Armá la tecla P para pintar las rojas"]},
 {id:"kv7",grp:"KC",title:"Tecla para bailar",rows:["R.V.","###.","E.V."],sol:"r:r d:d l:l b:b",
  tip:["¡A bailar!","Armá la tecla B para bailar en las verdes"]},
 {id:"kv8",grp:"KC",title:"Pintar y bailar",rows:["RX.##","##V##","##.XE"],sol:"r:r d:d p:p b:b",
  tip:["Las dos juntas","P para pintar las rojas y B para bailar en las verdes"]},
 {id:"kv21",grp:"KC",title:"La gran fiesta",rows:["V.X.E",".###.","R.V.X"],sol:"u:u d:d l:l r:r p:p b:b"},
 {id:"kv10",grp:"KD",title:"Portal con tus teclas",rows:["R.##","#O##","####","O..E"],sol:"r:r d:d",
  tip:["¡Portales!","Entrás por uno y salís por el otro"]},
 {id:"kv11",grp:"KD",title:"La llave",rows:["R.k##","##.##","E.K.."],sol:"r:r d:d l:l",
  tip:["La llave abre la puerta","Pasá por la llave y la puerta se abre"]},
 {id:"kv12",grp:"KD",title:"Llave y batería",maxAct:45,rows:["Rk#B.","#.#.#","#...K","####.","##E.."],sol:"u:u d:d l:l r:r"},
 {id:"kv13",grp:"KE",title:"La gran aventura",maxAct:45,rows:["RXk###","##V###","O.B###","######","###OKE"],sol:"r:r d:d l:l p:p b:b",
  tip:["¡Todo junto!","Pintá, bailá, juntá la llave y cruzá el portal"]},
 {id:"kp1",grp:"KE",title:"Llaves y portales",rows:[".#R...O",".#####.","E....#.","##K###.","kO.#..."],sol:"u:u d:d l:l r:r"},
 {id:"kp3",grp:"KE",title:"Buscá la llave",rows:["R##....",".#.###.",".##k.#.",".#.#.#.","O..#O#E",".###K#.","#......"],sol:"u:u d:d l:l r:r"},
 {id:"kv4",grp:"KB",title:"GENI se cansa",energy:5,rows:["#######","R..B..E","#######"],sol:"r:r",
  tip:["¡La energía!","Cada paso gasta un poquito. La batería la llena"]},
 {id:"kv5",grp:"KB",title:"Buscá la batería",energy:11,maxAct:45,rows:["R....","##.#.","B..#.","##.#.","##..E"],sol:"u:u d:d l:l r:r",
  tip:["Primero la batería","Andá a buscarla antes de cansarte"]},
 {id:"ke1",grp:"KB",title:"Portal con energía",energy:16,rows:["BR...O.","##.###.",".#.#.B#",".#k#E#O","..#...K"],sol:"u:u d:d l:l r:r"},
 {id:"ke2",grp:"KF",title:"Llave con energía",energy:13,rows:["k.R....","####.#O","...#B#B","E#.####","...K..O"],sol:"u:u d:d l:l r:r"},
 {id:"ke3",grp:"KF",title:"Dos baterías",energy:13,rows:["k#O....",".#.#.#E",".#B#...","R###.##","..B#...",".#####.","K.O#..."],sol:"u:u d:d l:l r:r"},
 {id:"ke4",grp:"KF",title:"Tres baterías",energy:15,rows:["#B....O",".###K#.","...#E#k","O#.#.##","...#.B#",".#R###.","B......"],sol:"u:u d:d l:l r:r"},
 {id:"kp2",grp:"KG",title:"El otro lado",rows:["..#...O",".#k###K","E#..R..",".#####.","....O#."],sol:"u:u d:d l:l r:r",
  tip:["¡Niveles avanzados!","Si los superás todos, ganás un robot secreto"]},
 {id:"kp4",grp:"KG",title:"Dos llaves",rows:["....E.K","##.###.",".#.#k#.",".###J#O",".#...j#",".#R###.",".....O."],sol:"u:u d:d l:l r:r"},
 {id:"ka1",grp:"KG",title:"La llave de arriba",rows:["k#.E...",".###K##","..R#.O#","##.###O",".#.....",".#.#.#.","......."],sol:"u:u d:d l:l r:r"},
 {id:"ke5",grp:"KG",title:"Pintar sin cansarse",energy:15,rows:["k#....B","O#X####","...R...","B#####.","#..O#..","##.###.","EK....#"],sol:"u:u d:d l:l r:r p:p"},
 {id:"ke6",grp:"KG",title:"La gran aventura",energy:14,rows:["....#..",".#.###.",".O..B#.",".#####E",".RB#.K.",".#.#O#.",".k#..#B"],sol:"u:u d:d l:l r:r"},
 {id:"ka2",grp:"KH",title:"Ida y vuelta",presses:26,rows:[".#k..O...",".#######R","...#...#.",".#.#.###.","K#..O#.#.",".#####.##",".E......."],sol:"u:u d:d l:l r:r",
  tip:["¡Contá los toques!","Cada tecla que apretás se cuenta: si chocás, perdés un toque"]},
 {id:"ka3",grp:"KH",title:"Dos llaves",presses:29,rows:["...O.#.EJ","##K#.###.",".k..#....",".#######.","......##.",".###.#j#.","...R.#.O."],sol:"u:u d:d l:l r:r"},
 {id:"ka4",grp:"KH",title:"Llaves rojas",presses:31,rows:["K.Ok#....",".#####.#.",".#..##...",".#.#O#.#.","E#.#J#..j",".#.#.#.#.","...#.#..X",".###.###.","...#.X..R"],sol:"u:u d:d l:l r:r p:p"},
 {id:"ka5",grp:"KH",title:"Justito",energy:10,margin:1,presses:29,rows:["BR.#.E.","##.#.#.","K..#B..",".#k#O##","O.#....",".#####.","B#....."],sol:"u:u d:d l:l r:r",
  tip:["Energía y toques","Pocos pasos y pocos toques: planeá el camino antes de apretar"]},
 {id:"ka6",grp:"KH",title:"El castillo",presses:44,rows:[".#..Ok##...","E#.#.#B###.",".#.##j...O.",".#J###.###.",".#...#.....",".#.#.#####.","K#...#...#.",".###.#.###.",".....#....R"],sol:"u:u d:d l:l r:r",
  tip:["¡El último!","Dos llaves, un portal y una batería, con los toques justos"]}
 ],
 challenges:[
 {id:"xk1",part:9,cls:2,tools:"kpb",strict:true,evmax:6,title:"Desafío de teclas",t3:240,t2:420,levels:[
   {title:"El caminito",rows:["R..#","##.#","##.E"],sol:"d:d r:r"},
   {title:"Pintando",rows:["#####","RXXXE","#####"],sol:"r:r p:p"},
   {title:"Pintar y bailar",rows:["R.V.","###X","E.V."],sol:"d:d l:l r:r p:p b:b"}]},
 {id:"xk2",part:10,cls:2,tools:"kpb",strict:true,evmax:6,title:"Desafío de llaves y portales",t3:270,t2:480,levels:[
   {title:"La puerta",rows:["...E.","##.#.",".##OK","R#k##","...O."],sol:"u:u d:d l:l r:r"},
   {title:"El portal",rows:[".#.O...",".###.#E","O#.k##.",".#.#.#.",".KR#..."],sol:"u:u d:d l:l r:r"},
   {title:"Todo junto",rows:[".#E...O",".###.#.","..O.##.","K###k##","...R..."],sol:"u:u d:d l:l r:r"}]},
 {id:"xk3",part:11,cls:2,tools:"kpb",strict:true,evmax:6,title:"Desafío de energía",t3:360,t2:600,levels:[
   {title:"Cuidá la energía",energy:15,rows:[".E.B#..",".#.###O","...O##.","####B#.","k..R..K"],sol:"u:u d:d l:l r:r"},
   {title:"Dos baterías",energy:17,rows:["..O.#..","K#####.",".RB#..E",".#B#.#.",".k#O.#."],sol:"u:u d:d l:l r:r"},
   {title:"El final",energy:13,rows:[".#.....","E#####.","...#K.O",".#.#.##","...#..B","O#.#.#.",".B#k..R"],sol:"u:u d:d l:l r:r"}]}]};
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
CHALLENGES.push(...EV_CHALLENGES.map(evChallenge));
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
{ const pool=[...MISSIONS,...revKidsIds(REVIEW_NORMAL).map(kidsLevel).filter(Boolean)];
  PARTS.push(...REVIEW_PARTS.map(p=>({...p}))); GROUPS.push(...REVIEW_GROUPS.map(g=>({...g})));
  MISSIONS.push(...reviewLevels(pool,REVIEW_NORMAL[0],"TA",12),...reviewLevels(pool,REVIEW_NORMAL[1],"TB",13));
  PARTS.sort((a,b)=>a.id-b.id); GROUPS.sort(byPart); MISSIONS.sort(byPart); numberMissions(); setWorlds(NORMAL_WORLDS);
  PARTS.forEach(p=>{ NORMAL_COUNT[p.id]=MISSIONS.filter(m=>m.part===p.id).length; }); }
/* ===== Mundo de repaso (inicio) =====
   Pseudomundo «Repaso» (REP_WORLD, id 9): una franja debajo del carrusel, no un mundo más. Una parte por mundo, con niveles nuevos y
   sencillos para repasar, y el «Repaso experto» (extra, plegado en «Niveles avanzados»): mapas muy difíciles que mezclan todo
   (el color dice el camino, si adentro del si no, repetir adentro del si, baterías). review:true = todo abierto (groupState), sin
   desafío y no abre nada. Los niveles copian las reglas de su grupo (cls, tools, strict; con worlds: reveal, norep, conds).
   Ids: juego normal rs1–rs8 (Secuencia), ro1–ro5 y rf1–rf3 (Optimización), rc1–rc8 (Condicionales), rx1–rx6 (experto).
   Chicos: parte de los rs y ro, Portales kq1–kq6 (23, kidsOnly) y su experto kx1–kx4. Python: los mismos mapas en código (q + id) */
const REP_ICON={21:"seq",22:"repeat",23:"ifq",23.5:"key",24:"star"};
const repPart=(id,title,sub,c,l,more)=>({id,title,sub,c,l,after:[],review:true,icon:REP_ICON[id],...more});
export const REP_PARTS=[
 repPart(21,"Repaso de Secuencia","mover, juntar baterías, el pincel, pintar y bailar","#3B82F0","#DCE9FF"),
 repPart(22,"Repaso de Optimización","menos bloques: repetir y funciones","#FF9A2E","#FFE2C2"),
 repPart(23,"Repaso de Condicionales","si, si no y el si adentro del repetir","#0EA5A4","#CCF5F0"),
 repPart(23.5,"Repaso de Eventos","al apretar una tecla, GENI actúa","#8B5CF6","#E9DEFF"), /* solo en el juego normal (los eventos no están en chicos ni en Python) */
 repPart(24,"Repaso experto","muy difícil: el color dice el camino, todo junto","#E11D48","#FFE0E6",{extra:true})];
export const REP_GROUPS=[
 {id:"ZA",part:21,cls:1,tools:"",title:"Mover y juntar",sub:"el camino más corto, con baterías",need:0,c:"#3B82F0",l:"#DCE9FF"},
 {id:"ZB",part:21,cls:1,tools:"npb",strict:true,title:"Pincel, pintar y bailar",sub:"rojas: pintar · verdes: bailar",need:0,c:"#A35BD6",l:"#F0E1FF"},
 {id:"ZC",part:22,cls:2,tools:"rpb",strict:true,title:"Repetir",sub:"pocos bloques, muchos pasos",need:0,c:"#FF9A2E",l:"#FFE2C2"},
 {id:"ZD",part:22,cls:3,tools:"rpbf",strict:true,title:"Funciones",sub:"un grupo de pasos con nombre",need:0,c:"#5B6CF0",l:"#E3E6FF"},
 {id:"ZE",part:23,cls:2,norep:true,tools:"pbi",strict:true,title:"Si",sub:"¿roja, verde o nada?",need:0,c:"#6366F1",l:"#E0E1FF"},
 {id:"ZF",part:23,cls:2,norep:true,tools:"ptie",strict:true,conds:["x"],title:"Si no",sub:"si es roja, pintá; si no, voltereta",need:0,c:"#0EA5E9",l:"#D3F0FC"},
 {id:"ZG",part:23,cls:2,tools:"rpbtie",strict:true,title:"Si y repetir",sub:"la regla adentro del repetir",need:0,c:"#14B8A6",l:"#CCF5EF"},
 {id:"ZV",part:23.5,cls:2,tools:"kp",strict:true,ev:true,title:"Tus teclas",sub:"elegí la tecla de cada evento: con dos alcanza",need:0,c:"#8B5CF6",l:"#E9DEFF"},
 {id:"ZX",part:24,cls:2,tools:"rpbtie",strict:true,title:"Para expertos",sub:"cada color es una orden",need:0,c:"#E11D48",l:"#FFE0E6"}];
export const REP_MISSIONS=[
 /* 21: secuencia (cls 1: la solución es el camino más corto) */
 {id:"rs1",grp:"ZA",title:"Calentando",rows:["R..#.","##.#.","#...E"],sol:"r r d d r r"},
 {id:"rs2",grp:"ZA",title:"El rodeo",rows:["R.#...","#...#.","##.#.E","#....#"],sol:"r d r d d r r u r"},
 {id:"rs3",grp:"ZA",title:"La batería de arriba",rows:["..B#E","R.#..","#...#",".#..."],sol:"u r r l d d r r u r u"},
 {id:"rs4",grp:"ZA",title:"Dos baterías",rows:["B.#..E",".R#.#.","..#...","#...#B"],sol:"u l d d r d r r u r r d u u u",
  tip:["Dos baterías","Primero la de arriba a la izquierda, después la de abajo a la derecha: ¿por dónde se pasa?"]},
 {id:"rs5",grp:"ZB",title:"Pincel en las rojas",tools:"n",rows:["R.XX.","###X.","###.E"],sol:"r r n r d f d r",
  tip:["Usá y guardá el pincel","Sacá el pincel en la primera roja y guardalo antes de la celda blanca"]},
 {id:"rs6",grp:"ZB",title:"Dos tramos rojos",tools:"n",rows:["RXX.#","#.#X#","#..XE"],sol:"r n r f r d n d r"},
 {id:"rs7",grp:"ZB",title:"Rojas y verdes",tools:"pb",rows:["RX.#E","#.V.V","#X#.#"],sol:"r p d d p u r b r r b u"},
 {id:"rs8",grp:"ZB",title:"Fiesta con batería",tools:"pb",rows:["R.V#B","#X..X","##.#E"],sol:"r d p u r b d r r u d p d"},
 /* 22: repetir (cls 2) y funciones (cls 3: sin función no entra en el máximo) */
 {id:"ro1",grp:"ZC",title:"Escalera abajo",max:5,rows:["R.###","#..##","##..#","###.E"],sol:"3(r d) r"},
 {id:"ro2",grp:"ZC",title:"Fila roja",max:6,rows:["#######","RXXXXX.","######E"],sol:"5(r p) r d"},
 {id:"ro3",grp:"ZC",title:"Escalera de dos colores",max:9,rows:["RX####","#.V###","##.X##","###.V#","####.E"],sol:"2(r p d r b d) r",
  tip:["¿Qué se repite?","Mirá dos escalones juntos: uno rojo y uno verde"]},
 {id:"ro4",grp:"ZC",title:"Escalones largos",max:5,rows:["R.B####","##...##","####...","######E"],sol:"3(2(r) d)",
  tip:["Un repetir adentro de otro","Cada escalón: dos a la derecha y uno abajo"]},
 {id:"ro5",grp:"ZC",title:"Tres torres",max:8,rows:["#B#B#B#","#.#.#.#","R.....E"],sol:"3(r 2(u) 2(d) r)"},
 {id:"rf1",grp:"ZD",title:"Paso de baile",max:10,rows:["RXV#####","##.XV###","####.XVE"],sol:"A=(r p r b); 2(A d) A r",
  tip:["Una función que pinta y baila","Armá la función con derecha, pintar, derecha y bailar, y llamala"]},
 {id:"rf2",grp:"ZD",title:"Torres separadas",max:14,rows:["#B##B#B#","#.##.#.#","R......E"],sol:"A=(2(u) 2(d)); r A 3(r) A 2(r) A r",
  tip:["Las torres no están parejas","El repetir no alcanza: subir y bajar va en una función"]},
 {id:"rf3",grp:"ZD",title:"Fila, bajada y otra vez",max:9,rows:["RXXX#######","###.XXX####","######..XXX","##########E"],sol:"A=(3(r p) d); 2(A) r A"}];
/* 23 (Condicionales) y 24 (experto): el mismo programa tiene que ganar en todos los mapas. Los de 24 salen de la regla, celda por celda */
REP_MISSIONS.push(
 {id:"rc1",grp:"ZE",title:"La esquina roja",max:8,sol:"r r d ?x(p) d r",
  tip:["¿Es roja?","Mirá los dos mapas: la celda de la esquina a veces es roja. Un si y adentro, pintar"],
  worlds:[["R..#","##X#","##.E"],["R..#","##.#","##.E"]]},
 {id:"rc2",grp:"ZE",title:"¿Roja o verde?",max:10,sol:"r d ?x(p) ?v(b) r d r",
  worlds:[["R.##","#X.#","##.E"],["R.##","#V.#","##.E"]]},
 {id:"rc3",grp:"ZE",title:"Dos celdas cambian",max:15,sol:"r ?x(p) ?v(b) r r r ?x(p) ?v(b) r r",
  worlds:[["#######","RX..V.E","#######"],["#######","RV..X.E","#######"]]},
 {id:"rc4",grp:"ZF",title:"Roja o de color",max:10,sol:"r d d ?x(p) !(t) r r",
  tip:["Si… si no…","Si es roja, pintá; si no, ¡voltereta!"],
  worlds:[["R.##","#.##","#X.E"],["R.##","#.##","#Y.E"],["R.##","#.##","#M.E"]]},
 {id:"rc5",grp:"ZF",title:"Dos colores",max:14,sol:"r r ?x(p) !(t) r r ?x(p) !(t) r",
  worlds:[["######","R.X.YE","######"],["######","R.A.XE","######"],["######","R.M.AE","######"]]},
 {id:"rc6",grp:"ZG",title:"Pasillo de colores",max:7,sol:"7(r ?x(p) ?v(b))",
  worlds:[["########","R.X.V..E","########"],["########","R.V..X.E","########"]]},
 {id:"rc7",grp:"ZG",title:"La roja te baja",max:6,sol:"5(r ?x(p d))",
  tip:["La regla en cada paso","Avanzá · si es roja, pintá y bajá"],
  worlds:[["RX####","#...X#","####.E"],["R.X###","##..X#","####.E"]]},
 {id:"rc8",grp:"ZG",title:"Todo de colores",max:7,sol:"6(r ?x(p) !(t))",
  worlds:[["#######","RXYAMXE","#######"],["#######","RAXXYME","#######"],["#######","RMAXYAE","#######"]]},
 /* 23.5 eventos (como «Eventos libres»: el alumno elige las teclas). Todos se ganan con 1 o 2 eventos: los lugares con que arranca
    cualquier robot (EVR.cap0) y con una acción por evento, porque el repaso está abierto aunque no se haya jugado el mundo Eventos. goal = «al tocar» + cada evento y su acción */
 {id:"re1",grp:"ZV",title:"Una tecla",goal:3,max:5,evmax:1,maxAct:20,rows:["########","R......E","########"],sol:"r:r",
  tip:["Al apretar una tecla, GENI actúa","En «Mi robot» elegí una tecla y que el robot vaya a la derecha · Poné «escuchar eventos» debajo de «al tocar», tocá Ir y apretá tu tecla"],
  ktip:["Al apretar una tecla, GENI actúa","En «Mi robot» elegí una tecla y que el robot vaya a la derecha · Después apretá tu tecla"]},
 {id:"re2",grp:"ZV",title:"Escalera con teclas",goal:5,max:7,evmax:2,maxAct:24,rows:["#####E","####..","###..#","##..##","#..###","R.####"],sol:"r:r u:u",
  tip:["Dos teclas","Una para ir a la derecha y otra para subir: apretalas una detrás de la otra"]},
 {id:"re3",grp:"ZV",title:"La batería del camino",goal:5,max:7,evmax:2,maxAct:24,rows:["R.##","#.##","#B..","##.#","##..","###E"],sol:"r:r d:d"},
 {id:"re4",grp:"ZV",title:"Pintá con tu tecla",goal:5,max:7,evmax:2,maxAct:24,rows:["#######","RX.XX.E","#######"],sol:"r:r s:p",
  tip:["Una tecla para pintar","Una tecla para avanzar y otra para pintar · Pintá solo las rojas"]},
 {id:"re5",grp:"ZV",title:"Rojas para abajo",goal:5,max:7,evmax:2,maxAct:24,rows:["R#","X#",".#","X#","X#","E#"],sol:"d:d s:p"},
 {id:"re6",grp:"ZV",title:"Dos baterías",goal:5,max:7,evmax:2,maxAct:24,rows:["R.B####","##.####","##...##","####B..","######E"],sol:"r:r d:d",
  tip:["Pensá antes de apretar","Con dos teclas alcanza: ¿cuántas veces cada una para juntar las dos baterías?"]},
 {id:"rx1",grp:"ZX",title:"Cada color, una orden",max:13,sol:"r 9(?x(p d) !(?v(b u) !(t r)))",
  tip:["Cada color es una orden","Roja: pintá y bajá · verde: bailá y subí · si no (amarilla, azul, marrón): voltereta y derecha"],
  worlds:[["######","######","RAX###","##X##E","##X#YV","##YAV#"],["#AAX##","#V#MX#","RV##MX","#####E","######","######"],["######","##MX##","RMVMX#","####XE","####MV","######"]]},
 {id:"rx2",grp:"ZX",title:"Baterías en la montaña",max:9,sol:"8(r ?x(p d) ?v(b u))",
  tip:["Roja: bajá · verde: subí","Avanzá y mirá el color: las baterías se juntan solas por el camino"],
  worlds:[["########E","#######BV","######.V#","##..B.V##","#.V######","RV#######"],["#######BE","######BV#","#####.V##","##.X.V###","#.VV#####","RV#######"],["########E","######B.V","####.XV##","##B.VV###","#.V######","RV#######"]]},
 {id:"rx3",grp:"ZX",title:"Saltos dobles",max:11,sol:"6(r ?x(p 2(d)) ?v(b 2(u)))",
  tip:["Un repetir adentro del si","Roja: pintá y bajá dos · verde: bailá y subí dos"],
  worlds:[["RX#####","#.#####","#..X..E","###.###","###V###"],["RX#..X#","#.#.#.#","#.XV#.E","##.####","##V####"],["R..X..X","###..#.","###.V#E","#######","#######"]]},
 {id:"rx4",grp:"ZX",title:"La verde te frena",max:11,sol:"8(r ?v(b) !(?x(p d) !(u)))",
  tip:["Al revés","Avanzá · verde: bailá y quedate · si no: roja, pintá y bajá; blanca, subí"],
  worlds:[["RX#######","#.X######","##.X.VVX#","###..##.X","########E","#########"],["RX#######","#.VVX####","####.X###","#####.VVX","########E","#########"],["RX#######","#.X######","##.X#####","###.VX###","#####.VXE","#######.."]]},
 {id:"rx5",grp:"ZX",title:"Serpiente de colores",max:16,sol:"2(3(r ?x(p) !(t)) d 3(l ?x(p) !(t)) d)",
  tip:["Un repetir adentro de otro","Ida y vuelta dos veces · en cada celda: si es roja, pintá; si no, voltereta"],
  worlds:[["RXYA","MXA.",".YXX","AMX.","E###"],["RYXM","XAX.",".XMY","XYA.","E###"],["RAAX","YMX.",".XYM","MXX.","E###"]]},
 {id:"rx6",grp:"ZX",title:"El gran final",max:12,sol:"3(3(r ?x(p d) !(?v(b u))) d)",
  tip:["El último","Tres veces: tres pasos con la regla (roja: bajá · si no, verde: subí) y después bajá"],
  worlds:[["RX########","#...######","###.X..BX#","####.V.V.X","#########.","#########E"],["R.X#######","##.B.X####","###.V.X###","######..X#","######.V..","#########E"],["RB.X######","###..X####","###.V.X###","######..X#","######.V..","#########E"]]});
/* copia un nivel de repaso con las reglas de su grupo (los de worlds, como los de Condicionales) */
function repLevel(m,groups){ const g=groups.find(x=>x.id===m.grp), q={...m,cls:m.cls??g.cls,part:g.part,tools:m.tools??g.tools,strict:m.strict??!!g.strict,adv:false};
  if(g.ev) Object.assign(q,{ev:true,free:true}); /* eventos: teclas libres */
  if(m.worlds) Object.assign(q,{rows:m.worlds[0],reveal:true,norep:m.norep??!!g.norep,conds:m.conds??g.conds}); return q; }
/* pone las partes, grupos y niveles de repaso de una edición */
function addRepaso(parts,groups,missions){ PARTS.push(...parts.map(p=>({...p}))); GROUPS.push(...groups.map(g=>({...g}))); MISSIONS.push(...missions.map(m=>repLevel(m,groups))); }
addRepaso(REP_PARTS,REP_GROUPS,REP_MISSIONS);
PARTS.sort((a,b)=>a.id-b.id); GROUPS.sort(byPart); MISSIONS.sort(byPart); numberMissions(); setWorlds(NORMAL_WORLDS);
PARTS.forEach(p=>{ NORMAL_COUNT[p.id]=MISSIONS.filter(m=>m.part===p.id).length; });
/* chicos: menos niveles (la regla de cantidad), sin funciones ni condicionales. Su parte 23 es Portales (kidsOnly) y su experto, portales,
   llaves y repetir */
const REP_KIDS={
 parts:[repPart(21,"Repaso de Secuencia","mover, juntar baterías, pintar y bailar","#3B82F0","#DCE9FF"),
  repPart(22,"Repaso de Repetir","pocos bloques, muchos pasos","#FF9A2E","#FFE2C2"),
  repPart(23,"Repaso de Portales","portales, llaves y puertas","#06B6D4","#CFF6FC",{kidsOnly:true,icon:"portal"}),
  repPart(23.5,"Repaso de Eventos","apretá una tecla y GENI se mueve","#8B5CF6","#E9DEFF"), /* los mismos del juego normal, uno menos */
  repPart(24,"Repaso experto","muy difícil: portales, llaves y repetir","#E11D48","#FFE0E6",{extra:true})],
 groups:[...REP_GROUPS.filter(g=>["ZA","ZB","ZC","ZV"].includes(g.id)),
  {id:"ZK",part:23,cls:1,tools:"",title:"Portales y llaves",sub:"el portal te lleva al otro · la llave abre su puerta",need:0,c:"#06B6D4",l:"#CFF6FC"},
  {id:"ZY",part:24,cls:2,tools:"rpb",strict:true,title:"Para expertos",sub:"portales, llaves y repetir",need:0,c:"#E11D48",l:"#FFE0E6"}],
 missions:[...["rs1","rs2","rs3","rs5","rs7","rs8","ro1","ro2","ro3","ro4","ro5","re1","re2","re3","re4","re5"].map(id=>REP_MISSIONS.find(m=>m.id===id)),
  {id:"kq1",grp:"ZK",title:"Un portal",rows:["R.O#","####","#O.#","##.E"],sol:"r r r d r",
   tip:["El portal","Pisá el portal azul: GENI sale por el otro"]},
  {id:"kq2",grp:"ZK",title:"Dos portales",rows:["R.#U.","O.#.#","###.E","U.O##"],sol:"d l l d d r"},
  {id:"kq3",grp:"ZK",title:"La llave",rows:["R.#k","#...","#K##","#.E#"],sol:"r d r r u d l l d d r",
   tip:["Primero la llave","Sin la llave dorada, la puerta es una pared"]},
  {id:"kq4",grp:"ZK",title:"Dos llaves",rows:["Rk#.E","#K#J#","#..j#"],sol:"r d d r r u u r"},
  {id:"kq5",grp:"ZK",title:"Portal y llave",rows:["R.O#E","##.#K","k..#.","##O.."],sol:"r r u l l r r u u r r u u u"},
  {id:"kq6",grp:"ZK",title:"Batería, llave y portal",rows:["R###O","k###.",".BO#K","####E"],sol:"d d r r d d d"},
  {id:"kx1",grp:"ZY",title:"Escalera con portal",max:4,rows:["R.##O.#","#..##..","##O###E"],sol:"4(r d)",
   tip:["¡Usá repetir!","La escalera sigue del otro lado del portal"]},
  {id:"kx2",grp:"ZY",title:"Ida y vuelta con llave",max:11,rows:["RXXXk","####.","EXXXK"],sol:"3(r p) r 2(d) 3(l p) l"},
  {id:"kx3",grp:"ZY",title:"Escalera, portal y puerta",max:6,rows:["R.####","#..###","##..##","###U##","Uj.J.E"],sol:"3(r d) 5(r)"},
  {id:"kx4",grp:"ZY",title:"El gran final",max:8,rows:["RXVXVO","######","OkB.KE"],sol:"2(r p r b) 6(r)",
   tip:["Todo junto","Pintá, bailá, cruzá el portal, juntá la llave y la batería y abrí la puerta"]}]};
/* ===== Mundo de repaso (fin) ===== */
/* mundos de chicos: el 3 es Portales (no tienen condicionales); Eventos tiene sus propias partes (KIDS_EV) */
export const KIDS_WORLDS=[
 {id:1,theme:"seq",title:"Secuencia",sub:"el robot sigue tus órdenes, paso a paso",c:"#3B82F0",l:"#DCE9FF",parts:[1,2,3]},
 {id:2,theme:"opt",title:"Optimización",sub:"menos bloques con repetir",c:"#FF9A2E",l:"#FFE2C2",parts:[4]},
 {id:3,theme:"portal",title:"Portales",sub:"portales, llaves y puertas",c:"#06B6D4",l:"#CFF6FC",parts:[5,6,6.5]},
 {id:4,theme:"ev",title:"Eventos",sub:"el robot reacciona a las teclas",c:"#8B5CF6",l:"#E9DEFF",parts:[9,10,11,11.5]},
 {id:5,theme:"studio",title:"Tu mundo",sub:"creá tus propios niveles",c:"#C026D3",l:"#FAE8FF",parts:[12,13,14],lock:true},
 {...REP_WORLD,parts:[21,22,23,23.5,24]}];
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
  /* Eventos: sus propias partes 9, 10 y 11 (las del juego normal ya salieron arriba) sus desafíos y su robot: 4 lugares, después 5 y 6, 1 acción */
  PARTS.push(...KIDS_EV.parts); GROUPS.push(...KIDS_EV.groups); MISSIONS.push(...KIDS_EV.missions.map(m=>evLevel(m,KIDS_EV.groups)));
  KIDS_EV.challenges.forEach(ch=>{ evChallenge(ch).levels.forEach((m,j)=>Object.assign(m,{id:ch.id+"-"+(j+1),num:j+1,cls:ch.cls,part:ch.part,tools:ch.tools,strict:!!ch.strict,ch:ch.id})); CHALLENGES.push(ch); });
  Object.assign(EVR,{cap0:4,max:6,cap:[["kv3",6]],acts:[]}); /* de 4 lugares (las flechas) a 6 directo (pintar y bailar) */
  /* repasos de «Tu mundo»: 5 niveles por parte (menos que en el juego normal) */
  PARTS.push(...REVIEW_PARTS.map(p=>({...p}))); GROUPS.push(...REVIEW_GROUPS.map(g=>({...g})));
  MISSIONS.push(...reviewLevels(MISSIONS.slice(),REVIEW_KIDS[0],"TA",12),...reviewLevels(MISSIONS.slice(),REVIEW_KIDS[1],"TB",13));
  GROUPS.forEach(g=>{ if(g.id in KIDS.need) g.need=KIDS.need[g.id]; });
  CHALLENGES.forEach(c=>{ c.t3+=KIDS.extra; c.t2+=KIDS.extra; });
  addRepaso(REP_KIDS.parts,REP_KIDS.groups,REP_KIDS.missions); /* mundo de repaso */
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
   - Mundo Funciones (bloqueado para alumnos, abierto con ?profe), simple y con patrones que se repiten: pocas funciones
     (escalon = derecha + arriba, pinta = derecha + pintar, baila = derecha + bailar) que vuelven nivel tras nivel, así se guardan
     en la «caja de funciones» (SAVE.toolbox, ui.ts) y se vuelven a usar. Sin variables, parámetros ni while.
   - Parte 5 «Funciones»: con bloques (con el espejo: def); al final una función que llama a otra (subida usa escalon, fila usa pinta).
   - Parte 6 «Portales y llaves» (bloques: pk1–pk3, pk10–pk13, desafío xpk) y parte 7 «Portales y llaves en código» (pk4–pk9, desafío xp1).
   - Parte 6.5 «Funciones con repetir» (extra): funciones con repetir adentro, llamadas desde un repetir, y que llaman a otras (fa1–fa8).
   - Parte 6.7 «Recursión» (extra): una función que se llama a sí misma hasta la estrella (req "rec", fr1–fr6).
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
/* pdef(nombre, ...líneas): un def con esas líneas · pprog(...defs): los def separados por una línea vacía y main() al final */
const pdef=(name,...L)=>`def ${name}():\n`+L.map(l=>"    "+l+"\n").join("");
const pprog=(...D)=>D.join("\n")+"\nmain()\n";
export const PY_PARTS=[
 {id:1,title:"Secuencia",sub:"mover, pintar y bailar: mirá cómo queda el código",c:"#3776AB",l:"#DCE9F7",after:[],py:true},
 {id:1.5,title:"Repetir",sub:"el bloque repetir se escribe repetir(n):",c:"#FF9A2E",l:"#FFE2C2",after:[1],py:true},
 {id:1.7,title:"Repetir avanzado",sub:"más difícil: colores, baterías y un repetir adentro de otro",c:"#F97316",l:"#FFE4CC",after:[1.5],extra:true,py:true},
 {id:2,title:"Armá el código",sub:"secuencia, repetir, pintar y bailar: ahora armás el código vos",c:"#A35BD6",l:"#F0E1FF",after:[1.5],py:true,pick:"only"},
 {id:2.5,title:"Escribí el código",sub:"repetir, colores y un repetir adentro de otro: todo escrito por vos",c:"#0F766E",l:"#CCF2EC",after:[2],py:true,pick:"write"},
 {id:2.7,title:"Código experto",sub:"muy difícil: encontrá el patrón y escribilo con pocas líneas",c:"#B91C1C",l:"#FFD9D9",after:[2.5],extra:true,py:true,pick:"write"},
 {id:5,title:"Funciones",sub:"armá funciones con bloques y guardalas en tu caja",c:"#5B6CF0",l:"#E3E6FF",after:[],py:true},
 {id:6,title:"Portales y llaves",sub:"tus funciones en mapas con portales y llaves: con bloques",c:"#06B6D4",l:"#CFF6FC",after:[5],py:true},
 {id:6.5,title:"Funciones con repetir",sub:"más difícil: un repetir adentro de la función y funciones que llaman a otras",c:"#0F766E",l:"#CCF2EC",after:[7],extra:true,py:true},
 {id:6.7,title:"Recursión",sub:"una función que se llama a sí misma hasta llegar a la estrella",c:"#7C3AED",l:"#EDE4FF",after:[6.5],extra:true,py:true},
 {id:7,title:"Portales y llaves en código",sub:"las mismas funciones, portales y llaves, escritos en Python",c:"#C026D3",l:"#FAE1FD",after:[6],py:true}];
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
 {id:"PI",part:5,blocks:true,cls:3,tools:"f",title:"Primeras funciones",sub:"escalon: derecha y arriba",need:0,c:"#5B6CF0",l:"#E3E6FF"},
 {id:"PK",part:5,blocks:true,cls:3,tools:"pbf",strict:true,title:"Funciones y colores",sub:"pinta y baila",need:4,c:"#8B6CF0",l:"#E6DFFF"},
 {id:"PM",part:5,blocks:true,cls:3,tools:"pbf",strict:true,title:"Una llama a otra",sub:"funciones que usan las de tu caja",need:8,c:"#C026D3",l:"#FAE1FD"},
 {id:"PG",part:6,blocks:true,cls:3,tools:"pbf",strict:true,title:"Portales y llaves",sub:"pisás un portal y salís por el otro · la llave abre la puerta",need:0,c:"#06B6D4",l:"#CFF6FC"},
 {id:"PV",part:6,blocks:true,cls:3,tools:"pbf",strict:true,title:"Ir a buscar la llave",sub:"pinta y baila entre portales y puertas",need:4,c:"#F5B800",l:"#FFF3C4"},
 {id:"PW",part:6,blocks:true,cls:3,tools:"pbf",strict:true,title:"Una llama a otra",sub:"subida y fila de un portal al otro",need:8,c:"#C026D3",l:"#FAE1FD"},
 {id:"PB",part:7,tools:"rf",title:"Completá y llamá",sub:"escalon() salta de un portal al otro",need:0,c:"#3776AB",l:"#DCE9F7"},
 {id:"PC",part:7,tools:"rfpb",strict:true,title:"La llave del otro lado",sub:"pinta() y baila() escritas por vos (o de tu caja)",need:4,c:"#F5B800",l:"#FFF3C4"},
 {id:"PD",part:7,tools:"rfpb",strict:true,title:"Una llama a otra",sub:"subida() y fila() entre portales y puertas",need:8,c:"#C99400",l:"#FFF4C7"},
 {id:"FA",part:6.5,tools:"rfpb",strict:true,title:"El repetir adentro",sub:"una función con repetir, llamada desde un repetir",need:0,c:"#0F766E",l:"#CCF2EC"},
 {id:"FB",part:6.5,tools:"rfpb",strict:true,title:"Para pensar",sub:"varias funciones que se llaman entre ellas",need:6,c:"#B91C1C",l:"#FFD9D9"},
 {id:"FR",part:6.7,tools:"rfpb",strict:true,title:"Se llama a sí misma",sub:"la función se repite sola hasta la estrella",need:0,c:"#7C3AED",l:"#EDE4FF"},
 {id:"FS",part:6.7,tools:"rfpb",strict:true,title:"Recursión con todo",sub:"repetir y otras funciones adentro de la recursión",need:4,c:"#C026D3",l:"#FAE1FD"}];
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
 /* Parte 5: funciones con bloques. Pocas funciones que se repiten (escalon, pinta, baila): se guardan en la caja y se vuelven a usar */
 {id:"pf1",grp:"PI",title:"Llamá a la función",max:7,pre:{A:"r u"},names:{A:"escalon"},lock:["A"],rows:["####E","###..","##..#","#..##","R.###"],sol:"A=(r u); A A A A",
  tip:["¡Llamá a la función para ahorrar bloques!","La función ya sube un escalón · Mirá abajo: se crea con def y se llama con su nombre y ()"]},
 {id:"py1",grp:"PI",title:"Tu primera función",max:8,rows:["#####E","####..","###..#","##..##","#..###","R.####"],sol:"A=(r u); A A A A A",
  tip:["Armá tu función","Agregá una función, ponele escalon (derecha y arriba) y tocá «Guardar en mi caja»: la vas a volver a usar"]},
 {id:"pf2",grp:"PI",title:"Escalera con pasillo",max:9,rows:["#####.E","####..#","###..##","R...###"],sol:"A=(r u); r r A A A r",
  tip:["¡Otra vez escalones!","¿Ya tenés escalon en tu caja? Agregar función → Usar: no hace falta armarla de nuevo"]},
 {id:"pa7",grp:"PK",title:"La función que pinta",max:9,rows:["#######","RXXXXXE","#######"],sol:"A=(r p); A A A A A r",
  tip:["La función que pinta","Armá pinta (derecha y pintar) y guardala en tu caja"]},
 {id:"pf3",grp:"PK",title:"La función que baila",max:9,rows:["#######","RVVVVVE","#######"],sol:"A=(r b); A A A A A r",
  tip:["La función que baila","Igual que pinta, pero bailando: armá baila y guardala en tu caja"]},
 {id:"pf4",grp:"PK",title:"Pintar y bailar",max:12,fns:2,rows:["########","RXVXVXVE","########"],sol:"A=(r p); B=(r b); A B A B A B r",
  tip:["Dos funciones de tu caja","Este nivel deja 2 funciones: usá pinta y baila"]},
 {id:"pf6",grp:"PM",title:"Una llama a otra",max:10,fns:2,rows:["########E","#######..","######..#","###....##","##..#####","#..######","R.#######"],sol:"A=(r u); B=(A A A); B r r B",
  tip:["Una función puede llamar a otra","Usá escalon de tu caja y armá subida: escalon tres veces"]},
 {id:"pf7",grp:"PM",title:"Filas rojas",max:11,fns:2,rows:["RXXX###","###.###","###.XXX","######E"],sol:"A=(r p); B=(A A A); B d d B d",
  tip:["Una fila es pinta tres veces","Usá pinta de tu caja y armá fila, que la llama"]},
 /* Parte 6 «Portales y llaves»: las funciones de la parte 5 (escalon, pinta, baila, subida, fila) en mapas con portales (O, U: pisás uno y
    salís por el otro) y llaves (k, j: se agarran al pasar y abren su puerta K, J). Parte 6 con bloques (PG, PV, PW) y parte 7 escritas (pk4–pk9).
    Los py2–py8 de antes (los mapas de la parte 5, escritos) se sacaron */
 {id:"pk1",grp:"PG",title:"El portal",max:11,rows:["###O#####E","##..####..","#..####..#","R.##O...##"],sol:"A=(r u); A A A r r A A A",
  tip:["¡Portales!","Pisá el portal azul y salís por el otro · escalon ya está en tu caja: Agregar función → Usar"]},
 {id:"pk2",grp:"PG",title:"Del otro lado",max:11,rows:["RXXXO","#####","OXXXE"],sol:"A=(r p); A A A r A A A r",
  tip:["La fila sigue del otro lado","pinta (derecha y pintar) sirve antes y después del portal"]},
 {id:"pk3",grp:"PG",title:"La llave",max:10,rows:["###kO###E","##..###..","#..###..#","R.###OK##"],sol:"A=(r u); A A A r A A A",
  tip:["La llave abre la puerta","Arriba de la escalera está la llave: GENI la agarra al pasar · Sin llave, la puerta es una pared"]},
 {id:"pk10",grp:"PV",title:"La llave rosa",max:12,rows:["RVVjVU","######","UJVVE#"],sol:"A=(r b); A A r A r r A A r",
  tip:["La llave rosa abre la puerta rosa","Usá baila de tu caja · Donde no hay verde, un paso suelto"]},
 {id:"pk11",grp:"PV",title:"Ida y vuelta",max:14,rows:["RXXXOKXXXE","##########","####Ok####"],sol:"A=(r p); A A A r r l r A A A r",
  tip:["Ir a buscar la llave","El portal te lleva a la llave · Para volver, pisá otra vez el portal"]},
 {id:"pk12",grp:"PW",title:"Subida con llave",max:9,fns:2,rows:["###kO###E","##..###..","#..###..#","R.###OK##"],sol:"A=(r u); B=(A A A); B r B",
  tip:["Una función puede llamar a otra","Usá escalon de tu caja y armá subida: escalon tres veces"]},
 {id:"pk13",grp:"PW",title:"Tres filas",max:14,fns:2,rows:["RXXXkU","######","UXXXKO","######","OXXXE#"],sol:"A=(r p); B=(A A A); B r r B r r B r",
  tip:["Tres filas, tres zonas","Usá pinta de tu caja y armá fila, que la llama"]},
 {id:"pk4",grp:"PB",title:"Completá la función",goal:10,req:["def"],rows:["##O####","#..###E","R.###..","####..#","###O.##"],
  pre:pprog(pdef("escalon","derecha()","___"),pdef("main","escalon()","escalon()","___","escalon()","escalon()")),
  sol:pprog(pdef("escalon","derecha()","arriba()"),pdef("main","escalon()","escalon()","escalon()","escalon()","escalon()")),
  tip:["Ahora, portales y llaves en Python","Cambiá cada ___ por lo que falta · El portal no se escribe: GENI lo pisa y sale por el otro"]},
 {id:"pk5",grp:"PB",title:"Llamá a la función",goal:13,req:["def"],rows:["###O#####E","##..####..","#..####..#","R.##O...##"],
  pre:pprog(pdef("escalon","derecha()","arriba()"),pdef("main","...")),
  sol:pprog(pdef("escalon","derecha()","arriba()"),pdef("main","escalon()","escalon()","escalon()","derecha()","derecha()","escalon()","escalon()","escalon()")),
  tip:["El mapa del portal, escrito","escalon() ya está: adentro de main() llamala, una orden por línea"]},
 {id:"pk6",grp:"PC",title:"La llave del otro lado",goal:16,req:["def"],rows:["RXXXOKXXXE","##########","####Ok####"],pre:MAIN0,
  sol:pprog(pdef("pinta","derecha()","pintar()"),pdef("main","pinta()","pinta()","pinta()","derecha()","derecha()","izquierda()","derecha()","pinta()","pinta()","pinta()","derecha()")),
  tip:["Ir a buscar la llave","El portal te lleva a la llave · Para volver, pisá otra vez el portal · Usá pinta de tu caja (o escribila)"]},
 {id:"pk7",grp:"PC",title:"La llave rosa",goal:14,req:["def"],rows:["RVVjVU","######","UJVVE#"],pre:MAIN0,
  sol:pprog(pdef("baila","derecha()","bailar()"),pdef("main","baila()","baila()","derecha()","baila()","derecha()","derecha()","baila()","baila()","derecha()")),
  tip:["La llave rosa abre la puerta rosa","baila() de tu caja · Donde no hay verde, un paso suelto"]},
 {id:"pk8",grp:"PD",title:"Una llama a otra",goal:12,req:["def2"],rows:["###kO###E","##..###..","#..###..#","R.###OK##"],
  pre:pprog(pdef("escalon","derecha()","arriba()"),pdef("subida","escalon()","escalon()","___"),pdef("main","subida()","___","subida()")),
  sol:pprog(pdef("escalon","derecha()","arriba()"),pdef("subida","escalon()","escalon()","escalon()"),pdef("main","subida()","derecha()","subida()")),
  tip:["Una función puede llamar a otra","subida() usa a escalon(): por eso escalon() va más arriba · Es el mapa de la llave"]},
 {id:"pk9",grp:"PD",title:"Tres filas",goal:17,req:["def2"],rows:["RXXXkU","######","UXXXKO","######","OXXXE#"],pre:MAIN0,
  sol:pprog(pdef("pinta","derecha()","pintar()"),pdef("fila","pinta()","pinta()","pinta()"),pdef("main","fila()","derecha()","derecha()","fila()","derecha()","derecha()","fila()","derecha()")),
  tip:["Una llama a otra","pinta() (de tu caja), después fila() que la usa, al final main()"]},
 /* Parte 6.5 «Funciones con repetir» (extra, sin desafío): un repetir adentro de la función y la función llamada desde un repetir.
    Se escriben o se arman con «Elegir». Mapas sacados de la solución (solo el camino abierto) */
 {id:"fa1",grp:"FA",title:"El repetir adentro",goal:8,req:["def","for"],rows:["#########E","######....","###....###","R...######"],
  pre:pdef("tramo","repetir(___):","    derecha()","arriba()")+"\n"+pdef("main","repetir(___):","    tramo()")+"\nmain()\n",
  sol:pprog(pdef("tramo","repetir(3):","    derecha()","arriba()"),pdef("main","repetir(3):","    tramo()")),
  tip:["Un repetir adentro de la función","tramo() avanza 3 y sube 1 · Y main() repite tramo(): ¿cuántas veces?"]},
 {id:"fa2",grp:"FA",title:"Filas en escalera",goal:9,req:["def","for"],rows:["RXXXX########","####.XXXX####","########.XXXX","############E"],pre:MAIN0,
  sol:pprog(pdef("fila","repetir(4):","    derecha()","    pintar()"),pdef("main","repetir(3):","    fila()","    abajo()")),
  tip:["¿Qué es una fila?","Escribí fila() con un repetir adentro, y en main() repetí la fila y la bajada"]},
 {id:"fa3",grp:"FA",title:"Torres de baterías",goal:12,req:["def","for"],rows:["##B#B#B#","##.#.#.#","R......E"],pre:MAIN0,
  sol:pprog(pdef("torre","repetir(2):","    arriba()","repetir(2):","    abajo()"),pdef("main","repetir(3):","    derecha()","    derecha()","    torre()","derecha()"))},
 {id:"fa4",grp:"FA",title:"Escalera de colores",goal:11,req:["def","for"],rows:["RXX#####","##VXX###","####VXX#","######VE"],pre:MAIN0,
  sol:pprog(pdef("tramo","repetir(2):","    derecha()","    pintar()","abajo()","bailar()"),pdef("main","repetir(3):","    tramo()","derecha()"))},
 {id:"fa5",grp:"FB",title:"Una fila de pintas",goal:12,req:["def2","for"],rows:["RXXX#######","###.XXX####","######.XXX#","#########.E"],pre:MAIN0,
  sol:pprog(pdef("pinta","derecha()","pintar()"),pdef("fila","repetir(3):","    pinta()","abajo()"),pdef("main","repetir(3):","    fila()","derecha()")),
  tip:["Una llama a otra, con repetir","pinta() da un paso y pinta · fila() repite pinta() · main() repite fila()"]},
 {id:"fa6",grp:"FB",title:"La serpiente, con funciones",goal:15,req:["def","for"],rows:["RXXX","VVV.",".XXX","VVV.","E###"],pre:MAIN0,
  sol:pprog(pdef("ida","repetir(3):","    derecha()","    pintar()"),pdef("vuelta","repetir(3):","    izquierda()","    bailar()"),pdef("main","repetir(2):","    ida()","    abajo()","    vuelta()","    abajo()")),
  tip:["Ida y vuelta","Una función para ir y otra para volver · ¿qué repite main()?"]},
 {id:"fa7",grp:"FB",title:"Dos montañas",goal:17,req:["def2","for"],rows:["###V.#####V.###","##....###....##","#..##..#..##..#","R.####...####.E"],pre:MAIN0,
  sol:pprog(pdef("sube","repetir(3):","    derecha()","    arriba()"),pdef("baja","repetir(3):","    derecha()","    abajo()"),pdef("montana","sube()","bailar()","baja()"),pdef("main","repetir(2):","    montana()","    derecha()")),
  tip:["Una montaña es subir, bailar y bajar","Armá sube() y baja(), y montana() que las usa"]},
 {id:"fa8",grp:"FB",title:"El gran final",goal:16,req:["def2","for"],rows:["#########.E","######.XXV#","###.XXV####","RXXV#######"],pre:MAIN0,
  sol:pprog(pdef("pinta","derecha()","pintar()"),pdef("baila","derecha()","bailar()"),pdef("tramo","repetir(2):","    pinta()","baila()","arriba()"),pdef("main","repetir(3):","    tramo()","derecha()")),
  tip:["Sin ayuda","Buscá el tramo que se repite y armalo con funciones más chicas"]},
 /* Parte 6.7 «Recursión» (extra, sin desafío): una función que se llama a sí misma (req "rec"). No tiene fin: el programa termina
    cuando GENI llega a la estrella. Más de MAXACT acciones hacen explotar a GENI */
 {id:"fr1",grp:"FR",title:"Se llama a sí misma",goal:7,req:["rec"],rows:["#####E","####..","###..#","##..##","#..###","R.####"],
  pre:pdef("escalon","derecha()","arriba()","___")+"\n"+pdef("main","escalon()")+"\nmain()\n",
  sol:pprog(pdef("escalon","derecha()","arriba()","escalon()"),pdef("main","escalon()")),
  tip:["¡Una función que se llama a sí misma!","Al final de escalon(), llamá a escalon(): sube y sube hasta llegar a la estrella"]},
 {id:"fr2",grp:"FR",title:"El pasillo sin fin",goal:7,req:["rec"],rows:["RXXXXXXXE"],pre:MAIN0,
  sol:pprog(pdef("pinta","derecha()","pintar()","pinta()"),pdef("main","pinta()")),
  tip:["Sin repetir y sin contar","pinta() pinta una y se vuelve a llamar: no importa cuántas rojas haya"]},
 {id:"fr3",grp:"FR",title:"Recursión con repetir",goal:8,req:["rec","for"],rows:["R...#########","###....######","######....###","#########....","############E"],pre:MAIN0,
  sol:pprog(pdef("tramo","repetir(3):","    derecha()","abajo()","tramo()"),pdef("main","tramo()"))},
 {id:"fr4",grp:"FS",title:"Escalera de dos colores",goal:9,req:["rec"],rows:["####E","###VX","##VX#","#VX##","RX###"],pre:MAIN0,
  sol:pprog(pdef("paso","derecha()","pintar()","arriba()","bailar()","paso()"),pdef("main","paso()")),
  tip:["Pintar, subir y bailar","Escribí el paso una vez y que se llame a sí mismo"]},
 {id:"fr5",grp:"FS",title:"Filas sin fin",goal:11,req:["rec","def2","for"],rows:["RXXX######","###.XXX###","######.XXX","#########E"],pre:MAIN0,
  sol:pprog(pdef("pinta","derecha()","pintar()"),pdef("fila","repetir(3):","    pinta()","abajo()","fila()"),pdef("main","fila()")),
  tip:["La recursión llama a otra","fila() usa pinta() y después se llama a sí misma"]},
 {id:"fr6",grp:"FS",title:"La serpiente sin fin",goal:17,req:["rec","def2","for"],rows:["RXXX","VVV.",".XXX","###E"],pre:MAIN0,
  sol:pprog(pdef("ida","repetir(3):","    derecha()","    pintar()"),pdef("vuelta","repetir(3):","    izquierda()","    bailar()"),pdef("zigzag","ida()","abajo()","vuelta()","abajo()","zigzag()"),pdef("main","zigzag()")),
  tip:["El más difícil","ida() y vuelta() con repetir · zigzag() las usa y se llama a sí misma"]}];
/* desafíos: xpr (repetir) y xp0 (funciones) son de bloques, con el espejo; xpc (con selects) y xp1 son de código. Los ids no cambian aunque cambie la parte */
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
 {id:"xp0",part:5,blocks:true,cls:3,tools:"rpbf",strict:true,title:"Desafío de funciones",t3:150,t2:240,levels:[
   {title:"Escalera larga",max:9,rows:["######E","#####..","####..#","###..##","##..###","#..####","R.#####"],sol:"A=(r u); A A A A A A"},
   {title:"Pasillo rojo",max:8,rows:["######","RXXXXE","######"],sol:"A=(r p); A A A A r"},
   {title:"Escalera roja",max:9,rows:["####E","###X.","##X.#","#X.##","R.###"],sol:"A=(r u p); A A A r u"}]},
 {id:"xpk",part:6,blocks:true,cls:3,tools:"pbf",strict:true,title:"Desafío de portales y llaves",t3:150,t2:240,levels:[
   {title:"El portal naranja",max:8,rows:["##U#####","#..####E","R.####..","#####..#","####U.##"],sol:"A=(r u); A A A A A"},
   {title:"La puerta dorada",max:13,rows:["RXXXkO","######","OKXXXE"],sol:"A=(r p); A A A r r r A A A r"},
   {title:"Ida y vuelta",max:14,rows:["RVVVUJVVVE","##########","####jU####"],sol:"A=(r b); A A A r l r r A A A r"}]},
 {id:"xp1",part:7,tools:"rfpb",strict:true,title:"Desafío de portales y llaves en código",t3:300,t2:480,levels:[
   {title:"El portal naranja",rows:["##U#####","#..####E","R.####..","#####..#","####U.##"],pre:MAIN0,sol:pprog(pdef("escalon","derecha()","arriba()"),pdef("main","escalon()","escalon()","escalon()","escalon()","escalon()"))},
   {title:"La puerta dorada",rows:["RXXXkO","######","OKXXXE"],pre:MAIN0,sol:pprog(pdef("pinta","derecha()","pintar()"),pdef("main","pinta()","pinta()","pinta()","derecha()","derecha()","derecha()","pinta()","pinta()","pinta()","derecha()"))},
   {title:"Ida y vuelta",rows:["RVVVUJVVVE","##########","####jU####"],pre:MAIN0,sol:pprog(pdef("baila","derecha()","bailar()"),pdef("main","baila()","baila()","baila()","derecha()","izquierda()","derecha()","derecha()","baila()","baila()","baila()","derecha()"))}]}];
/* ===== Python: Condicionales (mundo 2) (inicio) =====
   El si en el código de Python va en español y muy simple: «si color == roja:» y «sino:» (sin comillas; if / else dan error).
   Sin «sino si»: el tercer camino es un si adentro del sino. Partes (los números son el orden del menú; Funciones pasó de 3–5.5 a 5–7.5):
   - 3 «Si» (bloques con el espejo): los niveles de «Si» y «Si avanzado» del juego de 9 a 12 (copias de CONDS, ids p + id: pci…, pcv…).
   - 3.5 «Si en código» (pick:"only", selects): mapas nuevos parecidos (psi1–psi8); repetir solo en los últimos de cada grupo. Desafío xpsi.
   - 3.7 «Colores con repetir» (extra, pick:"write"): los de «Colores con repetir» del juego de 9 a 12, escritos (pca…).
   - 4 «Sino» (bloques con el espejo): los de «Si no» del juego de 9 a 12 (pcm…).
   - 4.5 «Sino en código» (pick:"only"): mapas nuevos parecidos (psn1–psn6), sin repetir. Desafío xpsm.
   - 4.7 «El color dice el camino» (extra, pick:"write"): los del juego de 9 a 12, escritos (pcd…).
   Tools de código: c = si con color (y la lista «Colores»), e = sino, t = voltereta(). La sol de los niveles de código sale sola de la sol
   de bloques (pySol); goal = sus líneas; req = if (+ for y else si la solución los usa). Los mapas nuevos pasan worldsCheck en selfTest */
const PYC_COL={x:"roja",v:"verde"}, PYC_CMD={u:"arriba",d:"abajo",l:"izquierda",r:"derecha",p:"pintar",b:"bailar",t:"voltereta"};
function pySol(sol){ const s=sol.trim(); let i=0;
  const list=()=>{ const out=[]; for(;;){ while(s[i]===" ") i++; if(i>=s.length||s[i]===")") return out; const c=s[i];
    if(/\d/.test(c)){ let j=i; while(/\d/.test(s[j])) j++; const n=+s.slice(i,j); i=j+1; const body=list(); i++; out.push({k:"rep",n,body}); }
    else if(c==="?"){ const col=PYC_COL[s[i+1]]; i+=3; const body=list(); i++; out.push({k:"if",col,body}); }
    else if(c==="!"){ i+=2; const body=list(); i++; out[out.length-1].orelse=body; }
    else { out.push({k:"cmd",n:PYC_CMD[c]}); i++; } } };
  const L=[], emit=(list,ind)=>list.forEach(x=>{
    if(x.k==="cmd") L.push(`${ind}${x.n}()`);
    else if(x.k==="rep"){ L.push(`${ind}repetir(${x.n}):`); emit(x.body,ind+"    "); }
    else { L.push(`${ind}si color == ${x.col}:`); emit(x.body,ind+"    "); if(x.orelse){ L.push(`${ind}sino:`); emit(x.orelse,ind+"    "); } } });
  emit(list(),"    "); return {code:"def main():\n"+L.join("\n")+"\n\nmain()\n",lines:L.length+2}; }
const pyTools=t=>t.replace("i","c");
PY_PARTS.push(
 {id:3,title:"Si",sub:"si la celda es roja (o verde), hacé algo: con bloques",c:"#6366F1",l:"#E0E1FF",after:[],py:true},
 {id:3.5,title:"Si en código",sub:"si color == roja: armalo con los selects",c:"#14B8A6",l:"#CCF5EF",after:[3],py:true,pick:"only"},
 {id:3.7,title:"Colores con repetir",sub:"el si adentro del repetir, escrito por vos",c:"#FF9A2E",l:"#FFE2C2",after:[3.5],extra:true,py:true,pick:"write"},
 {id:4,title:"Sino",sub:"si es roja… sino… con bloques",c:"#0EA5E9",l:"#D3F0FC",after:[3.5],py:true},
 {id:4.5,title:"Sino en código",sub:"si color == roja: … sino: … con los selects",c:"#8B5CF6",l:"#E9DEFF",after:[4],py:true,pick:"only"},
 {id:4.7,title:"El color dice el camino",sub:"si y sino adentro del repetir, escrito por vos",c:"#E11D48",l:"#FFE0E6",after:[4.5],extra:true,py:true,pick:"write"});
/* grupos: los de bloques son los del juego de 9 a 12 (blocks:true, sus reglas: cls, norep, conds); los de código, su tool c en vez de i */
const pyGrp=(id,part,need,extra)=>({...GROUPS.find(g=>g.id===id),id:"Q"+id,part,need,...extra});
const pyCodeGrp=(id,part,need)=>{ const g=pyGrp(id,part,need); g.tools=pyTools(g.tools); delete g.cls; delete g.norep; delete g.conds; return g; };
PY_GROUPS.push(
 pyGrp("CA",3,0,{blocks:true}),pyGrp("CB",3,6,{blocks:true}),pyGrp("CV",3,8,{blocks:true}),pyGrp("CW",3,12,{blocks:true}),
 {id:"QSA",part:3.5,tools:"pc",strict:true,title:"Una celda",sub:"si color == roja: pintar()",need:0,c:"#14B8A6",l:"#CCF5EF"},
 {id:"QSB",part:3.5,tools:"pbc",strict:true,title:"Roja o verde",sub:"un si para cada color",need:6,c:"#0EA5A4",l:"#CCF5F0"},
 pyCodeGrp("CR",3.7,0),pyCodeGrp("CS",3.7,6),
 pyGrp("CN",4,0,{blocks:true}),pyGrp("CO",4,4,{blocks:true}),
 {id:"QSN",part:4.5,tools:"ptce",strict:true,title:"Una celda",sub:"si es roja, pintá; sino, voltereta",need:0,c:"#8B5CF6",l:"#E9DEFF"},
 {id:"QSO",part:4.5,tools:"ptce",strict:true,title:"Muchos colores",sub:"varias celdas: un si y un sino para cada una",need:4,c:"#6366F1",l:"#E0E1FF"},
 pyCodeGrp("DA",4.7,0),pyCodeGrp("DB",4.7,6),pyCodeGrp("DC",4.7,12));
/* carteles en Python (los del juego de bloques hablan de tocar el color del bloque si) */
const PYC_TIP={
 ca1:["El si adentro del repetir","Cada vuelta GENI avanza y mira la celda: los dos si van adentro del repetir"],
 cd11:["La regla en cada paso","Adentro del repetir: avanzá y, si es roja, pintá y bajá"],
 cd9:["Los dos colores","Avanzá · si es roja, pintá y bajá · si es verde, bailá y subí"],
 cd18:["El sino también mueve","Avanzá · si es roja, pintá y bajá · sino: subí"],
 cd16:["Un si adentro del sino","si roja: bajá · sino: (si verde: subí · sino: derecha). El si de adentro lleva más sangría"],
 cd19:["Al revés","Avanzá · si es roja, pintala y quedate en la fila · sino: bajá"],
 cd20:["El desafío final","Avanzá · si roja: bajá · sino: si verde, subí; sino, otra a la derecha"]};
const pyCond=sol=>{ const {code,lines}=pySol(sol), req=["if"]; if(/\d\(/.test(sol)) req.push("for"); if(sol.includes("!")) req.push("else"); return {code,lines,req}; };
/* nivel de código: worlds + la sol en notación de bloques (se pasa a Python con pySol) */
const pyCodeLevel=(m,pre)=>{ const {code,lines,req}=pyCond(m.sol); const q={...m,rows:m.worlds[0],sol:code,goal:lines,req,pre:pre||MAIN0}; return q; };
const CODE_PARTS=["CR","CS","DA","DB","DC"];
/* la parte 3 «Si» (bloques) no lleva todos: sin «Para abajo» (ci3, cv3), «¿Roja o verde?» (cv1, su cartel pasa a cv2) ni «Bajada de dos colores» (cv7) */
const PY_SKIP=["ci3","cv1","cv3","cv7"];
PY_MISSIONS.push(...CONDS.filter(m=>!PY_SKIP.includes(m.id)).map(m=>{
  if(!CODE_PARTS.includes(m.grp)){ const q={...m,id:"p"+m.id,grp:"Q"+m.grp}; delete q.num; delete q.part; delete q.cls; /* bloques: igual que en el juego de 9 a 12 */
    if(m.id==="cv2") q.tip=CONDS.find(x=>x.id==="cv1").tip; return q; }
  const q=pyCodeLevel({id:"p"+m.id,grp:"Q"+m.grp,title:m.title,reveal:true,worlds:m.worlds,sol:m.sol});
  if(PYC_TIP[m.id]) q.tip=PYC_TIP[m.id]; return q; }));
/* 3.5 y 4.5: mapas nuevos, parecidos a los de bloques. Repetir solo en el último de cada grupo de 3.5 (tools del nivel) */
const SI=(...L)=>pm(...L);
PY_MISSIONS.push(...[
 {id:"psi1",grp:"QSA",title:"Pintá si es roja",sol:"r r r ?x(p) r r",worlds:[["######","R..X.E","######"],["######","R....E","######"]],
  tip:["¿Es roja?","Mirá los dos mapas: a veces la celda es roja. En el ___ elegí pintar(): solo pasa si color == roja"]},
 {id:"psi2",grp:"QSA",title:"Subí y mirá",sol:"r r ?x(p) r u u",worlds:[["###E","###.","R.X."],["###E","###.","R..."]]},
 {id:"psi3",grp:"QSA",title:"La esquina",sol:"r r d ?x(p) d r",worlds:[["R..#","##X#","##.E"],["R..#","##.#","##.E"]]},
 {id:"psi4",grp:"QSA",title:"Bajada con repetir",tools:"rpc",sol:"5(d ?x(p))",worlds:[["R#","X#",".#",".#",".#","E#"],["R#",".#",".#","X#",".#","E#"]],
  tip:["El si adentro del repetir","Cada vuelta GENI baja y mira la celda: el si va adentro del repetir, con más sangría"]},
 {id:"psi5",grp:"QSB",title:"¿Roja o verde?",sol:"r r r ?x(p) ?v(b) r r",worlds:[["######","R..X.E","######"],["######","R..V.E","######"]],
  tip:["¿Roja o verde?","Un si para la roja (pintar()) y otro para la verde (bailar()). El color se elige en el select"]},
 {id:"psi6",grp:"QSB",title:"Bajada de color",sol:"r d d ?x(p) ?v(b) r r r d",worlds:[["R.###","#.###","#X...","####E"],["R.###","#.###","#V...","####E"]]},
 {id:"psi7",grp:"QSB",title:"Dos celdas",sol:"r ?x(p) ?v(b) r r r ?x(p) ?v(b) r",worlds:[["######","RX..VE","######"],["######","RV..XE","######"]],
  tip:["Dos celdas","Ahora cambian dos celdas: los dos si en cada una"]},
 {id:"psi8",grp:"QSB",title:"Pasillo con repetir",tools:"rpbc",sol:"6(r ?x(p) ?v(b))",worlds:[["#######","RX..V.E","#######"],["#######","R.V..XE","#######"]]},
 {id:"psn1",grp:"QSN",title:"Roja o no",sol:"r r r ?x(p) !(t) r r",worlds:[["######","R..X.E","######"],["######","R..Y.E","######"],["######","R..A.E","######"]],
  tip:["si… sino…","Si es roja, pintar(); sino (amarilla, azul, marrón…), voltereta(). El sino: va justo debajo del si, con la misma sangría"]},
 {id:"psn2",grp:"QSN",title:"Bajando",sol:"d r d ?x(p) !(t) d r",worlds:[["R##","..#","#X#","#.E"],["R##","..#","#M#","#.E"],["R##","..#","#A#","#.E"]],
  tip:["Un sino para todos","No hace falta un si por cada color: lo que no es rojo lo hace el sino"]},
 {id:"psn3",grp:"QSN",title:"Para arriba",sol:"r ?x(p) !(t) u u r",worlds:[["#.E","#.#","RX#"],["#.E","#.#","RY#"],["#.E","#.#","RM#"]]},
 {id:"psn4",grp:"QSO",title:"Dos celdas",sol:"r r ?x(p) !(t) r r ?x(p) !(t) r",worlds:[["######","R.X.YE","######"],["######","R.A.XE","######"],["######","R.M.AE","######"]]},
 {id:"psn5",grp:"QSO",title:"La esquina",sol:"r ?x(p) !(t) r d d ?x(p) !(t) r r",worlds:[["RX.##","##.##","##A.E"],["RY.##","##.##","##X.E"],["RM.##","##.##","##Y.E"]]},
 {id:"psn6",grp:"QSO",title:"Tres celdas",sol:"r ?x(p) !(t) r ?x(p) !(t) r ?x(p) !(t) r d",worlds:[["#####","RXYA.","####E"],["#####","RAXM.","####E"],["#####","RYMX.","####E"]]}
].map(m=>pyCodeLevel({...m,reveal:true},{
  psi1:SI("derecha()","derecha()","derecha()","si color == roja:","    ___","derecha()","derecha()"),
  psi5:SI("derecha()","derecha()","derecha()","si color == roja:","    pintar()","___","derecha()","derecha()"),
  psn1:SI("derecha()","derecha()","derecha()","si color == roja:","    pintar()","sino:","    ___","derecha()","derecha()")}[m.id])));
/* desafíos (solo en las partes de código con selects): mapas nuevos */
const pyChLevel=l=>{ const {code}=pySol(l.sol); return {...l,reveal:true,rows:l.worlds[0],sol:code,pre:MAIN0}; };
PY_CHALLENGES.push(
 {id:"xpsi",part:3.5,tools:"rpbc",strict:true,title:"Desafío del si",t3:240,t2:400,levels:[
   {title:"Pasillo rojo",sol:"5(r ?x(p))",worlds:[["######","R.X..E","######"],["######","R..X.E","######"]]},
   {title:"La escalera",sol:"r d ?x(p) ?v(b) r d r",worlds:[["R.##","#V.#","##.E"],["R.##","#X.#","##.E"]]},
   {title:"Dos colores",sol:"6(r ?x(p) ?v(b))",worlds:[["#######","R.XV..E","#######"],["#######","R.VX..E","#######"]]}].map(pyChLevel)},
 {id:"xpsm",part:4.5,tools:"ptce",strict:true,title:"Desafío del sino",t3:240,t2:400,levels:[
   {title:"Pasillo",sol:"r r ?x(p) !(t) r r",worlds:[["#####","R.X.E","#####"],["#####","R.M.E","#####"],["#####","R.A.E","#####"]]},
   {title:"Bajada",sol:"d d ?x(p) !(t) d",worlds:[["R##",".##","X##","E##"],["R##",".##","Y##","E##"],["R##",".##","A##","E##"]]},
   {title:"Esquina doble",sol:"r r ?x(p) !(t) d d ?x(p) !(t) d",worlds:[["R.Y","##.","##X","##E"],["R.X","##.","##A","##E"],["R.M","##.","##M","##E"]]}].map(pyChLevel)});
/* la configuración del profe guarda las partes ocultas por número: Funciones pasó de 3, 4, 5 y 5.5 a 5, 6, 7 y 7.5.
   Una lista vieja (sin la marca -2) se traduce una vez; la marca queda guardada al volver a guardar desde el panel */
export const PY_HIDDEN_V2=-2;
export function pyHiddenFix(list){ list=list||[]; if(list.includes(PY_HIDDEN_V2)) return list;
  const mv={3:5,4:6,5:7,5.5:7.5}; return [...list.map(n=>mv[n]??n),PY_HIDDEN_V2]; }
/* ===== Python: Condicionales (fin) ===== */
/* mundos de Python: Secuencia y Condicionales abiertos */
export const PY_WORLDS=[
 {id:1,theme:"seq",title:"Secuencia",sub:"secuencia y repetir: bloques y su código en Python",c:"#3776AB",l:"#DCE9F7",parts:[1,1.5,1.7,2,2.5,2.7]},
 {id:2,theme:"cond",title:"Condicionales",sub:"si color == roja: GENI mira la celda y decide",c:"#0EA5A4",l:"#CCF5F0",parts:[3,3.5,3.7,4,4.5,4.7]},
 {id:3,theme:"opt",title:"Funciones",sub:"def: guardá tus funciones en tu caja y volvé a usarlas",c:"#5B6CF0",l:"#E3E6FF",parts:[5,6,7,6.5,6.7],lock:true},
 {id:4,theme:"ev",title:"Eventos",sub:"el robot reacciona a las teclas",c:"#8B5CF6",l:"#E9DEFF",parts:[],lock:true},
 {id:5,theme:"studio",title:"Tu mundo",sub:"creá tus propios niveles",c:"#C026D3",l:"#FAE8FF",parts:[12,13,14],lock:true},
 {...REP_WORLD,parts:[21,22,24]}];
/* mundo de repaso en Python: los mapas del repaso del juego normal escritos en código (ids q + id). La sol sale de la de bloques (pySol);
   goal = sus líneas; req = for (for2 si hay un repetir adentro de otro), if y else según lo que use. Se escriben o se arman con «Elegir» */
const PY_REP={
 parts:[repPart(21,"Repaso de Secuencia","mover, pintar, bailar y repetir, en código","#3776AB","#DCE9F7"),
  repPart(22,"Repaso de Condicionales","si color == roja: y sino:, en código","#0EA5A4","#CCF5F0",{icon:"ifq"}),
  repPart(24,"Repaso experto","muy difícil: el color dice el camino, en código","#E11D48","#FFE0E6",{extra:true})],
 groups:[{id:"ZP",part:21,tools:"pb",strict:true,title:"Paso a paso",sub:"una orden por línea",need:0,c:"#3776AB",l:"#DCE9F7"},
  {id:"ZQ",part:21,tools:"rpb",strict:true,title:"Repetir",sub:"repetir(n): y lo de adentro con sangría",need:0,c:"#FF9A2E",l:"#FFE2C2"},
  {id:"ZR",part:22,tools:"pbc",strict:true,title:"Si",sub:"si color == roja:",need:0,c:"#6366F1",l:"#E0E1FF"},
  {id:"ZS",part:22,tools:"ptce",strict:true,title:"Sino",sub:"si es roja, pintar(); sino, voltereta()",need:0,c:"#0EA5E9",l:"#D3F0FC"},
  {id:"ZT",part:22,tools:"rpbtce",strict:true,title:"Si y repetir",sub:"la regla adentro del repetir",need:0,c:"#14B8A6",l:"#CCF5EF"},
  {id:"ZZ",part:24,tools:"rpbtce",strict:true,title:"Para expertos",sub:"cada color es una orden",need:0,c:"#E11D48",l:"#FFE0E6"}],
 from:{ZP:["rs1","rs2","rs3","rs7","rs8"],ZQ:["ro2","ro3","ro4"],ZR:["rc1","rc2","rc3"],ZS:["rc4","rc5"],ZT:["rc6","rc7","rc8"],ZZ:["rx1","rx2","rx3","rx4","rx5","rx6"]}};
function pyRepLevels(){ return Object.entries(PY_REP.from).flatMap(([grp,ids])=>ids.map(id=>{ const m=REP_MISSIONS.find(x=>x.id===id), g=PY_REP.groups.find(x=>x.id===grp);
  const {code,lines}=pySol(m.sol), req=[], st=[]; let deep=0; /* deep: cuántos repetir uno adentro de otro */
  for(let i=0;i<m.sol.length;i++){ const ch=m.sol[i]; if(ch==="("){ st.push(/\d/.test(m.sol[i-1])); deep=Math.max(deep,st.filter(Boolean).length); } else if(ch===")") st.pop(); }
  if(deep) req.push(deep>=2?"for2":"for"); if(m.sol.includes("?")) req.push("if"); if(m.sol.includes("!")) req.push("else");
  const q={id:"q"+id,grp,title:m.title,part:g.part,cls:4,py:true,tools:g.tools,strict:true,adv:false,rows:m.worlds?m.worlds[0]:m.rows,sol:code,goal:lines,req,pre:MAIN0};
  if(m.worlds) Object.assign(q,{worlds:m.worlds,reveal:true}); if(m.tip) q.tip=m.tip; return q; })); }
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
  { const pool=[...MISSIONS,...revKidsIds(REVIEW_PY).map(kidsLevel).filter(Boolean)];
    MISSIONS.push(...reviewLevels(pool,REVIEW_PY[0],"TA",12),...reviewLevels(pool,REVIEW_PY[1],"TB",13)); }
  /* mundo de repaso: los mapas del repaso de bloques, en código */
  PARTS.push(...PY_REP.parts.map(p=>({...p}))); GROUPS.push(...PY_REP.groups.map(g=>({...g}))); MISSIONS.push(...pyRepLevels());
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
  chicos:PARTS.filter(p=>p.studio||GROUPS.some(g=>g.part===p.id&&KIDS_GRPS.has(g.id))).map(partRow).concat(KIDS_PARTS.parts.map(partRow),KIDS_EV.parts.map(partRow),REVIEW_PARTS.map(partRow),REP_KIDS.parts.map(partRow)),
  python:[...PY_PARTS,...REVIEW_PARTS,STUDIO_PART,...PY_REP.parts].map(partRow)};
/* EDITION_WORLDS: los mundos de cada vista (con el de repaso) y sus partes, para el panel por mundo. lock = cómo viene en el código */
const worldRows=(list,parts)=>list.map(W=>({id:W.id,title:W.title,review:!!W.review,lock:!!W.lock,c:W.c,l:W.l,
  parts:(W.parts||[]).map(id=>parts.find(p=>p.id===id)).filter(Boolean)}));
export const EDITION_WORLDS={normal:worldRows(NORMAL_WORLDS,EDITION_PARTS.normal),chicos:worldRows(KIDS_WORLDS,EDITION_PARTS.chicos),python:worldRows(PY_WORLDS,EDITION_PARTS.python)};
/* configuración de una vista: {parts:[ids ocultos], worlds:{[id]:{on?, free?}}}. Un array viejo (solo partes ocultas) se lee como {parts:array, worlds:{}}.
   on: el profe habilitó (true) u ocultó (false) el mundo; sin on vale lo del código (!lock). free: «Sin progreso», todo el mundo abierto */
const isNum=n=>typeof n==="number"&&Number.isFinite(n);
export function normCfg(x){ const out={parts:[],worlds:{}};
  if(Array.isArray(x)){ out.parts=x.filter(isNum); return out; }
  if(!x||typeof x!=="object") return out;
  if(Array.isArray(x.parts)) out.parts=x.parts.filter(isNum);
  if(x.worlds&&typeof x.worlds==="object"&&!Array.isArray(x.worlds))
    for(const [k,v] of Object.entries(x.worlds)){ if(!/^\d{1,2}$/.test(k)||!v||typeof v!=="object") continue;
      const o={}; if(typeof v.on==="boolean") o.on=v.on; if(typeof v.free==="boolean") o.free=v.free; out.worlds[k]=o; }
  return out; }
/* aplica la parte de mundos a la edición activa (se puede volver a llamar: lock0 guarda cómo venía). Oculto = lock (candado «Próximamente»);
   free marca las partes del mundo (PARTS[].free) y groupState las abre todas, como las de repaso */
export function applyWorldCfg(worlds){ worlds=worlds||{};
  WORLDS.forEach(W=>{ if(!("lock0" in W)) W.lock0=!!W.lock; const c=worlds[W.id]||{};
    W.lock=typeof c.on==="boolean"?!c.on:W.lock0; W.free=!W.review&&c.free===true; });
  PARTS.forEach(p=>{ const W=WORLDS.find(x=>x.id===p.world); p.free=!!(W&&W.free); }); }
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
