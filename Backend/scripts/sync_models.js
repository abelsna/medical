import { execSync } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Running database migrations...');

try {
  // Run migrations using Sequelize CLI
  execSync('npx sequelize-cli db:migrate', {
    stdio: 'inherit',
    cwd: path.resolve(__dirname, '..')
  });

  console.log('✅ All migrations completed successfully!');
} catch (error) {
  console.error('❌ Migration failed:', error.message);
  process.exit(1);
}
