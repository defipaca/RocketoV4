import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('Running npm build...');
execSync('npm run build --workspace=apps/web', { stdio: 'inherit' });

console.log('Copying dist to root...');
// Copy the dist directory to root
const sourceDir = path.join(__dirname, 'apps', 'web', 'dist');
const targetDir = path.join(__dirname, 'dist');

// Remove existing dist if it exists
if (fs.existsSync(targetDir)) {
  fs.rmSync(targetDir, { recursive: true, force: true });
}

// Copy the directory
fs.cpSync(sourceDir, targetDir, { recursive: true });

console.log('Build completed successfully!');
