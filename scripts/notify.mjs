// Controlla le buste mature (data di consegna passata) e manda UNA notifica push.
// Il contenuto dei messaggi è cifrato: qui si legge solo l'id e la data di consegna.
import fs from 'node:fs';
import path from 'node:path';
import webpush from 'web-push';

const { VAPID_PUBLIC, VAPID_PRIVATE, VAPID_SUBJECT, PUSH_SUBSCRIPTION, TEST } = process.env;

if (!VAPID_PUBLIC || !VAPID_PRIVATE || !PUSH_SUBSCRIPTION) {
  console.error('Mancano i segreti: servono VAPID_PUBLIC, VAPID_PRIVATE e PUSH_SUBSCRIPTION (vedi README).');
  process.exit(1);
}

webpush.setVapidDetails(VAPID_SUBJECT || 'mailto:nessuno@example.com', VAPID_PUBLIC, VAPID_PRIVATE);
const sub = JSON.parse(PUSH_SUBSCRIPTION);

async function send(title, body) {
  try {
    await webpush.sendNotification(sub, JSON.stringify({ title, body }));
  } catch (e) {
    console.error('Invio non riuscito:', e.statusCode || '', e.body || e.message);
    if (e.statusCode === 404 || e.statusCode === 410) {
      console.error("L'iscrizione non è più valida: riattiva le notifiche nell'app e aggiorna il segreto PUSH_SUBSCRIPTION.");
    }
    process.exit(1);
  }
}

if (TEST === 'true') {
  await send('Ehi, it’s me!', 'Notifica di prova: se la vedi, tutto funziona ✉');
  console.log('Notifica di prova inviata.');
  process.exit(0);
}

const dir = 'data/r';
const stateFile = 'data/notified.json';
let notified = [];
try { notified = JSON.parse(fs.readFileSync(stateFile, 'utf8')).ids || []; } catch {}

const now = Date.now();
const due = [];
if (fs.existsSync(dir)) {
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    try {
      const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      if (j.t === 'm' && typeof j.dl === 'number' && j.dl <= now && !notified.includes(j.id)) due.push(j.id);
    } catch {}
  }
}

if (!due.length) {
  console.log('Nessuna busta matura.');
  process.exit(0);
}

await send('Ehi, it’s me!', due.length === 1 ? 'Hai una busta dal passato ✉' : 'Hai ' + due.length + ' buste dal passato ✉');
fs.mkdirSync('data', { recursive: true });
fs.writeFileSync(stateFile, JSON.stringify({ ids: [...notified, ...due] }, null, 1) + '\n');
console.log('Notificate ' + due.length + ' buste.');
