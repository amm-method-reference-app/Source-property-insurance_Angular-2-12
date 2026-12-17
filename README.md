# Property-insurance demo, Angular 2-12 era clients (synthetic, non-production)

## Status first
| Item | State |
| --- | --- |
| Backend (Express 4 + SQLite) unit/integration tests | **Verified by execution**: 25 pass, 0 fail (`cd backend && npm test`) |
| Seed (100 customers, 150 policies, 10 users) | **Verified by execution**: users 10, customers 100, policies 150, claims 120, payments 60, invoices 40, receipts 30, tasks 164 (20 seeded + 144 from the renewal-reminder job), documents 15, job runs 1, audit 537 |
| API over HTTP | **Verified by execution** (curl, fresh seed): dashboard, customer/policy detail, invoices, tasks, jobs, users all 200; no token 401; unknown id 404; viewer running a job 403. Restart persistence was checked on the earlier, smaller build only. |
| Client specs (ng4, ng7, ng9, ng12) | **Verified by execution**: ng4 29, ng7 22, ng9 23, ng12 28 pass, 0 fail (my own re-run for all four) |
| Client builds | webpack build and `ngc` exit 0 for all four (my own re-run, exit codes read directly) |
| UI in a browser, end to end against the API | **Not run**. No screen was opened or clicked. |
| Component (TestBed) tests | **Not run / not written** |
| Era-true Node (6/8/10/12) | **Not tested**. Everything ran on Node 20.20.2. |

## Deviations (read these)
- **Web SPA, not a desktop thick client** (user chose this). Angular has no desktop runtime.
- **Four era bands, not eleven versions**: 4.4.7 (band 2-4), 7.2.16 (5-7), 9.1.13 (8-9), 12.2.17 (10-12). Angular 2, 3, 5, 6, 8, 10, 11 are not built.
- **Size target not met.** You asked for ~2,000 code lines per client. Measured application code lines: ng4 1,465, ng7 1,399, ng9 1,355, ng12 1,873 (tests are extra: 350 / 293 / 296 / 345). I stopped rather than add filler. Features: auth, dashboard, customers and detail, policies and detail (quote, bind, referral, cancel, endorse, renew, reinstate), claims and payments, billing/invoices, tasks, documents, batch jobs console, user admin, change password, CSV report, audit. Not built: reinsurance, customer edit, claim detail, printing.
- **Web search was unavailable.** Versions come from the official angular.dev compatibility table and the npm registry. Release dates for 2-12 are not verified and are not stated.
- **Node 20 flags**: webpack 4/5 builds (ng7, ng9, ng12) need `NODE_OPTIONS=--openssl-legacy-provider`. ng9 needs `npx ngcc` before `ngc`.
- ng4 pins `@types/node` 8.0.53 (8.10 does not parse under TypeScript 2.4). 
- Single login-lockout/session rules are fixed constants in `backend/src/service.js` (5 failures, 15 min, 30 min); not externalized. Batch jobs (expire, invoice, closeclaims, renewalreminders) are run on demand from the API/jobs screen, not scheduled.

## Run
```powershell
cd backend; npm install
$env:DEMO_PASSWORD = "<choose 8+ chars>"; $env:INSURANCE_DB = ".\data\demo.sqlite"
npm run seed      # refuses non-"demo" file names and non-empty databases
npm start         # http://127.0.0.1:3000, loopback only
cd ..\client-ng4;  npm install; npm test; npm run build
cd ..\client-ng7;  npm install; npm test; $env:NODE_OPTIONS="--openssl-legacy-provider"; npx webpack
cd ..\client-ng9;  npm install; npx ngcc; npm test; npx webpack
cd ..\client-ng12; npm install; npm test; npx ng build
```
Demo users: admin, uw1, uw2, agent1-3, adj1, adj2, view1, view2, all with the password you set. Count lines: `node tools/count-loc.js`.

## Limits
Application-level checks cannot stop someone with direct write access to the SQLite file. Passwords use PBKDF2-SHA256 with a per-user salt. Tokens are held in memory only.
