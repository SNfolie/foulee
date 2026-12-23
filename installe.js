{
// hors connexion : sw.js garde toute l'appli sur le téléphone
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
navigator.storage?.persist?.().catch(()=>{});
const installe=matchMedia('(display-mode: standalone)').matches||navigator.standalone,ios=/iPhone|iPad|iPod/.test(navigator.userAgent),b=document.getElementById('installer');
let vu=0;try{vu=localStorage.getItem('foulee-installer')}catch{}
b.hidden=!(ios&&!installe&&!vu);
document.getElementById('plustard').onclick=()=>{b.hidden=true;try{localStorage.setItem('foulee-installer','1')}catch{}};
}
