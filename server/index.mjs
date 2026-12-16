import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.mjs';
import { romeHour } from './notifications.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const port = Number(process.env.PORT || 3000);
const instance = createApp({
  dataDir: path.resolve(process.env.DATA_DIR || path.join(root, '.data')),
  production: process.env.NODE_ENV === 'production',
  trustProxy: process.env.TRUST_PROXY === '1',
  distDir: path.join(root, 'dist'),
  automaticBackups: process.env.AUTO_BACKUPS !== '0',
  backupDir: process.env.BACKUP_DIR ? path.resolve(process.env.BACKUP_DIR) : undefined,
  // Only the browser tests raise it: they register a new family per test from one address.
  ...(process.env.AUTH_ATTEMPT_LIMIT ? { authAttempts: Number(process.env.AUTH_ATTEMPT_LIMIT) } : {}),
});
instance.backups.start();
if (instance.bank.configured) {
  const syncBanks = () => instance.bank.synchronizeAll().catch(error => console.error('Aggiornamento bancario non riuscito:', error.message));
  setTimeout(syncBanks, 60000).unref();
  setInterval(syncBanks, 3600000).unref();
}
// The evening round of notifications runs from 19:00 Rome time; each notice is sent once.
// Budget reports follow the same timer: weekly from Monday, monthly from the 1st.
setInterval(() => {
  if (romeHour(Date.now()) < 19) return;
  instance.notifications.evening().catch(error => console.error('Notifiche della sera non inviate:', error.message));
  instance.advisor.scheduled().catch(error => console.error('Report del budget non preparati:', error.message));
}, 15 * 60000).unref();
const server = instance.app.listen(port, '0.0.0.0', () => console.log(`Casa: server in ascolto sulla porta ${port}`));
for (const signal of ['SIGTERM', 'SIGINT']) process.on(signal, () => server.close(() => { instance.close(); process.exit(0); }));
