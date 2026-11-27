# Ehi, it’s me! — versione per un solo utente su GitHub

App installabile (PWA) che manda messaggi a te stesso nel futuro. Tutto gira su GitHub:

- **App**: GitHub Pages.
- **Dati**: file nel repository, **cifrati sul tuo dispositivo** (AES-GCM, chiave derivata dalla tua passphrase).
- **Notifiche**: una GitHub Action ogni 15 minuti controlla le buste mature e manda una notifica push.

> Resta leggibile nel repository solo l'id del messaggio e la **data di consegna** (serve alla Action).
> Testi, diario, stati d'animo e allegati sono illeggibili senza la passphrase.
> Se perdi la passphrase, i messaggi non si recuperano.

## Preparazione (una volta sola, senza cartelle)

1. **Crea un repository pubblico** (es. `dal-passato`) e carica **solo questi 6 file**, tutti nella radice
   (Add file → Upload files): `index.html`, `sw.js`, `manifest.webmanifest`, `icon-180.png`, `icon-192.png`, `icon-512.png`.
   Le cartelle `.github`, `scripts` e `data` le crea l'app da sola.
   Un repository privato non pubblica Pages nel piano gratuito.
2. **Attiva Pages**: Settings → Pages → *Deploy from a branch* → `main` / `/ (root)`.
   L'indirizzo sarà `https://<utente>.github.io/dal-passato/`.
3. **Crea un token**: GitHub → Settings → Developer settings → Fine-grained tokens → *Generate new token*.
   Repository access: *Only select repositories* → solo questo.
   Permissions → **Contents: Read and write** e **Workflows: Read and write**.
4. **Apri l'app** dall'indirizzo di Pages.
   - Su **iPhone** (iOS 16.4 o successivo): Condividi → *Aggiungi alla schermata Home* e aprila da lì: senza, niente notifiche.
   - Su **Android**: menu del browser → *Installa app*.
5. In app: **⚙ Sync e notifiche**
   - Compila repository (`utente/dal-passato`), token e passphrase → **Salva e sincronizza**.
   - **0.** **Installa la Action**: crea nel repository il workflow e lo script di consegna.
   - **1.** **Genera chiavi VAPID** → copia subito la chiave privata (non viene più mostrata).
   - **2.** **Attiva notifiche** → copia l'iscrizione.
6. Nel repository: Settings → Secrets and variables → Actions → *New repository secret*:

   | Nome | Valore |
   |---|---|
   | `VAPID_PUBLIC` | chiave pubblica mostrata in app |
   | `VAPID_PRIVATE` | chiave privata copiata al passo 5 |
   | `VAPID_SUBJECT` | `mailto:tuamail@esempio.it` |
   | `PUSH_SUBSCRIPTION` | iscrizione copiata al passo 5 |

7. **Prova**: Actions → *Consegna buste* → *Run workflow* con "prova" attivo. Dovrebbe arrivare una notifica.

## Altri dispositivi

Apri l'app, ⚙ Sync e notifiche, stesso repository, stesso token, **stessa passphrase**. I messaggi si scaricano e si decifrano.
Questa versione gestisce una sola iscrizione per le notifiche: la Action notifica l'ultima copiata nel segreto.

## Come funziona la consegna

- Quando sigilli un messaggio, l'app sceglie la data a caso nelle tue regole e salva il file cifrato in `data/r/`.
- Ogni 15 minuti la Action legge i file in `data/r/`, trova quelli con data passata non ancora notificati e manda **una** notifica
  generica ("Hai una busta dal passato"), senza contenuto. Poi aggiorna `data/notified.json`.
- Toccando la notifica si apre l'app, che scarica i dati e mostra la busta.

## Limiti da conoscere

- Il cron di GitHub può ritardare di qualche minuto e a volte salta un giro: le notifiche non sono puntuali al secondo.
- Se per 60 giorni il repository è del tutto inattivo, GitHub può disattivare i workflow programmati: riattivali da Actions.
- Il token sta nel browser di ogni dispositivo: usa solo un token limitato a questo repository.
- Gli allegati sono salvati nel repository in forma cifrata: tieni foto e video leggeri (limite dell'app 25 MB ciascuno, meglio molto meno).
- La "Macchina del tempo" nella home è solo per prova: sposta l'orologio dell'app, non quello della Action.
- Provata solo con un GitHub simulato, non con un vero GitHub e vere notifiche push.
