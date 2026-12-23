{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const EX=Object.fromEntries(EXOS.map(e=>[e.id,e]));
const MU={quadriceps:'Cuisses (avant)',hamstrings:'Cuisses (arrière)',glutes:'Fessiers',calves:'Mollets et chevilles',adductors:'Intérieur des cuisses',abductors:'Extérieur des hanches',abdominals:'Abdominaux',obliques:'Obliques',chest:'Poitrine',shoulders:'Épaules',biceps:'Biceps',triceps:'Triceps',forearms:'Avant-bras',lats:'Grand dorsal','middle back':'Milieu du dos','lower back':'Bas du dos',traps:'Trapèzes',neck:'Nuque'};
const CAT={machine:'Machines',poulie:'Poulies',haltere:'Haltères',corps:'Sans matériel',cardio:'Cardio',etirement:'Étirements',mobilite:'Échauffement',rouleau:'Automassage'};
const UN={machine:'Machine',poulie:'Poulie',haltere:'Haltères',corps:'Sans matériel',cardio:'Cardio',etirement:'Étirement',mobilite:'Échauffement',rouleau:'Automassage'};
const JT={genoux:'Genoux',chevilles:'Chevilles et pieds',hanches:'Hanches',dos:'Bas du dos',epaules:'Épaules',poignets:'Coudes et poignets',nuque:'Nuque'};
const JOURS=['Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi','Dimanche'];
const SANTE={coeur:'Maladie du cœur, ou tension trop haute',poitrine:'Douleur dans la poitrine, au repos ou à l’effort',malaise:'Malaise ou perte de connaissance dans les 12 derniers mois',chronique:'Diabète, asthme mal contrôlé ou autre maladie chronique',traitement:'Traitement pour le cœur, la tension ou une maladie chronique',os:'Opération, fracture ou problème d’articulation aggravé par le sport',grossesse:'Grossesse, ou accouchement récent',surveille:'Un médecin m’a dit de ne faire du sport que sous surveillance'};

/* ---------- données gardées dans le navigateur ---------- */
const CLE='foulee-v1',VIDE={p:null,d:null,run:0,log:[],kg:{},son:1};
let S={...VIDE};
const garde=()=>{try{localStorage.setItem(CLE,JSON.stringify(S))}catch{}};
const lis=o=>{if(o&&typeof o==='object'&&Array.isArray(o.log))S={...VIDE,...o}};
try{lis(JSON.parse(localStorage.getItem(CLE)))}catch{}
const EXEMPLE={age:30,sexe:'',taille:172,poids:70,course:0,salle:0,but:'course',acces:1,jours:[0,2,4,5],doul:[],sante:[],feu:0};
const P=()=>S.p||EXEMPLE;

/* ---------- petits outils ---------- */
const jourCle=t=>{const d=new Date(t);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const ajd=()=>(new Date().getDay()+6)%7;
const dateDe=i=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-ajd()+i);return d};
const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const duree=s=>s<60?s+' s':Math.floor(s/60)+' min'+(s%60?' '+s%60:'');
const nb=x=>String(Math.round(x*10)/10).replace('.',',');
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const gif=(e,x='')=>`<span class="gif ${/etirement|mobilite|rouleau/.test(e.c)?'lent':''} ${x}"><img src="img/${e.id}.webp" loading="lazy" decoding="async" alt="${esc(e.n)} : ${e.vue?'deux vues':'position de départ, puis position d’arrivée'}"></span>`;
const carte=e=>`<button data-exo="${e.id}">${gif(e)}<strong>${e.n}</strong><span>${UN[e.c]}, ${MU[e.p[0]].toLowerCase()}</span></button>`;
function corps({pri=[],sec=[],clic=0,net=0,titre='Carte des muscles'}){
  const cote=c=>CORPS.filter(g=>g.c===c).map(g=>{
    const cl=pri.includes(g.m)?'pri':sec.includes(g.m)?'sec':'',libre=MU[g.m];
    return `<g data-m="${g.m}" class="${cl}" ${clic&&libre?`role="button" tabindex="0" aria-label="${MU[g.m]}"`:''}>${clic&&libre?`<title>${MU[g.m]}</title>`:''}<path d="${g.d}"/>${g.miroir?`<path transform="translate(660.46 0) scale(-1 1)" d="${g.d}"/>`:''}</g>`}).join('')+`<path class="ctr" d="${CONTOUR[c]}"/>`;
  return `<svg class="corps ${clic?'clic':''} ${net?'net':''}" viewBox="0 -4 1321 1216" ${clic?'role="group"':'role="img"'} aria-label="${titre}"><g>${cote('front')}</g><g transform="translate(660.46 0)">${cote('back')}</g></svg>`}

/* ---------- plan de course : [secondes, 1 = courir | 0 = marcher] ---------- */
const rep=(n,c,m,f)=>[...Array(n)].flatMap(()=>[[c,1],[m,0]]).concat([[f,1]]);
const s3=[[90,1],[90,0],[180,1],[180,0],[90,1],[90,0],[180,1]],s4=[[180,1],[90,0],[300,1],[150,0],[180,1],[90,0],[300,1]];
const PLAN=[rep(7,60,90,60),rep(7,60,90,60),rep(7,60,90,60),rep(5,90,120,90),rep(5,90,120,90),rep(5,90,120,90),s3,s3,s3,s4,s4,s4,
  [[300,1],[180,0],[300,1],[180,0],[300,1]],[[480,1],[300,0],[480,1]],[[1200,1]],
  [[300,1],[180,0],[480,1],[180,0],[300,1]],[[600,1],[180,0],[600,1]],[[1500,1]],
  ...[1500,1500,1500,1680,1680,1680,1800,1800,1800].map(x=>[[x,1]])];
const AVANT=[20,20,25,25,30,30]; // minutes de marche rapide avant le plan
const segs=i=>i<0?[[AVANT[i+6]*60,0]]:PLAN[Math.min(i,26)];
const nomCourse=i=>i<0?`Marche rapide ${i+7} sur 6`:i>26?'Course continue':`Semaine ${Math.floor(i/3)+1}, course ${i%3+1}`;
const somme=(g,k)=>g.filter(x=>x[1]===k).reduce((a,x)=>a+x[0],0);
const resume=i=>{const g=segs(i);if(i<0)return duree(g[0][0])+' de marche rapide';const c=somme(g,1),m=somme(g,0);return `${duree(c)} de course`+(m?`, ${duree(m)} de marche`:' sans pause')};
const barre=(g,max)=>`<span class="bar" aria-hidden="true"${max?` style="width:${g.reduce((a,x)=>a+x[0],0)/max*100}%"`:''}>${g.map(x=>`<i class="${x[1]?'c':''}" style="flex-grow:${x[0]}"></i>`).join('')}</span>`;

/* ---------- adaptation au profil ---------- */
const imc=p=>p.poids/(p.taille/100)**2;
const doux=p=>p.course==0&&p.age>=18&&(imc(p)>=30||p.age>=60);
const depart=p=>doux(p)?-6:[0,6,18][p.course];
const bloque=p=>p.sante.length>0&&!p.feu;
const basse=p=>p.doul.filter(z=>/genoux|chevilles|hanches|dos/.test(z));
const maison=p=>p.acces==0||p.age<14;
const SUB={
  genoux:{presse:'pont-fessier',goblet:'leg-curl-assis',squat:'pont-fessier',fentes:'pont-une-jambe'},
  dos:{goblet:'presse','rowing-poulie':'rowing-machine','mollets-debout':'mollets-assis',superman:'dead-bug'},
  epaules:{'developpe-machine':'rotation-externe','epaules-machine':'face-pull','tirage-vertical':'tirage-serre','gainage-lateral':'dead-bug','pompes-inclinees':'pont-fessier'},
  poignets:{'developpe-machine':'oiseau-machine',goblet:'presse','biceps-machine':'curl-marteau','triceps-machine':'triceps-corde','pompes-inclinees':'gainage'},
  nuque:{'epaules-machine':'face-pull'},
  chevilles:{'mollets-debout':'leg-curl-assis','mollets-assis':'leg-curl-assis'},
  hanches:{fentes:'pont-fessier'}};
const aEviter=(e,p)=>e.j.filter(z=>p.doul.includes(z));
const LISTES={A:['presse','developpe-machine','rowing-poulie','leg-curl-assis','mollets-debout','gainage'],B:['goblet','tirage-vertical','epaules-machine','abducteurs','mollets-assis','face-pull','dead-bug'],
  mA:['squat','pompes-inclinees','pont-fessier','superman','gainage'],mB:['fentes','pont-une-jambe','kickback','gainage-lateral','dead-bug']};
function exosSalle(p,v){
  let l=[...LISTES[(maison(p)?'m':'')+v]];
  if(p.but==='muscle'&&!maison(p))l.splice(-1,0,v==='A'?'triceps-corde':'biceps-machine');
  if(p.age>=65)l.push('balancier-cote');
  const out=[],chg=[];
  for(let id of l){const o=id;let k=0;
    while(aEviter(EX[id],p).length&&k++<3){const z=aEviter(EX[id],p).find(z=>SUB[z]?.[id]);if(!z){id=null;break}id=SUB[z][id]}
    if(id&&aEviter(EX[id],p).length)id=null;
    if(id!==o)chg.push([o,id&&!out.includes(id)&&!l.includes(id)?id:null]);
    if(id&&!out.includes(id))out.push(id)}
  return{l:out,chg}}
const HAUT=/chest|shoulders|triceps|biceps|lats|middle back|traps|forearms/;
const pasKg=e=>e.c==='haltere'?1:e.c==='poulie'?2.5:5;
function charge(e){if(!e.k)return null;if(S.kg[e.id]!=null)return S.kg[e.id];
  const p=P(),h=HAUT.test(e.p[0]);let v=Math.min(p.poids,110)*e.k;if(p.sexe!=='h')v*=h?.65:.8;if(p.age>=60||p.age<18)v*=.75;
  const s=pasKg(e);return Math.max(s,Math.floor(v/s)*s)}
const nSalle=()=>S.log.filter(x=>x.type==='G'&&x.ok).length;
const nSeries=p=>p.salle==0&&nSalle()<6?2:3;

/* répartition de la semaine : on évite deux courses ou deux séances de salle d'affilée */
const TYPES={course:['R','RG','RGR','RGRG','RGRGR','RGRGRS','RGRGRS-'],muscle:['G','GR','GRG','GRGR','GRGRS','GRGRGS','GRGRGS-'],souple:['R','RG','RGS','RSGR','RGSRG','RGSRGS','RGSRGS-'],sante:['R','RG','GRG','RGRG','RGSRG','RGSRGS','RGSRGS-']};
function semaine(p){
  const j=[...p.jours].sort(),n=j.length;if(!n)return{};
  const src=TYPES[p.but][n-1].split('');let best=null,min=1e9;
  const vu=new Set(),va=(a,r)=>{if(min===0)return;if(!r.length){let c=0;for(let i=0;i<n;i++){const k=(i+1)%n;if(n>1&&(j[k]-j[i]+7)%7===1&&a[i]===a[k])c+=a[i]==='R'?5:a[i]==='G'?6:1}if(c<min){min=c;best=a}return}
    const f=new Set();r.forEach((x,i)=>{if(f.has(x))return;f.add(x);va([...a,x],r.filter((_,k)=>k!==i))})};
  va([],src);const o={};j.forEach((d,i)=>{if(best[i]!=='-')o[d]=best[i]});return o}

/* ---------- construction des séances ---------- */
const T=(sec,titre,x={})=>({k:'t',sec,titre,...x});
function tenir(ids,p){const o=[];for(const id of ids){const e=EX[id];if(aEviter(e,p).length)continue;
  o.push(T(6,e.n,{e:id,prep:1,sous:'Mets-toi en place'}));
  if(e.cote){o.push(T(e.hold,e.n,{e:id,sous:'Côté gauche'}),T(4,'Change de côté',{e:id,prep:1}),T(e.hold,e.n,{e:id,sous:'Côté droit'}))}
  else o.push(T(e.hold,e.n,{e:id,sous:e.st[0]}))}return o}
const ROUT={
  avant:{n:'Échauffement avant de courir',d:'En mouvement, sans tenir les positions.',l:['cercles-chevilles','balancier-avant','balancier-cote','montee-genou','ouverture-bras']},
  apres:{n:'Après la course',d:'Mollets, hanches, cuisses et fessiers : tout ce que la course raidit.',l:['etir-mollet','etir-soleaire','etir-hanche','etir-quadriceps','etir-ischio','etir-fessier']},
  complet:{n:'Souplesse du corps entier',d:'Pour les jours sans course, muscles chauds.',l:['chat','etir-mollet','etir-hanche','etir-ischio','etir-fessier','etir-adducteur','etir-rotation','etir-poitrine','etir-flanc','etir-enfant']},
  haut:{n:'Nuque, épaules et dos',d:'Après la salle ou une journée d’écran.',l:['cercles-epaules','etir-nuque','etir-epaule','etir-triceps','etir-poitrine','etir-haut-dos','etir-avant-bras']},
  reveil:{n:'Réveil des articulations',d:'Chaque matin, de la cheville au poignet. Aucun effort.',l:['cercles-chevilles','montee-genou','cercles-hanche','chat','cercles-bras','cercles-poignets']},
  rouleau:{n:'Automassage',d:'Avec un rouleau et une balle, les jours de jambes lourdes.',l:['rouleau-cuisses','rouleau-mollets','balle-pied']}};
const fini=s=>{s.min=Math.max(1,Math.round(s.steps.reduce((a,x)=>a+(x.k==='t'?x.sec:x.k==='s'?x.n*45+(x.n-1)*x.repos+120:20),0)/60));return s};
const seanceRoutine=k=>fini({type:'S',titre:ROUT[k].n,texte:ROUT[k].d,steps:tenir(ROUT[k].l,P())});
function seanceCourse(i){const p=P(),b=basse(p);
  const fin=[{k:'p',titre:'Place aux étirements',sous:'Rentre au calme, prends un tapis ou une serviette, puis continue.'},...tenir(['etir-mollet','etir-soleaire','etir-hanche','etir-ischio','etir-fessier'],p)];
  if(b.length){const velo=!maison(p);return fini({type:'V',titre:velo?'Vélo doux et étirements':'Marche douce et étirements',texte:`Course en pause : ${b.map(z=>JT[z].toLowerCase()).join(', ')}. On garde le souffle sans l’impact.`,
    steps:[T(300,velo?'Pédale tranquillement':'Marche tranquillement',velo?{e:'velo'}:{}),T(900,velo?'Résistance légère, tu peux parler':'Allure confortable',velo?{e:'velo'}:{}),T(180,'Ralentis',velo?{e:'velo'}:{}),...fin]})}
  const g=segs(i);let c=0;const tot=g.filter(x=>x[1]).length;
  return fini({type:'R',run:i,titre:i<0?'Marche rapide et étirements':'Course et étirements',texte:nomCourse(i)+' : '+resume(i)+'.',segs:g,
    steps:[T(300,'Marche pour t’échauffer',{sous:'De plus en plus vite'}),...(i<0?[]:tenir(['cercles-chevilles','balancier-avant','montee-genou'],p)),
      ...g.map(([s,k])=>k?T(s,'Cours',{cours:1,sous:tot>1?`Course ${++c} sur ${tot}, tu dois pouvoir parler`:'Tu dois pouvoir parler'}):T(s,i<0?'Marche rapide':'Marche',{sous:i<0?'Assez vite pour avoir chaud, tu peux parler':'Récupère, respire'})),
      T(300,'Marche pour récupérer',{sous:'Laisse le souffle redescendre'}),...fin]})}
function seanceSalle(v){const p=P(),{l,chg}=exosSalle(p,v),m=maison(p),n=nSeries(p);
  const mob=tenir(['cercles-bras','montee-genou'],p);
  return fini({type:'G',v,titre:m?`Renforcement ${v}, à la maison`:`Salle, séance ${v}`,texte:`${l.length} exercices, tout le corps.`,chg,
    steps:[m?T(180,'Marche sur place, monte les genoux',{sous:'Pour t’échauffer'}):T(300,'Échauffement sur tapis',{e:'tapis-marche',sous:'Marche rapide, 5 à 6 km/h'}),...mob,
      ...l.map(id=>{const e=EX[id];return{k:'s',e:id,titre:e.n,n,repos:e.hold?45:90,rep:e.hold?e.hold+' secondes'+(e.cote?' par côté':''):(12+' répétitions'+(e.cote?' par côté':''))}}),
      ...tenir(['etir-poitrine','etir-hanche','etir-dos'],p)]})}
const seanceSouple=()=>seanceRoutine('complet');
function etatSemaine(){ // ce qui est prévu et fait, jour par jour
  const p=P(),pl=semaine(p),a=ajd();let r=S.run,g=nSalle();
  return JOURS.map((_,i)=>{const cle=jourCle(dateDe(i)),avant=S.debut&&dateDe(i)<new Date(S.debut).setHours(0,0,0,0),faits=S.log.filter(x=>jourCle(x.t)===cle),ty=pl[i];let s=null;
    if(ty&&!faits.length&&!avant){const passe=i<a;s=ty==='R'?seanceCourse(passe?S.run:r):ty==='G'?seanceSalle('AB'[(passe?nSalle():g)%2]):seanceSouple();if(!passe){if(s.type==='R')r++;if(ty==='G')g++}}
    return{i,ty,faits,s,avant,passe:i<a,auj:i===a}})}
function raisons(){const p=P(),o=[];
  if(!S.p)return['Ceci est un exemple. Remplis ton profil pour obtenir ta vraie semaine.'];
  const pl=semaine(p),v=Object.values(pl);
  o.push(`${v.length} jour${v.length>1?'s':''} de sport : ${v.filter(x=>x==='R').length} de course, ${v.filter(x=>x==='G').length} de renforcement`+(v.includes('S')?', et de la souplesse.':'.'));
  if(p.jours.length===7)o.push('Tu avais coché 7 jours. J’en ai gardé 6 : le repos fait partie de l’entraînement.');
  const s=Object.keys(pl).map(Number).sort();if(s.some(d=>pl[d]==='R'&&pl[(d+1)%7]==='R'))o.push('Deux courses se suivent avec tes jours actuels. Espace-les si tu peux.');
  if(doux(p))o.push('Tu commences par 6 marches rapides avant de courir. Tes tendons ont besoin de ce temps pour s’habituer aux impacts.');
  else if(p.course>0)o.push(`Tu cours déjà un peu : le plan démarre à la semaine ${Math.floor(depart(p)/3)+1}.`);
  if(p.age>=18&&imc(p)<17)o.push('Ton poids est bas pour ta taille. Parles-en à un médecin avant d’augmenter l’entraînement.');
  if(p.age<14)o.push('Avant 14 ans : renforcement au poids du corps, avec un adulte. La salle attendra.');else if(p.age<18)o.push('Avant 18 ans : charges légères, la technique d’abord. Demande au coach de regarder tes premières séries.');
  if(p.age>=65)o.push('Un exercice d’équilibre termine chaque séance de renforcement.');else if(p.age>=50)o.push('Garde toujours les 5 minutes d’échauffement : les tendons mettent plus de temps à être prêts.');
  if(nSeries(p)===2)o.push('2 séries par exercice pour tes 6 premières séances, puis 3.');
  if(basse(p).length)o.push('La course est remplacée par du vélo ou de la marche tant que tu as mal : '+basse(p).map(z=>JT[z].toLowerCase()).join(', ')+'.');
  const vu=new Set();for(const w of 'AB')for(const[a,b]of exosSalle(p,w).chg)if(!vu.has(a)){vu.add(a);o.push(b?`À la place de « ${EX[a].n} » : ${EX[b].n.toLowerCase()}, pour ménager la zone sensible.`:`« ${EX[a].n} » : en pause tant que la zone est sensible.`)}
  if(p.sante.includes('grossesse'))o.push('Grossesse ou accouchement récent : les consignes de ta sage-femme passent avant ce programme.');
  return o}

/* ---------- vue Semaine ---------- */
let SE={}; // séances proposées à l'écran, par clé
const ouvre=(k,s)=>{SE[k]=s;return k};
function vueSemaine(){
  const p=P(),et=etatSemaine(),t=et[ajd()],h=$('#auj');SE={};
  const date=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'});
  if(!S.p)h.innerHTML=`<h1>Cours, étire-toi, découvre la salle. Sans te blesser.</h1><p>Donne ton âge, ta taille et tes douleurs éventuelles. Tu obtiens une semaine à ta mesure, des séances guidées et chaque machine expliquée en photos.</p><div class="ligne"><a class="btn clair" href="#profil">Créer mon programme</a><a class="btn vide" href="#salle">Ma première fois à la salle</a></div>`;
  else if(bloque(p))h.innerHTML=`<h1>Vois un médecin avant de commencer</h1><p>Tu as signalé : ${p.sante.map(k=>SANTE[k].toLowerCase()).join(' ; ')}. Le programme s’ouvre dès que tu as son accord. En attendant, tu peux explorer les exercices.</p><p><b>Douleur dans la poitrine ou malaise maintenant ? Appelle le 112, ou le 15 en France.</b></p><div class="ligne"><a class="btn clair" href="#profil">J’ai l’accord de mon médecin</a></div>`;
  else if(t.faits.length)h.innerHTML=`<p>Aujourd’hui, ${date}</p><h1>C’est fait. Bien joué.</h1><p>${esc(t.faits.map(x=>x.n).join(', '))}. Bois, mange correctement et dors : c’est maintenant que ton corps progresse.</p><div class="ligne"><button class="btn vide" data-routine="haut">Quelques étirements en plus</button></div>`;
  else if(t.s)h.innerHTML=`<p>Aujourd’hui, ${date}</p><h1>${t.s.titre}</h1><p>${t.s.texte} Environ ${t.s.min} minutes.</p>${t.s.segs?barre(t.s.segs):''}<div class="ligne"><button class="btn clair" data-go="${ouvre('auj',t.s)}">Démarrer la séance</button><button class="btn vide" data-voir="auj">Voir le détail</button></div>`;
  else h.innerHTML=`<p>Aujourd’hui, ${date}</p><h1>Jour de repos</h1><p>Tes muscles et tes tendons se renforcent pendant les pauses. Si tu veux bouger, reste doux.</p><div class="ligne"><button class="btn clair" data-routine="reveil">Réveiller mes articulations</button></div>`;
  const mus=t.s&&!t.faits.length?[...new Set(t.s.steps.filter(x=>x.e&&(t.s.type!=='G'||x.k==='s')).flatMap(x=>EX[x.e].p))]:[];if(t.s?.type==='R')mus.push('quadriceps','calves','hamstrings');
  $('#corps1').innerHTML=corps({pri:S.p?mus:['quadriceps','glutes','calves'],clic:1,titre:'Choisis une partie du corps'});$('#legende').textContent=S.p&&mus.length?'En rouge, ce que tu travailles aujourd’hui. Touche un muscle pour voir ses exercices.':'Touche un muscle pour voir ses exercices.';
  $('#titresem').textContent=S.p?'Ta semaine':'Un exemple de semaine';$('#titreadapt').textContent=S.p?'Adapté pour toi':'Comment ça s’adapte';
  $('#lanes').innerHTML=S.p&&bloque(p)?'<p>Ta semaine apparaîtra ici après l’accord de ton médecin.</p>':et.map(d=>{
    const cl=`couloir ${d.auj?'auj':''}`,j=`<b>${JOURS[d.i]}</b>`;
    if(d.faits.length)return`<div class="${cl}">${j}<div><strong>${esc(d.faits.map(x=>x.n).join(', '))}</strong><span>${d.faits.reduce((a,x)=>a+x.min,0)} min</span></div><span class="et">Fait</span></div>`;
    if(!d.s)return`<div class="${cl}">${j}<div><strong>${d.avant?'Avant ton programme':'Repos'}</strong></div><span class="et">${d.auj?'Aujourd’hui':''}</span></div>`;
    return`<button class="${cl}" data-voir="${ouvre('j'+d.i,d.s)}">${j}<div><strong>${d.s.titre}</strong><span>${d.s.texte}</span></div><span class="et">${d.passe?'Pas faite':d.s.min+' min'}</span></button>`}).join('');
  $('#raisons').innerHTML=raisons().map(r=>`<li>${r}</li>`).join('');
  const l=[...S.log].reverse().slice(0,8);
  $('#hist').innerHTML=l.length?`<p>${S.log.length} séance${S.log.length>1?'s':''} au total, ${S.log.reduce((a,x)=>a+x.min,0)} minutes.</p><ul class="hist">${l.map(x=>`<li><div><b>${esc(x.n)}</b><br><span class="petit">${new Date(x.t).toLocaleDateString('fr-FR',{day:'numeric',month:'long'})}, ${x.min} min${x.d?`, douleur ${x.d} sur 10`:''}</span></div><button class="oter" data-oter="${x.t}">Supprimer</button></li>`).join('')}</ul>`:'<p>Rien pour l’instant. Ta première séance s’affichera ici.</p>'}

/* ---------- vue Exercices ---------- */
const F={m:'',c:'',q:''};const sans=t=>t.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function filtre(){const q=sans(F.q.trim());
  return EXOS.filter(e=>(!F.c||e.c===F.c)&&(!F.m||e.p.includes(F.m)||e.m.includes(F.m))&&(!q||sans(e.n+' '+UN[e.c]+' '+e.p.map(m=>MU[m]).join(' ')).includes(q))).sort((a,b)=>F.m?b.p.includes(F.m)-a.p.includes(F.m):0)}
function vueExos(){
  $('#corps2').innerHTML=corps({pri:F.m?[F.m]:[],clic:1,titre:'Choisis une partie du corps'});
  $('#muscle').value=F.m;const r=filtre();
  $('#titrebib').textContent=F.m?MU[F.m]:'Que veux-tu travailler ?';
  $('#cats').innerHTML=[['','Tout'],...Object.entries(CAT)].map(([k,n])=>`<button class="puce" data-c="${k}" aria-pressed="${F.c===k}">${n}</button>`).join('');
  $('#nb').textContent=r.length?`${r.length} exercice${r.length>1?'s':''}`:'';
  $('#grille').innerHTML=r.map(carte).join('')||'<p style="grid-column:1/-1">Aucun exercice ne correspond. Enlève un filtre ou change de mot.</p>'}
function ficheExo(id){const e=EX[id],p=P(),kg=charge(e),ev=S.p?aEviter(e,p):[],f=$('#fiche');
  const alt=EXOS.filter(x=>x!==e&&x.p[0]===e.p[0]&&!aEviter(x,p).length&&/etirement|mobilite|rouleau/.test(x.c)===/etirement|mobilite|rouleau/.test(e.c)).slice(0,4);
  f.innerHTML=`<button class="fermer" data-fermer>Fermer</button><div class="in pile g"><div class="pile"><h2>${e.n}</h2><p>${UN[e.c]}. Travaille : ${e.p.map(m=>MU[m].toLowerCase()).join(', ')}${e.m.length?`. Aide : ${e.m.map(m=>MU[m].toLowerCase()).join(', ')}`:''}.</p></div>
  ${ev.length?`<div class="avis r"><h3>À éviter pour toi en ce moment</h3>Tu as signalé une douleur : ${ev.map(z=>JT[z].toLowerCase()).join(', ')}. Choisis un exercice proposé plus bas.</div>`:''}
  <div class="media"><div>${gif(e)}<div class="pos"><div>${gif(e)}${e.vue?'Vue 1':'1. Départ'}</div><div class="b">${gif(e)}${e.vue?'Vue 2':'2. Arrivée'}</div></div></div><div>${corps({pri:e.p,sec:e.m,net:1,titre:'Muscles travaillés'})}</div></div>
  <div class="deux"><div class="pile">${e.reg?`<h3>Le réglage</h3><p>${e.reg}</p>`:''}<h3>Le geste</h3><ol>${e.st.map(x=>`<li>${x}</li>`).join('')}</ol></div>
  <div class="pile">${kg?`<h3>Ta charge de départ</h3><p><b>${nb(kg)} kg${e.main?' par main':''}</b>${S.kg[e.id]!=null?', d’après ta dernière séance.':S.p?', volontairement léger. Ajuste après la première série.':', pour l’exemple. Remplis ton profil pour ta propre estimation.'}</p>`:''}
  ${e.hold?`<h3>Durée</h3><p>${e.hold} secondes${e.cote?' de chaque côté':''}.</p>`:e.c==='cardio'?'<h3>Durée</h3><p>5 minutes pour t’échauffer, 15 à 20 minutes pour travailler le souffle.</p>':`<h3>Combien</h3><p>${nSeries(p)} séries de 12${e.cote?' par côté':''}, 90 secondes de repos.</p>`}
  ${e.no.length?`<h3>Les erreurs classiques</h3><ul>${e.no.map(x=>`<li>${x}</li>`).join('')}</ul>`:''}<h3>Pour tes articulations</h3><p>${e.ok}</p></div></div>
  ${alt.length?`<div class="pile"><h3>À la place</h3><div class="grille">${alt.map(carte).join('')}</div></div>`:''}</div>`;
  if(!f.open)f.showModal();f.scrollTop=0}
function ficheSeance(k){const s=SE[k],f=$('#fiche');if(!s)return;const vus=new Set();
  const li=s.steps.filter(x=>!x.prep).map(x=>{if(x.k==='t'&&x.e){if(vus.has(x.e))return'';vus.add(x.e);const e=EX[x.e];return`<li>${gif(e)}<button data-exo="${x.e}"><b>${x.titre}</b></button><span>${duree(x.sec)}${e.cote?' par côté':''}</span></li>`}
    if(x.k==='s'){const kg=charge(EX[x.e]);return`<li>${gif(EX[x.e])}<button data-exo="${x.e}"><b>${x.titre}</b></button><span>${x.n} × ${x.rep}${kg?`<br>${nb(kg)} kg${EX[x.e].main?' par main':''}`:''}</span></li>`}
    return x.k==='t'?`<li class="s"><b>${x.titre}</b><span>${duree(x.sec)}</span></li>`:`<li class="s"><b>${x.titre}</b><span></span></li>`}).join('');
  const lock=S.p&&bloque(P());
  f.innerHTML=`<button class="fermer" data-fermer>Fermer</button><div class="in pile"><h2>${s.titre}</h2><p>${s.texte} Environ ${s.min} minutes.</p>${s.segs?barre(s.segs):''}<div class="ligne">${lock?'<p><b>Le programme s’ouvre après l’accord de ton médecin.</b></p>':`<button class="btn" data-go="${k}">Démarrer</button>`}${s.run!=null&&s.run!==S.run&&S.p?`<button class="btn vide" data-choisir="${s.run}">En faire ma prochaine course</button>`:''}</div><ul class="etapes">${li}</ul></div>`;
  if(!f.open)f.showModal();f.scrollTop=0}

/* ---------- vues Courir, Étirer, Salle, Protéger ---------- */
function vueCourir(){const p=P(),s=seanceCourse(S.run);ouvre('run',s);
  const vieux=S.log.filter(x=>x.type==='R').pop(),arret=vieux&&S.run>0&&Date.now()-vieux.t>14*864e5;
  $('#prochaine').innerHTML=`<div class="pile"><p>Ta prochaine course</p><h1>${s.type==='V'?s.titre:nomCourse(S.run)}</h1><p>${s.type==='V'?s.texte:resume(S.run)+'. Avec l’échauffement et les étirements, compte '+s.min+' minutes.'}</p>${s.segs?barre(s.segs):''}<div class="ligne"><button class="btn clair" data-voir="run">Voir et démarrer</button></div>${arret?`<p>Plus de deux semaines sans courir : reprends en douceur.</p><button class="btn vide" data-choisir="${Math.max(depart(p),S.run-3)}">Reculer d’une semaine</button>`:''}</div><div class="pile">${gif(EX[s.type==='V'?'velo':'tapis-course'])}<p class="gros">${S.run<0?'6':Math.min(27,S.run)+'<span style="font-size:.45em"> sur 27</span>'}</p><p>${S.run<0?'marches rapides, puis les 9 semaines de course.':S.run>26?'Plan terminé. Cours 30 minutes, 2 ou 3 fois par semaine.':'courses du plan derrière toi.'}</p></div>`;
  const L=[];PLAN.forEach((g,i)=>{const d=L[L.length-1];if(d&&i%3&&JSON.stringify(PLAN[d.i])===JSON.stringify(g))d.n++;else L.push({i,n:1})});
  $('#plan9').innerHTML=L.map(l=>{const ici=S.run>=l.i&&S.run<l.i+l.n,k=ici?S.run:l.i;ouvre('p'+l.i,b(k));return`<button class="${ici?'ici':''}" data-voir="p${l.i}"><b>Semaine ${Math.floor(l.i/3)+1}</b>${barre(PLAN[l.i],1800)}<span>${l.n===3?'3 fois : ':l.n===2?'2 fois : ':`Course ${l.i%3+1} : `}${resume(l.i)}</span></button>`}).join('');
  function b(i){const q=S.p;if(q&&basse(q).length){const d=q.doul;q.doul=[];const r=seanceCourse(i);q.doul=d;return r}return seanceCourse(i)}
  const m=208-.7*p.age;$('#allure').innerHTML=`<p>Tu dois pouvoir dire une phrase entière en courant. Si tu n’y arrives pas, ralentis ou marche. Presque tout le monde commence trop vite.</p><p class="gros">${Math.round(m*.64)} à ${Math.round(m*.76)}</p><p>battements par minute : ta zone facile estimée à ${p.age} ans${S.p?'':' (exemple)'}. Ta fréquence maximale serait autour de ${Math.round(m)}. C’est une moyenne : l’écart réel peut dépasser 10 battements, donc fie-toi d’abord à ta respiration.</p>`;km()}
const km=()=>{const v=parseFloat($('#maxkm').value.replace(',','.'));$('#reskm').textContent=v>0?nb(Math.floor(v*11+1e-6)/10)+' km':'entre un nombre de kilomètres'};
function vueEtirer(){$('#gifetir').innerHTML=gif(EX['etir-hanche']);
  $('#routines').innerHTML=Object.entries(ROUT).map(([k,r])=>{const s=seanceRoutine(k);return`<div class="pile"><div class="bandeau">${r.l.slice(-3).map(i=>gif(EX[i])).join('')}</div><h3>${r.n}</h3><p>${r.d} ${new Set(s.steps.map(x=>x.e)).size} exercices, ${s.min} minutes.</p><div class="ligne"><button class="btn" data-routine="${k}">Démarrer</button><button class="btn vide" data-detail="${k}">Voir</button></div></div>`}).join('')}
const HUIT=['presse','leg-curl-assis','mollets-assis','abducteurs','developpe-machine','tirage-vertical','rowing-poulie','face-pull'];
function vueSalle(){$('#gifsalle').innerHTML=gif(EX.presse);$('#huit').innerHTML=HUIT.map(i=>carte(EX[i])).join('');const t=P().taille;
  $('#notetaille').innerHTML=!S.p?'':t<162?`<b>Avec ${t} cm :</b> prends souvent le siège au plus haut ou au plus avancé. Si tes pieds ne touchent pas le sol, pose-les sur un step. Un tapis plié dans le dos aide sur les machines trop grandes.`:t>185?`<b>Avec ${t} cm :</b> baisse le siège et recule le dossier plus que la moyenne. Vérifie que tes genoux ne dépassent pas 90° de flexion à la presse.`:`<b>Avec ${t} cm :</b> les réglages du milieu te conviendront souvent. Pars de là, puis ajuste d’un cran.`;res()}
function res(){const n=+$('#reserve').value,a=$('#resavis');$('#resn').textContent=n>=8?'8 et plus':n;
  const[c,t,x]=n<2?['r','Trop lourd','Enlève 10 % ou une plaque. À ce niveau d’effort, ta technique se dégrade.']:n<5?['','Bonne charge','Garde-la. Quand tu gardes 5 répétitions en réserve sur toutes les séries, ajoute la plus petite plaque.']:['o','Trop léger','Ajoute une plaque, ou 1 kg par haltère, et refais le test.'];a.className='avis '+c;a.innerHTML=`<h3>${t}</h3>${x}`}
function avis(d){return d<3?['','Tu peux continuer','Gêne légère : reste à cette charge et surveille. Elle doit avoir disparu demain matin.']:d<6?['o','Continue, mais allège','Réduis la charge, la vitesse ou l’amplitude. Si la douleur est encore là demain matin, refais la même séance, sans progresser.']:['r','Arrête cet exercice','Repose la zone et remplace le mouvement. Si ça dure plus d’une semaine, ou si ça te réveille la nuit, vois un médecin ou un kiné.']}
function mal(){const d=+$('#mal').value,[c,t,x]=avis(d);$('#maln').textContent=d;const a=$('#malavis');a.className='avis '+c;a.innerHTML=`<h3>${t}</h3>${x}`}
const ART={
  genoux:['La douleur vient souvent d’un volume de course augmenté trop vite et de hanches pas assez fortes.',['Raccourcis ta foulée.','Descends les escaliers en contrôlant, sans claquer.','Garde le genou dans la direction du pied sur tous les exercices.'],['abducteurs','pont-fessier','leg-curl-assis','marche-laterale'],['etir-quadriceps','etir-ischio']],
  chevilles:['Mollets et pieds encaissent plusieurs fois ton poids à chaque foulée. Ils s’adaptent lentement.',['Tiens-toi sur un pied pendant que tu te brosses les dents.','Change de chaussures quand la semelle est écrasée.','Après une entorse, fais-la évaluer avant de recourir.'],['mollets-assis','mollets-debout','cercles-chevilles','balancier-cote'],['etir-mollet','etir-soleaire','balle-pied']],
  hanches:['Longtemps en position assise, les fléchisseurs se raidissent et les fessiers s’endorment.',['Lève-toi toutes les heures.','Augmente l’ouverture cran par cran sur les machines.','Travaille chaque jambe séparément.'],['pont-fessier','pont-une-jambe','abducteurs','cercles-hanche'],['etir-hanche','etir-fessier']],
  dos:['La plupart des maux de dos passent en bougeant. Le repos au lit prolongé les fait durer.',['Plie aux hanches pour ramasser une charge, objet près du corps.','Souffle pendant l’effort.','Garde le dos plat, même pour ranger un haltère.'],['dead-bug','gainage','gainage-lateral','pull-through'],['chat','etir-dos','etir-enfant']],
  epaules:['L’épaule est très mobile, donc peu stable. Elle a besoin de tirages autant que de poussées.',['Fais au moins un tirage pour chaque poussée.','Coudes à 45° du corps sur les développés.','Jamais de barre derrière la nuque.'],['face-pull','rotation-externe','elastique-ecarte','rowing-machine'],['etir-epaule','etir-poitrine']],
  poignets:['Ils souffrent quand ils se cassent vers l’arrière sous la charge.',['Garde le poignet dans l’axe de l’avant-bras.','Préfère les poignées neutres, paumes face à face.','Serre la poignée sans crisper.'],['curl-marteau','avant-bras','triceps-corde','cercles-poignets'],['etir-avant-bras']],
  nuque:['Écran trop bas, épaules crispées, regard en l’air pendant l’effort.',['Regarde devant toi, menton légèrement rentré.','Baisse les épaules avant chaque série.','Monte ton écran à hauteur des yeux.'],['face-pull','nuque-avant','nuque-cotes','oiseau-machine'],['etir-nuque','cercles-epaules']]};
let Z='genoux';
function vueProteger(){mal();$('#zones').innerHTML=Object.entries(JT).map(([k,n])=>`<button class="puce" data-z="${k}" aria-pressed="${k===Z}">${n}</button>`).join('');
  const[a,b,f,e]=ART[Z],on=P().doul.includes(Z)&&S.p;
  $('#zone').innerHTML=`<div class="deux"><div class="pile"><h3>${JT[Z]}</h3><p>${a}</p>${S.p?`<div><button class="btn ${on?'vide':''}" data-adapt="${Z}">${on?'Je n’ai plus mal ici':'J’ai mal ici, adapte mon programme'}</button></div>${on?'<p class="petit">Ton programme évite cette zone en ce moment.</p>':''}`:'<p><a href="#profil">Remplis ton profil</a> pour adapter le programme à une douleur.</p>'}</div><div class="pile"><h3>Les bons réflexes</h3><ul>${b.map(x=>`<li>${x}</li>`).join('')}</ul></div></div><div class="pile"><h3>Pour la renforcer et l’assouplir</h3><div class="grille">${[...f,...e].map(i=>carte(EX[i])).join('')}</div></div>`}

/* ---------- vue Profil ---------- */
const CH=['age','taille','poids','sexe','course','salle','but','acces'];
function vueProfil(){const d=S.d||S.p||{jours:[0,2,4],doul:[],sante:[],feu:0,course:0,salle:0,but:'course',acces:1,sexe:''};
  CH.forEach(k=>$('#'+k).value=d[k]??'');
  const cb=(o,s,n)=>Object.entries(o).map(([k,t])=>`<label><input type="checkbox" name="${n}" id="${n}-${k}" value="${k}" ${s.map(String).includes(k)?'checked':''}> ${t}</label>`).join('');
  $('#jours').innerHTML=cb(JOURS,d.jours,'jours');$('#doul').innerHTML=cb(JT,d.doul,'doul');$('#sante').innerHTML=cb(SANTE,d.sante,'sante');
  $('#feu').checked=!!d.feu;$('#feuvert').hidden=!d.sante.length;$('#envoi').textContent=S.p?'Mettre à jour mon programme':'Créer mon programme'}
function lisForm(){const c=n=>$$(`[name=${n}]:checked`).map(x=>x.value),d={};CH.forEach(k=>{const v=$('#'+k).value;d[k]=/sexe|but/.test(k)?v:v===''?'':+v.replace(',','.')});
  d.jours=c('jours').map(Number);d.doul=c('doul');d.sante=c('sante');d.feu=d.sante.length&&$('#feu').checked?1:0;return d}
$('#form').addEventListener('input',()=>{S.d=lisForm();$('#err').textContent='';$('#feuvert').hidden=!S.d.sante.length;garde()});
$('#form').addEventListener('submit',ev=>{ev.preventDefault();const d=lisForm(),e=$('#err'),ko=(id,t)=>{e.textContent=t;$('#'+id)?.focus()};
  if(!(d.age>=10&&d.age<=100))return ko('age','Indique ton âge, entre 10 et 100 ans.');
  if(!(d.taille>=120&&d.taille<=230))return ko('taille','Indique ta taille en centimètres, par exemple 172.');
  if(!(d.poids>=30&&d.poids<=250))return ko('poids','Indique ton poids en kilos, entre 30 et 250.');
  if(!d.jours.length)return ko('jours-0','Choisis au moins un jour de sport.');
  e.textContent='';if(!S.p||S.p.course!==d.course||(!S.log.some(x=>x.type==='R')&&S.run!==depart(d)))S.run=depart(d);
  S.debut??=Date.now();S.p=d;S.d=null;garde();location.hash='semaine';route()});
const msg=t=>$('#msgsauv').textContent=t;
$('#copier').onclick=()=>{const t=JSON.stringify(S);$('#sauv').value=t;navigator.clipboard.writeText(t).then(()=>msg('Sauvegarde copiée.'),()=>{$('#sauv').select();msg('Copie impossible ici : sélectionne le texte et copie-le.')})};
$('#restaurer').onclick=()=>{try{const o=JSON.parse($('#sauv').value);if(!Array.isArray(o.log)||!('run'in o))throw 0;lis(o);S.run=+S.run||0;garde();vueProfil();msg('Sauvegarde restaurée.')}catch{msg('Ce texte n’est pas une sauvegarde complète. Copie-la de nouveau depuis l’autre appareil.')}};
let sur=0;$('#effacer').onclick=e=>{if(!sur){sur=1;e.target.textContent='Oui, effacer profil et séances';msg('Cette action est définitive.');setTimeout(()=>{sur=0;e.target.textContent='Tout effacer'},6000);return}sur=0;S={...VIDE,log:[],kg:{}};delete S.debut;garde();$('#sauv').value='';e.target.textContent='Tout effacer';vueProfil();msg('Tout est effacé.')};

/* ---------- lecteur de séance ---------- */
const L={},lec=$('#lecteur');let ac=null,verrou=null;
const bip=(f,d=.16,q=0)=>{if(!S.son||!ac)return;try{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+q;o.frequency.value=f;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch{}};
const signal=s=>{if(s?.cours){bip(880);bip(1175,.35,.2)}else bip(s?.prep?520:660,.35);try{navigator.vibrate?.(s?.cours?[200,100,200]:200)}catch{}};
const veille=()=>{try{navigator.wakeLock?.request('screen').then(v=>verrou=v,()=>{})}catch{}};
// iOS relâche l'écran et le son quand on quitte l'appli : on les reprend au retour
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&lec.open){veille();try{ac?.resume()}catch{}}});
function lancer(s){Object.assign(L,{s,i:0,marche:true,fin:0,reste:0,set:0,repos:0,ecran:'',debut:Date.now(),dit:0,saut:0,exos:0});
  try{ac??=new(window.AudioContext||window.webkitAudioContext)();ac.resume()}catch{}
  veille();
  $('#fiche').close();if(!lec.open)lec.showModal();entre(Date.now())}
const pas=()=>L.s.steps[L.i];
function entre(t){const s=pas();L.set=0;L.repos=0;if(!s)return bilan(true);if(s.k==='t'){L.fin=t+s.sec*1000;L.reste=s.sec*1000;signal(s)}dessine()}
function va(d){if(L.i+d<0)return;L.i+=d;while(d<0&&pas()?.prep&&L.i>0)L.i--;entre(Date.now())}
function dessine(){const s=pas(),e=s.e&&EX[s.e],suiv=L.s.steps.slice(L.i+1).find(x=>!x.prep);
  lec.className='sur '+(L.repos?'repos':s.cours?'cours':'');
  const av=`<div class="haut"><div class="avance" aria-hidden="true">${L.s.steps.map((x,i)=>x.prep?'':`<i class="${i<L.i?'f':''}" style="flex-grow:${x.k==='t'?x.sec:x.k==='s'?x.n*120:20}"></i>`).join('')}</div><div class="ligne" style="justify-content:space-between"><button class="txt" data-l="quitter">Quitter</button><button class="txt" data-l="son">${S.son?'Couper le son':'Remettre le son'}</button></div></div>`;
  let mil,c;
  if(L.repos){mil=`<h2>Repos</h2><div class="t" role="timer"></div><p>Série ${L.set+1} sur ${s.n} ensuite. Marche un peu, bois une gorgée.</p>`;c=['moins','−15 s','finrepos','Reprendre','plus','+15 s']}
  else if(s.k==='t'){mil=`${e?gif(e):''}<h2>${s.titre}</h2><div class="t ${e?'m':''}" role="timer"></div><p>${s.sous||''}</p>${suiv?`<p class="petit">Ensuite : ${suiv.titre}${suiv.k==='t'?', '+duree(suiv.sec):''}</p>`:''}`;c=['avant','Précédent','pause',L.marche?'Pause':'Reprendre','apres','Passer']}
  else if(s.k==='p'){mil=`<h2>${s.titre}</h2><p>${s.sous}</p>`;c=['avant','Précédent','apres','Continuer','fin','Terminer ici']}
  else if(L.set>=s.n){mil=`<h2>${s.titre} : comment c’était ?</h2><p>Ta réponse règle la charge de la prochaine fois.</p>`;c=['leger','Trop léger','bien','Bien','lourd','Trop lourd']}
  else{const kg=charge(e);mil=`${gif(e)}<h2>${s.titre}</h2><p>Série ${L.set+1} sur ${s.n} : <b>${s.rep}</b></p><div class="pts" aria-hidden="true">${[...Array(s.n)].map((_,i)=>`<i class="${i<L.set?'f':''}"></i>`).join('')}</div>${kg!=null?`<div class="kg"><button data-l="kgm" aria-label="Moins lourd">−</button><output>${nb(kg)} kg</output><button data-l="kgp" aria-label="Plus lourd">+</button></div><p class="petit">${e.main?'Par main. ':''}Garde 2 à 4 répétitions en réserve.</p>`:`<p class="petit">${e.ok}</p>`}<button class="txt" data-l="aide">Réglage et geste</button>`;c=['avant','Précédent','serie','Série terminée','apres','Passer']}
  lec.innerHTML=`<div class="cadre">${av}<div class="mil">${mil}</div><div class="cmd">${[0,2,4].map(i=>`<button class="btn ${i===2?'clair':'vide'}" data-l="${c[i]}">${c[i+1]}</button>`).join('')}</div></div>`;temps()}
function temps(){const t=$('.t',lec);if(t)t.textContent=mmss(L.reste/1000)}
setInterval(()=>{if(!lec.open||L.ecran||!L.marche)return;const s=pas();if(!s||!(L.repos||s.k==='t'))return;
  L.reste=L.fin-Date.now();const r=Math.ceil(L.reste/1000);
  if(L.reste<=0){if(L.repos){L.repos=0;signal();dessine();return}
    let t=L.fin;L.i++;while(pas()?.k==='t'&&t+pas().sec*1000<=Date.now()){t+=pas().sec*1000;L.i++}entre(t);return}
  if(r<=3&&r!==L.dit){bip(440,.09)}L.dit=r;temps()},200);
function bilan(ok){const course=L.s.steps.reduce((x,y)=>x+(y.cours?y.sec:0),0)*1000,series=L.s.steps.filter(x=>x.k==='s').length;
  // une séance compte pour la progression si on a couru au moins 75 % du temps, ou fait la moitié des exercices
  L.ecran='bilan';L.ok=ok&&(!course||L.saut<=course*.25)&&(!series||L.exos>=series/2);const court=ok&&!L.ok;const min=Math.max(1,Math.round((Date.now()-L.debut)/6e4));lec.className='sur';
  lec.innerHTML=`<div class="cadre"><div class="haut"></div><div class="mil bilan"><h1>${court?'Séance écourtée':ok?'Séance terminée. Bien joué.':'Séance arrêtée'}</h1>${court?`<p>Tu en as passé une bonne partie. C’est noté, et la prochaine fois on reprend au même niveau.</p>`:''}
  <fieldset style="border:0;padding:0;margin:0"><legend>C’était comment ?</legend><div class="choix">${['Facile','Comme il faut','Dur'].map((x,i)=>`<label><input type="radio" name="eff" value="${i}" ${i===1?'checked':''}> ${x}</label>`).join('')}</div></fieldset>
  <div><label class="lab" for="bd">Douleur dans une articulation ou un tendon : <span id="bdn">0</span> sur 10</label><input type="range" id="bd" min="0" max="10" value="0"></div>
  <div id="bz" hidden><p class="lab">Où ?</p><div class="choix">${Object.entries(JT).map(([k,n])=>`<label><input type="checkbox" name="bz" value="${k}"> ${n}</label>`).join('')}</div></div><div id="bav" aria-live="polite"></div></div>
  <div class="cmd" style="grid-template-columns:1fr 1.5fr"><button class="btn vide" data-l="${ok?'jeter':'reprendre'}">${ok?'Ne pas garder':'Reprendre'}</button><button class="btn clair" data-l="garder" data-min="${min}">Enregistrer</button></div>${ok?'':'<button class="txt" data-l="jeter">Quitter sans enregistrer</button>'}</div>`}
lec.addEventListener('input',e=>{if(e.target.id==='bd'){const d=+e.target.value;$('#bdn').textContent=d;$('#bz').hidden=!d;const[c,t,x]=avis(d);$('#bav').innerHTML=d?`<div class="avis ${c}" style="box-shadow:inset 0 0 0 3px #fff"><h3>${t}</h3>${x}</div>`:''}});
function ferme(){try{verrou?.release()}catch{}verrou=null;L.ecran='';lec.close();route()}
lec.addEventListener('cancel',e=>{e.preventDefault();if(!L.ecran)bilan(false)});
const regle=(e,s)=>{const k=charge(e);if(k!=null)S.kg[e.id]=Math.max(pasKg(e),k+s*pasKg(e));garde()};
lec.addEventListener('click',ev=>{const b=ev.target.closest('[data-l]');if(!b)return;const a=b.dataset.l,s=pas(),n=Date.now();
  if(a==='pause'){L.marche=!L.marche;if(L.marche)L.fin=n+L.reste;else L.reste=L.fin-n;dessine()}
  else if(a==='apres'){if(s.cours)L.saut+=Math.max(0,L.marche?L.fin-n:L.reste);L.marche=true;va(1)}else if(a==='avant'){L.marche=true;va(-1)}
  else if(a==='quitter'){if(L.marche)L.reste=L.fin-n;L.marche=false;bilan(false)}else if(a==='fin')bilan(true);
  else if(a==='reprendre'){L.ecran='';L.marche=true;L.fin=n+L.reste;dessine()}
  else if(a==='son'){S.son=S.son?0:1;garde();b.textContent=S.son?'Couper le son':'Remettre le son'}
  else if(a==='serie'){L.set++;if(L.set===s.n)L.exos++;if(L.set<s.n){L.repos=1;L.marche=true;L.reste=s.repos*1000;L.fin=n+L.reste}else if(charge(EX[s.e])==null){va(1);return}dessine()}
  else if(a==='finrepos'){L.repos=0;dessine()}else if(a==='plus'||a==='moins'){L.fin=Math.max(n,L.fin+(a==='plus'?15e3:-15e3));L.reste=L.fin-n;temps()}
  else if(a==='kgp'||a==='kgm'){regle(EX[s.e],a==='kgp'?1:-1);$('.kg output',lec).textContent=nb(charge(EX[s.e]))+' kg'}
  else if(a==='leger'||a==='bien'||a==='lourd'){regle(EX[s.e],{leger:1,bien:0,lourd:-1}[a]);va(1)}
  else if(a==='aide')ficheExo(s.e);
  else if(a==='jeter')ferme();
  else if(a==='garder'){const d=+$('#bd').value,z=d?$$('[name=bz]:checked').map(x=>x.value):[],eff=+$('[name=eff]:checked').value;
    S.log.push({t:n,type:L.s.type,n:L.s.type==='R'?nomCourse(L.s.run):L.s.titre,min:+b.dataset.min,e:eff,d,z,ok:L.ok?1:0});
    if(L.s.type==='R'&&L.ok&&d<3&&eff<2&&L.s.run===S.run)S.run++;
    if(S.p&&d>=6)S.p.doul=[...new Set([...S.p.doul,...z])];garde();location.hash='semaine';ferme()}});

/* ---------- navigation et clics ---------- */
const VUES={semaine:vueSemaine,exercices:vueExos,courir:vueCourir,etirer:vueEtirer,salle:vueSalle,proteger:vueProteger,profil:vueProfil};let ici='';
function route(){let v=location.hash.slice(1);if(!VUES[v])v='semaine';$$('[data-vue]').forEach(x=>x.hidden=x.dataset.vue!==v);
  $$('.tete a,.bas a').forEach(a=>{if(a.hash==='#'+v&&!a.matches('.logo'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});VUES[v]();if(ici&&ici!==v)scrollTo(0,0);ici=v}
addEventListener('hashchange',route);
function choisirMuscle(m){if(!MU[m])return;F.m=ici==='exercices'&&F.m===m?'':m;if(ici!=='exercices'){F.c='';F.q=$('#cherche').value='';location.hash='exercices'}else{vueExos();if(innerWidth<980)$('#titrebib').scrollIntoView({block:'start'})}}
document.addEventListener('click',ev=>{const t=ev.target,q=s=>t.closest(s);let b;
  if(b=q('.corps.clic [data-m]'))return choisirMuscle(b.dataset.m);
  if(b=q('[data-exo]'))return ficheExo(b.dataset.exo);
  if(q('[data-fermer]')||t.id==='fiche')return $('#fiche').close();
  if(b=q('[data-go]'))return S.p&&bloque(P())?location.hash='profil':lancer(SE[b.dataset.go]);
  if(b=q('[data-voir]'))return ficheSeance(b.dataset.voir);
  if(b=q('[data-routine]')){return ouvre('r',seanceRoutine(b.dataset.routine)),S.p&&bloque(P())?ficheSeance('r'):lancer(SE.r)}
  if(b=q('[data-detail]'))return ouvre('r',seanceRoutine(b.dataset.detail)),ficheSeance('r');
  if(b=q('[data-seance]'))return ouvre('g',seanceSalle('A')),ficheSeance('g');
  if(b=q('[data-choisir]')){S.run=+b.dataset.choisir;garde();$('#fiche').close();return vueCourir()}
  if(b=q('[data-c]')){F.c=b.dataset.c;return vueExos()}
  if(b=q('[data-cat]')){F.c=b.dataset.cat;F.m=F.q=$('#cherche').value='';return}
  if(b=q('[data-z]')){Z=b.dataset.z;return vueProteger()}
  if(b=q('[data-adapt]')){const z=b.dataset.adapt;S.p.doul=S.p.doul.includes(z)?S.p.doul.filter(x=>x!==z):[...S.p.doul,z];garde();return vueProteger()}
  if(b=q('[data-oter]')){const x=S.log.find(x=>x.t==b.dataset.oter);if(x?.type==='R'&&x.ok&&x.d<3&&x.e<2&&S.log.filter(y=>y.type==='R').pop()===x&&S.run>depart(P()))S.run--;S.log=S.log.filter(y=>y!==x);garde();return vueSemaine()}});
document.addEventListener('keydown',e=>{const g=e.target.closest?.('.corps.clic [data-m]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();choisirMuscle(g.dataset.m)}});
$('#muscle').innerHTML='<option value="">Tout le corps</option>'+Object.entries(MU).map(([k,n])=>`<option value="${k}">${n}</option>`).join('');
$('#muscle').onchange=e=>{F.m=e.target.value;vueExos()};$('#cherche').oninput=e=>{F.q=e.target.value;vueExos()};
$('#figer').onclick=e=>{const f=document.body.classList.toggle('fige');e.target.setAttribute('aria-pressed',f);e.target.textContent=f?'Relancer les animations':'Arrêter les animations'};
$('#maxkm').oninput=km;$('#reserve').oninput=res;$('#mal').oninput=mal;

route();
}
