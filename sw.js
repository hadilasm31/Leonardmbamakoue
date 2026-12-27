/* Service worker : l'application fonctionne hors ligne une fois chargée. */
var CACHE='mbamakoue-sb-v18';
var FILES=['./','index.html','css/logo.css','css/loader.css','css/base.css','css/ecran-large-bulletin.css','css/ajouts.css','css/pc.css','css/print.css','js/config.js','js/core/loader.js','js/core/app.js','js/lib/qr-sha256.js','js/features/progression-export.js','js/features/fichiers.js','js/features/cahier-inscriptions.js','js/features/notes-absences.js','js/features/documents-qr-pdf.js','js/features/pilotage-direction.js','js/features/import-masse.js','js/features/demandes.js','js/features/filtres-listes.js','js/features/tableaux-de-bord.js','js/features/emplois-du-temps.js','js/features/donnees-de-test.js','js/features/enseignants.js','js/features/eleves.js','js/features/devoirs-en-ligne.js','js/features/mise-en-page.js','js/features/dates-fr.js','js/cloud/mapping.js','js/cloud/client.js','js/cloud/storage.js','js/cloud/accounts.js','js/cloud/structure.js','js/cloud/guards.js','js/cloud/messages.js','js/cloud/extras.js','js/features/publications.js','https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js','manifest.json','assets/icon-192.png','assets/icon-512.png','assets/logo-192-v2.png','assets/logo-512-v2.png','assets/logo-192-masque.png','assets/logo-512-masque.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==CACHE}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  var u=new URL(e.request.url);
  if(u.hostname==='cdnjs.cloudflare.com'||u.hostname==='cdn.jsdelivr.net'){ // bibliothèques du lecteur de documents : en cache après la 1re lecture
    e.respondWith(caches.match(e.request).then(function(m){return m||fetch(e.request).then(function(r){var c=r.clone();caches.open(CACHE).then(function(x){x.put(e.request,c)});return r})}));return}
  if(u.origin!==location.origin)return; // polices Google : réseau normal
  e.respondWith(fetch(e.request).then(function(r){var c=r.clone();caches.open(CACHE).then(function(x){x.put(e.request,c)});return r}).catch(function(){return caches.match(e.request).then(function(m){return m||caches.match('index.html')})}));
});
self.addEventListener('notificationclick',function(e){e.notification.close();e.waitUntil(self.clients.matchAll({type:'window'}).then(function(l){if(l.length)return l[0].focus();return self.clients.openWindow('./')}))});
