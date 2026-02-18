# Analisi Backend - 1GKR Project

## 1. Panoramica Generale
Il backend è un'applicazione **Node.js** costruita con **Express.js** (versione 5), progettata per gestire un sistema avanzato di autenticazione e gestione utenti basato su ruoli (RBAC). Utilizza **Sequelize** come ORM per interfacciarsi con un database **MySQL**. L'architettura è modulare, seguendo il pattern MVC (Model-View-Controller), sebbene le "View" siano utilizzate principalmente per i template delle email transactional.

Il sistema espone API RESTful sicure, gestisce l'upload di file, invia email di notifica/conferma e supporta un ambiente di produzione sicuro tramite HTTPS.

## 2. Stack Tecnologico & Dipendenze

### Core
*   **Runtime**: Node.js
*   **Framework**: Express.js (v5.2.1)
*   **Database**: MySQL (driver `mysql2`)
*   **ORM**: Sequelize (v6.37)

### Sicurezza & Autenticazione
*   **JWT**: `jsonwebtoken` per Access Token e Refresh Token.
*   **Hashing**: `bcryptjs` per la crittografia delle password.
*   **Environment**: `dotenv` per la gestione delle variabili d'ambiente.
*   **HTTPS**: Moduli nativi `https` e `fs` per la gestione dei certificati SSL.

### Utility & Middleware
*   **Validazione**: `express-validator` per la validazione degli input API.
*   **File Upload**: `multer` per il caricamento di immagini.
*   **Email**: `nodemailer` con `nodemailer-express-handlebars` e `express-handlebars` per template HTML.
*   **Logging/Dev**: `nodemon` per il development hot-reload.

## 3. Architettura del Database (Schema)

Il database è relazionale e gestito tramite migrazioni Sequelize. Le entità principali sono:

### Modelli
1.  **User** (`users`)
    *   Gestisce l'identità dell'utente (email, password hash, nome, cognome).
    *   Stati account: `active` (abilitato/disabilitato), `isVerified` (email confermata).
    *   Token di gestione: `refreshToken`, `confirmationToken`, `resetToken`.
    *   Consensi legali: `privacyAcceptedAt`, `policyAcceptedAt`.

2.  **Ruolo** (`ruoli`)
    *   Definisce i ruoli assegnabili agli utenti (es. Admin, User, Editor).
    *   `ordine`: Intero per definire la gerarchia o la priorità del ruolo.

3.  **Permesso** (`permessi`)
    *   Permessi granulari (es. `users.create`, `ruoli.read`).
    *   `alias`: Chiave leggibile o identificativo univoco.
    *   `gruppoId`: Collegamento logico a un gruppo funzionale.

4.  **Gruppo** (`gruppi`)
    *   Raggruppa i permessi per aree funzionali (es. "Gestione Utenti", "Configurazione").
    *   Utilizzato per organizzare la UI o la logica di assegnazione permessi.
    *   Attributi: `icona`, `ordine`.

### Relazioni (ER)
*   **User <-> Ruolo**: Molti-a-Molti (`RuoloUtente`). Un utente può avere più ruoli.
*   **Ruolo <-> Permesso**: Molti-a-Molti (`RuoloPermesso`). Un ruolo aggrega un set di permessi.
*   **Gruppo -< Permesso**: Uno-a-Molti. Un permesso appartiene a un solo gruppo funzionale (opzionale).

## 4. Documentazione API REST

Tutte le rotte API sono prefissate con `/api`.

### Auth (`/api/auth`)
*   `POST /login`: Autenticazione email/password. Restituisce Token, Refresh Token, info utente, permessi e gruppi.
*   `POST /register`: Registrazione nuovo utente.
*   `POST /refresh-token`: Rinnovo dell'Access Token tramite Refresh Token.
*   `POST /logout`: Logout utente (client-side action, server stateless tranne refresh logic).
*   `POST /forgot-password`: Richiesta email ripristino password.
*   `POST /reset-password`: Impostazione nuova password tramite token.
*   `GET /confirm-email`: Conferma indirizzo email tramite token.

### Users (`/api/users`) - *Protette (Bearer Auth + RBAC)*
*   `GET /me`: Profilo utente corrente.
*   `PUT /me`: Aggiornamento profilo corrente.
*   `GET /`: Lista utenti paginata e filtrabile (Permesso: `users.read`).
*   `GET /:id`: Dettaglio utente (Permesso: `users.read`).
*   `POST /`: Creazione utente amministrativa (Permesso: `users.create`).
*   `PUT /:id`: Modifica utente (Permesso: `users.update`).
*   `DELETE /:id`: Eliminazione utente (Permesso: `users.delete`).

### Ruoli (`/api/ruoli`) - *Protette (Bearer Auth + RBAC)*
*   CRUD completo per la gestione dei ruoli.
*   `POST /:userId/assegna`: Assegna un ruolo a un utente.
*   `POST /:userId/disassegna`: Rimuove un ruolo da un utente.

### Altre Risorse
*   `/api/permessi`: Gestione permessi.
*   `/api/gruppi`: Gestione gruppi di permessi.

## 5. Sicurezza & Flussi

### Autenticazione
Il sistema utilizza un flusso **JWT (JSON Web Token)** standard:
1.  **Access Token**: Durata breve (`1h`), utilizzato per autorizzare le richieste API nell'header `Authorization: Bearer <token>`.
2.  **Refresh Token**: Durata lunga (`7d`), salvato nel DB (`users.refreshToken`), utilizzato per ottenere nuovi Access Token senza ri-autenticazione.

### Autorizzazione (RBAC)
L'autorizzazione è gestita dal middleware `checkPermission`.
*   Non verifica solo il ruolo, ma i **permessi effettivi**.
*   Il middleware appiattisce tutti i permessi derivanti dai ruoli dell'utente e verifica se possiede quello richiesto (es. `checkPermission('users.delete')`).

### HTTPS
In produzione (`NODE_ENV=production`), il server cerca automaticamente i certificati (`privkey.pem`, `fullchain.pem`) nella cartella `certificati/` e avvia un server HTTPS sicuro.

## 6. Configurazione & Environment

Le configurazioni risiedono nel file `.env`.

| Variabile | Descrizione | Default |
| :--- | :--- | :--- |
| `PORT` | Porta del server | 3000 |
| `NODE_ENV` | Ambiente (development/production) | development |
| `DB_NAME`, `DB_USER`, ... | Credenziali Database | - |
| `JWT_SECRET` | Chiave firma Access Token | - |
| `JWT_REFRESH_SECRET` | Chiave firma Refresh Token | - |
| `UPLOAD_DIR` | Directory upload file | uploads |
| `EMAIL_HOST`, `EMAIL_USER` | Configurazione SMTP | - |

## 7. Modus Operandi & Workflow

### Struttura del Codice
Il progetto segue una rigorosa organizzazione per cartelle:
*   `src/controllers`: Logica di business per ogni entità.
*   `src/models`: Definizioni Sequelize.
*   `src/routes`: Definizione degli endpoint e mapping ai controller.
*   `src/middleware`: Logica trasversale (Auth, Upload, Errori).
*   `src/validators`: Schemi di validazione `express-validator` separati dai controller per pulizia.
*   `src/utility`: Funzioni helper riutilizzabili (paginazione, errori HTTP).

### Convenzioni di Naming
*   **File**: camelCase (es. `userController.js`, `authValidator.js`) o PascalCase per Classi/Modelli (es. `User.js`).
*   **Variabili**: camelCase.
*   **Database**: Tabelle al plurale (`users`, `ruoli`), Foreign Keys standard (`userId`, `ruoloId`).

### Gestione Errori
Utilizzo di una classe custom `HttpError` che estende `Error`.
Tutti gli errori asincroni vengono catturati e passati al middleware globale `errorHandler` in `app.js`, che formatta una risposta JSON standardizzata.

### Gestione File
I file caricati (immagini) vengono salvati localmente.
*   Il middleware `uploadImage.js` rinomina i file per unicità (`timestamp-random.ext`).
*   Esiste una utility `deleteFileIfExists` per pulire i file obsoleti durante update o delete.

### Ciclo di Sviluppo
1.  **Modifica Database**: Creare una migration in `migrations/` e, se necessario, aggiornare il Modello in `src/models/`.
2.  **Nuova Feature API**:
    *   Definire il validatore in `src/validators/`.
    *   Implementare il controller in `src/controllers/`.
    *   Aggiungere la rotta in `src/routes/` collegando middleware, validatore e controller.
3.  **Run**: `npm run dev` avvia il server con `nodemon` per il riavvio automatico alle modifiche.

### Best Practices Implementate
*   **Separation of Concerns**: Logica di validazione separata dalla business logic.
*   **Security First**: Password hashate, input validati, permessi granulari, HTTPS enforcement.
*   **Async/Await**: Utilizzo moderno delle Promise per codice leggibile.
*   **Centralized Config**: Tutte le variabili sensibili in `.env`.
