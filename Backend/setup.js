#!/usr/bin/env node

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import readline from 'readline';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

async function setup() {
  console.log('🚀 MedicalCare Backend Setup');
  console.log('=============================\n');

  // Check if .env already exists
  const envPath = path.join(__dirname, '.env');
  if (fs.existsSync(envPath)) {
    const overwrite = await askQuestion('.env file already exists. Overwrite? (y/N): ');
    if (overwrite.toLowerCase() !== 'y') {
      console.log('Setup cancelled.');
      rl.close();
      return;
    }
  }

  console.log('Please provide your database configuration:\n');

  const dbHost = await askQuestion('Database Host (localhost): ') || 'localhost';
  const dbPort = await askQuestion('Database Port (5432): ') || '5432';
  const dbName = await askQuestion('Database Name (medicalcare_db): ') || 'medicalcare_db';
  const dbUser = await askQuestion('Database Username (postgres): ') || 'postgres';
  const dbPassword = await askQuestion('Database Password: ') || '';

  console.log('\nGenerating JWT secret...');
  const jwtSecret = require('crypto').randomBytes(64).toString('hex');

  const envContent = `# Database Configuration
DB_HOST=${dbHost}
DB_PORT=${dbPort}
DB_NAME=${dbName}
DB_USER=${dbUser}
DB_PASSWORD=${dbPassword}
DB_SSL=false

# JWT Configuration
JWT_SECRET=${jwtSecret}
JWT_EXPIRE=7d

# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Email Configuration (for future use)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Payment Gateway (for future use)
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_PUBLISHABLE_KEY=your_stripe_publishable_key

# File Upload
MAX_FILE_SIZE=5000000
UPLOAD_PATH=uploads/

# CORS
CORS_ORIGIN=http://localhost:3000
`;

  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env file created successfully!');

  console.log('\n📋 Next Steps:');
  console.log('1. Make sure PostgreSQL is running');
  console.log('2. Create a database named "' + dbName + '"');
  console.log('3. Run: npm run migrate-models');
  console.log('4. Run: npm run dev');
  console.log('\n🎉 Setup complete! Your backend is ready to run.');

  rl.close();
}

setup().catch(console.error);
