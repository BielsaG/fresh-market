/**
 * Lancé après `npm run build` : prépare le dossier de build pour Surge.
 *
 * 1. 200.html : Surge renvoie ce fichier pour toute adresse qu'il ne connaît pas.
 *    Sans lui, actualiser /cart ou /admin donne une 404 (ces pages n'existent que
 *    dans le routeur Angular, pas sous forme de fichiers).
 * 2. CNAME : si SURGE_DOMAIN est défini dans .env.production, Surge publie directement
 *    sur ce domaine sans le demander à chaque déploiement.
 */
import { copyFileSync, existsSync, writeFileSync } from 'node:fs';

const BUILD_DIR = 'dist/fresh-market/browser';

if (!existsSync(`${BUILD_DIR}/index.html`)) {
  console.error(`✘ ${BUILD_DIR}/index.html introuvable : lancer d'abord ng build`);
  process.exit(1);
}

copyFileSync(`${BUILD_DIR}/index.html`, `${BUILD_DIR}/200.html`);
console.log('✔ 200.html créé (routes Angular accessibles après actualisation)');

if (existsSync('.env.production')) {
  process.loadEnvFile('.env.production');
}
const domain = process.env.SURGE_DOMAIN;
if (domain) {
  writeFileSync(`${BUILD_DIR}/CNAME`, domain);
  console.log(`✔ CNAME : ${domain}`);
}
