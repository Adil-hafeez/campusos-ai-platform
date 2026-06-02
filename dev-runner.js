import { spawn } from 'child_process';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

console.log('🚀 Starting CampusOS AI Full-Stack Platform...');

// Spawn Vite Frontend
const viteProcess = spawn('npx', ['vite'], {
  cwd: __dirname,
  shell: true,
  stdio: 'inherit'
});

// Spawn Express Backend
const serverProcess = spawn('npx', ['nodemon', 'server.js'], {
  cwd: path.join(__dirname, 'server'),
  shell: true,
  stdio: 'inherit'
});

// Handle graceful termination
const cleanExit = () => {
  console.log('\n🛑 Shutting down CampusOS active nodes...');
  viteProcess.kill('SIGINT');
  serverProcess.kill('SIGINT');
  process.exit(0);
};

process.on('SIGINT', cleanExit);
process.on('SIGTERM', cleanExit);
process.on('exit', cleanExit);
