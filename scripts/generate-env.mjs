/**
 * Angular ne lit pas les fichiers .env : ce script le fait à sa place.
 * Il lit l'adresse de l'API et génère src/environments/environment.ts (ignoré par git).
 *
 *   node scripts/generate-env.mjs              → .env               (npm start)
 *   node scripts/generate-env.mjs production   → .env.production    (npm run build)
 *   node scripts/generate-env.mjs test         → adresse locale fixe (npm test : les tests
 *                                                n'appellent pas de vrai serveur et ne doivent
 *                                                pas dépendre du .env de chacun)
 *
 * Ordre de priorité : variable d'environnement API_URL > fichier .env > http://localhost:3000
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';

const DEFAULT_API_URL = 'http://localhost:3000';
const mode = process.argv[2] ?? 'development';
const envFile = mode === 'production' ? '.env.production' : '.env';

let apiUrl = DEFAULT_API_URL;

if (mode !== 'test') {
  // loadEnvFile (Node ≥ 20.12) remplit process.env sans écraser une variable déjà définie
  if (existsSync(envFile)) {
    process.loadEnvFile(envFile);
  } else {
    console.warn(`⚠ ${envFile} introuvable : API sur ${DEFAULT_API_URL} (voir .env.example)`);
  }
  apiUrl = process.env.API_URL || DEFAULT_API_URL;
}

// Sans « / » final : les services ajoutent eux-mêmes « /products », « /users »…
apiUrl = apiUrl.replace(/\/+$/, '');

mkdirSync('src/environments', { recursive: true });
writeFileSync(
  'src/environments/environment.ts',
  `// Fichier GÉNÉRÉ par scripts/generate-env.mjs à partir de ${mode === 'test' ? 'valeurs de test' : envFile}.
// Ne pas le modifier à la main : changer API_URL dans le fichier .env.
export const environment = {
  apiUrl: '${apiUrl}',
};
`,
);

console.log(`✔ environment.ts (${mode}) : apiUrl = ${apiUrl}`);
