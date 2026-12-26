'use strict';
/* Señales de alerta. Cada una dice qué pasa, por qué y qué hacer. n: 3 urgente, 2 pronto, 1 aviso. */
function cuentasDe(D){
  const G=D.gastos.filter(g=>!g.anulado),costo=g=>g.doc==='Factura'?g.m/1.19:g.m,sum=a=>a.reduce((x,y)=>x+y,0);
  const C={G,costo,sum,cat:o=>{const r=[0,0,0,0];G.forEach(g=>{if(g.obra===o.id)r[g.c]+=costo(g)});return r},
    montoH:(o,h)=>h.m??o.neto*(o.iva?1.19:1)*h.p/100,venta:o=>o.neto+sum(o.hit.filter(h=>h.m!=null).map(h=>h.m/(o.iva?1.19:1))),
    uso:o=>sum(o.pre)?sum(C.cat(o))/sum(o.pre):0};
  C.uti=o=>C.venta(o)-sum(C.cat(o).map((g,i)=>Math.max(g,o.pre[i])));return C;
}
function diasEntre(a,b){return Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5)}
/* avance que debería llevar la obra según sus fechas */
function esperado(o,hoy){if(!o.ini||!o.fin||o.fin<=o.ini)return null;return Math.max(0,Math.min(100,Math.round(diasEntre(o.ini,hoy)/diasEntre(o.ini,o.fin)*100)))}
/* días de trabajo (lunes a viernes) sin cierre, sin contar hoy */
function sinCierre(D,o,hoy){const L=D.diario.filter(x=>x.obra===o.id).map(x=>x.d).sort();let desde=L.at(-1)||(o.ini&&o.ini<hoy?o.ini:null);if(!desde)return 0;let n=0;const d=new Date(desde+'T12:00'),h=new Date(hoy+'T12:00');if(L.length)d.setDate(d.getDate()+1);for(;d<h&&n<60;d.setDate(d.getDate()+1))if(d.getDay()%6)n++;return n}
function alertas(D,hoy){
  const C=cuentasDe(D),A=[],CAT=['Materiales','Mano de obra','Fletes y maquinaria','Otros'],p=n=>'$'+Math.round(n).toLocaleString('es-CL'),pl=(n,a,b)=>`${n} ${n===1?a:b}`,dx=n=>n===0?'hoy':n===1?'mañana':`en ${n} días`;
  const add=(k,n,t,s,ob,ac)=>A.push({k,n,t,s,ob,ac});
  for(const o of D.obras){
    if(o.est==='Activa'){
      const c=C.cat(o),tp=C.sum(o.pre),tg=C.sum(c),es=esperado(o,hoy),pb=D.diario.find(x=>x.obra===o.id&&x.prob&&!x.resuelto),sc=sinCierre(D,o,hoy),fa=o.fin?diasEntre(hoy,o.fin):null;
      if(pb)add('pb'+o.id+pb.d,pb.para?3:2,pb.para?`${o.n} está detenida`:`Problema en ${o.n}`,`${pb.prob} (${pb.q})`,o.id,['Marcar resuelto',{rs:`${pb.obra}|${pb.d}|${pb.uid}`}]);
      if(!tp)add('sp'+o.id,1,`${o.n} no tiene presupuesto`,'Sin presupuesto no te puedo avisar si se pasa de gasto.',o.id,['Agregar',{eob:o.id}]);
      else if(tg>tp)add('pp'+o.id,3,`${o.n} pasó el presupuesto`,`Lleva ${p(tg-tp)} sobre lo presupuestado, con ${o.av}% de avance.`,o.id,['Ver costos',{ob:o.id}]);
      else{c.forEach((g,i)=>{const r=o.pre[i];if(g>r*1.03&&g-r>1000)add('pc'+o.id+i,3,`${CAT[i]} pasó lo presupuestado`,`${o.n}: ${p(g-r)} de más.`,o.id,['Ver costos',{ob:o.id}]);else if(r&&g/r>=.85&&g/r*100>o.av+10)add('pc'+o.id+i,2,`${CAT[i]} está por agotarse`,`${o.n}: usó ${Math.round(g/r*100)}% y la obra va en ${o.av}%.`,o.id,['Ver costos',{ob:o.id}])});
        if(tg/tp*100>o.av+20)add('ri'+o.id,2,`${o.n} gasta más rápido de lo que avanza`,`Gasto ${Math.round(tg/tp*100)}%, avance ${o.av}%.`,o.id,['Ver costos',{ob:o.id}])}
      if(fa!=null&&fa<0&&o.av<100)add('fe'+o.id,3,`${o.n} pasó su fecha de entrega`,`Era hace ${pl(-fa,'día','días')} y va en ${o.av}%.`,o.id,['Ver obra',{ob:o.id}]);
      else if(es!=null&&o.av<es-15)add('at'+o.id,fa<=10?3:2,`${o.n} va atrasada`,`Debería ir en ${es}% y va en ${o.av}%. Entrega ${dx(fa)}.`,o.id,['Ver obra',{ob:o.id}]);
      else if(fa!=null&&fa<=7&&o.av<100)add('en'+o.id,2,`${o.n} se entrega ${dx(fa)}`,`Va en ${o.av}%.`,o.id,['Ver obra',{ob:o.id}]);
      if(sc>=2)add('sc'+o.id,sc>=4?3:2,`${o.n} lleva ${sc} días sin cierre`,'Nadie registró qué se hizo.',o.id,['Avisarle',{rec:o.id}]);
    }
    o.hit.forEach((h,i)=>{if(h.ok||!h.f||o.est==='En pausa')return;const n=diasEntre(hoy,h.f);if(n<0)add('co'+o.id+i,3,`${o.c} debe ${p(C.montoH(o,h))}`,`${h.n}, ${o.n}. Venció hace ${pl(-n,'día','días')}.`,o.id,['Cobrar',{cobra:`${o.id}|${i}`}]);else if(n<=5)add('co'+o.id+i,2,`Cobro de ${p(C.montoH(o,h))} ${dx(n)}`,`${o.c}: ${h.n}.`,o.id,['Cobrar',{cobra:`${o.id}|${i}`}])});
  }
  for(const g of D.gastos)if(g.cor&&!g.anulado)add('cg'+g.id,2,`${g.q} pide corregir un gasto`,`${g.p}, ${p(g.m)}: ${g.cor}`,g.obra,['Revisar',{ed:g.id}]);
  for(const c of D.clientes){
    if(c.et==='Visita'&&c.fv){const n=diasEntre(hoy,c.fv);if(n<0)add('cl'+c.id,2,`¿Cómo te fue con ${c.n}?`,`La visita era hace ${pl(-n,'día','días')}. Actualiza su etapa.`,null,['Actualizar',{ecl:c.id}]);else if(n<=1)add('cl'+c.id,n?1:2,`Visita a ${c.n} ${dx(n)}${c.hv?` a las ${c.hv}`:''}`,[c.que,c.l].filter(Boolean).join(', '),null,['Ver',{ecl:c.id}])}
    else if(c.et==='Por enviar'){const n=diasEntre(c.fe,hoy);if(n>=2)add('cl'+c.id,n>=5?3:2,`${c.n} espera su cotización`,`${c.que}. Pendiente hace ${n} días.`,null,['Actualizar',{ecl:c.id}])}
    else if(c.et==='Enviada'){const n=diasEntre(c.fe,hoy),s=c.seg?diasEntre(c.seg,hoy):n-4;if(s>=0)add('cl'+c.id,2,`${c.n} no ha respondido`,`${c.que}${c.neto?`, ${p(c.neto)} neto`:''}. Enviada hace ${pl(n,'día','días')}.`,null,['Escribirle',{esc:c.id}])}
    else if(c.et==='Ganada'&&!c.obra)add('cl'+c.id,2,`${c.n} aceptó`,`${c.que}. Falta activar la obra.`,null,['Activar obra',{act:c.id}]);
  }
  for(const t of D.tareas){if(t.ok)continue;const n=t.f?diasEntre(hoy,t.f):null,o=D.obras.find(o=>o.id===t.obra);if(t.tipo==='p'){const e=diasEntre(t.creado.slice(0,10),hoy);if(n!=null&&n<0||n==null&&e>=7)add('ta'+t.id,2,`Posventa sin resolver: ${o?.c||''}`,`${t.n}. Lleva ${pl(e,'día','días')}.`,t.obra,['Ver',{pes:'pos'}])}else if(n!=null&&n<=0)add('ta'+t.id,n<0?2:1,t.n,n<0?`Atrasada hace ${pl(-n,'día','días')}.`:'Es para hoy.',t.obra,['Lista',{lis:t.id}])}
  if((D.peso||0)>36e7)add('esp',2,'Queda poco espacio para fotos','Quedan menos de 90 MB. Conviene ampliar el espacio.',null,null);
  return A.sort((a,b)=>b.n-a.n);
}
if(typeof module!=='undefined')module.exports={alertas,cuentasDe,esperado,sinCierre,diasEntre};
