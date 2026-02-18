# Backend Tropea.biz – Completezza Login & Autenticazione

Questo documento descrive in modo dettagliato lo stato di completezza della login nel backend Tropea.biz, includendo modelli, rotte, controller, middleware, seed, configurazione `.env` e flussi principali (login, refresh, logout, register/confirm, forgot/reset).

---

## 1. Stack e contesto

- Node.js + Express 5
- Sequelize + MySQL
- Autenticazione con JWT:
  - `token` (access token) a durata breve
  - `refreshToken` a durata più lunga, salvato nel DB
- RBAC basato su permessi granulari assegnati a ruoli:
  - Ruoli principali: `ADMIN`, `GESTORE`, `RESPONSABILE`
  - Permessi per utenti, ruoli, gruppi, permessi e profilo personale

---

## 2. Modelli coinvolti

### 2.1 User

File: [src/models/user.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/models/user.js)

Campi principali rilevanti per la login:

- `email` (string, unique, required)
- `password` (string, required – hash bcrypt)
- `refreshToken` (text, nullable) – ultimo refresh token valido
- `isVerified` (boolean, default false) – conferma email
- `active` (boolean, default true) – abilita/disabilita account
- `confirmationToken` / `confirmationTokenExpires` – per conferma email
- `resetToken` / `resetTokenExpires` – per reset password
- `privacyAcceptedAt` / `policyAcceptedAt` – accettazioni obbligatorie

Scopes:

- `defaultScope`: esclude `password` di default
- `withPassword`: include tutti i campi (usato per login email/password)

### 2.2 Ruolo

File: [src/models/ruolo.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/models/ruolo.js)

- `nome` (es. `ADMIN`, `GESTORE`, `RESPONSABILE`)
- `ordine` (per ordinamento gerarchico o di visualizzazione)

### 2.3 Permesso

File: [src/models/permesso.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/models/permesso.js)

- `nome` (es. `users.read`, `users.me.read`, `ruoli.assign`, ecc.)
- `alias` (descrizione leggibile)
- `gruppoId` (FK verso Gruppo, opzionale)

### 2.4 Gruppo

File: [src/models/gruppo.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/models/gruppo.js)

- `nome` (es. `Users`, `Ruoli`, `Gruppi`, `Permessi`)
- `alias` (es. `Gestione Utenti`)
- `ordine` (posizione nel menu)
- `icona` (nome icona FE, es. `FaUserCircle`)

---

## 3. Seed: utenti, ruoli, permessi, gruppi, associazioni

### 3.1 Utenti iniziali

File: [seed 10 – users](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/seeders/20250127000010-seed-user.cjs)

Utenti creati (idempotente, controlla per email):

- `admin@example.com` – Admin
- `user@example.com` – Responsabile
- `gestore@example.com` – Gestore

Campi impostati:

- password: hash bcrypt di `"password"`
- `name`, `surname`
- `privacyAcceptedAt`, `policyAcceptedAt`
- `isVerified: true`
- `active` si affida al default del model (true)

### 3.2 Ruoli

File: [seed 11 – ruoli](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/seeders/20250127000011-seed-role.cjs)

Ruoli creati/aggiornati:

- `ADMIN` (ordine 1)
- `GESTORE` (ordine 2)
- `RESPONSABILE` (ordine 3)

Se il ruolo esiste già, aggiorna solo `ordine`.

### 3.3 Permessi

File: [seed 13 – permessi](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/seeders/20250127000013-seed-permissions.cjs)

Permessi principali:

- Gruppi:
  - `gruppi.read/create/update/delete`
- Permessi:
  - `permessi.read/create/update/delete`
- Ruoli:
  - `ruoli.read/create/update/delete`
  - `ruoli.assign` / `ruoli.unassign`
- Users:
  - `users.read/create/update/delete`
  - `users.me.read` / `users.me.update`

Ogni permesso è idempotente (controllo per `nome`).

### 3.4 Gruppi

File: [seed 12 – gruppi](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/seeders/20250127000012-seed-groups.cjs)

Gruppi creati:

- `Users` – alias `Gestione Utenti`, prefixes `["users."]`, ordine 1, icona `FaUserCircle`
- `Ruoli` – alias `Gestione Ruoli`, prefixes `["ruoli."]`, ordine 2, icona `FaLock`
- `Gruppi` – alias `Gestione Gruppi`, prefixes `["gruppi."]`, ordine 3, icona `FaUsers`
- `Permessi` – alias `Gestione Permessi`, prefixes `["permessi."]`, ordine 4, icona `FaKey`

### 3.5 Associazioni ruoli/permessi/utenti/gruppi

File: [seed 14 – associazioni](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/seeders/20250127000014-seed-associations.cjs)

1. `ADMIN`:
   - Assegna ruolo `ADMIN` a `admin@example.com` (tabella `ruoli_utenti`).
   - Assegna **tutti** i permessi esistenti al ruolo `ADMIN` (tabella `ruoli_permessi`).

2. `RESPONSABILE`:
   - Assegna permessi `users.me.read`, `users.me.update` al ruolo `RESPONSABILE`.
   - Assegna ruolo `RESPONSABILE` all’utente `user@example.com`.

3. `GESTORE`:
   - Assegna al ruolo `GESTORE` i permessi:
     - `ruoli.read`, `ruoli.assign`, `ruoli.unassign`
     - `users.read`, `users.create`, `users.update`, `users.delete`
     - `users.me.read`, `users.me.update`
   - Assegna ruolo `GESTORE` all’utente `gestore@example.com`.

4. Gruppi di permessi:
   - Per ogni gruppo (`Gruppi`, `Permessi`, `Ruoli`, `Users`), aggiorna `permessi.gruppoId` in base al prefisso (`gruppi.*`, `permessi.*`, `ruoli.*`, `users.*`).

Tutte le associazioni sono idempotenti (controllano esistenza record prima di inserire).

---

## 4. Configurazione .env per login/autenticazione

File: [backend/.env](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/.env)

Variabili rilevanti:

- DB:
  - `DB_NAME=tropea_biz_db`
  - `DB_USER=root`
  - `DB_PASS=root`
  - `DB_HOST=127.0.0.1`
  - `DB_DIALECT=mysql`
  - `DB_PORT=3306`
- JWT:
  - `JWT_SECRET=demo_jwt_secret_1234567890`
  - `JWT_EXPIRES_IN=1h`
  - `JWT_REFRESH_SECRET=demo_jwt_refresh_secret_1234567890`
  - `JWT_REFRESH_EXPIRES_IN=7d`
- Upload:
  - `UPLOAD_DIR=uploads`
- Email:
  - `EMAIL_HOST=out.postassl.it`
  - `EMAIL_PORT=465`
  - `EMAIL_USER=no-reply@oggivicinoame.it`
  - `EMAIL_PASS=***`
  - `API_URL_EMAIL=http://localhost:3000/api`
  - `API_URL_SITO=http://localhost:5173/`

Questa configurazione permette già:

- Creazione e verifica JWT (login/refresh).
- Invio email di conferma e reset password tramite Nodemailer.

---

## 5. Middleware di autenticazione e autorizzazione

### 5.1 isAuth – autenticazione JWT

File: [src/middleware/isAuth.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/middleware/isAuth.js)

Responsabilità:

- Legge header `Authorization`.
- Verifica che il formato sia `Bearer <token>`.
- Verifica il token con `JWT_SECRET`.
- Estrae `userId` dal payload.
- Carica l’utente da DB (`User.findByPk`).
- Controlla:
  - utente esistente
  - utente `active === true`
- Salva:
  - `req.userId`
  - `req.currentUser` (istanza User)

In caso di problemi, solleva `HttpError("Unauthorized", 401)`.

### 5.2 checkPermission – autorizzazione RBAC

File: [src/middleware/checkPermission.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/middleware/checkPermission.js)

Responsabilità:

- Riceve uno o più permessi richiesti (es. `checkPermission("users.read")`).
- Usa `req.currentUser` (impostato da `isAuth`).
- Carica i ruoli dell’utente con i permessi associati (`user.getRuoli({ include: Permesso })`).
- Costruisce un set di `userPermissions` con tutti i `permesso.nome` disponibili.
- Verifica che almeno uno dei permessi richiesti sia presente.
- In caso contrario solleva `HttpError("Accesso negato. Permessi insufficienti", 403)` (messaggio sintetico).

Questo middleware è agganciato su tutte le rotte protette (`users`, `ruoli`, `permessi`, `gruppi` e `users/me`).

---

## 6. Rotte di autenticazione e user profile

### 6.1 Definizione rotte auth

File: [src/routes/auth.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/routes/auth.js)

Endpoint principali:

- `POST /api/auth/login`
  - Middleware: `loginValidator`, `validate`, `login`
- `POST /api/auth/register`
  - Middleware: `isAuth`, `checkPermission("users.create")`, `registerValidator`, `validate`, `register`
- `GET /api/auth/confirm-email`
  - Middleware: `confirmEmail`
- `POST /api/auth/forgot-password`
  - Middleware: `forgotPasswordValidator`, `validate`, `forgotPassword`
- `POST /api/auth/reset-password`
  - Middleware: `resetPasswordValidator`, `validate`, `resetPassword`
- `GET /api/auth/verify-reset-token`
  - Middleware: `verifyResetToken`
- `POST /api/auth/refresh-token`
  - Middleware: `refreshTokenValidator`, `validate`, `refreshToken`
- `POST /api/auth/logout`
  - Middleware: `logout`

### 6.2 Rotte profilo utente

File: [src/routes/users.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/routes/users.js)

Endpoint rilevanti per la login/profilo:

- `GET /api/users/me`
  - Middleware: `isAuth`, `checkPermission("users.me.read")`, `getMe`
- `PUT /api/users/me`
  - Middleware: `isAuth`, `checkPermission("users.me.update")`, `updateMeValidator`, `validate`, `updateMe`

---

## 7. Controller auth: flussi principali

File: [src/controllers/authController.js](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/controllers/authController.js)

### 7.1 Login – `POST /api/auth/login`

Passi:

1. Legge `email` e `password` dal body.
2. Carica l’utente con scope `withPassword`, includendo:
   - ruoli (`ruoli`)
   - permessi di ogni ruolo (`permessi`)
   - gruppo di ogni permesso (`gruppo`)
3. Se utente non trovato → `HttpError("Utente non trovato")`.
4. Verifica password con `bcrypt.compare`.
   - Se non corrisponde → `HttpError("Password errata", 401)`.
5. Controlli di stato:
   - `isVerified` deve essere true → altrimenti `HttpError("Account non verificato. Controlla la tua email.", 403)`.
   - `active` deve essere true → altrimenti `HttpError("Account disabilitato. Contatta l'amministratore.", 403)`.
   - deve avere almeno un ruolo → altrimenti `HttpError("Accesso negato. Nessun ruolo assegnato.", 403)`.
6. Genera `token` con `JWT_SECRET` e scadenza `JWT_EXPIRES_IN`.
7. Genera `refreshToken` con `JWT_REFRESH_SECRET` e scadenza `JWT_REFRESH_EXPIRES_IN`.
8. Salva `user.refreshToken` in DB.
9. Costruisce:
   - `permissions`: lista unica di Permesso (istanze)
   - `groups`: lista unica di Gruppo
   - `permissionsList`: array di stringhe con `permesso.nome`
10. Rimuove da `user.dataValues`:
    - `password`
    - `refreshToken`
11. Risponde con:

```json
{
  "message": "Login successful",
  "token": "<JWT>",
  "refreshToken": "<REFRESH>",
  "user": { ... },
  "permissions": [ ... ],
  "permissionsList": ["users.read", "users.me.read", ...],
  "groups": [ ... ]
}
```

Nota: non viene usato alcun campo `accessToken`. Il frontend utilizza `token` come Bearer.

### 7.2 Refresh Token – `POST /api/auth/refresh-token`

Passi:

1. Legge `refreshToken` dal body (validato da `refreshTokenValidator`).
2. Se mancante → `HttpError("Refresh Token richiesto", 401)`.
3. Verifica il token con `JWT_REFRESH_SECRET`.
   - Se non valido o scaduto → `HttpError("Refresh Token non valido o scaduto", 403)`.
4. Carica l’utente per `decoded.userId`.
5. Verifica che `user.refreshToken === refreshToken` (anti-riuso di refresh vecchi).
   - Se non coincide → `HttpError("Refresh Token non valido", 403)`.
6. Genera un nuovo `token` con `JWT_SECRET` e `JWT_EXPIRES_IN`.
7. Risponde con:

```json
{
  "message": "Token aggiornato",
  "token": "<NEW_JWT>",
  "refreshToken": "<SAME_REFRESH>"
}
```

### 7.3 Logout – `POST /api/auth/logout`

Passi:

1. Legge `refreshToken` dal body (se presente).
2. Se presente:
   - cerca l’utente con quel `refreshToken`.
   - se trovato, setta `user.refreshToken = null` e salva.
3. Risponde con:

```json
{ "message": "Logout effettuato" }
```

### 7.4 Register – `POST /api/auth/register`

Protetta con:

- `isAuth`
- `checkPermission("users.create")`

Flusso:

1. Valida email, password e flag privacy/policy (`registerValidator`).
2. Controlla esistenza di un utente con stessa email.
3. Hash password (`bcrypt.hash`).
4. Genera `confirmationToken` (random 32 bytes, hex) + scadenza 1h.
5. Crea utente con:
   - `isVerified: false` by default
   - `privacyAcceptedAt`, `policyAcceptedAt` settati
6. Invia email tramite `sendEmail` con template `confirmation.hbs`:
   - link di conferma `${req.protocol}://${req.get('host')}/api/auth/confirm-email?token=...`
7. Risponde con messaggio di esito (“controlla la tua email”).

### 7.5 Conferma email – `GET /api/auth/confirm-email`

Flusso:

1. Legge `token` da query string.
2. Se mancante → renderizza view `error` con messaggio di token mancante.
3. Cerca utente per `confirmationToken`.
4. Controlla:
   - utente esistente
   - `confirmationTokenExpires` non passato
5. Aggiorna:
   - `isVerified = true`
   - `confirmationToken = null`
   - `confirmationTokenExpires = null`
6. Invia email di conferma con template `confirmed.hbs`.
7. Renderizza view `accountConfirmed` con messaggio di successo e link al login FE.

### 7.6 Forgot/Reset password

- `POST /api/auth/forgot-password`:
  - Valida email.
  - Genera token di reset e scadenza.
  - Invia email con template `reset-password.hbs` e link di reset.

- `POST /api/auth/reset-password`:
  - Valida token + nuova password.
  - Verifica token e scadenza.
  - Aggiorna password (bcrypt), resetta i campi `resetToken` e `resetTokenExpires`.
  - Invia email di conferma con template `reset-confirmed.hbs`.

- `GET /api/auth/verify-reset-token`:
  - Verifica token di reset e scadenza.
  - Risponde con JSON `{ message: "Token valido", valid: true }` se tutto ok.

---

## 8. Email e template

Directory: [src/emails](file:///c:/Users/nicol/OneDrive/Desktop/tropea.biz/1gkr/backend/src/emails)

- `emailService.js`: servizio centralizzato che usa Nodemailer + Handlebars.
- Templates:
  - `templates/confirmation.hbs`
  - `templates/confirmed.hbs`
  - `templates/reset-password.hbs`
  - `templates/reset-confirmed.hbs`

Questi template coprono tutte le email usate nei flussi di:

- registrazione e conferma account
- recupero e reset password

---

## 9. Stato di completezza e possibili miglioramenti

### 9.1 Completezza attuale (login e flussi correlati)

Per la login backend, attualmente sono completi:

- Modelli utente/ruoli/permessi/gruppi e relative associazioni.
- Seed coerenti e idempotenti per:
  - utenti base (`admin`, `gestore`, `responsabile`)
  - ruoli (`ADMIN`, `GESTORE`, `RESPONSABILE`)
  - permessi granulari
  - gruppi di permessi e mapping `gruppoId`
  - assegnazioni ruoli ↔ permessi ↔ utenti
- Configurazione `.env` per:
  - DB
  - JWT (secret, durata access/refresh)
  - email SMTP e URL FE/BE
- Middleware:
  - `isAuth` (autenticazione JWT e stato utente)
  - `checkPermission` (RBAC sui permessi effettivi)
- Rotte:
  - `/api/auth/login`, `/api/auth/refresh-token`, `/api/auth/logout`
  - `/api/auth/register`, `/api/auth/confirm-email`
  - `/api/auth/forgot-password`, `/api/auth/reset-password`, `/api/auth/verify-reset-token`
  - `/api/users/me` (get/update profilo) protette da `users.me.*`
- Controller:
  - login con blocco account non verificati/inattivi/senza ruoli
  - generazione e validazione refresh token
  - gestione logout
  - register + conferma email
  - flusso completo forgot/reset password con email.

Da un punto di vista backend, la login e i flussi di autenticazione/recupero sono quindi **completi e utilizzabili**.

### 9.2 Miglioramenti opzionali (non bloccanti)

Alcune possibili evoluzioni:

- Rate limiting / anti brute-force su `/auth/login`.
- Rotazione del refresh token (emissione di nuovo refresh ad ogni refresh, con invalidazione del precedente).
- Audit log per login riusciti/falliti e operazioni sensibili.
- Configurazione di messaggi di errore ancora più generici in produzione per evitare leak di informazioni.

Questi punti non impediscono il funzionamento attuale, ma aumentano la sicurezza e l’osservabilità del sistema.

