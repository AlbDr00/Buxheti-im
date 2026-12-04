const C="buxheti-im-v8";const A=["./","./index.html","./i18n.js","./qr.js","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(A.map(u=>new Request(u,{cache:"reload"})))));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=="bx-data").map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener("fetch",e=>{const u=new URL(e.request.url);if(u.origin!==location.origin||e.request.method!=="GET")return;
  const fresh=e.request.mode==="navigate"||/\.(html|js|json|webmanifest|txt)$/.test(u.pathname)||u.pathname.endsWith("/");
  e.respondWith(fetch(e.request,fresh?{cache:"no-store"}:{}).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
    .catch(()=>caches.match(e.request).then(r=>r||caches.match("./index.html"))))});
// ===== Njoftimet lokale =====
const NT={sq:{due1:"Nesër paguhet: ",due0:"Sot paguhet: ",dueX:"Ka kaluar afati: ",dIn:"Duhet të të kthejë: ",dOut:"Duhet ta kthesh: ",ins:"Sigurimi i veturës skadon",reg:"Regjistrimi i veturës skadon",svc:"Servisi i veturës po afrohet",days:n=>n<=0?" sot":n===1?" nesër":` për ${n} ditë`,km:n=>n<=0?`Ka kaluar me ${-n} km`:`Edhe ${n} km`,day:"A i shënove shpenzimet e sotme?",dayB:"Shtoji tani, që buxheti të jetë i saktë."},
 en:{due1:"Due tomorrow: ",due0:"Due today: ",dueX:"Overdue: ",dIn:"Should pay you back: ",dOut:"You should repay: ",ins:"Car insurance expires",reg:"Car registration expires",svc:"Car service is coming up",days:n=>n<=0?" today":n===1?" tomorrow":` in ${n} days`,km:n=>n<=0?`Overdue by ${-n} km`:`${n} km left`,day:"Did you record today's spending?",dayB:"Add it now to keep your budget accurate."},
 fr:{due1:"À payer demain : ",due0:"À payer aujourd'hui : ",dueX:"En retard : ",dIn:"Doit vous rembourser : ",dOut:"À rembourser : ",ins:"L'assurance auto expire",reg:"L'immatriculation expire",svc:"Entretien de la voiture bientôt",days:n=>n<=0?" aujourd'hui":n===1?" demain":` dans ${n} jours`,km:n=>n<=0?`Dépassé de ${-n} km`:`Encore ${n} km`,day:"Avez-vous noté vos dépenses du jour ?",dayB:"Ajoutez-les maintenant."},
 de:{due1:"Morgen fällig: ",due0:"Heute fällig: ",dueX:"Überfällig: ",dIn:"Soll dir zurückzahlen: ",dOut:"Du musst zurückzahlen: ",ins:"Kfz-Versicherung läuft ab",reg:"Kfz-Zulassung läuft ab",svc:"Auto-Service steht bald an",days:n=>n<=0?" heute":n===1?" morgen":` in ${n} Tagen`,km:n=>n<=0?`${-n} km überfällig`:`Noch ${n} km`,day:"Hast du die heutigen Ausgaben eingetragen?",dayB:"Trag sie jetzt ein."}};
const nd=d=>new Date(d.getFullYear(),d.getMonth(),d.getDate());
const dsS=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const eurS=v=>(Math.round(v*100)/100).toLocaleString("de-DE")+" €";
async function bxCheck(){try{if(!self.registration||Notification.permission!=="granted")return;const cc=await caches.open("bx-data");const r=await cc.match("/bx-reminders.json");if(!r)return;const D=await r.json();if(!D.on)return;
  const L=NT[D.lang]||NT.sq,c=D.cfg||{},now=new Date(),t0=nd(now),ym=`${t0.getFullYear()}-${String(t0.getMonth()+1).padStart(2,"0")}`;
  const sr=await cc.match("/bx-sent.json");const sent=sr?await sr.json():{};const out=[];const dd=a=>Math.round((nd(a)-t0)/864e5);
  if(c.due)(D.dues||[]).forEach(d=>{const dim=new Date(t0.getFullYear(),t0.getMonth()+1,0).getDate();const due=new Date(t0.getFullYear(),t0.getMonth(),Math.min(d.day||1,dim));const n=dd(due);
    if((D.paid&&D.paid[ym]&&D.paid[ym][d.id]))return;if(n===1||n===0||n===-1)out.push({k:`due-${d.id}-${ym}-${n}`,t:(n===1?L.due1:n===0?L.due0:L.dueX)+d.n,b:d.a?eurS(d.a):""})});
  if(c.debt)(D.debts||[]).forEach(b=>{const n=dd(new Date(b.due+"T00:00"));if(n===1||n===0||n===-1)out.push({k:`debt-${b.id}-${n}`,t:(b.dir==="out"?L.dIn:L.dOut)+b.n,b:eurS(b.left||0)+L.days(n)})});
  if(c.car&&D.veh){[["id",L.ins],["rd",L.reg]].forEach(([f,lbl])=>{if(!D.veh[f])return;const e=new Date(D.veh[f]+"T00:00");e.setFullYear(e.getFullYear()+1);const n=dd(e);if([14,7,1,0].includes(n))out.push({k:`veh-${f}-${D.veh[f]}-${n}`,t:lbl+L.days(n),b:e.toLocaleDateString("de-DE")})});
    if(D.veh.odo&&D.veh.sk){const left=D.veh.sk+D.veh.si-D.veh.odo;if(left<=500)out.push({k:`veh-svc-${D.veh.sk}`,t:L.svc,b:L.km(left)})}}
  if(c.day&&now.getHours()>=19&&(D.date!==dsS(t0)||!D.todayTx))out.push({k:`day-${dsS(t0)}`,t:L.day,b:L.dayB});
  for(const o of out){if(sent[o.k])continue;sent[o.k]=Date.now();await self.registration.showNotification(o.t,{body:o.b,icon:"icon-192.png?v=2",badge:"icon-192.png?v=2",tag:o.k,data:{url:"./"}})}
  const lim=Date.now()-90*864e5;Object.keys(sent).forEach(k=>{if(sent[k]<lim)delete sent[k]});await cc.put("/bx-sent.json",new Response(JSON.stringify(sent)))}catch(e){}}
self.addEventListener("periodicsync",e=>{if(e.tag==="bx-remind")e.waitUntil(bxCheck())});
self.addEventListener("message",e=>{if(e.data&&e.data.t==="bx-check")e.waitUntil(bxCheck())});
self.addEventListener("notificationclick",e=>{e.notification.close();e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(L=>{for(const c of L){if("focus" in c)return c.focus()}return self.clients.openWindow("./")}))});
