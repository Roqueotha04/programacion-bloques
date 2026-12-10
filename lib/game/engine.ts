// @ts-nocheck
/* Código extraído del juego original. No reescribir en React. */
import { PARTS, GROUPS, MISSIONS, CHALLENGES, NORMAL_COUNT, ED, EVR, REVIEW_NORMAL, REVIEW_KIDS, REVIEW_PY } from "./data";
import { parsePy, pyWalk, pyLines, pyMissing } from "./python";

export function timeStars(ch,sec){ return sec<=ch.t3?3:sec<=ch.t2?2:1; }
export function fmtTime(sec){ sec=Math.floor(sec); return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0"); }
export const DIRS={u:[-1,0],d:[1,0],l:[0,-1],r:[0,1]};
export const MAXSTEPS=400, MAXB=30;
/* en cualquier nivel (menos el mapa propio): si el robot pasa de MAXACT acciones (mover, pintar, bailar...) o de MAXSTEPS eventos, GENI explota. Un nivel puede subir su tope con maxAct */
export const MAXACT=30;

export function find(rows,ch){ for(let r=0;r<rows.length;r++){ const c=rows[r].indexOf(ch); if(c>=0) return [r,c]; } return null; }
export function countB(rows){ return rows.join("").split("B").length-1; }
export function cellsOf(rows,ch){ const out=[]; rows.forEach((row,r)=>[...row].forEach((x,c)=>{ if(x===ch) out.push(r+","+c); })); return out; }
export function hasE(map){ return map.rows.some(r=>r.includes("E")); }
/* pnt: celdas pintadas, dan: verdes donde bailó, wrong: pintadas que no eran rojas, pen: pincel en uso */
/* celdas de colores («Si no»): amarilla, azul y marrón. Solo se miran: en cada una hay que dar una voltereta (bloque «voltereta», letra t) */
export const MULTI="YAM";
export function multiCells(rows){ return [...MULTI].flatMap(ch=>cellsOf(rows,ch)); }
export function startState(map){ const R=find(map.rows,"R"); return {r:R[0],c:R[1],got:[],pnt:[],dan:[],flp:[],wrong:0,pen:false,starNoBat:false,keys:[],open:[],en:map.energy||0}; }
/* energía (niveles de eventos con map.energy): cada acción gasta 1, también chocar o equivocarse; juntar una batería nueva la llena.
   drain: estado después de una acción (before = estado anterior, res = resultado de tryMove/tryAct). tired: se quedó sin energía */
export function drain(map,before,res){ const S=res.S||before; return map.energy?{...S,en:res.bat?map.energy:before.en-1}:S; }
export function tired(map,S){ return !!map.energy&&S.en<=0; }
/* ===== Portales y llaves (inicio) =====
   Portales: «O» (azul) y «U» (naranja), cada letra va en 2 celdas. Pisar un portal lleva a GENI al otro del mismo color
   (al salir no vuelve a entrar: hay que salir y volver a pisarlo). Llaves: «k» (dorada) abre «K», «j» (rosa) abre «J», «c» (celeste) abre «C».
   La llave se agarra sola al pasar (keys guarda las letras) y abre todas las puertas de su color; sin llave la puerta es una pared.
   open: puertas abiertas («r,c»), para dibujarlas */
export const PORTALS="OU", DOORS={K:"k",J:"j",C:"c"};
export function portalExit(rows,r,c){ const ch=rows[r][c]; if(!PORTALS.includes(ch)) return null;
  for(let i=0;i<rows.length;i++) for(let j=0;j<rows[i].length;j++) if(rows[i][j]===ch&&(i!==r||j!==c)) return [i,j];
  return null; }
/* ===== Portales y llaves (fin) ===== */
/* ===== Estudio de niveles («Tu mundo») =====
   Chequeo de un mapa propio: un robot y una estrella, portales de a pares (2 por letra), cada puerta con su llave y camino hasta la estrella.
   opt = lo que eligió el autor: energy (límite de pasos de GENI: cada acción gasta 1 y la batería, violeta, lo vuelve a llenar) y ev (se
   resuelve con eventos). Con energy, también tiene que alcanzar: si no, avisa cuántos pasos hacen falta.
   Devuelve {ok, issues, stats}: stats.len = camino más corto, minEn = menor energía con la que se gana (con energy), tags = lo que usa el
   mapa y diff = dificultad 1 a 3 (largo y piezas) */
export function studioCheck(rows,opt={}){
  const s=rows.join(""), cnt=ch=>s.split(ch).length-1, issues=[], PN={O:"azul",U:"naranja"}, KN={k:"dorada",j:"rosa",c:"celeste"};
  if(cnt("R")!==1) issues.push(cnt("R")?"Hay más de un robot":"Falta el robot");
  if(cnt("E")!==1) issues.push(cnt("E")?"Hay más de una estrella":"Falta la estrella");
  for(const ch of PORTALS){ const n=cnt(ch); if(n===1) issues.push(`Al portal ${PN[ch]} le falta su pareja`); if(n>2) issues.push(`Hay más de dos portales ${PN[ch]}es`); }
  for(const [d,k] of Object.entries(DOORS)){ if(cnt(d)&&!cnt(k)) issues.push(`La puerta ${KN[k]} no tiene su llave`); if(cnt(k)&&!cnt(d)) issues.push(`La llave ${KN[k]} no abre ninguna puerta`); }
  let path=null, minEn=0;
  if(!issues.length){ const map={rows,cls:0}; path=shortest(map,startState(map)); if(!path) issues.push("No hay camino hasta la estrella"); }
  if(path&&opt.energy){ minEn=studioMinEnergy(rows,path.length); if(opt.energy<minEn) issues.push(`Con ${opt.energy} pasos no alcanza: hacen falta ${minEn}`); }
  const colors=[..."XVYAM"].filter(ch=>cnt(ch)).length, pairs=[...PORTALS].filter(ch=>cnt(ch)===2).length, keys=[...Object.values(DOORS)].filter(ch=>cnt(ch)).length, bats=cnt("B");
  const tags=[]; if(colors) tags.push("Colores"); if(pairs) tags.push("Portales"); if(keys) tags.push("Llaves"); if(bats) tags.push(opt.energy?"Baterías violetas":"Baterías");
  if(opt.energy) tags.push("Energía"); if(opt.ev) tags.push("Eventos");
  const len=path?path.length:0, tight=opt.energy&&minEn?(opt.energy-minEn<=2?6:3):0, pts=len+5*pairs+4*keys+2*colors+bats+tight;
  return {ok:!issues.length,issues,stats:{len,minEn,tags,diff:pts<14?1:pts<28?2:3}};
}
/* menor energía (pasos entre baterías) con la que se gana el mapa; len = camino más corto sin energía (con len siempre alcanza: más energía nunca empeora) */
const MIN_EN=new Map(); /* por mapa: el estudio lo pide en cada cambio de opciones */
export function studioMinEnergy(rows,len){ const key=rows.join("|"); if(MIN_EN.has(key)) return MIN_EN.get(key);
  let lo=1, hi=Math.max(1,len);
  const ok=e=>{ const m={rows,cls:0,energy:e}; return !!shortest(m,startState(m)); };
  while(lo<hi){ const mid=(lo+hi)>>1; if(ok(mid)) hi=mid; else lo=mid+1; }
  if(MIN_EN.size>40) MIN_EN.clear(); MIN_EN.set(key,lo); return lo; }
/* ===== Estudio de niveles (fin) ===== */
/* bloques de acción y su letra en las soluciones */
export const ACTS={paint:"p",dance:"b",flip:"t",spin:"g",hop:"h",penon:"n",penoff:"f"};
/* ===== Trucos (Combos avanzados, parte 11.7) =====
   Un truco es una secuencia de flechas que arma cada alumno (SAVE.robot.tricks = {t:"du", g:"lr", h:"ud"}). Solo en los niveles con trucos:
   una flecha con la que puede empezar un truco espera (hasta TRICK_GAP) antes de mover a GENI. Si las siguientes llegan a tiempo y completan
   la secuencia, GENI hace SOLO el truco, en la celda donde estaba (no se mueve); si se acaba el tiempo o la flecha no sigue ningún truco, hace
   los movimientos que esperaban, en orden (trickStep). Cada truco va en su color: voltereta (t) en la amarilla, giro (g) en la azul, salto (h)
   en la marrón */
export const TRICK_CELL={t:"Y",g:"A",h:"M"}, TRICK_GAP=175, TRICK_MIN=2, TRICK_MAX=4, TRICK_KEYS="udlr";
/* «t:du g:lr» → {t:"du", g:"lr"} */
export function parseTricks(s){ const o={}; (s||"").trim().split(/\s+/).filter(Boolean).forEach(x=>{ const [a,q]=x.split(":"); o[a]=q; }); return o; }
/* qué tiene mal la secuencia del truco a (entre los trucos de only): "" si está bien */
export function trickIssue(seqs,a,only="tgh"){ const q=(seqs&&seqs[a])||"";
  if(q.length<TRICK_MIN) return q.length?"Le falta una tecla: al menos 2":"Todavía no tiene teclas";
  for(const b of only){ const o=(seqs&&seqs[b])||""; if(b===a||!o) continue;
    if(o===q) return "same:"+b; if(o.includes(q)||q.includes(o)) return "in:"+b; }
  return ""; }
/* los trucos que andan (de los que pide el nivel): {letra: secuencia} */
export function trickReady(seqs,only="tgh"){ const o={}; for(const a of only) if(!trickIssue(seqs,a,only)) o[a]=seqs[a]; return o; }
/* llega la flecha key con hold = las flechas que esperan. Devuelve ops (en orden: {k} = hacer el evento de esa flecha, {trick} = hacer el
   truco) y el nuevo hold (lo que sigue esperando porque todavía puede ser el principio de un truco) */
export function trickStep(ready,hold,key){ let pend=hold.concat(key); const ops=[], seqs=Object.values(ready);
  while(pend.length){ const s=pend.join(""), a=Object.keys(ready).find(x=>ready[x]===s);
    if(a) return {ops:ops.concat({trick:a,keys:s}),hold:[]};
    if(seqs.some(q=>q.length>s.length&&q.startsWith(s))) return {ops,hold:pend};
    ops.push({k:pend[0]}); pend=pend.slice(1); }
  return {ops,hold:[]}; }
/* pinta la celda (r,c) si se puede (la estrella no se pinta). Pintar algo que no es rojo cuenta como «wrong», salvo en llegar pintando */
export function paintCell(map,S,r,c){ const key=r+","+c, ch=map.rows[r][c];
  if(ch==="E"||S.pnt.includes(key)) return S;
  return {...S,pnt:S.pnt.concat(key),wrong:S.wrong+(ch!=="X"&&!map.need?1:0)}; }
/* lo que falta para ganar (baterías, rojas, verdes, celdas en pintar libre) */
export function goalLeft(map,S){
  return {bat:countB(map.rows)-S.got.length, red:cellsOf(map.rows,"X").filter(k=>!S.pnt.includes(k)).length,
    green:cellsOf(map.rows,"V").filter(k=>!S.dan.includes(k)).length, multi:multiCells(map.rows).filter(k=>!(S.flp||[]).includes(k)).length, need:map.need?Math.max(0,map.need-S.pnt.length):0}; }
export function goalMet(map,S){ const g=goalLeft(map,S); return !g.bat&&!g.red&&!g.green&&!g.multi&&!g.need; }

/* un movimiento: devuelve choque, ok o llegada (no modifica S) */
export function tryMove(map,S,dir){
  const rows=map.rows, [dr,dc]=DIRS[dir], r=S.r+dr, c=S.c+dc;
  if(r<0||c<0||r>=rows.length||c>=rows[0].length) return {k:"crash",why:"out",r,c};
  const ch=rows[r][c]; if(ch==="#") return {k:"crash",why:"rock",r,c};
  const keys=S.keys||[], open=S.open||[];
  if(DOORS[ch]&&!keys.includes(DOORS[ch])) return {k:"crash",why:"door",r,c}; /* puerta cerrada: falta su llave */
  const got=S.got.slice(), key=r+","+c; let bat=false, door=false, gotKey=null, tp=null;
  if(ch==="B"&&!got.includes(key)){ got.push(key); bat=true; }
  let S2={...S,r,c,got,keys,open};
  if(DOORS[ch]&&!open.includes(key)){ S2.open=open.concat(key); door=true; }
  if(ch==="k"||ch==="j"||ch==="c"){ if(!keys.includes(ch)){ S2.keys=keys.concat(ch); gotKey=ch; } }
  const ex=portalExit(rows,r,c); if(ex){ tp={from:[r,c],to:ex}; S2.r=ex[0]; S2.c=ex[1]; }
  if(tp) return {k:"ok",S:S2,bat,pnt:false,door,gotKey,tp};
  const n0=S2.pnt.length;
  if(S.pen) S2=paintCell(map,S2,r,c); /* con el pincel en uso pinta cada celda que pisa */
  const pnt=S2.pnt.length>n0;
  if(ch==="E"){ if(goalMet(map,S2)) return {k:"win",S:S2,bat,pnt,door,gotKey}; S2.starNoBat=true; }
  return {k:"ok",S:S2,bat,pnt,door,gotKey};
}
/* acciones en la celda del robot: n usar pincel (y pinta donde está), f guardar pincel,
   p pintar de un toque, b bailar. En niveles «strict» pintar/bailar en la celda equivocada es error */
export function tryAct(map,S,a){
  if(a==="n"){ const S2={...paintCell(map,S,S.r,S.c),pen:true}; return {k:"ok",S:S2,ok:true,pnt:S2.pnt.length>S.pnt.length}; }
  if(a==="f") return {k:"ok",S:{...S,pen:false},ok:true};
  const key=S.r+","+S.c, ch=map.rows[S.r][S.c], S2={...S};
  if(a==="p"){ const ok=ch==="X"&&!S.pnt.includes(key);
    if(!ok&&map.strict) return {k:"bad",why:"p"};
    if(!S.pnt.includes(key)) S2.pnt=S.pnt.concat(key);
    if(!ok&&!map.need) S2.wrong=S.wrong+1;
    return {k:"ok",S:S2,ok}; }
  if(TRICK_CELL[a]){ const ok=a==="t"&&!map.tricks?MULTI.includes(ch):ch===TRICK_CELL[a]; if(!ok&&map.strict) return {k:"bad",why:a}; /* voltereta: solo en las celdas de colores (con trucos, cada uno en su color) */
    if(ok&&!(S.flp||[]).includes(key)) S2.flp=(S.flp||[]).concat(key);
    return {k:"ok",S:S2,ok}; }
  const ok=ch==="V"; if(!ok&&map.strict) return {k:"bad",why:"b"};
  if(ok&&!S.dan.includes(key)) S2.dan=S.dan.concat(key);
  return {k:"ok",S:S2,ok};
}
/* color de la celda del robot para el bloque si: "x" roja sin pintar, "v" verde */
export function cellColor(map,S){ const ch=map.rows[S.r][S.c]; return ch==="X"&&!S.pnt.includes(S.r+","+S.c)?"x":ch==="V"?"v":""; }

/* sensor del bloque si: "x" roja sin pintar, "v" verde (como cellColor) y de pared por dirección absoluta:
   "wu","wd","wl","wr" = hay pared o borde de ese lado; "nu","nd","nl","nr" = NO hay pared de ese lado */
export function sense(map,S,c){
  if(c==="x"||c==="v") return cellColor(map,S)===c;
  if(c==="e") return map.rows[S.r][S.c]==="E"; /* Python: en_estrella() */
  if(c.length===1&&MULTI.includes(c)) return map.rows[S.r][S.c]===c; /* Python: color_celda == "amarilla" / "azul" / "marrón" */
  const d=DIRS[c[1]]; if(!d) return false;
  const r=S.r+d[0], k=S.c+d[1], wall=r<0||k<0||r>=map.rows.length||k>=map.rows[0].length||map.rows[r][k]==="#"||(DOORS[map.rows[r][k]]&&!(S.keys||[]).includes(DOORS[map.rows[r][k]]));
  return c[0]==="n"?!wall:!!wall; } /* siempre true/false (con las puertas, wall podía ser undefined y el «si no» de Mundos no corría) */

/* camino más corto (cada acción = 1 bloque) desde S: junta baterías, pinta rojas, baila en verdes y llega a la estrella si hay.
   Con pincel (tools «n») busca usarlo y guardarlo sin pintar nunca una celda que no sea roja.
   Devuelve [[fila,col,acción],...] (acción: u d l r, n/f pincel, p pintar, b bailar) */
export function shortest(map,S){
  const rows=map.rows, n=rows.length, m=rows[0].length, E=hasE(map), PEN=!!map.tools&&map.tools.includes("n");
  const bats=cellsOf(rows,"B"), tg=cellsOf(rows,"X").map(k=>[k,"p"]).concat(PEN?[]:cellsOf(rows,"V").map(k=>[k,"b"]),PEN?[]:multiCells(rows).map(k=>[k,map.tricks?Object.keys(TRICK_CELL).find(a=>TRICK_CELL[a]===rows[+k.split(",")[0]][+k.split(",")[1]]):"t"]));
  const fullB=(1<<bats.length)-1, fullT=(1<<tg.length)-1; let b0=0, t0=0;
  S.got.forEach(k=>{ const i=bats.indexOf(k); if(i>=0) b0|=1<<i; });
  tg.forEach(([k,a],i)=>{ if((a==="p"?S.pnt:TRICK_CELL[a]?(S.flp||[]):S.dan).includes(k)) t0|=1<<i; });
  if(!E&&b0===fullB&&t0===fullT) return [];
  /* con pincel: pisar (r,c) pinta; devuelve el nuevo t o -1 si pintaría una celda que no es roja */
  const ink=(t,r,c)=>{ const k=r+","+c, ch=rows[r][c], i=tg.findIndex(([x])=>x===k);
    if(i>=0) return t|1<<i; return ch==="E"||S.pnt.includes(k)?t:-1; };
  /* llaves (k: bit 1, j: bit 2, c: bit 4) y portales: pisar un portal deja al robot en el otro */
  const KB={k:1,j:2,c:4}, k0=(S.keys||[]).reduce((a,x)=>a|KB[x],0);
  /* con energía (map.energy) se guarda por estado la mayor energía con la que se llegó: llegar otra vez con más energía vale la pena */
  const EN=map.energy||0, en0=EN?(S.en??EN):0;
  const start={r:S.r,c:S.c,b:b0,t:t0,w:S.pen?1:0,k:k0,e:en0,prev:null}, seen=new Map([[`${S.r},${S.c},${b0},${t0},${S.pen?1:0},${k0}`,en0]]); let q=[start];
  while(q.length){ const nq=[];
    for(const s of q){ const next=[];
      for(const d of "udlr"){
        let r=s.r+DIRS[d][0], c=s.c+DIRS[d][1];
        if(r<0||c<0||r>=n||c>=m||rows[r][c]==="#") continue;
        const ch=rows[r][c]; if(DOORS[ch]&&!(s.k&KB[DOORS[ch]])) continue;
        const kk=KB[ch]?s.k|KB[ch]:s.k, ex=portalExit(rows,r,c); if(ex){ r=ex[0]; c=ex[1]; }
        const t=PEN&&s.w&&!ex?ink(s.t,r,c):s.t; if(t<0) continue;
        const bi=bats.indexOf(r+","+c); next.push({r,c,b:bi>=0&&!ex?s.b|1<<bi:s.b,t,w:s.w,k:kk,a:d}); }
      if(PEN){ if(s.w) next.push({...s,w:0,a:"f"});
        else { const t=ink(s.t,s.r,s.c); if(t>=0) next.push({...s,t,w:1,a:"n"}); } }
      else { const ti=tg.findIndex(([k])=>k===s.r+","+s.c);
        if(ti>=0&&!(s.t>>ti&1)) next.push({r:s.r,c:s.c,b:s.b,t:s.t|1<<ti,w:0,k:s.k,a:tg[ti][1]}); }
      for(const x of next){ const e=!EN?0:x.b!==s.b?EN:s.e-1, node={...x,e,prev:s};
        if(x.b===fullB&&x.t===fullT&&(!E||(DIRS[x.a]&&rows[x.r][x.c]==="E"))){ const path=[]; for(let y=node;y.prev;y=y.prev) path.unshift([y.r,y.c,y.a]); return path; }
        if(EN&&e<=0) continue; /* sin energía: por ahí no se sigue */
        const k=`${x.r},${x.c},${x.b},${x.t},${x.w},${x.k}`; if(!seen.has(k)||seen.get(k)<e){ seen.set(k,e); nq.push(node); } } }
    q=nq; }
  return null;
}

/* recorre el programa: "loop" al empezar cada vuelta de un repetir, "if" al preguntar, y una acción por cada bloque.
   test(color) se consulta en el momento, así el si ve la celda donde está el robot */
/* funcs: {A:[...],B:[...]} cuerpos de las funciones. «call» emite {t:"call",addr,f} y recorre el cuerpo con dirección ["A",i,...]
   (dentro de una función prefix[0] es su letra). Una función puede llamar a una anterior o a sí misma (B llama a A o a B, A solo a A).
   La autollamada no termina sola: la simulación corta al llegar a la estrella o al pasarse del tope (el generador es perezoso).
   El call que no cumple la regla se emite igual pero no se expande */
export function* walk(list,test,prefix=[],funcs=null){
  const ifr=[]; /* respuesta de cada si de esta lista: el «si no» mira el bloque anterior */
  for(let i=0;i<list.length;i++){ const b=list[i], addr=prefix.concat(i);
    if(b.t==="move") yield {t:"move",addr,dir:b.dir};
    else if(ACTS[b.t]) yield {t:b.t,addr};
    else if(b.t==="call"){ yield {t:"call",addr,f:b.f}; const cur=typeof prefix[0]==="string"?prefix[0]:null;
      if(funcs&&funcs[b.f]&&(cur===null||b.f<=cur)) yield* walk(funcs[b.f],test,[b.f],funcs); }
    else if(b.t==="if"){ const ok=test(b.c); ifr[i]=ok; yield {t:"if",addr,ok}; if(ok) yield* walk(b.body,test,addr,funcs); }
    else if(b.t==="else"){ const ok=i>0&&list[i-1].t==="if"&&ifr[i-1]===false; yield {t:"else",addr,ok}; if(ok) yield* walk(b.body,test,addr,funcs); }
    else for(let k=0;k<b.n;k++){ yield {t:"loop",addr,k,n:b.n}; yield* walk(b.body,test,addr,funcs); } }
}
export function countBlocks(list){ return list.reduce((a,b)=>a+1+(b.body?countBlocks(b.body):0),0); }
/* con funciones: cada cuerpo cuenta una sola vez + los bloques del programa (cada call cuenta 1) */
export function countProgram(prog,funcs){ return countBlocks(prog)+Object.values(funcs||{}).reduce((a,l)=>a+countBlocks(l),0); }
export function hasCall(list){ return list.some(b=>b.t==="call"||(b.body&&hasCall(b.body))); }
/* el mismo programa con cada call reemplazado por el cuerpo de su función */
/* si una función ya se está expandiendo (autollamada) el call queda como está: así no se cuelga con la recursión */
export function inlineCalls(list,funcs,stack=[]){ return list.flatMap(b=>b.t==="call"?(stack.includes(b.f)?[b]:inlineCalls(funcs[b.f]||[],funcs,stack.concat(b.f))):b.body?[{...b,body:inlineCalls(b.body,funcs,stack)}]:[b]); }
export function hasRepeat(list){ return list.some(b=>b.t==="repeat"); }
/* repetir en el programa o en cualquier función (con repetir adentro de otro bloque también) */
export function hasRepeatAll(list,funcs){ const rp=l=>l.some(b=>b.t==="repeat"||(b.body&&rp(b.body))); return rp(list)||Object.values(funcs||{}).some(rp); }
export function hasIf(list){ return list.some(b=>b.t==="if"||b.t==="else"||(b.body&&hasIf(b.body))); }
/* opt y límites cuentan el bloque «al tocar» */
export function optFor(map,path){ return map.cls>=2?map.max:map.need?null:(path?path.length+1:null); }
export function limitFor(map,opt){ if(map.studio&&map.max) return map.max; /* nivel propio: el límite de bloques que eligió su autor */
  return map.cls>=2?map.max:map.cls===1&&opt!=null?opt+2:MAXB; }
export function starsFor(map,count,usedRep,opt,hint,wrong){
  let k=map.cls>=2?(usedRep||map.norep?3:2):(opt==null||count<=opt?3:2);
  if(wrong) k=Math.min(k,2); if(hint) k--; return Math.max(1,k);
}
/* niveles avanzados (map.adv), hasta 3 estrellas como todos: 1 llegó con recursión, +1 dentro de la meta de bloques (goal) y con repetir
   si el nivel lo pide (rep), +1 por el camino más corto (acts = acciones hechas, opt = largo del camino) */
export function starsAdv(map,{count,rep,acts,opt}){
  return 1+(count<=map.goal&&(!map.rep||rep)?1:0)+(opt!=null&&acts<=opt?1:0); }
export const maxStars=m=>3;
/* niveles de Python (map.py): 1 llegó, +1 usó lo que pide el nivel (req), +1 dentro de la meta de líneas (goal) */
export function starsPy(map,{lines,req}){ return 1+(req?1:0)+(map.goal==null||lines<=map.goal?1:0); } /* todos los niveles dan hasta 3 estrellas */
/* grupos: cada parte tiene su cadena. El primero se abre al terminar las partes «after»;
   los demás al terminar el grupo anterior y juntar las estrellas pedidas (de esa parte) */
export function partDone(stars,p){ return MISSIONS.filter(m=>m.part===p).every(m=>stars[m.id]); }
export function partName(p){ return `Parte ${p} · ${PARTS.find(x=>x.id===p).title}`; }
/* una parte está «superada» cuando tiene todos sus niveles y además su desafío extra (al menos 1 estrella) */
export function chOf(p){ return CHALLENGES.find(c=>c.part===p); }
export function partCleared(stars,p){ const ch=chOf(p); return partDone(stars,p)&&(!ch||!!stars[ch.id]); }
/* qué le falta a cada parte previa: terminar sus niveles o pasar su desafío */
export function gateTxt(stars,parts,long){ const t=parts.map(p=>partDone(stars,p)?`pasá el ${chOf(p).title}`:`terminá la ${long?partName(p):"Parte "+p}`).join(" y ");
  return t[0].toUpperCase()+t.slice(1); }
/* codes: partes cuyo código (PARTS[].code) ya se ingresó en esta compu */
export function groupState(stars,codes=[]){
  let prev=null;
  return GROUPS.map(g=>{
    if(prev&&prev.g.part!==g.part) prev=null;
    const ms=MISSIONS.filter(m=>m.grp===g.id), done=ms.filter(m=>stars[m.id]).length;
    const earned=MISSIONS.filter(m=>m.part===g.part).reduce((a,m)=>a+(stars[m.id]||0),0);
    let open, prevLeft=0, gate=null, needCode=null;
    if(!prev){ const P=PARTS.find(p=>p.id===g.part), miss=P.after.filter(p=>!partCleared(stars,p)); open=!miss.length;
      if(!open) gate=miss;
      else if(P.code&&!codes.includes(P.id)){ open=false; needCode=P.id; } }
    else { gate=prev.gate; needCode=prev.needCode; prevLeft=prev.ms.length-prev.done; open=prev.open&&prevLeft===0&&earned>=g.need; }
    { const P0=PARTS.find(p=>p.id===g.part); if(P0?.review||P0?.free){ open=true; gate=null; needCode=null; prevLeft=0; } } /* mundo de repaso o «Sin progreso» (config del profe): todo abierto */
    return prev={g,ms,done,open,prevLeft,prevTitle:prev&&prev.g.title,gate,needCode,earned}; });
}
/* notación de la solución: u d l r mover, p b t n f acciones (t = voltereta), «N(...)» repetir N veces, «?x(...)» si roja, «?v(...)» si verde,
   «?wr(...)» si pared a la derecha (condición de 2 letras: w/n = hay/no hay pared + u d l r), «!(...)» si no (del si anterior).
   Funciones (mayúscula): «A=(r r u)» define A (en cualquier lugar, se separa con «;»), «A» sola la llama.
   parseSolF devuelve {prog,funcs}; parseSol solo el programa */
export function parseSolF(s){ let i=0; const funcs={};
  function list(){ const out=[];
    while(i<s.length){ const ch=s[i];
      if(ch===" "||ch===";"){ i++; continue; }
      if(/[A-Z]/.test(ch)){ if(s[i+1]==="="){ i+=3; funcs[ch]=list(); } else { out.push({t:"call",f:ch}); i++; } continue; }
      if(ch===")"){ i++; return out; }
      if(/\d/.test(ch)){ let num=""; while(/\d/.test(s[i])) num+=s[i++]; i++; out.push({t:"repeat",n:+num,body:list()}); }
      else if(ch==="?"){ i++; let c=""; while(s[i]!=="(") c+=s[i++]; i++; out.push({t:"if",c,body:list()}); }
      else if(ch==="!"){ i+=2; out.push({t:"else",body:list()}); }
      else { const a=Object.keys(ACTS).find(k=>ACTS[k]===ch); out.push(a?{t:a}:{t:"move",dir:ch}); i++; } }
    return out; }
  const prog=list(); return {prog,funcs}; }
export function parseSol(s){ return parseSolF(s).prog; }
/* devuelve k: win (con acts = acciones hechas y rec = alguna función se llamó a sí misma), crash, bad, end
   o boom (se pasó de MAXACT acciones o de MAXSTEPS eventos: bucle infinito, repetir de más, etc.) */
/* prog puede ser un programa de Python ya leído ({py:true,body}, de parsePy): sus errores devuelven k:"pyerr" con ln y msg */
export function simulate(map,prog,funcs=null){ let S=startState(map), n=0, acts=0, rec=false; const lim=map.cls===0?Infinity:(map.maxAct||MAXACT);
  const it=prog&&prog.py?pyWalk(prog,c=>sense(map,S,c)):walk(prog,c=>sense(map,S,c),[],funcs);
  for(const ev of it){ if(++n>MAXSTEPS) return {k:"boom"};
    if(ev.t==="error") return {k:"pyerr",ln:ev.ln,msg:ev.msg};
    if(ev.t==="call"){ if(typeof ev.addr[0]==="string"&&ev.addr[0]===ev.f) rec=true; continue; }
    if((ev.t==="move"||ACTS[ev.t])&&++acts>lim) return {k:"boom"};
    /* (el conteo de acciones ahora es para todos los niveles) */
    if(ev.t==="move"){ const res=tryMove(map,S,ev.dir); if(res.k==="crash") return res; S=res.S; if(res.k==="win") return {...res,acts,rec}; }
    else if(ACTS[ev.t]){ const res=tryAct(map,S,ACTS[ev.t]); if(res.k==="bad") return res; S=res.S; } }
  return !hasE(map)&&goalMet(map,S)?{k:"win",S,acts,rec}:{k:"end",S}; }
export function maxRun(list){ const s=[...walk(list,()=>false)].filter(e=>e.t!=="loop"&&e.t!=="if"&&e.t!=="else"&&e.t!=="call").map(e=>e.t==="move"?e.dir:ACTS[e.t]).join(""); return s?Math.max(...s.match(/(.)*/g).map(x=>x.length)):0; }
/* el mismo programa sin los si (todo lo de adentro siempre): en los niveles de Si tiene que fallar */
export function stripIf(list){ return list.flatMap(b=>b.t==="if"||b.t==="else"?stripIf(b.body):b.body?[{...b,body:stripIf(b.body)}]:[b]); }
/* ===== Eventos (inicio) ===== */
/* map.ev (experimental): los bloques de evento son bloques de inicio, igual de importantes que «al tocar»: «al apretar [tecla]» con su propia
   pila de acciones (hasta EVMAX). Se ponen donde se quiera en el espacio de trabajo, uno por tecla. No corren solos: tras Ir el alumno aprieta
   teclas (u d l r flechas, s espacio) y cada una hace TODA la pila de su evento, en orden. map.keys: teclas que ofrece el nivel.
   sol de un nivel: «r:r u:ur s:p» = tecla:acciones (una letra por acción: u d l r p b); play: teclas que ganan con esa sol (una letra por tecla) */
export const EVMAX=3; /* tope de acciones por evento; cada nivel usa map.acts (1 si no dice nada; 2 o 3 en los combos) */
export function parseEv(s){ return s.trim().split(/\s+/).filter(Boolean).map(x=>{ const [key,as]=x.split(":");
  return {t:"on",key,body:[...as].map(a=>{ const act=Object.keys(ACTS).find(k=>ACTS[k]===a); return act?{t:act}:{t:"move",dir:a}; })}; }); }
/* acciones que hace una tecla (todos los eventos con esa tecla, en orden) */
export function evBody(prog,key){ return prog.filter(b=>b.t==="on"&&b.key===key).flatMap(b=>b.body); }
/* aprieta las teclas en orden: gana al llegar a la estrella con todo hecho. Chocar o pintar mal no mueve al robot y corta la pila de ese
   evento (como en pantalla). acts = acciones hechas (cada una cuenta aunque choque). Con map.energy, sin energía devuelve «tired»; con
   map.presses, apretar de más devuelve «nopress» */
/* trucos (map.tricks): tricks = {letra: secuencia} que andan. En keys, lo que va entre [ ] se aprieta rápido (puede armar un truco); afuera,
   de a una (entre una y otra se acaba el tiempo: lo que esperaba se mueve). Las flechas que esperan (hold) cuentan el toque al apretarse */
export function simulateKeys(map,prog,keys,tricks=null){ let S=startState(map), acts=0, presses=0, fast=false, hold=[];
  const tk=tricks&&Object.keys(tricks).length?tricks:null, inTk=k=>!!tk&&Object.values(tk).some(q=>q.includes(k));
  const step=res=>{ acts++; if(res.k==="win") return {...res,acts,presses}; S=drain(map,S,res); if(tired(map,S)) return {k:"tired",S,acts}; return null; };
  const evsOf=key=>prog.filter(b=>b.t==="on"&&b.key===key&&b.body.length);
  const runKey=key=>{ for(const ev of evsOf(key)) for(const a of ev.body.slice(0,map.acts||1)){ const res=a.t==="move"?tryMove(map,S,a.dir):tryAct(map,S,ACTS[a.t]);
      const out=step(res); if(out) return out; if(res.k!=="ok") break; } return null; };
  const flush=()=>{ const h=hold; hold=[]; for(const k of h){ const out=runKey(k); if(out) return out; } return null; };
  for(const key of keys){
    if(key==="["||key==="]"){ const out=flush(); if(out) return out; fast=key==="["; continue; } /* antes y después de una tanda rápida se acaba el tiempo */
    if(!fast||!TRICK_KEYS.includes(key)){ const out=flush(); if(out) return out; } /* de a una (o una tecla que no es flecha): lo que esperaba se mueve */
    const arrow=!!tk&&TRICK_KEYS.includes(key);
    if(!evsOf(key).length&&!(arrow&&inTk(key))) continue;
    if(map.presses&&presses>=map.presses) return {k:"nopress",S,acts}; presses++;
    if(!arrow){ const out=runKey(key); if(out) return out; continue; }
    const r=trickStep(tk,hold,key); hold=r.hold;
    for(const o of r.ops){ const out=o.trick?step(tryAct(map,S,o.trick)):runKey(o.k); if(out) return out; } }
  { const out=flush(); if(out) return out; }
  return {k:"end",S,acts}; }
/* energía: ¿alcanza con ir siempre a la batería más cercana (y al final a la estrella)? En los niveles ajustados no tiene que alcanzar:
   hay que pensar el orden */
export function greedyWins(map){ let S=startState(map);
  for(let leg=0;leg<20;leg++){ const key=x=>`${x.r},${x.c},${x.got.length},${x.pnt.length},${x.dan.length},${(x.keys||[]).join("")}`, seen=new Set([key(S)]); let q=[S], found=null;
    for(let d=1;q.length&&!found;d++){ const nq=[];
      for(const s of q){ for(const a of "udlrpb"){ const res=DIRS[a]?tryMove(map,s,a):tryAct(map,s,a); if(res.k==="crash"||res.k==="bad") continue;
          if(res.k==="win"||res.bat){ found={res,d}; break; } const k=key(res.S); if(!seen.has(k)){ seen.add(k); nq.push(res.S); } }
        if(found) break; }
      q=nq; }
    if(!found||found.d>S.en) return false; if(found.res.k==="win") return true; S={...found.res.S,en:map.energy}; }
  return false; }
/* ===== Eventos (fin) ===== */
/* ===== Mundos (inicio) ===== */
/* un mapa puede traer worlds:[rows0,rows1,...] (rows = worlds[0]) y pool (más mundos de los que se muestran, show por intento) */
export function worldsOf(map){ return map.pool||map.worlds||[map.rows]; }
export function worldMap(map,rows){ return {...map,rows}; }
/* mundos de un intento: sin pool, todos en orden; con pool, el 0 más (show-1) distintos sorteados */
export function pickWorlds(map,rnd=Math.random){ const all=worldsOf(map);
  if(!map.pool||!map.show||map.show>=all.length) return all;
  const rest=all.slice(1).map(w=>[rnd(),w]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]), out=[all[0]];
  for(const w of rest){ if(out.length>=map.show) break; if(!out.some(o=>o.join("")===w.join(""))) out.push(w); }
  return out; }
/* corre el programa en cada mundo: gana solo si gana en todos; si falla devuelve el resultado con world:i */
export function simulateAll(map,prog,list=worldsOf(map),funcs=null){ let wrong=0, S=null;
  for(let i=0;i<list.length;i++){ const r=simulate(worldMap(map,list[i]),prog,funcs);
    if(r.k!=="win") return {...r,world:i};
    S=r.S; wrong=Math.max(wrong,(r.S&&r.S.wrong)||0); }
  return {k:"win",S:{...S,wrong}}; }
/* mundos válidos: mismo tamaño, robot, estrella y baterías; y ningún camino fijo (el más corto de cada mundo) sirve en todos */
function worldsCheck(m){ const ws=worldsOf(m), a=ws[0], info=[]; let ok=ws.length>=2;
  ws.forEach((w,i)=>{ const same=w.length===a.length&&w.every(r=>r.length===a[0].length)&&find(w,"R")+""===find(a,"R")+""&&find(w,"E")+""===find(a,"E")+""&&countB(w)===countB(a);
    const mm=worldMap(m,w), path=shortest(mm,startState(mm));
    let memo=false; if(path){ const flat=path.map(([,,x])=>{ const k=Object.keys(ACTS).find(q=>ACTS[q]===x); return k?{t:k}:{t:"move",dir:x}; }); memo=simulateAll(m,flat,ws).k==="win"; }
    if(!same||!path||memo) ok=false; if(!same) info.push("w"+i+" distinto"); if(!path) info.push("w"+i+" sin camino"); if(memo) info.push("w"+i+" memorizable"); });
  return {ok,info:ws.length+" mundos"+(info.length?" ✖ "+info.join(","):"")}; }
/* ===== Mundos (fin) ===== */
export function selfTest(){
  const res=[...MISSIONS,...CHALLENGES.flatMap(c=>c.levels)].map(m=>m.ev?evCheck(m):m.py?pyCheck(m):blockCheck(m));
  /* Eventos: la sol (tecla:acciones) gana apretando las teclas de `play` sin desperdiciar acciones (tantas como el camino más corto), cabe en el
     máximo, es justo la meta de bloques (3 estrellas: «al tocar» + cada evento + cada acción), no repite teclas, entra en los lugares (evmax) y en
     las acciones por evento (acts). Con energy hay que recargar (el camino es más largo que la energía); con presses (combos) la sol entra en
     los toques y con menos acciones por evento no alcanzaría */
  function evCheck(m){ const sol=parseEv(m.sol), path=shortest(m,startState(m)), cnt=countBlocks(sol)+1, kk=sol.map(b=>b.key), A=m.acts||1;
    /* sin play: una tecla por cada acción del camino más corto (solo si cada acción tiene su evento de una sola acción) */
    const play=m.play!=null?[...m.play]:path?path.map(([,,a])=>{ const x=sol.find(b=>b.body.length===1&&(b.body[0].t==="move"?b.body[0].dir===a:ACTS[b.body[0].t]===a)); return x&&x.key; }):[];
    /* trucos: tr = las secuencias de la solución (válidas), play con [ ] donde se aprieta rápido. El truco no mueve a GENI: la solución es el
       camino más corto (el truco es 1 acción). Una flecha del truco puede no tener evento. Sin trucos la misma play no gana, y con los trucos
       cambiados de color tampoco */
    const TR=m.tricks?parseTricks(m.tr):null, keys=play.filter(k=>k!=="["&&k!=="]"), opt=path&&path.length;
    const okTr=!m.tricks||([...m.tricks].every(a=>!trickIssue(TR,a,m.tricks))&&Object.keys(TR).every(a=>m.tricks.includes(a))&&sol.every(b=>b.body.every(x=>x.t==="move"||x.t==="paint"||x.t==="dance")));
    const okKeys=new Set(kk).size===kk.length&&sol.every(b=>b.body.length>=1&&b.body.length<=A)&&sol.length<=m.evmax&&keys.every(k=>k&&(kk.includes(k)||(!!TR&&Object.values(TR).some(q=>q.includes(k)))))&&okTr;
    const sim=okKeys?simulateKeys(m,sol,play,TR):{k:"-"};
    const best=sim.k==="win"&&!!path&&starsAdv(m,{count:cnt,rep:false,acts:sim.acts,opt})===3;
    let okNeed=true; if(m.tricks&&okKeys){ const ls=Object.keys(TR), sw={}; ls.forEach((a,i)=>sw[a]=TR[ls[(i+1)%ls.length]]);
      okNeed=simulateKeys(m,sol,play,null).k!=="win"&&(ls.length<2||simulateKeys(m,sol,play,sw).k!=="win"); }
    /* margin: cuántas acciones sobran sobre la menor energía con la que se puede ganar. Con margen 0 o 1, ir a la batería más cercana no alcanza */
    const okMg=m.margin==null||(!shortest({...m,energy:m.energy-m.margin-1},{...startState(m),en:m.energy-m.margin-1})&&(m.margin>1||!greedyWins(m)));
    const okEn=!m.energy||(!!path&&countB(m.rows)>0&&path.length>m.energy&&okMg);
    /* toques con una acción por tecla (chicos): no hay combos, el tope deja apretar de más solo 1 a 3 veces */
    const okPr=!m.presses||(m.tricks?keys.length<=m.presses:A===1?(play.length<m.presses&&m.presses-play.length<=3):(A>1&&play.length<=m.presses&&!!path&&path.length>m.presses*(A-1)));
    /* chicos: cada acción va en un solo evento (no se puede elegir dos veces la misma) */
    const pw=sol.flatMap(b=>b.body.map(x=>x.t==="move"?x.dir:x.t)), okUniq=ED.kind!=="chicos"||new Set(pw).size===pw.length;
    const ok=hasE(m)&&!!path&&sim.k==="win"&&sim.acts===opt&&okNeed&&sim.acts<=(m.maxAct||MAXACT)&&cnt===m.goal&&cnt<=m.max&&best&&okKeys&&okEn&&okPr&&okUniq&&m.tools.includes("k");
    return {id:m.id,title:m.title,ok,info:`sim:${sim.k} acciones:${sim.acts??"-"} bfs:${path?path.length:"-"} bloques:${cnt}/${m.max}${m.energy?" energía:"+m.energy:""}${m.presses?` toques:${keys.length}/${m.presses}`:""}${okKeys?"":" ✖ teclas/acciones"}${m.margin!=null?" margen:"+m.margin:""}${okEn?"":" ✖ la energía no obliga a recargar o el margen no es el que dice"}${okPr?"":" ✖ toques"}${okUniq?"":" ✖ acción repetida (chicos)"}${okNeed?"":" ✖ se gana sin trucos o con los trucos cambiados"}${okTr?"":" ✖ trucos"}`}; }
  function blockCheck(m){ const {prog:sol,funcs:fn}=parseSolF(m.sol), sim=m.worlds?simulateAll(m,sol,undefined,fn):simulate(m,sol,fn), path=shortest(m,startState(m)), cnt=countProgram(sol,fn)+1, used=m.cls===3?hasCall(sol):hasRepeat(sol);
    const opt=optFor(m,path), lim=limitFor(m,opt), run=maxRun(sol), cond=m.tools.includes("i");
    /* todos los niveles terminan en la estrella: se gana al llegar con todo hecho */
    const best=m.adv?starsAdv(m,{count:cnt,rep:hasRepeatAll(sol,fn),acts:sim.acts,opt:path&&path.length})===3:starsFor(m,cnt,used,opt,false,sim.S&&sim.S.wrong)===3;
    let ok=hasE(m)&&sim.k==="win"&&!!path&&cnt<=lim&&best;
    if(m.cls===1) ok=ok&&!used&&(m.need||(cnt===opt&&run<=3)); else ok=ok&&(used||!!m.norep); /* norep: el nivel no pide repetir */
    /* cls 3: la versión sin funciones (call -> cuerpo) tiene que pasarse del máximo, si no la función no hace falta.
       Niveles adv: la solución tiene que ganar con una función que se llama a sí misma, sin crear funciones sin usar y sin pasarse del tope de acciones */
    if(m.adv) ok=ok&&m.tools.includes("f")&&sim.rec===true&&cnt<=m.max&&m.goal<=m.max&&!m.pre&&(!m.rep||hasRepeatAll(sol,fn))&&sim.acts<=(m.maxAct||MAXACT);
    else if(m.cls===3) ok=ok&&m.tools.includes("f")&&countBlocks(inlineCalls(sol,fn))+1>lim;
    const noIf=()=>m.worlds?simulateAll(m,stripIf(sol),undefined,fn):simulate(m,stripIf(sol),fn);
    if(cond) ok=ok&&hasIf(sol)&&noIf().k!=="win";
    if(m.worlds) ok=ok&&worldsCheck(m).ok;
    return {id:m.id,title:m.title,ok,info:`sim:${sim.k} bfs:${path?path.length:"-"} bloques:${cnt}/${lim}${m.cls===1&&!m.need?" seguidos:"+run:""}${cond?" sin si: "+noIf().k:""}${m.worlds?" "+worldsCheck(m).info:""}`}; }
  /* Python: la solución se lee sin errores, gana por el camino más corto, entra en la meta de líneas y usa lo que pide el nivel (3 estrellas).
     El código de arranque (pre) no puede ganar solo */
  /* Con worlds (Condicionales): gana en cada mapa (como los bloques, sin pedir el camino más corto de cada uno: una regla general a veces da
     más pasos en un mapa) y los mapas pasan worldsCheck (ningún camino fijo sirve en todos) */
  function pyCheck(m){ const r=parsePy(m.sol), W=m.worlds?worldsOf(m).map(w=>worldMap(m,w)):[m];
    const one=mm=>{ const path=shortest(mm,startState(mm)), sim=r.ok?simulate(mm,r.prog):{k:"pyerr",ln:r.ln,msg:r.msg}; return {path,sim,ok:sim.k==="win"&&!!path&&(!!m.worlds||sim.acts===path.length)}; };
    const all=W.map(one), bad=all.findIndex(x=>!x.ok), {path,sim}=all[bad<0?0:bad];
    const lines=pyLines(m.sol), miss=r.ok?pyMissing(r.prog,m.req):"?", pre=m.pre!=null?parsePy(m.pre):null, preWin=!!(pre&&pre.ok&&W.every(mm=>simulate(mm,pre.prog).k==="win"));
    const wc=m.worlds?worldsCheck(m):null;
    const ok=r.ok&&hasE(m)&&bad<0&&(m.goal==null||lines<=m.goal)&&!miss&&!preWin&&(!wc||wc.ok);
    return {id:m.id,title:m.title,ok,info:`sim:${sim.k}${sim.k==="pyerr"?" (línea "+sim.ln+": "+sim.msg+")":""}${bad>0?" en el mapa "+(bad+1):""} acciones:${sim.acts??"-"} bfs:${path?path.length:"-"} líneas:${lines}${m.goal!=null?"/"+m.goal:""}${miss?" falta:"+miss:""}${preWin?" ✖ el código de arranque ya gana":""}${wc?" "+wc.info:""}`}; }
  /* recursión: un bucle infinito explota (por acciones y por eventos), y ganar sin que una función se llame a sí misma no cuenta (rec=false) */
  const loopMap={rows:["..R..E"],adv:true,cls:3,tools:"pf",strict:true};
  const boomA=parseSolF("A=(l r A); A"), boomB=parseSolF("A=(A); A");
  const longMap={rows:["R"+".".repeat(58)+"E"],cls:1,tools:"r"}, rpt=parseSolF("10(10(r))");  res.push({id:"boom",title:"Bucle infinito o repetir de más: GENI explota",ok:simulate(loopMap,boomA.prog,boomA.funcs).k==="boom"&&simulate(loopMap,boomB.prog,boomB.funcs).k==="boom"&&simulate(longMap,rpt.prog,{}).k==="boom"&&simulate({...longMap,cls:0},rpt.prog,{}).k!=="boom",info:`A=(l r A), A=(A), 10(10(r)) en un pasillo largo; más de ${MAXACT} acciones (el mapa propio no tiene tope)`});
  const adv0=MISSIONS.find(m=>m.adv);
  if(adv0){ const p=shortest(adv0,startState(adv0)), flat=p&&p.map(([,,x])=>{ const k=Object.keys(ACTS).find(q=>ACTS[q]===x); return k?{t:k}:{t:"move",dir:x}; }), r=flat&&simulate(adv0,flat,{});
    res.push({id:"norec",title:"Ganar sin recursión no cuenta",ok:!!r&&r.k==="win"&&r.rec===false,info:"sim:"+(r?r.k:"-")+" rec:"+(r&&r.rec)}); }
  /* robot de eventos: los lugares (evmax) y las acciones por evento (acts) que pide cada nivel (también los de los desafíos) ya se ganaron
     al llegar a él */
  if(ED.kind!=="python"){ let cap=EVR.cap0, acts=1, n=0; const bad=[], used=new Set();
    const need=m=>{ n++; if(m.evmax>cap||(m.acts||1)>acts) bad.push(m.id); };
    const gain=id=>{ const c=EVR.cap.find(x=>x[0]===id), a=EVR.acts.find(x=>x[0]===id); if(c){ cap=Math.max(cap,c[1]); used.add(id); } if(a){ acts=Math.max(acts,a[1]); used.add(id); } };
    PARTS.forEach(p=>{ MISSIONS.filter(m=>m.ev&&m.part===p.id).forEach(m=>{ need(m); gain(m.id); }); const ch=chOf(p.id); if(ch&&ch.levels[0].ev){ ch.levels.forEach(need); gain(ch.id); } });
    const ids=[...EVR.cap,...EVR.acts].every(x=>used.has(x[0]));
    res.push({id:"evcap",title:"Robot de eventos: lugares y acciones suficientes en cada nivel",ok:!bad.length&&ids&&cap<=EVR.max&&acts<=EVMAX,info:bad.length?"no alcanzan en: "+bad.join(", "):`${n} niveles · de ${EVR.cap0} a ${cap} lugares · hasta ${acts} acciones${ids?"":" ✖ ids de desbloqueo que no existen"}`}); }
  /* trucos: cada uno solo en su color; las secuencias que se pisan (iguales, o una adentro de otra) no andan; el truco sale al final de la
     secuencia rápida y no si se aprieta de a una */
  if(MISSIONS.some(m=>m.tricks)){ const tm={rows:["RYAM"],strict:true,tricks:"tgh"}, S0={...startState(tm),c:1}, at=(c,a)=>tryAct(tm,{...S0,c},a).k;
    const cells=at(1,"t")==="ok"&&at(2,"g")==="ok"&&at(3,"h")==="ok"&&at(1,"g")==="bad"&&at(2,"h")==="bad"&&at(3,"t")==="bad"&&at(0,"t")==="bad";
    const iss=!!trickIssue({t:"du",g:"du"},"g")&&!!trickIssue({t:"du",g:"dud"},"g")&&!!trickIssue({t:"d"},"t")&&!trickIssue({t:"du",g:"ud"},"g")&&Object.keys(trickReady({t:"du",g:"du",h:"lr"})).join("")==="h";
    const ev=[{t:"on",key:"r",body:[{t:"move",dir:"r"}]},{t:"on",key:"l",body:[{t:"move",dir:"l"}]}], cm={rows:["RY.E"],strict:true,tricks:"t"};
    const fastW=simulateKeys(cm,ev,[..."r[lr]rr"],{t:"lr"}).k==="win", slowL=simulateKeys(cm,ev,[..."rlrrr"],{t:"lr"}).k!=="win";
    /* el truco rápido no mueve a GENI; la flecha que esperaba sola, sí (al acabarse el tiempo); y si la siguiente no sigue el truco, primero
       se mueve la que esperaba */
    const st=simulateKeys(cm,ev,[..."r[lr]"],{t:"lr"}), sl=simulateKeys(cm,ev,[..."r[l]"],{t:"lr"}), br=simulateKeys({...cm,rows:["R..E"]},ev,[..."[rr]"],{t:"rl"});
    const still=st.S.c===1&&st.S.flp.length===1&&st.acts===2&&sl.S.c===0&&br.k==="end"&&br.S.c===2&&br.acts===2;
    res.push({id:"trucos",title:"Trucos: cada uno en su color, solo con la secuencia rápida y sin mover a GENI",ok:cells&&iss&&fastW&&slowL&&still,info:`colores:${cells?"ok":"✖"} secuencias:${iss?"ok":"✖"} rápido gana:${fastW?"ok":"✖"} de a una no:${slowL?"ok":"✖"} sin moverse:${still?"ok":"✖"}`}); }
  /* con 2 estrellas en todo lo anterior de la parte alcanza para abrir cada grupo */
  PARTS.forEach(p=>{ let before=0; GROUPS.filter(g=>g.part===p.id).forEach(g=>{ const ok=g.need<=before*2; res.push({id:g.id,title:"Grupo "+g.title,ok,info:`pide ${g.need}, máx ${before*3}`}); before+=MISSIONS.filter(m=>m.grp===g.id).length; }); });
  /* Python: errores en español con línea, bucle infinito que explota, def después de la llamada y la 3.ª estrella por líneas */
  if(ED.kind==="python"){ const mp={rows:["R....E"],cls:4,tools:""}, run=c=>{ const r=parsePy(c); return r.ok?simulate(mp,r.prog):{k:"pyerr",ln:r.ln,msg:r.msg}; };
    const a=run("derecha"), b=run("while True:\n    x = 1"), c=run("ir()\ndef ir():\n    derecha()"), d=run("def ir(n):\n    repetir(n):\n        derecha()\nir(5)"), f=run("for i in range(5):\n    derecha()"), e=run("si True\n    derecha()");
    res.push({id:"py",title:"Python: errores, bucles infinitos y parámetros",ok:a.k==="pyerr"&&a.ln===1&&b.k==="boom"&&c.k==="pyerr"&&/más arriba/.test(c.msg)&&d.k==="win"&&e.k==="pyerr"&&/«:»/.test(e.msg)&&f.k==="win",info:`derecha → ${a.k} · while True → ${b.k} · llamada antes del def → ${c.k} · ir(5) → ${d.k} · si sin «:» → ${e.k} · for → ${f.k}`});
    /* si color == roja: gana en las dos celdas (roja y amarilla, con un si adentro del sino y voltereta); un solo =, un color que no existe,
       el color sin comparar, comillas, if y else son errores */
    const cm={rows:["RX.E"],cls:4,tools:"ptce",strict:true}, crun=(rows,c)=>{ const r=parsePy(c); return r.ok?simulate({...cm,rows},r.prog):{k:"pyerr",ln:r.ln,msg:r.msg}; };
    const cif=q=>`repetir(3):\n    derecha()\n    ${q}`, g=cif(`si color == roja:\n        pintar()\n    sino:\n        si color != blanca:\n            voltereta()`);
    const c1=crun(["RX.E"],g), c2=crun(["RY.E"],g), c3=crun(["RX.E"],cif(`si color = roja:\n        pintar()`)), c4=crun(["RX.E"],cif(`si color == rojo:\n        pintar()`)), c5=crun(["RX.E"],cif(`si color:\n        pintar()`));
    const c6=crun(["RX.E"],cif(`si color == "roja":\n        pintar()`)), c7=crun(["RX.E"],cif(`if color == roja:\n        pintar()`)), c8=crun(["RX.E"],cif(`si color == roja:\n        pintar()\n    else:\n        voltereta()`));
    res.push({id:"pycolor",title:"Python: si color == roja: … sino:",ok:c1.k==="win"&&c2.k==="win"&&c3.k==="pyerr"&&/==/.test(c3.msg)&&c4.k==="pyerr"&&/roja/.test(c4.msg)&&c5.k==="pyerr"&&/comparar/.test(c5.msg)
        &&c6.k==="pyerr"&&/comillas/.test(c6.msg)&&c7.k==="pyerr"&&/se escribe si/.test(c7.msg)&&c8.k==="pyerr"&&/sino/.test(c8.msg),
      info:`roja → ${c1.k} · amarilla → ${c2.k} · un solo = → ${c3.k} · rojo → ${c4.k}${c4.msg?" ("+c4.msg+")":""} · sin comparar → ${c5.k} · comillas → ${c6.k} · if → ${c7.k} · else → ${c8.k}`});
    /* recursión: corta al llegar a la estrella; sin estrella en el camino explota; req "rec" pide que la función se llame a sí misma */
    const rec="def ir():\n    derecha()\n    ir()\n\ndef main():\n    ir()\n\nmain()\n", flat="def ir():\n    derecha()\n\ndef main():\n    ir()\n    ir()\n    ir()\n    ir()\n    ir()\n\nmain()\n";
    const r1=run(rec), r2=run(rec.replace("derecha","izquierda")), rp=parsePy(rec), fp=parsePy(flat);
    res.push({id:"pyrec",title:"Python: recursión",ok:r1.k==="win"&&r2.k!=="win"&&pyMissing(rp.prog,["rec"])===null&&pyMissing(fp.prog,["rec"])==="rec",
      info:`ir() que se llama → ${r1.k} · para el otro lado → ${r2.k} · rec: ${pyMissing(rp.prog,["rec"])??"ok"} / sin recursión: ${pyMissing(fp.prog,["rec"])??"ok"}`}); }
  /* regla: en cada parte los chicos hacen menos o igual cantidad de niveles que el juego normal (la edición Python tiene sus propias partes) */
  /* (las partes kidsOnly, como «Portales» y «Llaves», existen solo en chicos: no se comparan) */
  if(ED.kind!=="python") PARTS.forEach(p=>{ const n=MISSIONS.filter(m=>m.part===p.id).length; res.push({id:"cant"+p.id,title:"Cantidad de niveles de la parte "+p.id,ok:!!p.kidsOnly||n<=NORMAL_COUNT[p.id],info:p.kidsOnly?`${n} niveles (solo en chicos)`:`${n} niveles (juego normal: ${NORMAL_COUNT[p.id]})`}); });
  /* portales y llaves: cada portal tiene su pareja, la llave abre la puerta y sin llave la puerta es pared */
  { const pm={rows:["RkK.O","####.","E..O."],cls:1,tools:""}, a=simulate(pm,parseSol("r r r r")), b=simulate({...pm,rows:["R.K.O","####.","E..O."]},parseSol("r r"));
    const okP=[...MISSIONS,...CHALLENGES.flatMap(c=>c.levels)].every(m=>[...PORTALS].every(ch=>{ const n=m.rows.join("").split(ch).length-1; return n===0||n===2; }));
    res.push({id:"portal",title:"Portales y llaves",ok:a.k==="end"&&a.S.r===2&&a.S.c===3&&a.S.keys.includes("k")&&b.k==="crash"&&b.why==="door"&&okP,info:`llave + puerta + portal → ${a.k} en ${a.S?a.S.r+","+a.S.c:"-"} · sin llave → ${b.k}${b.why?" ("+b.why+")":""} · portales de a pares: ${okP?"sí":"no"}`}); }
  /* estudio de niveles: un mapa con de todo pasa; portal solo, puerta sin llave, llave sin puerta, sin robot y sin camino no */
  { const big=["R.k..#..O.","##.#.#.#.#","B.X.V..K..","..#.#.#.#.","Y.A.M.O..E"], c=n=>studioCheck(n), good=c(big);
    const bad=[["R.O.E"],["R.K.E"],["R.k.E"],["..O.E"],["R#E"]].map(c);
    /* energía: en «R..B..E» la batería está a 3 pasos y la estrella a 3 más: alcanza con 3, con 2 no */
    const en=["R..B..E"], e3=studioCheck(en,{energy:3}), e2=studioCheck(en,{energy:2}), enOk=e3.ok&&e3.stats.minEn===3&&!e2.ok;
    res.push({id:"studio",title:"Estudio de niveles: chequeo del mapa propio",ok:good.ok&&good.stats.len>0&&good.stats.tags.length===4&&bad.every(x=>!x.ok)&&enOk,info:`mapa con de todo: ${good.ok?"ok":good.issues.join(", ")} (${good.stats.len} pasos) · mal armados rechazados: ${bad.filter(x=>!x.ok).length}/5 · energía: mínimo ${e3.stats.minEn}${enOk?"":" ✖"}`}); }
  /* «Tu mundo»: cada repaso tiene los niveles de su lista (REVIEW_*), ninguno de funciones, y no se repite ningún id de nivel */
  { const RL=ED.kind==="chicos"?REVIEW_KIDS:ED.kind==="python"?REVIEW_PY:REVIEW_NORMAL, wants=RL.map(l=>l.length), want=wants.join(" y "), fn=MISSIONS.filter(m=>(m.part===12||m.part===13)&&(m.tools||"").includes("f")).map(m=>m.id), rp=[12,13].map(id=>MISSIONS.filter(m=>m.part===id).length), ids=MISSIONS.map(m=>m.id);
    res.push({id:"repaso",title:"Tu mundo: niveles de repaso",ok:rp.every((n,k)=>n===wants[k])&&!fn.length&&new Set(ids).size===ids.length,info:`parte 12: ${rp[0]} · parte 13: ${rp[1]} (se esperan ${want}) · ids repetidos: ${ids.length-new Set(ids).size}${fn.length?" · con funciones: "+fn.join(", "):""}`}); }
  /* mundo de repaso: sus partes están abiertas sin ninguna estrella (todos los grupos), no tienen desafío y cada una tiene sus niveles
     (de 5 a 8 por mundo; el experto, de 4 a 6) */
  { const rp=PARTS.filter(p=>p.review), gs=groupState({}), cnt=p=>MISSIONS.filter(m=>m.part===p.id).length;
    const shut=gs.filter(s=>rp.some(p=>p.id===s.g.part)&&!s.open), badN=rp.filter(p=>p.extra?cnt(p)<4||cnt(p)>6:cnt(p)<5||cnt(p)>8);
    /* sus niveles de eventos se ganan con los lugares con que arranca el robot y una acción por evento (el repaso está abierto aunque no se haya jugado Eventos) */
    const bigEv=MISSIONS.filter(m=>m.ev&&rp.some(p=>p.id===m.part)&&(parseEv(m.sol).length>EVR.cap0||(m.acts||1)>1));
    res.push({id:"repmundo",title:"Mundo de repaso: todo abierto",ok:rp.length>=2&&rp.some(p=>p.extra)&&!shut.length&&!badN.length&&!bigEv.length&&!CHALLENGES.some(c=>rp.some(p=>p.id===c.part))&&rp.every(p=>!p.after.length),
      info:rp.map(p=>`parte ${p.id}: ${cnt(p)}`).join(" · ")+(shut.length?" ✖ cerrados: "+shut.map(s=>s.g.id).join(","):"")+(badN.length?" ✖ cantidad":"")+(bigEv.length?" ✖ eventos de más: "+bigEv.map(m=>m.id).join(","):"")}); }
  return res;
}
