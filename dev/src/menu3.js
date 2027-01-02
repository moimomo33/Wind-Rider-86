/* ===== MENU PRINCIPAL : trois entrées, tout le reste rangé dedans ===== */
{const flat=[];const walk=a=>a.forEach(x=>{flat.push(x);x.sub&&walk(x.sub.items);});walk(MTREE.items);
 const g=(t,o)=>{const x=flat.find(x=>x.t===t&&!x.sub)||flat.find(x=>x.t===t);if(!x)throw new Error('menu : '+t);return Object.assign({},x,o||{});};
 const J=MTREE.items.find(x=>x.t==='JOUER'),P=MTREE.items.find(x=>x.t==='PERSONNALISATION');
 const multi=flat.find(x=>/^MULTI/.test(x.t)),ecole=flat.find(x=>/^ÉCOLE/.test(x.t)),sky=flat.find(x=>/^SKY/.test(x.t)),dev=flat.find(x=>x.t==='DÉVELOPPEMENT');
 MTREE.items=[
  {t:'JOUER',ic:'🏄',get d(){const c=CAREER[SAVE.career];return c?'Prochaine étape : '+c.n:'Carrière terminée : à toi les records !';},img:'career',sub:{n:'JOUER',items:[
   g('CARRIÈRE'),g('MODE LIBRE'),g('LA VAGUE DU SIÈCLE'),sky,multi,ecole,
   {t:"L'HISTOIRE",ic:'📼',d:'Les vidéos, le journal de Danny et l\'intro',img:'career',sub:{n:"L'HISTOIRE",items:[g('VIDÉOS'),g('JOURNAL DE DANNY'),g("REVOIR L'INTRO")]}}]}},
  Object.assign({},P,{d:'Ton rider, ton matos, la boutique et tes statistiques'}),
  {t:'PARAMÈTRES',ic:'⚙',d:'Réglages, commandes, et ton avis sur le jeu',img:'opt',sub:{n:'PARAMÈTRES',items:[g('PARAMÈTRES',{t:'RÉGLAGES'}),g("REVOIR L'INTRO"),g('COMMENT JOUER'),g('DONNER MON AVIS'),g('PARTAGER LE JEU'),g('CRÉDITS'),dev]}}];
 if(MN.stack.length)MN.stack.length=0;}
