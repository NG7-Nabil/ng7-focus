"use strict";
/* NG7 FOCUS — one UI, two engines.
   PWA: this file runs the timer (best effort while the page lives).
   APK: native Engine owns truth (foreground service + exact alarm);
        this file only renders and sends commands through NG7Native. */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const NATIVE = window.NG7Native || null;
const STORE_KEY = "ng7focus.v1";

const I18N = {
ar:{dir:"rtl",focus:"تركيز",break:"راحة",long:"راحة طويلة",start:"ابدأ",pause:"إيقاف مؤقت",
resume:"تابع",skip:"تخطي",reset:"إعادة",stop:"إنهاء",tabFocus:"تركيز",tabStats:"إحصائيات",
tabSettings:"الإعدادات",stats:"إحصائياتك",settings:"الإعدادات",todaySessions:"جلسات اليوم",
todayMin:"دقائق تركيز اليوم",weekMin:"دقائق هذا الأسبوع",totalMin:"المجموع الكلي (دقيقة)",
last7:"آخر 7 أيام",history:"السجل",clear:"مسح",noHistory:"لسا ما في جلسات. أول جلسة تركيز بتظهر هنا.",
taskPh:"على ايش بتذاكر؟",taskHint:"اكتب اللي بتسويه…",clearTask:"مسح المهمة",done:"تم",
cycleOf:(a,b)=>`دورة ${a} من ${b}`,min:"د",completed:"اكتملت",skipped:"تخطيتها",
confirmClear:"تمسح كل السجل والإحصائيات؟ ما في رجعة.",yes:"امسح",no:"لا، خلّيه",
secTimer:"المؤقّت",secAlerts:"التنبيه",secLook:"الشكل والنجوم",secLang:"اللغة",secPerm:"الإشعارات والبطارية",
focusMin:"مدة التركيز",breakMin:"مدة الراحة",longMin:"الراحة الطويلة",cycles:"دورات قبل الراحة الطويلة",
autoBreak:"ابدأ الراحة تلقائيًا",autoBreakD:"مطفأ افتراضيًا: انت تضغط بدء الراحة. شغّله وتبدأ وحدها",
autoFocus:"ابدأ التركيز تلقائيًا",autoFocusD:"مطفأ افتراضيًا: انت تضغط بدء الشغل. شغّله ويبدأ وحده",
sound:"صوت الانتهاء",soundD:"صوتك هو الافتراضي",mysound:"صوتك",droplet:"قطرة",bell:"جرس",chime:"نغمة",silent:"صامت",
volume:"مستوى الصوت",test:"جرّب",vibrate:"اهتزاز",vibPattern:"نمط الاهتزاز",
vibSingle:"مرة",vibDouble:"مرتين",vibLong:"طويل",repeat:"تكرار التنبيه",times:"مرات",
volumeSilence:"إسكات بأزرار الصوت",volumeSilenceD:"وقت ما يرن التنبيه، أي زر صوت جانبي يسكّته فورًا مثل المنبّه",silence:"إسكات",notifRemaining:"الوقت المتبقي في الإشعار",notifRemainingD:"عدّاد حي في شريط الإشعارات",
notifTask:"اسم المهمة في الإشعار",
starDensity:"كثافة النجوم",dim:"تعتيم AMOLED وقت التركيز",dimD:"يخفت كل شي إلا الحلقة، يوفّر بطارية ويقلل التشتيت",
keepAwake:"إبقاء الشاشة مضيئة",keepAwakeD:"ما تطفي الشاشة أثناء الجلسة",
language:"لغة التطبيق",
permNotif:"إشعارات",permExact:"منبّهات دقيقة",permBattery:"بطارية بدون قيود",
granted:"مسموح",notGranted:"غير مسموح",allow:"اسمح",open:"افتح",
permHint:"على HyperOS: من معلومات التطبيق فعّل «التشغيل التلقائي» وخلي البطارية «بدون قيود» عشان التنبيه يوصل دايمًا حتى والتطبيق مسكّر.",
pwaNote:"نسخة المتصفح تنبّهك والتطبيق مفتوح أو بالخلفية القريبة. التنبيه المضمون والتطبيق مسكّر تمامًا يحتاج نسخة APK.",
aboutNote:"يشتغل بدون نت. بياناتك على جهازك بس.",
beginWork:"بدء الشغل",beginBreak:"بدء الراحة",startWork:"ابدأ الشغل",startBreak:"ابدأ الراحة",startLong:"ابدأ الراحة الطويلة",readyHint:"اضغط الزر حتى تبدأ مع بعض",readyWork:"الشغل جاهز — اضغط بدء",readyBreak:"الراحة جاهزة — اضغط بدء",readyLong:"الراحة الطويلة جاهزة — اضغط بدء",
finishedFocus:"خلصت جلسة التركيز. وقت الراحة",finishedBreak:"خلصت الراحة. جاهز تركز؟",
finishedLong:"خلصت الراحة الطويلة. جاهز تركز؟",pausedWord:"موقوف مؤقتًا",
secNotif:"الإشعارات",secData:"الإحصائيات والبيانات",preWarn:"تنبيه قبل النهاية",preWarnD:"صوت خفيف واهتزاز قبل ما تخلص المرحلة",off:"مطفأ",secWord:"ث",dailyGoal:"هدف جلسات اليوم",goalOf:(a,b)=>`${a} من ${b} جلسات اليوم`,goalDone:"وصلت هدف اليوم. فخم",showSeconds:"إظهار الثواني",timeSize:"حجم الوقت",sizeS:"صغير",sizeM:"متوسط",sizeL:"كبير",glassLevel:"قوة الزجاج",glassLow:"خفيف",glassMed:"متوسط",glassHigh:"قوي",motionLevel:"الحركة",motionFull:"كاملة متسلسلة",motionGentle:"هادئة",motionMinimal:"خفيفة",motionLevelD:"حركات مربوطة ببعضها تكبر وتصغر بسلاسة، بدون قفز ولا ارتداد",entryAnim:"أنيميشن الدخول",entryAnimD:"الحلقة ترسم نفسها والعناصر تدخل متسلسلة عند فتح التطبيق، اضغط أي مكان للتخطي",dimLevel:"مستوى التعتيم",haptic:"اهتزاز اللمس",hapticD:"نبضة خفيفة عند ضغط الأزرار، وقوة اهتزاز التنبيه",hapticOff:"مطفأ",hapticLight:"خفيف",hapticStrong:"قوي",repeatGap:"فاصل تكرار التنبيه",gapNow:"مباشرة",notifStyle:"شكل إشعار العدّاد",styleLive:"عدّاد حي",styleEnd:"وقت الانتهاء",styleMinimal:"بسيط",endsAt:"ينتهي",preWarnMsg:"قربت تخلص المرحلة",keepAwakeMode:"إبقاء الشاشة مضيئة",keepOff:"مطفأ",keepFocus:"وقت التركيز بس",keepAlways:"دايمًا",weekStart:"بداية الأسبوع في الإحصائيات",weekRolling:"آخر 7 أيام",weekSat:"السبت",weekSun:"الأحد",weekMon:"الاثنين",historyKeep:"حذف السجل القديم تلقائيًا",keepNever:"أبدًا",keep30:"بعد 30 يوم",keep90:"بعد 90 يوم",confirmStop:"تأكيد قبل الإنهاء",confirmStopD:"يسألك قبل ما ينهي الجلسة بالغلط",confirmStopMsg:"تنهي الجلسة الحالية؟",showPlus:"زر +1 دقيقة",showDots:"نقاط الدورات",searchSettings:"ابحث في الإعدادات…",preview:"معاينة",days:["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"],
today:"اليوم"},
fr:{dir:"ltr",focus:"Concentration",break:"Pause",long:"Longue pause",start:"Commencer",pause:"Pause",
resume:"Reprendre",skip:"Passer",reset:"Réinitialiser",stop:"Terminer",tabFocus:"Focus",tabStats:"Stats",
tabSettings:"Réglages",stats:"Tes statistiques",settings:"Réglages",todaySessions:"Sessions aujourd'hui",
todayMin:"Minutes de focus aujourd'hui",weekMin:"Minutes cette semaine",totalMin:"Total (minutes)",
last7:"7 derniers jours",history:"Historique",clear:"Effacer",noHistory:"Aucune session pour l'instant. Ta première apparaîtra ici.",
taskPh:"Sur quoi tu travailles ?",taskHint:"Écris ce que tu fais…",clearTask:"Effacer la tâche",done:"OK",
cycleOf:(a,b)=>`Cycle ${a} sur ${b}`,min:"min",completed:"Terminée",skipped:"Passée",
confirmClear:"Effacer tout l'historique et les stats ? Irréversible.",yes:"Effacer",no:"Non, garder",
secTimer:"Minuteur",secAlerts:"Alertes",secLook:"Apparence et étoiles",secLang:"Langue",secPerm:"Notifications et batterie",
focusMin:"Durée de concentration",breakMin:"Durée de pause",longMin:"Longue pause",cycles:"Cycles avant longue pause",
autoBreak:"Démarrer la pause automatiquement",autoBreakD:"Off par défaut : tu appuies pour commencer la pause",
autoFocus:"Démarrer le focus automatiquement",autoFocusD:"Off par défaut : tu appuies pour commencer le travail",
sound:"Son de fin",soundD:"Ton son par défaut",mysound:"Ton son",droplet:"Goutte",bell:"Cloche",chime:"Carillon",silent:"Silencieux",
volume:"Volume",test:"Tester",vibrate:"Vibration",vibPattern:"Motif de vibration",
vibSingle:"Simple",vibDouble:"Double",vibLong:"Longue",repeat:"Répéter l'alerte",times:"fois",
volumeSilence:"Silence avec les boutons volume",volumeSilenceD:"Pendant l'alerte, un bouton volume la coupe immédiatement, comme un réveil",silence:"Silence",notifRemaining:"Temps restant dans la notification",notifRemainingD:"Compte à rebours vivant dans le volet",
notifTask:"Nom de la tâche dans la notification",
starDensity:"Densité des étoiles",dim:"Assombrissement AMOLED en focus",dimD:"Tout s'éteint sauf l'anneau : batterie et concentration",
keepAwake:"Garder l'écran allumé",keepAwakeD:"L'écran reste allumé pendant la session",
language:"Langue de l'application",
permNotif:"Notifications",permExact:"Alarmes exactes",permBattery:"Batterie sans restriction",
granted:"Autorisé",notGranted:"Non autorisé",allow:"Autoriser",open:"Ouvrir",
permHint:"Sur HyperOS : dans les infos de l'app, active « Démarrage automatique » et mets la batterie sur « Sans restriction » pour recevoir l'alerte même app fermée.",
pwaNote:"La version navigateur t'alerte app ouverte ou en arrière-plan proche. L'alerte garantie app complètement fermée demande l'APK.",
aboutNote:"Fonctionne sans internet. Tes données restent sur ton appareil.",
beginWork:"Commencer le travail",beginBreak:"Commencer la pause",startWork:"Commencer le travail",startBreak:"Commencer la pause",startLong:"Commencer la longue pause",readyHint:"Appuie sur le bouton pour commencer",readyWork:"Travail prêt — appuie pour commencer",readyBreak:"Pause prête — appuie pour commencer",readyLong:"Longue pause prête — appuie pour commencer",
finishedFocus:"Session terminée. C'est la pause",finishedBreak:"Pause terminée. Prêt à te concentrer ?",
finishedLong:"Longue pause terminée. Prêt à te concentrer ?",pausedWord:"En pause",
secNotif:"Notifications",secData:"Stats et données",preWarn:"Alerte avant la fin",preWarnD:"Son léger et vibration avant la fin de la phase",off:"Off",secWord:"s",dailyGoal:"Objectif de sessions du jour",goalOf:(a,b)=>`${a} sur ${b} sessions aujourd'hui`,goalDone:"Objectif du jour atteint",showSeconds:"Afficher les secondes",timeSize:"Taille du temps",sizeS:"Petit",sizeM:"Moyen",sizeL:"Grand",glassLevel:"Intensité du verre",glassLow:"Léger",glassMed:"Moyen",glassHigh:"Fort",motionLevel:"Animation",motionFull:"Complète en chaîne",motionGentle:"Douce",motionMinimal:"Minimale",motionLevelD:"Des mouvements liés qui grandissent et rétrécissent en douceur, sans saut ni rebond",entryAnim:"Animation d'entrée",entryAnimD:"L'anneau se dessine et les éléments entrent en chaîne à l'ouverture, touche pour passer",dimLevel:"Niveau d'assombrissement",haptic:"Retour haptique",hapticD:"Petite impulsion au toucher et force de vibration d'alerte",hapticOff:"Off",hapticLight:"Léger",hapticStrong:"Fort",repeatGap:"Intervalle de répétition",gapNow:"Immédiat",notifStyle:"Style du compte à rebours",styleLive:"Compte vivant",styleEnd:"Heure de fin",styleMinimal:"Minimal",endsAt:"Se termine à",preWarnMsg:"La phase se termine bientôt",keepAwakeMode:"Garder l'écran allumé",keepOff:"Off",keepFocus:"Focus seulement",keepAlways:"Toujours",weekStart:"Début de semaine (stats)",weekRolling:"7 derniers jours",weekSat:"Samedi",weekSun:"Dimanche",weekMon:"Lundi",historyKeep:"Supprimer l'ancien historique",keepNever:"Jamais",keep30:"Après 30 jours",keep90:"Après 90 jours",confirmStop:"Confirmer avant de terminer",confirmStopD:"Demande avant de terminer par erreur",confirmStopMsg:"Terminer la session actuelle ?",showPlus:"Bouton +1 minute",showDots:"Points de cycles",searchSettings:"Rechercher un réglage…",preview:"Aperçu",days:["dim.","lun.","mar.","mer.","jeu.","ven.","sam."],
today:"Aujourd'hui"},
en:{dir:"ltr",focus:"Focus",break:"Break",long:"Long break",start:"Start",pause:"Pause",
resume:"Resume",skip:"Skip",reset:"Reset",stop:"End",tabFocus:"Focus",tabStats:"Stats",
tabSettings:"Settings",stats:"Your stats",settings:"Settings",todaySessions:"Sessions today",
todayMin:"Focus minutes today",weekMin:"Minutes this week",totalMin:"All-time total (min)",
last7:"Last 7 days",history:"History",clear:"Clear",noHistory:"No sessions yet. Your first focus session will appear here.",
taskPh:"What are you working on?",taskHint:"Type what you are doing…",clearTask:"Clear task",done:"Done",
cycleOf:(a,b)=>`Cycle ${a} of ${b}`,min:"min",completed:"Completed",skipped:"Skipped",
confirmClear:"Clear all history and stats? This cannot be undone.",yes:"Clear",no:"No, keep it",
secTimer:"Timer",secAlerts:"Alerts",secLook:"Look & stars",secLang:"Language",secPerm:"Notifications & battery",
focusMin:"Focus duration",breakMin:"Break duration",longMin:"Long break",cycles:"Cycles before long break",
autoBreak:"Auto-start break",autoBreakD:"Off by default: you press start for the break",
autoFocus:"Auto-start focus",autoFocusD:"Off by default: you press start for the work",
sound:"Finish sound",soundD:"Your sound is the default",mysound:"My sound",droplet:"Droplet",bell:"Bell",chime:"Chime",silent:"Silent",
volume:"Volume",test:"Test",vibrate:"Vibration",vibPattern:"Vibration pattern",
vibSingle:"Single",vibDouble:"Double",vibLong:"Long",repeat:"Repeat alert",times:"times",
volumeSilence:"Silence with volume buttons",volumeSilenceD:"While the alert rings, either side volume button silences it instantly, like an alarm clock",silence:"Silence",notifRemaining:"Remaining time in notification",notifRemainingD:"Live countdown in the notification shade",
notifTask:"Task name in notification",
starDensity:"Star density",dim:"AMOLED dim during focus",dimD:"Everything fades except the ring: battery + less distraction",
keepAwake:"Keep screen awake",keepAwakeD:"Screen stays on during the session",
language:"App language",
permNotif:"Notifications",permExact:"Exact alarms",permBattery:"Unrestricted battery",
granted:"Allowed",notGranted:"Not allowed",allow:"Allow",open:"Open",
permHint:"On HyperOS: in App info enable Autostart and set Battery to Unrestricted so the alert always arrives, even with the app closed.",
pwaNote:"The browser version alerts you while open or recently backgrounded. A guaranteed alert with the app fully closed needs the APK.",
aboutNote:"Works offline. Your data stays on your device.",
beginWork:"Start work",beginBreak:"Start break",startWork:"Start work",startBreak:"Start break",startLong:"Start long break",readyHint:"Press the button and we start together",readyWork:"Work is ready — press start",readyBreak:"Break is ready — press start",readyLong:"Long break is ready — press start",
finishedFocus:"Focus session done. Break time",finishedBreak:"Break over. Ready to focus?",
finishedLong:"Long break over. Ready to focus?",pausedWord:"Paused",
secNotif:"Notifications",secData:"Stats & data",preWarn:"Warning before the end",preWarnD:"Soft sound and vibration before the phase ends",off:"Off",secWord:"s",dailyGoal:"Daily session goal",goalOf:(a,b)=>`${a} of ${b} sessions today`,goalDone:"Daily goal reached. Luxury",showSeconds:"Show seconds",timeSize:"Time size",sizeS:"Small",sizeM:"Medium",sizeL:"Large",glassLevel:"Glass intensity",glassLow:"Light",glassMed:"Medium",glassHigh:"Strong",motionLevel:"Motion",motionFull:"Full chained",motionGentle:"Gentle",motionMinimal:"Minimal",motionLevelD:"Linked motions that grow and shrink smoothly, no jumps, no rebound",entryAnim:"Entry animation",entryAnimD:"The ring draws itself and elements chain in when the app opens, tap anywhere to skip",dimLevel:"Dim level",haptic:"Touch haptics",hapticD:"Small pulse on button presses + alert vibration strength",hapticOff:"Off",hapticLight:"Light",hapticStrong:"Strong",repeatGap:"Alert repeat gap",gapNow:"Immediately",notifStyle:"Countdown notification style",styleLive:"Live countdown",styleEnd:"End time",styleMinimal:"Minimal",endsAt:"Ends at",preWarnMsg:"Phase ending soon",keepAwakeMode:"Keep screen awake",keepOff:"Off",keepFocus:"Focus only",keepAlways:"Always",weekStart:"Week start in stats",weekRolling:"Last 7 days",weekSat:"Saturday",weekSun:"Sunday",weekMon:"Monday",historyKeep:"Auto-delete old history",keepNever:"Never",keep30:"After 30 days",keep90:"After 90 days",confirmStop:"Confirm before ending",confirmStopD:"Ask before ending the session by mistake",confirmStopMsg:"End the current session?",showPlus:"+1 minute button",showDots:"Cycle dots",searchSettings:"Search settings…",preview:"Preview",days:["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],
today:"Today"}
};

const DEFAULT_SETTINGS = {
  schemaVersion:4,
  focusMin:25, breakMin:5, longMin:15, cycles:4,
  autoBreak:false, autoFocus:false,
  sound:"mysound", volume:0.8, vibrate:true, vibPattern:"double", repeat:1,
  repeatGapSec:0, preWarnSec:0, haptic:"off",
  notifStyle:"live", notifRemaining:true, notifTask:true, volumeSilence:true,
  starDensity:60,
  dim:false, dimLevel:42, keepAwakeMode:"off",
  showSeconds:true, timeSize:"m", glassLevel:"medium", motionLevel:"full", entryAnim:true,
  dailyGoal:4, weekStart:"rolling", historyKeepDays:0,
  confirmStop:false, showPlus:true, showDots:true,
  lang:(navigator.language||"ar").slice(0,2)
};
if(!I18N[DEFAULT_SETTINGS.lang]) DEFAULT_SETTINGS.lang = "ar";

function freshTimer(s){ return {phase:"focus",status:"idle",endAt:0,
  remainingMs:s.focusMin*60000,totalMs:s.focusMin*60000,cycleDone:0,task:""}; }

let S = {settings:{...DEFAULT_SETTINGS}, timer:null, history:[]};
S.timer = freshTimer(S.settings);

/* Corrupt/legacy storage must never wedge the app: clamp every numeric
   setting to its UI range and drop unknown enum values (full audit v11). */
function sanitizeState(){
  const s=S.settings, num=(k,a,b,d)=>{ s[k]=Number.isFinite(+s[k])?clamp(+s[k],a,b):d; };
  num("focusMin",1,180,25); num("breakMin",1,60,5); num("longMin",1,90,15);
  num("cycles",1,12,4); s.cycles=Math.round(s.cycles);
  num("volume",0,1,.8); num("repeat",1,5,1); s.repeat=Math.round(s.repeat);
  num("repeatGapSec",0,30,0); num("preWarnSec",0,120,0);
  num("starDensity",0,140,60); num("dimLevel",15,85,42);
  num("dailyGoal",0,16,4); s.dailyGoal=Math.round(s.dailyGoal);
  const en=(k,vals,d)=>{ if(!vals.includes(s[k])) s[k]=d; };
  en("lang",["ar","fr","en"],"ar"); en("sound",["mysound","droplet","bell","chime","silent"],"mysound");
  en("vibPattern",["single","double","long"],"double"); en("haptic",["off","light","strong"],"off");
  en("notifStyle",["live","end","minimal"],"live"); en("keepAwakeMode",["off","focus","always"],"off"); en("timeSize",["s","m","l"],"m");
  en("glassLevel",["low","medium","high"],"medium"); en("motionLevel",["full","gentle","minimal"],"full");
  s.entryAnim = s.entryAnim !== false; /* v14 entry toggle, default on */
  en("weekStart",["rolling","sat","sun","mon"],"rolling");
  if(![0,30,90].includes(+s.historyKeepDays)) s.historyKeepDays=0;
  const t=S.timer;
  if(!["focus","break","long"].includes(t.phase)) t.phase="focus";
  if(!["idle","ready","running","paused"].includes(t.status)) t.status="idle";
  t.totalMs=Number.isFinite(+t.totalMs)&&+t.totalMs>0?+t.totalMs:phaseDurMs(t.phase);
  t.remainingMs=clamp(Number.isFinite(+t.remainingMs)?+t.remainingMs:t.totalMs,0,t.totalMs+3600000);
  t.endAt=Number.isFinite(+t.endAt)?+t.endAt:0;
  if(t.status==="running"&&t.endAt<=0){ t.status="paused"; }
  t.cycleDone=clamp(Math.round(+t.cycleDone||0),0,s.cycles);
  t.task=String(t.task||"").slice(0,60);
  S.history=(Array.isArray(S.history)?S.history:[])
    .filter(h=>h&&Number.isFinite(+h.ts)&&Number.isFinite(+h.sec))
    .slice(0,500).map(h=>({...h,ts:+h.ts,sec:clamp(+h.sec,0,86400),
      task:String(h.task||"").slice(0,60),completed:!!h.completed}));
}
function loadLocal(){
  try{
    const raw = localStorage.getItem(STORE_KEY);
    if(!raw) return;
    const d = JSON.parse(raw);
    if(d.settings){
      S.settings = {...DEFAULT_SETTINGS, ...d.settings};
      /* v2 migration (once): owner starts each phase himself. Force both
         auto-starts off on first v2 run, then respect his choices forever. */
      if((d.settings.schemaVersion|0) < 2){
        S.settings.autoBreak = false;
        S.settings.autoFocus = false;
      }
      /* v3: keepAwake bool -> keepAwakeMode; notifRemaining -> notifStyle. */
      if((d.settings.schemaVersion|0) < 3){
        if(d.settings.keepAwake !== undefined)
          S.settings.keepAwakeMode = d.settings.keepAwake ? "always" : "off";
        if(d.settings.notifRemaining !== undefined)
          S.settings.notifStyle = d.settings.notifRemaining ? "live" : "minimal";
        S.settings.schemaVersion = 3;
      }
      /* v13: stars are STATIC (owner: «لا اسوي نجوم تتحرك ورا») and no
         star at the tap point («و لا تحط نجمة على مكان الضغط»).
         Drop the dead motion/speed settings for good. */
      if((d.settings.schemaVersion|0) < 4){
        delete S.settings.starMotion;
        delete S.settings.starSpeed;
        S.settings.schemaVersion = 4;
        setTimeout(saveLocal, 0);
      }
    }
    if(d.timer) S.timer = {...freshTimer(S.settings), ...d.timer};
    if(Array.isArray(d.history)) S.history = d.history;
    sanitizeState();
    /* v7: no saved task choices — drop any legacy recent list for good. */
    if(d.recent !== undefined) setTimeout(saveLocal, 0);
  }catch(e){}
}
let saveDirty = false;
function saveLocal(){
  saveDirty = false;
  try{ localStorage.setItem(STORE_KEY, JSON.stringify(S)); }catch(e){}
}
/* Sliders fire dozens of events per drag: persist + native-sync debounced,
   flushed on hide so nothing is ever lost. */
let saveTimer = 0, nativeSyncTimer = 0;
function saveLocalSoon(){
  saveDirty = true;
  clearTimeout(saveTimer);
  saveTimer = setTimeout(saveLocal, 450);
}
function nativeSyncSoon(){
  if(!NATIVE) return;
  clearTimeout(nativeSyncTimer);
  nativeSyncTimer = setTimeout(() => nativeCmd("settings"), 450);
}
function pruneHistory(){
  const days = S.settings.historyKeepDays|0;
  if(days > 0){
    const cut = Date.now() - days*864e5;
    S.history = S.history.filter(h => h.ts >= cut);
  }
}
const T = () => I18N[S.settings.lang] || I18N.ar;
const phaseDurMs = p => (p==="focus"?S.settings.focusMin:p==="break"?S.settings.breakMin:S.settings.longMin)*60000;

/* ---------- native bridge ---------- */
function notifStrings(){
  const t = T();
  return {focus:t.focus,break:t.break,long:t.long,pause:t.pause,resume:t.resume,
    skip:t.skip,stop:t.stop,silence:t.silence,paused:t.pausedWord,
    startWork:t.startWork,startBreak:t.startBreak,startLong:t.startLong,
    readyWork:t.readyWork,readyBreak:t.readyBreak,readyLong:t.readyLong,
    endsAt:t.endsAt, preWarn:t.preWarnMsg,
    finishedFocus:t.finishedFocus,
    finishedBreak:t.finishedBreak,finishedLong:t.finishedLong,
    cycleOf:t.cycleOf(Math.min(S.timer.cycleDone+1,S.settings.cycles),S.settings.cycles)};
}
function adoptNative(json){
  try{
    const d = typeof json === "string" ? JSON.parse(json) : json;
    if(!d) return false;
    if(d.settings){ S.settings = {...DEFAULT_SETTINGS, ...d.settings};
      delete S.settings.starMotion; delete S.settings.starSpeed; /* v13 static stars */
      S.settings.schemaVersion = 4; }
    if(d.timer) S.timer = {...freshTimer(S.settings), ...d.timer};
    if(Array.isArray(d.history)) S.history = d.history; /* recent: gone in v7 */
    sanitizeState();
    saveLocalSoon();
    if(typeof settingsDirty !== "undefined"){
      settingsDirty = true; scheduleIdleBuilds();
    }
    return true;
  }catch(e){ return false; }
}
function nativeCmd(action, extra){
  if(!NATIVE) return false;
  try{
    const payload = Object.assign({action, settings:S.settings,
      task:S.timer.task, strings:notifStrings()}, extra||{});
    const res = NATIVE.command(JSON.stringify(payload));
    if(res) adoptNative(res);
    return true;
  }catch(e){ return false; }
}
window.__ng7NativeState = json => { if(adoptNative(json)){ renderAll(); } };

/* ---------- PWA engine (mirrors native Engine.java) ---------- */
function recordHistory(completed){
  const t = S.timer;
  if(t.phase !== "focus") return;
  const elapsedMs = t.totalMs - remainingNow();
  const plannedSec = Math.round((completed ? t.totalMs
    : clamp(elapsedMs, 0, t.totalMs))/1000);
  S.history.unshift({id:Date.now()+"-"+Math.random().toString(36).slice(2,7),
    ts:Date.now(), task:t.task||"", sec:plannedSec, completed:!!completed});
  if(S.history.length > 500) S.history.length = 500;
  pruneHistory();
}
function nextPhaseAfter(phase){
  if(phase === "focus")
    return (S.timer.cycleDone >= S.settings.cycles) ? "long" : "break";
  return "focus";
}
/* mode: "run" starts now, "ready" waits for his press, "idle" is home. */
function setPhase(phase, mode){
  const t = S.timer;
  t.preWarnedEndAt = 0;
  t.phase = phase;
  t.totalMs = phaseDurMs(phase);
  t.remainingMs = t.totalMs;
  if(mode === true || mode === "run"){ t.status = "running"; t.endAt = Date.now() + t.totalMs; }
  else if(mode === "ready"){ t.status = "ready"; t.endAt = 0; }
  else { t.status = "idle"; t.endAt = 0; }
}
function advance(completed){
  const t = S.timer, was = t.phase;
  if(was === "focus"){ recordHistory(completed); t.cycleDone++; }
  if(was === "long") t.cycleDone = 0;
  const next = nextPhaseAfter(was);
  const auto = next === "focus" ? S.settings.autoFocus : S.settings.autoBreak;
  setPhase(next, auto ? "run" : "ready");
  return was;
}
function engineCmd(action){
  const t = S.timer, now = Date.now();
  if(action === "startWork" || action === "startBreak"){
    if(t.status !== "idle") return; /* spam-proof: only from home */
    setPhase(action === "startWork" ? "focus" : "break", "run");
  } else if(action === "start" || action === "resume"){
    if(t.status === "running") return;
    if(t.remainingMs <= 0){ t.totalMs = phaseDurMs(t.phase); t.remainingMs = t.totalMs; }
    t.status = "running"; t.endAt = now + t.remainingMs;
  } else if(action === "pause"){
    if(t.status !== "running") return;
    t.remainingMs = Math.max(0, t.endAt - now); t.status = "paused"; t.endAt = 0;
  } else if(action === "skip"){
    if(t.status !== "running" && t.status !== "paused") return;
    advance(false);
  } else if(action === "reset"){
    t.status = "idle"; t.endAt = 0; t.totalMs = phaseDurMs(t.phase); t.remainingMs = t.totalMs;
  } else if(action === "stop"){
    t.cycleDone = 0; setPhase("focus", "idle");
  } else if(action === "plus"){
    if(t.status !== "running" && t.status !== "paused") return;
    t.remainingMs += 60000; t.totalMs += 60000;
    if(t.status === "running") t.endAt += 60000;
  } else if(action === "clearHistory"){
    S.history = [];
  }
  saveLocal();
}
function cmd(action){
  if(NATIVE){ nativeCmd(action); }
  else { engineCmd(action); }
  renderAll();
  if(action === "plus") pulseOnce($("#timeText"), "digit-pulse");
}
/* PWA phase completion (native does this itself in the APK) */
function pwaTickComplete(){
  if(NATIVE) return false;
  const t = S.timer;
  let guard = 0;
  while(t.status === "running" && Date.now() >= t.endAt && guard++ < 8){
    const was = advance(true);
    saveLocal();
    alertFinish(was);
    if(t.status !== "running") break;
  }
  return guard > 0;
}

/* ---------- sound & vibration ---------- */
let audioCtx = null, dropletAudio = null;
function playSoundOnce(){
  const s = S.settings;
  if(s.sound === "silent") return Promise.resolve();
  if(NATIVE){ try{ NATIVE.testSound(); }catch(e){} return Promise.resolve(); }
  if(s.sound === "droplet" || s.sound === "mysound"){
    const src = s.sound === "mysound" ? "assets/finish.mp3" : "assets/water-drop.mp3";
    if(!dropletAudio){ dropletAudio = new Audio(); dropletAudio.preload = "auto"; }
    if(dropletAudio.dataset.src !== src){
      dropletAudio.src = src; dropletAudio.dataset.src = src;
    }
    dropletAudio.volume = clamp(s.volume,0,1);
    dropletAudio.currentTime = 0;
    /* repeat must wait for the sound to END, not just start (v11 audit:
       play() resolves at start, so repeats cut his sound off) */
    return dropletAudio.play().then(() => new Promise(res => {
      const done = () => { dropletAudio.removeEventListener("ended", done); res(); };
      dropletAudio.addEventListener("ended", done);
      setTimeout(done, Math.min(20000,
        ((dropletAudio.duration||4) + .3) * 1000));
    })).catch(()=>{});
  }
  try{
    audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    if(audioCtx.state === "suspended") audioCtx.resume();
    const t0 = audioCtx.currentTime;
    const notes = s.sound === "bell" ? [[1568,0],[2093,.02]] : [[1046,0],[1318,.16],[1568,.32]];
    let end = 0;
    for(const [f,dt] of notes){
      const o = audioCtx.createOscillator(), g = audioCtx.createGain();
      o.type = "sine"; o.frequency.value = f;
      g.gain.setValueAtTime(0, t0+dt);
      g.gain.linearRampToValueAtTime(.35*s.volume, t0+dt+.015);
      g.gain.exponentialRampToValueAtTime(.0001, t0+dt+1.1);
      o.connect(g).connect(audioCtx.destination);
      o.start(t0+dt); o.stop(t0+dt+1.2);
      end = Math.max(end, dt+1.2);
    }
    return new Promise(r => setTimeout(r, end*1000));
  }catch(e){ return Promise.resolve(); }
}
async function playAlert(){
  const n = clamp(S.settings.repeat|0,1,5);
  const gap = Math.max(250, (S.settings.repeatGapSec|0)*1000);
  for(let i=0;i<n;i++){ await playSoundOnce(); if(i<n-1) await new Promise(r=>setTimeout(r,gap)); }
}
/* Soft warning before the phase ends (PWA; native uses its own exact alarm). */
function checkPreWarn(){
  if(NATIVE) return;
  const warn = S.settings.preWarnSec|0, t = S.timer;
  if(!warn || t.status !== "running") return;
  const rem = t.endAt - Date.now();
  if(rem <= warn*1000 && rem > 1500 && t.preWarnedEndAt !== t.endAt){
    t.preWarnedEndAt = t.endAt;
    saveLocalSoon();
    const keep = S.settings.volume;
    S.settings.volume = keep*0.45;
    playSoundOnce().finally(() => S.settings.volume = keep);
    vibrateAlert();
    toast(T().preWarnMsg);
  }
}
function vibrateAlert(){
  if(!S.settings.vibrate || NATIVE) return;
  const p = S.settings.vibPattern;
  const k = S.settings.haptic === "strong" ? 1.6 : S.settings.haptic === "light" ? 0.55 : 1;
  const scale = a => a.map(v => Math.round(v*k));
  if(navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
  try{ navigator.vibrate(scale(p==="single"?[250]:p==="long"?[700]:[180,120,180])); }catch(e){}
}
function alertFinish(wasPhase){
  playAlert(); vibrateAlert();
  const t = T();
  const msg = wasPhase==="focus" ? t.finishedFocus : wasPhase==="long" ? t.finishedLong : t.finishedBreak;
  toast(msg);
  if(!NATIVE && "Notification" in window && Notification.permission === "granted"){
    const ready = S.timer.status === "ready";
    const opts = {body:S.timer.task||"", icon:"icons/icon-192.png", tag:"ng7-focus", renotify:true,
      actions: ready ? [{action:"start", title: S.timer.phase==="focus" ? t.startWork
        : S.timer.phase==="long" ? t.startLong : t.startBreak}] : []};
    if(navigator.serviceWorker && navigator.serviceWorker.controller){
      navigator.serviceWorker.ready.then(r => r.showNotification("NG7 FOCUS — "+msg, opts)).catch(()=>{});
    } else {
      try{ new Notification("NG7 FOCUS — "+msg, opts); }catch(e){}
    }
  }
}

/* ---------- render ---------- */
const RING_C = 2*Math.PI*146;
let lastShownSec = -1;
const elCache = {};
const el = id => elCache[id] || (elCache[id] = document.getElementById(id));
function remainingNow(){
  const t = S.timer;
  if(t.status === "running") return Math.max(0, t.endAt - Date.now());
  return Math.max(0, t.remainingMs);
}
function fmt(ms){
  const s = Math.ceil(ms/1000);
  const m = Math.floor(s/60), ss = s%60;
  if(!S.settings.showSeconds) return String(Math.ceil(s/60));
  if(m >= 100) return m + ":" + String(ss).padStart(2,"0");
  return String(m).padStart(2,"0") + ":" + String(ss).padStart(2,"0");
}
/* Look settings -> CSS variables (one cheap style write, no re-layout). */
function applyLook(){
  const s = S.settings, root = document.documentElement.style;
  root.setProperty("--timeScale", s.timeSize==="s" ? .8 : s.timeSize==="l" ? 1.18 : 1);
  root.setProperty("--dimOpacity", clamp(s.dimLevel,10,90)/100);
  document.body.dataset.glass = s.glassLevel;
  document.body.dataset.motion = effectiveMotion();
}
/* ---------- chained motion system (v4) ----------
   owner's law: «حركات سلسلة متتالية و متتابعة مثل حركة النجوم في NG7 ،
   يعني بكون كل شي يكبر و يصغر بسلاسة و مربوط ببعضو» + «90 فريم و سلاسة
   بدون لاغ». One easing, one duration scale, staggered hand-offs,
   transform/opacity only, rAF-driven. State changes apply instantly;
   motion is presentation layered on top, so spam taps can never wedge
   the state machine — worst case a chain restarts cleanly. */
const reducedMotionMQ = window.matchMedia("(prefers-reduced-motion: reduce)");
function effectiveMotion(){
  if(reducedMotionMQ.matches) return "minimal";
  return ["full","gentle","minimal"].includes(S.settings.motionLevel)
    ? S.settings.motionLevel : "full";
}
reducedMotionMQ.addEventListener?.("change", () => applyLook());
/* Play a staggered grow-in chain on elements: each grows/fades in
   sequence, handing off to the next. Cleanup removes will-change. */
function chainIn(els, baseDelay = 0, fadeOnly = false){
  if(effectiveMotion() === "minimal") return;
  const cls = fadeOnly ? "chain-fade" : "chain-in";
  const list = els.filter(Boolean);
  list.forEach((el, i) => {
    el.classList.remove("chain-in", "chain-fade");
    el.style.setProperty("--ci", i);
    el.style.setProperty("--cd", baseDelay + "ms");
  });
  void document.body.offsetWidth; /* ONE reflow restarts every chain */
  list.forEach(el => {
    el.classList.add(cls);
    clearTimeout(el._chainT);
    el._chainT = setTimeout(() => el.classList.remove(cls), 1100);
  });
}
function pulseOnce(el, cls){
  if(!el || effectiveMotion() === "minimal") return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  clearTimeout(el._pulseT);
  el._pulseT = setTimeout(() => el.classList.remove(cls), 900);
}
/* Count a stat number up smoothly (rAF, ease-out, lands exact). */
function countUp(el, value){
  if(!el) return;
  if(effectiveMotion() === "minimal" || value <= 0){ el.textContent = value; return; }
  const t0 = performance.now(), dur = 460;
  cancelAnimationFrame(el._countRaf);
  const step = now => {
    const k = clamp((now - t0) / dur, 0, 1);
    /* quintic in-out: droplet gathers, stretches mid-flight, settles soft */
    const eased = k < .5 ? 16*Math.pow(k,5)
      : 1 - Math.pow(-2*k + 2, 5) / 2;
    el.textContent = Math.round(value * eased);
    if(k < 1) el._countRaf = requestAnimationFrame(step);
    else el.textContent = value;
  };
  el._countRaf = requestAnimationFrame(step);
}
function renderTimer(force){
  const t = S.timer, rem = remainingNow();
  const sec = Math.ceil(rem/1000);
  if(!force && sec === lastShownSec && t.status === "running") return;
  lastShownSec = sec;
  const txt = fmt(rem);
  if(el("timeText").textContent !== txt) el("timeText").textContent = txt;
  if(currentView === "settings" && el("previewTime").textContent !== txt)
    el("previewTime").textContent = txt;
  const frac = t.totalMs > 0 ? clamp(1 - rem/t.totalMs, 0, 1) : 0;
  const prog = el("ringProg");
  if(!prog.dataset.dash){ prog.dataset.dash = "1"; prog.style.strokeDasharray = RING_C; }
  prog.style.strokeDashoffset = RING_C * (1 - frac);
  const ang = frac * Math.PI * 2;
  const dot = el("ringDot");
  /* transform (not cx/cy) so the dot glides with the arc, 90fps-cheap */
  dot.style.transform =
    `translate(${160 + 146*Math.cos(ang)}px,${160 + 146*Math.sin(ang)}px)`;
  document.body.classList.toggle("ring-live", t.status === "running");
  document.body.dataset.phase = t.phase;
  const dimNow = !!(S.settings.dim && t.phase === "focus" && t.status === "running");
  if(dimNow !== document.body.classList.contains("dim")){
    document.body.classList.toggle("dim", dimNow);
    drawStarsStatic(); /* static sky follows dim, one redraw */
  }
}
/* v7 glass task field state: floating label, clear/done affordances. */
function syncTaskField(){
  const input = el("taskInput"), box = el("taskBox");
  if(!input || !box) return;
  const filled = !!input.value.trim();
  const focused = document.activeElement === input;
  box.classList.toggle("filled", filled);
  box.classList.toggle("focused", focused);
  el("taskClear").hidden = !filled;
  el("taskDone").hidden = !focused;
}
/* ---------- v8 focus-mode layout ----------
   owner: «لما اضغط بدء الساعة تروح للنص و تبقى بس الازرار المهمة و
   لما اوقف ترجع فوق و كلو بسلاسة». Running/paused on the focus view:
   clock glides to the exact screen center (measured --ringShift),
   task/header/pill shrink away, only important buttons remain.
   Stop/reset: glide back up, everything grows back in chain.
   Finish/skip -> READY: one pulse at center, then glide up and the
   READY button grows in — a finish is a stop of that phase. */
let focusExitTimer = 0;
function layoutFocusShift(){
  const w = el("ringWrap"); if(!w) return;
  const shift = Math.round(window.innerHeight/2 - (w.offsetTop + w.offsetHeight/2));
  document.documentElement.style.setProperty("--ringShift", shift + "px");
}
function syncFocusMode(prevStatus){
  const t = S.timer, body = document.body;
  const inSession = t.status === "running" || t.status === "paused";
  if(inSession && currentView === "focus"){
    clearTimeout(focusExitTimer);
    body.classList.remove("focus-exit");
    const input = el("taskInput");
    if(document.activeElement === input) input.blur(); /* kb closes in chain */
    layoutFocusShift();
    body.classList.add("focus-mode");
    return;
  }
  if(t.status === "ready" && currentView === "focus" &&
     (prevStatus === "running" || prevStatus === "paused") &&
     effectiveMotion() !== "minimal" && body.classList.contains("focus-mode")){
    if(!body.classList.contains("focus-exit")){
      body.classList.add("focus-exit"); /* pulse at center, then return up */
      clearTimeout(focusExitTimer);
      focusExitTimer = setTimeout(() => {
        body.classList.remove("focus-exit", "focus-mode");
        renderChrome(); /* unhide READY + task, ring glides up */
        chainIn([el("btnReadyStart")], 140);
        chainIn([el("readyHint"), $("#cycleDots")], 300);
      }, 430);
    }
    return;
  }
  clearTimeout(focusExitTimer);
  body.classList.remove("focus-exit", "focus-mode");
}
function renderChrome(){
  const t = S.timer, s = S.settings, L = T();
  el("phaseLabel").textContent = L[t.phase];
  el("taskEcho").textContent = t.task || "";
  el("taskEcho").classList.toggle("on", !!(t.task||"").trim());
  const badge = el("cycleBadge");
  badge.hidden = false;
  badge.textContent = L.cycleOf(Math.min(t.cycleDone+1, s.cycles), s.cycles);
  const dots = el("cycleDots");
  dots.hidden = !s.showDots;
  const dotSig = s.cycles+"|"+t.cycleDone+"|"+t.phase;
  if(dots.dataset.sig !== dotSig){
    dots.dataset.sig = dotSig;
    dots.innerHTML = "";
    for(let i=0;i<s.cycles;i++){
      const d = document.createElement("i");
      if(i < t.cycleDone) d.className = "done";
      else if(i === t.cycleDone && t.phase === "focus") d.className = "now";
      dots.appendChild(d);
    }
  }
  const running = t.status === "running";
  const idle = t.status === "idle", ready = t.status === "ready";
  const prevSig0 = renderChrome._sig;
  syncFocusMode(prevSig0 ? prevSig0.split(":")[1] : null);
  const exiting = document.body.classList.contains("focus-exit");
  el("startChoices").hidden = !idle;
  el("readyBox").hidden = !ready || exiting;
  el("controls").hidden = idle || ready;
  el("subControls").hidden = idle || exiting;
  el("btnPlus").hidden = ready || !s.showPlus;
  el("readyHint").hidden = !ready || exiting;
  if(ready) el("readyHint").textContent = L.readyHint;
  el("workChoiceLabel").textContent = L.beginWork;
  el("breakChoiceLabel").textContent = L.beginBreak;
  el("workChoiceTime").textContent = fmt(phaseDurMs("focus"));
  el("breakChoiceTime").textContent = fmt(phaseDurMs("break"));
  el("readyLabel").textContent = t.phase === "focus" ? L.startWork
    : t.phase === "long" ? L.startLong : L.startBreak;
  el("readyTime").textContent = fmt(phaseDurMs(t.phase));
  document.body.dataset.status = t.status;
  /* Chained hand-off on phase/status change: outgoing state has already
     applied instantly (state machine never waits on motion); the incoming
     elements grow in sequence from where the last motion left off. */
  const sig = t.phase + ":" + t.status;
  const prevSig = renderChrome._sig;
  if(prevSig && prevSig !== sig){
    const prevStatus = prevSig.split(":")[1];
    const w = el("ringWrap");
    if(t.status === "ready"){
      /* finish chain: pulse + light sweep at center; READY button
         grows in as the clock glides back up (deferred while exiting) */
      pulseOnce(w, "finish-pulse");
      if(!document.body.classList.contains("focus-exit")){
        chainIn([el("btnReadyStart")], 140);
        chainIn([el("readyHint"), $("#cycleDots")], 300);
      }
    } else if(t.status === "running" && prevStatus !== "paused"){
      /* start chain: clock glides to center while chrome shrinks away,
         important buttons grow in sequence under the arriving ring */
      chainIn([el("btnReset"), el("btnMain"), el("btnSkip")], 180);
      chainIn([el("btnPlus"), $("#btnStop")], 340);
    } else if(t.status === "idle"){
      /* stop/reset chain: clock glides back up, then start buttons and
         task field grow back in sequence */
      chainIn([el("btnStartWork"), el("btnStartBreak")], 240);
      chainIn([el("taskBox")], 400);
    } else if(t.status === "paused" || prevStatus === "paused"){
      /* pause/resume breathe is CSS on body[data-status]; icon swaps below */
      pulseOnce(el("btnMain"), "icon-swap");
    }
  }
  renderChrome._sig = sig;
  el("icoPlay").style.display = running ? "none" : "";
  el("icoPause").style.display = running ? "" : "none";
  el("mainLabel").textContent = running ? L.pause : (t.status === "paused" ? L.resume : L.start);
  el("btnStop").textContent = L.stop;
  el("btnReset").setAttribute("aria-label", L.reset);
  el("btnSkip").setAttribute("aria-label", L.skip);
  const input = el("taskInput");
  el("taskLabel").textContent = L.taskPh;
  input.placeholder = L.taskHint;
  input.setAttribute("aria-label", L.taskPh);
  el("taskClear").setAttribute("aria-label", L.clearTask);
  el("taskDone").setAttribute("aria-label", L.done);
  if(document.activeElement !== input && input.value !== (t.task||"")) input.value = t.task||"";
  syncTaskField();
  renderTimer(true);
}
function dayKey(ts){ const d = new Date(ts); return d.getFullYear()+"-"+d.getMonth()+"-"+d.getDate(); }
function renderStats(){
  const now = new Date(), todayK = dayKey(now);
  const done = S.history.filter(h => h.completed);
  const today = done.filter(h => dayKey(h.ts) === todayK);
  const mins = arr => Math.round(arr.reduce((a,h)=>a+h.sec,0)/60);
  const animateNums = currentView === "stats";
  const setNum = (sel, v) => animateNums ? countUp($(sel), v)
    : ($(sel).textContent = v);
  setNum("#stTodaySessions", today.length);
  setNum("#stTodayMin", mins(today));
  setNum("#stTotalMin", mins(done));
  /* daily goal progress */
  const goal = S.settings.dailyGoal|0;
  const goalBox = $("#goalBox");
  goalBox.hidden = goal <= 0;
  if(goal > 0){
    $("#goalText").textContent = today.length >= goal
      ? T().goalDone : T().goalOf(today.length, goal);
    $("#goalFill").style.transform =
      `scaleX(${clamp(today.length/goal, 0, 1)})`;
  }
  /* week: rolling last-7 (v2 default) or calendar week from chosen day */
  const startDow = {sat:6, sun:0, mon:1}[S.settings.weekStart];
  let firstDay;
  if(startDow === undefined){
    firstDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()-6);
  } else {
    const back = (now.getDay() - startDow + 7) % 7;
    firstDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()-back);
  }
  $("#weekTitle").textContent = startDow === undefined ? T().last7 : T().weekMin;
  const bars = $("#weekBars"); bars.innerHTML = "";
  const days = [];
  let weekMins = 0;
  for(let i=0;i<7;i++){
    const d = new Date(firstDay.getFullYear(), firstDay.getMonth(), firstDay.getDate()+i);
    const m = d > now && dayKey(d) !== todayK ? 0
      : mins(done.filter(h => dayKey(h.ts) === dayKey(d)));
    if(d <= now || dayKey(d) === todayK) weekMins += m;
    days.push({d,m});
  }
  setNum("#stWeekMin", weekMins);
  const max = Math.max(25, ...days.map(x=>x.m));
  days.forEach(({d,m}, i) => {
    const col = document.createElement("div"); col.className = "barCol";
    const isToday = dayKey(d) === todayK;
    col.innerHTML = `<div class="barVal">${m||""}</div>
      <div class="bar${isToday?" today":""}" style="height:${Math.max(3, m/max*64)}px;--ci:${i}"></div>
      <div class="barDay">${isToday ? T().today : T().days[d.getDay()]}</div>`;
    bars.appendChild(col);
  });
  if(currentView === "stats") bars.classList.add("bars-in");
  const list = $("#historyList"); list.innerHTML = "";
  $("#historyEmpty").style.display = S.history.length ? "none" : "block";
  for(const h of S.history.slice(0,40)){
    const row = document.createElement("div"); row.className = "histRow";
    const d = new Date(h.ts);
    const when = dayKey(h.ts)===todayK
      ? d.toLocaleTimeString(S.settings.lang,{hour:"2-digit",minute:"2-digit"})
      : d.toLocaleDateString(S.settings.lang,{day:"numeric",month:"short"});
    row.innerHTML = `<span class="histDot${h.completed?"":" skip"}"></span>
      <span class="histTask"></span>
      <span class="histMeta">${Math.round(h.sec/60)} ${T().min} · ${h.completed?T().completed:T().skipped} · ${when}</span>`;
    row.querySelector(".histTask").textContent = h.task || T().focus;
    list.appendChild(row);
  }
}
function applyLang(deferBuilds){
  const L = T();
  document.documentElement.lang = S.settings.lang;
  document.documentElement.dir = L.dir;
  $$("[data-i18n]").forEach(el => { const v = L[el.dataset.i18n]; if(v) el.textContent = v; });
  $("#aboutNote").textContent = L.aboutNote;
  $("#settingsSearch").value = ""; /* old query must not hide new language */
  /* v13 entry: building all of Settings+Stats synchronously at boot
     blocked the entry animation's first frames (long task). At boot
     they build while idle after entry; a language CHANGE still
     rebuilds immediately (he is looking at Settings then). */
  if(deferBuilds){ settingsDirty = true; statsDirty = true; }
  else { buildSettings(); renderStats(); }
  renderChrome();
  pillGeom = null; /* tab order flips with dir: remeasure once */
  placePill(!deferBuilds); /* boot: already placed, no entry glide */
}
let statsDirty = true, idleBuildT = 0;
/* v10: build Settings/Stats DOM while idle, not on tab entry —
   rebuilding during the glide blocked the main thread and stretched
   the crossfade into a readable ghost on his POCO. */
function scheduleIdleBuilds(){
  clearTimeout(idleBuildT);
  idleBuildT = setTimeout(() => {
    if(settingsDirty && currentView !== "settings") buildSettings();
    if(statsDirty && currentView !== "stats"){
      renderStats(); statsDirty = false;
    }
  }, 650);
}
function renderAll(){
  renderChrome();
  statsDirty = true; scheduleIdleBuilds();
  if(currentView === "stats"){ renderStats(); statsDirty = false; }
  applyKeepAwake();
}
let toastTimer = 0, toastHideTimer = 0;
function toast(msg){
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  requestAnimationFrame(()=>el.classList.add("show"));
  clearTimeout(toastTimer); clearTimeout(toastHideTimer);
  toastTimer = setTimeout(()=>{ el.classList.remove("show");
    toastHideTimer = setTimeout(()=>el.hidden = true, 350); }, 2600);
}

/* ---------- settings UI ---------- */
function setSetting(key, value){
  S.settings[key] = value;
  if(key === "notifStyle") S.settings.notifRemaining = value === "live";
  const t = S.timer;
  if(["focusMin","breakMin","longMin"].includes(key) &&
     (t.status === "idle" || t.status === "ready")){
    const phaseKey = t.phase==="focus"?"focusMin":t.phase==="break"?"breakMin":"longMin";
    if(key === phaseKey){ t.totalMs = phaseDurMs(t.phase); t.remainingMs = t.totalMs; }
  }
  saveLocalSoon();
  nativeSyncSoon();
  if(key === "lang"){ saveLocal(); settingsDirty = true; applyLang(); return; }
  if(key === "keepAwakeMode") applyKeepAwake();
  if(key === "starDensity") drawStarsStatic(); /* one redraw, no loop */
  if(key === "historyKeepDays"){ pruneHistory(); statsDirty = true; }
  if(key === "dailyGoal" || key === "weekStart") statsDirty = true;
  /* look vars only when a look key moved (sliders fire per-pixel) */
  if(["motionLevel","glassLevel","timeSize","dimLevel"].includes(key)) applyLook();
  renderChrome();
}
function rowShell(label, desc){
  const row = document.createElement("div"); row.className = "setRow";
  const lab = document.createElement("div"); lab.className = "setLab";
  lab.innerHTML = "<b></b>" + (desc ? "<small></small>" : "");
  lab.querySelector("b").textContent = label;
  if(desc) lab.querySelector("small").textContent = desc;
  row.appendChild(lab);
  return row;
}
function stepperRow(label, desc, key, min, max, unit){
  const row = rowShell(label, desc);
  const st = document.createElement("div"); st.className = "stepper";
  st.innerHTML = `<button type="button" aria-label="-">−</button>
    <div class="stepVal"></div><button type="button" aria-label="+">+</button>`;
  const val = st.querySelector(".stepVal");
  const show = () => val.innerHTML = `${S.settings[key]} <small>${unit||""}</small>`;
  const [minus, plus] = st.querySelectorAll("button");
  let holdTimer = 0;
  const bump = d => { setSetting(key, clamp(S.settings[key]+d, min, max)); show(); };
  const press = d => e => { e.preventDefault(); bump(d);
    clearInterval(holdTimer);
    holdTimer = setInterval(()=>bump(d), 140); };
  const release = () => clearInterval(holdTimer);
  minus.addEventListener("pointerdown", press(-1));
  plus.addEventListener("pointerdown", press(1));
  [minus,plus].forEach(b=>{ b.addEventListener("pointerup",release);
    b.addEventListener("pointerleave",release); b.addEventListener("pointercancel",release); });
  /* keyboard Enter/Space fires click with detail 0 (pointer already bumped) */
  minus.addEventListener("click", e => { if(e.detail === 0) bump(-1); });
  plus.addEventListener("click", e => { if(e.detail === 0) bump(1); });
  show(); row.appendChild(st);
  return row;
}
function switchRow(label, desc, key){
  const row = rowShell(label, desc);
  const sw = document.createElement("button");
  sw.type = "button"; sw.className = "switch" + (S.settings[key] ? " on" : "");
  sw.setAttribute("role","switch"); sw.setAttribute("aria-checked", !!S.settings[key]);
  sw.innerHTML = "<i></i>";
  sw.addEventListener("click", () => {
    setSetting(key, !S.settings[key]);
    sw.classList.toggle("on", !!S.settings[key]);
    sw.setAttribute("aria-checked", !!S.settings[key]);
  });
  row.appendChild(sw);
  return row;
}
function segRow(label, desc, key, options, onPick){
  const row = rowShell(label, desc);
  const seg = document.createElement("div");
  seg.className = "seg" + (options.length > 3 ? " segWrap" : "");
  if(options.length >= 3) row.classList.add("stack");
  /* v11 correction (owner): «ما قلتلك كل الاعدادت تنزلق، بس القائمة» —
     settings choices are clean STATIC glass buttons with an obvious
     selected state. Only the bottom MENU slides. No indicator here. */
  for(const [value, text] of options){
    const b = document.createElement("button");
    b.type = "button"; b.textContent = text;
    b.className = S.settings[key] === value ? "on" : "";
    b.setAttribute("aria-pressed", S.settings[key] === value);
    b.addEventListener("click", () => {
      setSetting(key, value);
      $$("button", seg).forEach(x => { x.classList.toggle("on", x === b);
        x.setAttribute("aria-pressed", x === b); });
      if(onPick) onPick(value);
    });
    seg.appendChild(b);
  }
  row.appendChild(seg);
  return row;
}
function sliderRow(label, desc, key, min, max, step, fmtVal){
  const row = rowShell(label, desc);
  const wrap = document.createElement("div");
  wrap.style.cssText = "display:flex;align-items:center;gap:8px;flex:none";
  const input = document.createElement("input");
  input.type = "range"; input.min = min; input.max = max; input.step = step;
  input.value = S.settings[key];
  const val = document.createElement("div"); val.className = "stepVal";
  val.style.minWidth = "40px";
  const show = () => val.textContent = fmtVal(S.settings[key]);
  input.addEventListener("input", () => { setSetting(key, parseFloat(input.value)); show(); });
  show(); wrap.append(input, val); row.appendChild(wrap);
  return row;
}
function section(title, rows){
  const sec = document.createElement("div");
  sec.className = "setSection glass";
  const h = document.createElement("div");
  h.className = "setSectionTitle"; h.textContent = title;
  sec.appendChild(h);
  rows.forEach(r => sec.appendChild(r));
  return sec;
}
function permRow(label, ok, btnText, onClick){
  const row = rowShell(label, "");
  const st = document.createElement("span");
  st.className = "permState" + (ok ? " ok" : "");
  st.textContent = ok ? T().granted : T().notGranted;
  row.appendChild(st);
  if(!ok && onClick){
    const b = document.createElement("button");
    b.type = "button"; b.className = "mini glass permBtn"; b.textContent = btnText;
    b.addEventListener("click", onClick);
    row.appendChild(b);
  }
  return row;
}
let settingsDirty = true;
function buildSettings(){
  settingsDirty = false;
  const L = T(), root = $("#settingsRoot");
  root.innerHTML = ""; settingsIndex = null;
  $("#settingsSearch").placeholder = L.searchSettings;
  $("#previewLabel").textContent = L.preview;
  root.appendChild(section(L.secTimer, [
    stepperRow(L.focusMin, "", "focusMin", 1, 180, L.min),
    stepperRow(L.breakMin, "", "breakMin", 1, 60, L.min),
    stepperRow(L.longMin, "", "longMin", 1, 90, L.min),
    stepperRow(L.cycles, "", "cycles", 1, 12, ""),
    switchRow(L.autoBreak, L.autoBreakD, "autoBreak"),
    switchRow(L.autoFocus, L.autoFocusD, "autoFocus"),
    switchRow(L.showPlus, "", "showPlus"),
    switchRow(L.confirmStop, L.confirmStopD, "confirmStop"),
  ]));
  const soundRow = segRow(L.sound, L.soundD, "sound",
    [["mysound",L.mysound],["droplet",L.droplet],["bell",L.bell],["chime",L.chime],["silent",L.silent]]);
  const testBtn = document.createElement("button");
  testBtn.type = "button"; testBtn.className = "mini glass"; testBtn.textContent = L.test;
  testBtn.addEventListener("click", () => { playSoundOnce(); vibrateAlert(); });
  soundRow.appendChild(testBtn);
  root.appendChild(section(L.secAlerts, [
    soundRow,
    sliderRow(L.volume, "", "volume", 0, 1, 0.05, v => Math.round(v*100)+"%"),
    segRow(L.preWarn, L.preWarnD, "preWarnSec",
      [[0,L.off],[30,"30 "+L.secWord],[60,"1 "+L.min],[120,"2 "+L.min]]),
    switchRow(L.vibrate, "", "vibrate"),
    segRow(L.vibPattern, "", "vibPattern",
      [["single",L.vibSingle],["double",L.vibDouble],["long",L.vibLong]]),
    segRow(L.haptic, L.hapticD, "haptic",
      [["off",L.hapticOff],["light",L.hapticLight],["strong",L.hapticStrong]]),
    stepperRow(L.repeat, "", "repeat", 1, 5, L.times),
    segRow(L.repeatGap, "", "repeatGapSec",
      [[0,L.gapNow],[10,"10 "+L.secWord],[20,"20 "+L.secWord],[30,"30 "+L.secWord]]),
    switchRow(L.volumeSilence, L.volumeSilenceD, "volumeSilence"),
  ]));
  root.appendChild(section(L.secNotif, [
    segRow(L.notifStyle, L.notifRemainingD, "notifStyle",
      [["live",L.styleLive],["end",L.styleEnd],["minimal",L.styleMinimal]]),
    switchRow(L.notifTask, "", "notifTask"),
  ]));
  root.appendChild(section(L.secLook, [
    segRow(L.glassLevel, "", "glassLevel",
      [["low",L.glassLow],["medium",L.glassMed],["high",L.glassHigh]]),
    segRow(L.motionLevel, L.motionLevelD, "motionLevel",
      [["full",L.motionFull],["gentle",L.motionGentle],["minimal",L.motionMinimal]]),
    switchRow(L.entryAnim, L.entryAnimD, "entryAnim"),
    segRow(L.timeSize, "", "timeSize",
      [["s",L.sizeS],["m",L.sizeM],["l",L.sizeL]]),
    switchRow(L.showSeconds, "", "showSeconds"),
    switchRow(L.showDots, "", "showDots"),
    sliderRow(L.starDensity, "", "starDensity", 0, 140, 5, v => String(v|0)),
    switchRow(L.dim, L.dimD, "dim"),
    sliderRow(L.dimLevel, "", "dimLevel", 15, 85, 1, v => (v|0)+"%"),
    segRow(L.keepAwakeMode, L.keepAwakeD, "keepAwakeMode",
      [["off",L.keepOff],["focus",L.keepFocus],["always",L.keepAlways]]),
  ]));
  root.appendChild(section(L.secData, [
    stepperRow(L.dailyGoal, "", "dailyGoal", 0, 16, ""),
    segRow(L.weekStart, "", "weekStart",
      [["rolling",L.weekRolling],["sat",L.weekSat],["sun",L.weekSun],["mon",L.weekMon]]),
    segRow(L.historyKeep, "", "historyKeepDays",
      [[0,L.keepNever],[30,L.keep30],[90,L.keep90]]),
  ]));
  root.appendChild(section(L.secLang, [
    segRow(L.language, "", "lang", [["ar","العربية"],["fr","Français"],["en","English"]]),
  ]));
  const permRows = [];
  if(NATIVE){
    let st = {};
    try{ st = JSON.parse(NATIVE.permissionStatus()); }catch(e){}
    permRows.push(permRow(L.permNotif, !!st.notifications, L.allow,
      () => { try{ NATIVE.requestNotifications(); }catch(e){} setTimeout(buildSettings, 600); }));
    permRows.push(permRow(L.permExact, !!st.exactAlarms, L.open,
      () => { try{ NATIVE.openExactAlarmSettings(); }catch(e){} }));
    permRows.push(permRow(L.permBattery, !!st.batteryUnrestricted, L.allow,
      () => { try{ NATIVE.requestBatteryExemption(); }catch(e){} }));
    permRows.push(rowShell("", L.permHint));
  } else {
    const ok = "Notification" in window && Notification.permission === "granted";
    permRows.push(permRow(L.permNotif, ok, L.allow, async () => {
      if("Notification" in window){ await Notification.requestPermission(); buildSettings(); }
    }));
    permRows.push(rowShell("", L.pwaNote));
  }
  root.appendChild(section(L.secPerm, permRows));
  filterSettings($("#settingsSearch").value || "");
}
/* Search filters rows by their visible label; empty sections hide. */
let settingsIndex = null; /* [{sec, rows:[{row,text}]}] rebuilt per build */
function filterSettings(q){
  q = q.trim().toLowerCase();
  if(!settingsIndex){
    settingsIndex = $$("#settingsRoot .setSection").map(sec => ({
      sec, rows: $$(".setRow", sec).map(row =>
        ({row, text: row.textContent.toLowerCase()}))
    }));
  }
  const appearing = [];
  for(const {sec, rows} of settingsIndex){
    let any = false;
    for(const {row, text} of rows){
      const hit = !q || text.includes(q);
      const wasHidden = row.style.display === "none";
      if(hit === wasHidden) row.style.display = hit ? "" : "none";
      if(hit){ any = true; if(wasHidden && appearing.length < 10) appearing.push(row); }
    }
    const secDisp = any ? "" : "none";
    if(sec.style.display !== secDisp) sec.style.display = secDisp;
  }
  if(appearing.length) chainIn(appearing, 0);
}

/* ---------- keep awake ---------- */
let wakeLock = null, keepAwakeNow = null;
function wantKeepAwake(){
  const m = S.settings.keepAwakeMode;
  if(m === "always") return true;
  if(m === "focus") return S.timer.phase === "focus" && S.timer.status === "running";
  return false;
}
async function applyKeepAwake(){
  const want = wantKeepAwake();
  if(want === keepAwakeNow) return;
  keepAwakeNow = want;
  if(NATIVE){ try{ NATIVE.setKeepAwake(want); }catch(e){} return; }
  try{
    if(want && !wakeLock && "wakeLock" in navigator){
      wakeLock = await navigator.wakeLock.request("screen");
      wakeLock.addEventListener("release", () => { wakeLock = null; keepAwakeNow = null; });
    } else if(!want && wakeLock){
      await wakeLock.release(); wakeLock = null;
    }
  }catch(e){}
}

/* ---------- bottom pill: glides to the NEAREST option ----------
   owner v5: «شوف كيف تروح بشكل مفاجئ و كمان لازم يروح لاقرب مكان ضغط مو
   مكان ضغط اصبعي» + «لازم لاقرب اختيار لاصبعي». The indicator NEVER
   teleports to the finger and never settles at the finger's exact x: it
   glides (rAF exponential smoothing, no rebound, transform only) and
   settles centered on the nearest tab option to the finger, on tap and
   on drag-release alike. During a drag it follows the finger through
   the same smoothing, so touchstart cannot jump either. */
const VIEWS = ["focus","stats","settings"];
let currentView = "focus";
let tabCache = null, pillGeom = null;
function tabEls(){
  if(!tabCache) tabCache = $$("#pillbar .tab");
  return tabCache;
}
/* Geometry cached once per layout: pointermove must never read layout
   (getBoundingClientRect/offsetLeft per move = forced reflow = stutter). */
function measurePill(){
  const bar = el("pillbar"), r = bar.getBoundingClientRect();
  pillGeom = {left:r.left, width:r.width,
    tabs: tabEls().map(t => ({left:t.offsetLeft, width:t.offsetWidth,
      center:t.offsetLeft + t.offsetWidth/2}))};
  return pillGeom;
}
let pillX = null, pillTargetX = 0, pillRaf = 0, pillLastT = 0;
let pillStretch = 1, pillVel = 0, pillEl = null, pillAnim = null;
let pillFromView = null, pillToView = null;
/* v9 liquid droplet: the indicator stretches along its travel
   direction proportional to velocity and relaxes to exactly 1 on
   settle; scale is around the true center so the settled center is
   the option center, never the finger. Sheen travels with velocity.
   Transform/opacity only, one rAF engine, dt clamped. */
function renderPill(){
  if(!pillEl) pillEl = el("pill");
  /* v10: the active icon/label belongs to the option the pill is
     actually over. Toggling it at tap time lit the destination icon
     while the capsule was still travelling = two highlights at once. */
  if(pillGeom && pillX !== null){
    let best;
    if(pillToView && pillAnim){
      /* timed glide: icon hands off prev -> target at the path midpoint,
         never lighting the middle tab on a two-tab jump */
      const span = pillAnim.to - pillAnim.from;
      const k = span ? clamp((pillX - pillAnim.from) / span, 0, 1) : 1;
      best = VIEWS.indexOf(k >= .5 || Math.abs(pillX - pillTargetX) < 2
        ? pillToView : (pillFromView || pillToView));
    } else if(pillToView && pillX === pillTargetX){
      best = VIEWS.indexOf(pillToView);
    } else {
      /* drag follow: nearest option to the capsule lights up */
      const cx = pillX + pillGeom.tabs[0].width / 2;
      let bestD = Infinity; best = 0;
      pillGeom.tabs.forEach((t, i) => {
        const d = Math.abs(t.center - cx);
        if(d < bestD){ bestD = d; best = i; }
      });
    }
    const tabs = tabEls();
    if(!tabs[best].classList.contains("active"))
      tabs.forEach((t, i) => { t.classList.toggle("active", i === best);
        t.setAttribute("aria-selected", i === best); });
  }
  /* v14 track clamp (owner, all apps: «القائمة لما اخذها للاخر اليسار
     او اليمين تطلع من الاطار اللي تتحرك فيه شوي»): scaleX stretch is
     around the capsule center, so at an edge option half the stretch
     poked past the track padding. Clamp the DRAWN capsule fully
     inside the track: position clamped to the inner bounds and
     stretch reduced continuously by the room left on the tight side
     (stretch grows inward only). Continuous in pillX, so no jump,
     no rebound, no mid-pause; finger stays 1:1 within bounds. */
  let drawX = pillX, drawStretch = pillStretch;
  if(pillGeom && pillX !== null){
    const w = pillGeom.tabs[0].width;
    const pad = Math.min(...pillGeom.tabs.map(t => t.left));
    const innerR = pillGeom.width - pad;
    drawX = clamp(pillX, pad, innerR - w);
    const room = Math.max(0, Math.min(drawX - pad, innerR - (drawX + w)));
    drawStretch = 1 + Math.min(pillStretch - 1, 2 * room / w);
  }
  const sy = 1 - (drawStretch - 1) * .55; /* NG7 main droplet slimming */
  pillEl.style.transform = "translateX(" + drawX.toFixed(2) + "px) scale(" +
    drawStretch.toFixed(3) + "," + sy.toFixed(3) + ")";
  const sheen = clamp(pillVel * 1.6, -34, 34);
  pillEl.style.setProperty("--sheen", sheen.toFixed(1) + "%");
  pillEl.style.setProperty("--sheenOp",
    clamp(Math.abs(pillVel) / 22, 0, .5).toFixed(2));
}
/* v12 ONE continuous glide (his video: «ليش هيك تسوي وقفة على الوسط»).
   Root cause of the middle stop: v11 ran TWO motions — an exponential
   press-glide on pointerdown (peak ~3560px/s measured, 72% of the path
   in ~50ms) then, on pointerup, a brand-new quintic timed glide whose
   velocity starts at ZERO. Measured headless: velocity 1676 -> 0px/s,
   a 150ms plateau mid-path, then re-acceleration. On his POCO (shorter
   tap, dropped frames) the plateau landed on the middle option.
   Fix: pointerdown starts THE glide (timed, full distance); release
   only starts the content crossfade for the REMAINING glide time — the
   capsule animation is never restarted. Retargets (spam, drag release,
   cancel) carry current velocity through a Hermite term, so velocity
   never resets to zero mid-path. Easing is smoothstep (single velocity
   hump, peak 1.5x average, no flat quintic gather). Time-based: a
   dropped frame skips ahead to where the capsule should be instead of
   crawling through every stage late (the old 32px step cap made 4x-CPU
   glides stage-freeze for 300ms+). */
function animPos(a, t){
  const k = clamp((t - a.start) / a.dur, 0, 1);
  const S = k * k * (3 - 2 * k);            /* smoothstep */
  const H = k * (1 - k) * (1 - k);          /* Hermite velocity term */
  return a.from + (a.to - a.from) * S + a.v0 * a.dur * H;
}
function animVel(a, t){ /* px/ms */
  const k = clamp((t - a.start) / a.dur, 0, 1);
  return ((a.to - a.from) * 6 * k * (1 - k) +
    a.v0 * a.dur * (1 - k) * (1 - 3 * k)) / a.dur;
}
function currentPillVel(){
  if(pillAnim) return animVel(pillAnim, performance.now());
  return pillVel / 16.7; /* drag velocity, px/frame -> px/ms */
}
function pillStep(t){
  const rawDt = Math.max(1, t - pillLastT); pillLastT = t;
  const prevX = pillX;
  if(pillAnim){
    pillX = animPos(pillAnim, t); /* time truth: skip ahead, never stage */
    if(t - pillAnim.start >= pillAnim.dur){
      pillX = pillAnim.to; pillAnim = null;
    }
    pillVel = (pillX - prevX) / rawDt * 16.7; /* px per 60fps frame */
  } else {
    pillVel *= Math.exp(-rawDt / 60); /* stretch relax after drag stops */
  }
  /* stretch capped 1.10 like NOTES; relaxes on real elapsed time */
  const stretchTarget = pillAnim ||
      (Math.abs(pillVel) > 1 && performance.now() - dragLastT < 60)
    ? 1 + Math.min(.10, Math.abs(pillVel) * .008) : 1;
  pillStretch += (stretchTarget - pillStretch) *
    (1 - Math.exp(-Math.min(50, rawDt) / 26));
  if(!pillAnim && Math.abs(pillTargetX - pillX) < .05 &&
     pillStretch < 1.004){
    pillX = pillTargetX; pillStretch = 1; pillVel = 0;
    pillRaf = 0; renderPill(); return;
  }
  renderPill();
  pillRaf = requestAnimationFrame(pillStep);
}
/* ONE timeline: pill glide, outgoing and incoming content share it.
   Duration proportional to distance, capped so a two-option glide is
   never slow: ~260ms one option, ~320ms two (gentle x1.3). */
function viewTransitionMs(dist){
  if(effectiveMotion() === "minimal") return 1;
  const base = clamp(210 + dist * .48, 240, 340);
  return effectiveMotion() === "gentle" ? Math.round(base * 1.3) : base;
}
/* Duration honoring incoming velocity: already flying toward the
   target -> arrive sooner; flying away -> a breath longer to turn. */
function glideDurMs(dist, vToward){ /* dist>0, vToward signed px/ms */
  let dur = viewTransitionMs(dist);
  if(dist > 4 && vToward > 1.5 * dist / dur)
    dur = clamp(Math.round(1.6 * dist / vToward), 150, dur);
  else if(dist > 4 && vToward < -0.15)
    dur = Math.min(400, Math.round(dur * 1.15));
  return dur;
}
function glidePillTo(x, timed = true, dur = 0, v0 = null){
  const now = performance.now();
  /* retarget from where the capsule IS, with its current velocity:
     spam taps mid-glide bend the path, they never stop it */
  if(pillAnim) pillX = animPos(pillAnim, now);
  const vel = v0 !== null ? v0 : currentPillVel();
  pillTargetX = x;
  if(pillX === null || effectiveMotion() === "minimal"){
    if(pillRaf) cancelAnimationFrame(pillRaf);
    pillRaf = 0; pillAnim = null; pillX = x;
    pillStretch = 1; pillVel = 0;
    renderPill(); return 1;
  }
  const dist = x - pillX;
  const d = dur || glideDurMs(Math.abs(dist), vel * Math.sign(dist || 1));
  /* clamp carried velocity so the Hermite term can never overshoot
     past the target and rebound */
  const vCap = Math.abs(dist) > 4 ? 2.2 * Math.abs(dist) / d : 0;
  const vClamped = clamp(vel, -vCap, vCap);
  pillAnim = {from:pillX, to:x, start:now, dur:d, v0:vClamped};
  if(!pillRaf){
    pillLastT = now;
    pillRaf = requestAnimationFrame(pillStep);
  }
  return d;
}
/* v11 NOTES mechanics: during a drag the capsule is glued 1:1 to the
   finger and painted synchronously in the pointermove itself — no
   smoothing lag trailing behind his finger. Stretch from real velocity,
   relaxes via the same rAF engine once the finger stops. */
let dragLastX = null, dragLastT = 0;
function dragPillTo(x){
  const g = pillGeom; if(!g) return;
  const w = g.tabs[0].width;
  const nx = clamp(x, g.tabs[0].left < g.tabs[2].left ? g.tabs[0].left : g.tabs[2].left,
    Math.max(g.tabs[0].left, g.tabs[2].left));
  const now = performance.now();
  if(dragLastX !== null && now > dragLastT){
    const inst = (nx - dragLastX) / Math.max(1, now - dragLastT) * 16.7;
    pillVel = now - dragLastT < 60 ? pillVel * .45 + inst * .55 : inst;
  }
  dragLastX = nx; dragLastT = now;
  pillAnim = null; pillToView = null;
  pillX = pillTargetX = nx;
  pillStretch = 1 + Math.min(.10, Math.abs(pillVel) * .008);
  renderPill();
  if(!pillRaf){ pillLastT = now; pillRaf = requestAnimationFrame(pillStep); }
}
function placePill(animate = true, dur = 0, keepHandoff = false){
  if(!keepHandoff){ pillFromView = currentView; pillToView = currentView; }
  const g = measurePill();
  const tab = g.tabs[VIEWS.indexOf(currentView)]; if(!tab) return;
  el("pill").style.width = tab.width + "px";
  if(!animate){
    if(pillRaf) cancelAnimationFrame(pillRaf);
    pillRaf = 0; pillAnim = null; pillX = pillTargetX = tab.left;
    pillStretch = 1; pillVel = 0; renderPill();
  } else glidePillTo(tab.left, true, dur);
}
/* nearest tab OPTION to a finger x: compare against tab centers, so it
   is correct in RTL and LTR and between tabs the closer option wins */
function nearestTabIdx(clientX){
  const g = pillGeom || measurePill();
  const local = clientX - g.left;
  let best = 0, bestD = Infinity;
  for(let i = 0; i < g.tabs.length; i++){
    const d = Math.abs(g.tabs[i].center - local);
    if(d < bestD){ bestD = d; best = i; }
  }
  return best;
}
const viewChained = {}; /* entry chain plays once, not every switch */
function showView(name, opts = {}){
  if(!VIEWS.includes(name)) return;
  const prev = currentView;
  const g = measurePill(); /* before any DOM mutation: clean-layout read */
  const targetLeft = g.tabs[VIEWS.indexOf(name)].left;
  if(prev === name){
    /* already here: only pull the capsule back if a press preview or
       spam left it heading elsewhere (velocity-continuous) */
    if(pillX === null) placePill(false);
    else if(pillAnim && pillAnim.to !== targetLeft) placePill(true);
    else if(!pillAnim && Math.abs(pillX - targetLeft) > .5) placePill(true);
    return;
  }
  currentView = name;
  const rtl = document.documentElement.dir === "rtl" ? -1 : 1;
  const dir = Math.sign(VIEWS.indexOf(name) - VIEWS.indexOf(prev)) * rtl;
  $("#views").style.setProperty("--viewDir", dir || 1);
  /* v12: if the press already started THE glide to this option, keep
     that exact animation running and crossfade content over its
     remaining time. Restarting the glide on release was the middle
     stop. Otherwise start one glide now, carrying current velocity
     (drag release / spam retarget never resets velocity to zero). */
  pillFromView = prev; pillToView = name;
  let dur;
  if(pillAnim && pillAnim.to === targetLeft && opts.v0 === undefined){
    const remaining = pillAnim.start + pillAnim.dur - performance.now();
    dur = clamp(Math.round(remaining), 190, 380);
  } else if(!pillAnim && pillX !== null &&
            Math.abs(pillX - targetLeft) < .5 && opts.v0 === undefined){
    dur = effectiveMotion() === "gentle" ? 320 : 250; /* long press-hold */
  } else {
    dur = glidePillTo(targetLeft, true, 0,
      opts.v0 !== undefined ? opts.v0 : null);
    dur = clamp(dur, 190, 400);
  }
  if(effectiveMotion() === "minimal") dur = 1;
  document.documentElement.style.setProperty("--viewDur", dur + "ms");
  const out = $("#view-"+prev);
  out.classList.add("leaving");
  clearTimeout(out._leaveT);
  out._leaveT = setTimeout(() => out.classList.remove("leaving"),
    Math.round(dur * .55) + 40);
  const incoming = $("#view-"+name);
  incoming.classList.remove("leaving"); /* spam re-entry: never fade the live view */
  clearTimeout(incoming._leaveT);
  VIEWS.forEach(v => $("#view-"+v).classList.toggle("active", v === name));
  /* active tab is NOT toggled here: renderPill lights the option the
     capsule is over, so icon and capsule can never disagree.
     Entry chains play on FIRST entry only: restarting them every
     switch forced a document reflow (chainIn) at the exact moment the
     glide needed the main thread, freezing the capsule mid-path and
     holding the crossfade at its readable crossover on his POCO. */
  /* v13: no entry chains on tab switch — a second fade/grow inside
     the incoming view is exactly the readable ghost he filmed. The
     view crossfade on the pill's timeline is the whole motion.
     (Stats bars still grow once, transform-only, inside the view.) */
  if(name === "stats"){
    if(statsDirty){ renderStats(); statsDirty = false; }
    if(!viewChained.stats){
      viewChained.stats = true;
      el("weekBars").classList.add("bars-in");
    }
  }
  if(name === "settings" && settingsDirty) buildSettings();
  syncFocusMode(null);
}
function initPill(){
  const bar = el("pillbar");
  let pointerId = null, startX = 0, moved = false, grabOffset = 0, pressPillX = null;
  let suppressClickUntil = 0;
  const clearPressing = () =>
    tabEls().forEach(t => t.classList.remove("pressing"));
  const endGesture = () => {
    pointerId = null; moved = false; dragLastX = null;
    bar.classList.remove("dragging", "pressed");
    clearPressing();
  };
  bar.addEventListener("pointerdown", e => {
    if(pointerId !== null || e.isPrimary === false) return; /* 2nd finger: ignore */
    if(e.pointerType === "mouse" && e.button !== 0) return;
    if(document.body.classList.contains("focus-mode") ||
       document.body.classList.contains("kb-open")) return;
    pointerId = e.pointerId; startX = e.clientX; moved = false;
    dragLastX = null;
    try{ bar.setPointerCapture(e.pointerId); }catch(err){}
    bar.classList.add("dragging", "pressed");
    measurePill(); /* once at gesture start, before mutations */
    if(pillX === null) placePill(false);
    /* grab offset from touch start: drag keeps it, first frame cannot
       jump and the pill is never centered on the finger (NOTES/NG7). */
    grabOffset = pillX - (e.clientX - pillGeom.left);
    pressPillX = pillX;
    clearPressing();
    const nearIdx = nearestTabIdx(e.clientX);
    const near = tabEls()[nearIdx];
    if(near) near.classList.add("pressing");
    /* v12: press starts THE one glide to the nearest option (content
       waits for release, then crossfades over the glide's remaining
       time — the capsule never restarts, so no stop in the middle).
       Pressing the current option starts nothing. */
    if(VIEWS[nearIdx] !== currentView ||
       (pillAnim && pillAnim.to !== pillGeom.tabs[nearIdx].left)){
      pillFromView = currentView; pillToView = VIEWS[nearIdx];
      glidePillTo(pillGeom.tabs[nearIdx].left);
    }
  });
  bar.addEventListener("pointermove", e => {
    if(e.pointerId !== pointerId) return;
    if(!moved && Math.abs(e.clientX - startX) <= 4) return;
    if(!moved){
      moved = true;
      /* capture grab offset at drag start from where the press-glide
         reached: first drag frame cannot jump (NOTES). Only if the
         press-glide actually moved the capsule — otherwise keep the
         pointerdown offset, or a fast first move would be absorbed
         and the capsule would lag the finger (v14 extreme drag). */
      if(pressPillX === null || Math.abs(pillX - pressPillX) > 2)
        grabOffset = pillX - (e.clientX - pillGeom.left);
    }
    e.preventDefault();
    dragPillTo(e.clientX - pillGeom.left + grabOffset);
  });
  bar.addEventListener("pointerup", e => {
    if(e.pointerId !== pointerId) return;
    const idx = nearestTabIdx(e.clientX);
    const wasDrag = moved;
    /* drag release carries finger velocity into the settle glide;
       a held-still finger releases with zero velocity */
    const v0 = wasDrag && performance.now() - dragLastT < 90
      ? pillVel / 16.7 : undefined;
    endGesture();
    suppressClickUntil = Date.now() + 400;
    /* nearest option opens; on a tap the press glide simply continues
       (showView keeps it), on a drag the settle keeps finger velocity */
    showView(VIEWS[idx], wasDrag ? {v0: v0 || 0} : {});
  });
  bar.addEventListener("pointercancel", e => {
    if(e.pointerId !== pointerId) return;
    endGesture();
    suppressClickUntil = Date.now() + 400;
    placePill(true); /* glide back to the current option, no navigation */
  });
  /* keyboard Enter/Space on a tab (click, no pointer): navigate.
     Pointer taps already navigated on pointerup — suppress their click. */
  bar.addEventListener("click", e => {
    const btn = e.target.closest(".tab");
    if(!btn || Date.now() < suppressClickUntil) return;
    showView(btn.dataset.view);
  });
  bar.addEventListener("contextmenu", e => e.preventDefault());
  window.addEventListener("resize", () => {
    pillGeom = null; /* geometry cache invalidated only here + lang */
    if(pointerId !== null){ endGesture(); placePill(false); }
    else placePill(true); /* rotate/resize: glide to new geometry */
  });
}

/* ---------- static stars (v13) ----------
   owner: «لا اسوي نجوم تتحرك ورا و حاول تتخلى من الاشياء اللي تسوي
   لاغ» + «و لا تحط نجمة على مكان الضغط». The sky is drawn ONCE into
   the canvas (seeded positions, subtle) and then costs nothing: no
   rAF loop, no twinkle, no drift, no tap star. Redraw only on resize,
   density change, or dim toggle. Idle CPU is zero. */
const starCanvas = $("#stars"), sctx = starCanvas.getContext("2d");
let starW = 0, starH = 0, starDrawQueued = false;
function drawStarsStatic(){
  if(starDrawQueued) return; /* slider drags coalesce to one redraw/frame */
  starDrawQueued = true;
  requestAnimationFrame(() => {
    starDrawQueued = false;
    const dpr = Math.min(window.devicePixelRatio||1, 1.25);
    starW = innerWidth; starH = innerHeight;
    if(starCanvas.width !== Math.round(starW*dpr) ||
       starCanvas.height !== Math.round(starH*dpr)){
      starCanvas.width = starW*dpr; starCanvas.height = starH*dpr;
    }
    sctx.setTransform(dpr,0,0,dpr,0,0);
    sctx.clearRect(0,0,starW,starH);
    const n = clamp(S.settings.starDensity|0, 0, 140);
    const dimmed = document.body.classList.contains("dim");
    /* seeded RNG: same sky every redraw — resize/dim never reshuffles */
    let seed = 987654321;
    const rnd = () => (seed = (seed*1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
    sctx.fillStyle = "#ebEEf5";
    for(let i=0;i<n;i++){
      const x = rnd()*starW, y = rnd()*starH;
      const r = .5 + rnd()*1.1, a = (.16 + rnd()*.5) * (dimmed ? .45 : 1);
      sctx.globalAlpha = a;
      sctx.beginPath(); sctx.arc(x, y, r, 0, 6.2832); sctx.fill();
      if(rnd() < .05){ /* rare soft halo, still static */
        sctx.globalAlpha = a*.35;
        sctx.beginPath(); sctx.arc(x, y, r*3.4, 0, 6.2832); sctx.fill();
      }
    }
    sctx.globalAlpha = 1;
  });
}

/* ---------- wiring ---------- */
function initControls(){
  $("#btnMain").addEventListener("click", () => {
    cmd(S.timer.status === "running" ? "pause" : "start");
  });
  $("#btnStartWork").addEventListener("click", () => cmd("startWork"));
  $("#btnStartBreak").addEventListener("click", () => cmd("startBreak"));
  $("#btnReadyStart").addEventListener("click", () => cmd("start"));
  /* liquid-glass droplet press: highlight follows the finger */
  document.addEventListener("pointerdown", e => {
    const b = e.target.closest(".glass-btn,.ctl,#btnMain,.mini,.tab");
    if(!b) return;
    if(S.settings.haptic !== "off" && navigator.vibrate){
      try{ navigator.vibrate(S.settings.haptic === "strong" ? 22 : 9); }catch(err){}
    }
    const r = b.getBoundingClientRect();
    b.style.setProperty("--px", ((e.clientX-r.left)/r.width*100)+"%");
    b.style.setProperty("--py", ((e.clientY-r.top)/r.height*100)+"%");
  }, {passive:true});
  $("#btnSkip").addEventListener("click", () => cmd("skip"));
  $("#btnReset").addEventListener("click", () => cmd("reset"));
  $("#btnStop").addEventListener("click", () => {
    if(S.settings.confirmStop && window.__ng7AskConfirm)
      window.__ng7AskConfirm(T().confirmStopMsg, T().stop, () => cmd("stop"));
    else cmd("stop");
  });
  el("btnPlus").addEventListener("click", () => cmd("plus"));
  const input = el("taskInput");
  input.addEventListener("input", () => {
    S.timer.task = input.value;
    el("taskEcho").textContent = input.value;
    el("taskEcho").classList.toggle("on", !!input.value.trim());
    syncTaskField();
    saveLocalSoon(); nativeSyncSoon(); /* live label, zero typing stutter */
  });
  input.addEventListener("change", () => { saveLocal(); if(NATIVE) nativeCmd("task"); });
  input.addEventListener("keydown", e => {
    if(e.key === "Enter"){ e.preventDefault(); input.blur(); }
    if(e.key === "Escape"){ input.blur(); }
  });
  input.addEventListener("focus", () => {
    document.body.classList.add("kb-open");
    syncTaskField();
    if(S.settings.haptic !== "off" && navigator.vibrate){
      try{ navigator.vibrate(S.settings.haptic === "strong" ? 16 : 7); }catch(err){}
    }
    /* keep the field + start buttons above the keyboard, chained */
    setTimeout(() => el("taskBox").scrollIntoView({block:"nearest", behavior:"smooth"}), 60);
  });
  input.addEventListener("blur", () => {
    document.body.classList.remove("kb-open");
    S.timer.task = input.value.trim();
    input.value = S.timer.task;
    el("taskEcho").textContent = S.timer.task;
    el("taskEcho").classList.toggle("on", !!S.timer.task);
    syncTaskField();
    saveLocal(); if(NATIVE) nativeCmd("task");
  });
  el("taskClear").addEventListener("click", () => {
    input.value = ""; S.timer.task = "";
    el("taskEcho").textContent = ""; el("taskEcho").classList.remove("on");
    syncTaskField(); saveLocal(); if(NATIVE) nativeCmd("task");
    input.focus(); /* stay in typing flow, keyboard stays up */
  });
  el("taskDone").addEventListener("click", () => input.blur());
  /* tap anywhere on the glass capsule -> keyboard (not only the text) */
  el("taskBox").addEventListener("pointerdown", e => {
    if(e.target.closest("#taskClear,#taskDone")) return;
    if(document.activeElement !== input){
      e.preventDefault(); input.focus();
    }
  });
  /* visualViewport: shrink the stage smoothly with the keyboard so the
     pill + start buttons glide up instead of hiding behind it */
  if(window.visualViewport){
    const vv = window.visualViewport;
    const onVV = () => {
      const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
      document.documentElement.style.setProperty("--kb", kb + "px");
      document.body.classList.toggle("kb-open", kb > 80 || document.activeElement === input);
    };
    vv.addEventListener("resize", onVV);
    vv.addEventListener("scroll", onVV);
  }
  /* v13: NO star at the tap point, anywhere (his words). Logo tap
     only plays his sound. */
  $("#logoBtn").addEventListener("click", () => {
    if(S.settings.sound !== "silent") playSoundOnce();
  });
  let confirmCb = null;
  const askConfirm = (text, yesText, cb) => {
    $("#confirmText").textContent = text;
    $("#confirmYes").textContent = yesText;
    $("#confirmNo").textContent = T().no;
    const wrap = $("#confirmWrap");
    wrap.hidden = false;
    wrap.classList.remove("closing");
    chainIn([$("#confirmBox")], 0);
    confirmCb = cb;
  };
  const closeConfirm = () => {
    const wrap = $("#confirmWrap");
    if(wrap.hidden) return;
    wrap.classList.add("closing");
    clearTimeout(wrap._closeT);
    wrap._closeT = setTimeout(() => {
      wrap.hidden = true; wrap.classList.remove("closing");
    }, effectiveMotion() === "minimal" ? 0 : 190);
  };
  window.__ng7CloseConfirm = closeConfirm;
  $("#btnClearHist").addEventListener("click", () =>
    askConfirm(T().confirmClear, T().yes, () => cmd("clearHistory")));
  window.__ng7AskConfirm = askConfirm;
  $("#confirmNo").addEventListener("click", closeConfirm);
  $("#confirmYes").addEventListener("click", () => {
    const cb = confirmCb; confirmCb = null; /* spam: fire exactly once */
    closeConfirm();
    if(cb) cb();
  });
  $("#confirmWrap").addEventListener("click", e => {
    if(e.target.id === "confirmWrap") closeConfirm();
  });
  $("#settingsSearch").addEventListener("input", e => filterSettings(e.target.value));
}

/* ---------- tick: cheap, timestamp-based ---------- */
setInterval(() => {
  if(S.timer.status !== "running") return;
  checkPreWarn();
  if(pwaTickComplete()) renderAll();
  else renderTimer(false);
}, 250);
window.addEventListener("pagehide", () => { if(saveDirty) saveLocal(); });
document.addEventListener("visibilitychange", () => {
  if(document.hidden){ if(saveDirty) saveLocal(); return; }
  if(NATIVE){ try{ adoptNative(NATIVE.getState()); }catch(e){} renderAll(); }
  else { pwaTickComplete(); renderAll(); }
  applyKeepAwake();
});

/* ---------- init ---------- */
function init(){
  loadLocal();
  pruneHistory();
  applyLook();
  if(NATIVE){
    let had = false;
    try{ had = adoptNative(NATIVE.getState()); }catch(e){}
    /* First native launch: push local/default settings + strings down. */
    nativeCmd(had && S.timer.status !== "idle" ? "sync" : "settings");
    try{ adoptNative(NATIVE.getState()); }catch(e){}
  } else {
    /* Catch up a session that ended while the page was closed. */
    pwaTickComplete();
    if("serviceWorker" in navigator && location.protocol.startsWith("http")){
      navigator.serviceWorker.register("sw.js").catch(()=>{});
    }
  }
  drawStarsStatic(); layoutFocusShift();
  window.addEventListener("resize", () => { drawStarsStatic(); layoutFocusShift(); });
  initControls(); initPill();
  if(new URLSearchParams(location.search).get("start") === "1" &&
     (S.timer.status === "ready" || S.timer.status === "idle")){
    cmd("start");
    history.replaceState(null, "", location.pathname);
  }
  applyLang(true); /* defer Settings/Stats builds past the entry */
  showView("focus");
  /* v14 VISIBLE entry («ليش ما في انيميشن الدخول»): v13's timeline
     started at parse, behind the Android launch window + WebView
     load, so it had mostly elapsed before the first visible frame.
     Now markup HOLDS the from-state (entry-hold: static stars, no
     flash of final UI, no black gap) and the timeline starts only
     after a double rAF past first paint — in front of his eyes.
     Cold start only: this runs once in init; warm return from
     background never replays it over a running timer. Tap anywhere
     skips instantly and the tapped control still works. */
  const rootEl = document.documentElement;
  let entryDone = false, entryTimer = 0;
  const skipEntry = () => finishEntry(true);
  function finishEntry(instant){
    if(entryDone) return; entryDone = true;
    clearTimeout(entryTimer);
    window.removeEventListener("pointerdown", skipEntry);
    if(instant) rootEl.classList.add("entry-instant");
    rootEl.classList.remove("booting", "entry-hold", "entry-play");
    rootEl.dataset.entry = "done";
    if(instant) requestAnimationFrame(() =>
      requestAnimationFrame(() => rootEl.classList.remove("entry-instant")));
  }
  const wantEntry = S.settings.entryAnim !== false &&
    effectiveMotion() !== "minimal" && !window.__entrySkip;
  if(!wantEntry){ finishEntry(true); rootEl.dataset.entry = "off"; }
  else {
    const scale = effectiveMotion() === "gentle" ? 1.25 : 1;
    rootEl.style.setProperty("--entryScale", String(scale));
    rootEl.dataset.entry = "hold";
    window.addEventListener("pointerdown", skipEntry, {passive:true});
    const startEntry = () => {
      if(entryDone) return;
      if(document.hidden){ /* never play unseen behind another app */
        document.addEventListener("visibilitychange", function onVis(){
          if(document.hidden) return;
          document.removeEventListener("visibilitychange", onVis);
          startEntry();
        });
        return;
      }
      /* double rAF: first callback runs before paint, second after
         the held frame has actually been presented */
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if(entryDone) return;
        rootEl.classList.remove("entry-hold");
        rootEl.classList.add("entry-play");
        rootEl.dataset.entry = "play";
        /* land on the menu's own animationend (last in the chain);
           timeout is only a fallback if animations never run */
        el("pillbar").addEventListener("animationend", function onEnd(e){
          if(e.animationName !== "bootPill") return;
          el("pillbar").removeEventListener("animationend", onEnd);
          finishEntry(false);
        });
        entryTimer = setTimeout(() => finishEntry(false), 1700*scale);
      }));
    };
    startEntry();
  }
  setTimeout(scheduleIdleBuilds, 1300); /* builds after entry lands */
  const prewarm = () => { if(!dropletAudio){
    dropletAudio = new Audio(); dropletAudio.preload = "auto";
    const src = S.settings.sound === "droplet"
      ? "assets/water-drop.mp3" : "assets/finish.mp3";
    dropletAudio.src = src; dropletAudio.dataset.src = src; } };
  if(window.requestIdleCallback) requestIdleCallback(prewarm, {timeout:3000});
  else setTimeout(prewarm, 1200);
  applyKeepAwake();
}
document.addEventListener("DOMContentLoaded", init);

/* QA hook (not visible in UI): lets headless tests drive short cycles. */
window.__NG7FOCUS_TEST__ = {
  state: () => JSON.parse(JSON.stringify(S)),
  cmd, showView, setSetting,
  setRemainingSec: sec => {
    S.timer.remainingMs = sec*1000;
    if(S.timer.status === "running") S.timer.endAt = Date.now() + sec*1000;
    saveLocal(); renderAll();
  },
  completeNow: () => { const was = advance(true); saveLocal(); renderAll(); return was; },
  starLoopRunning: () => false /* v13: static sky, no loop */
};
