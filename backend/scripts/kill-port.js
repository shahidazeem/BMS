#!/usr/bin/env node

/**
 * Utility script to kill processes running on a specific port
 * Usage: node scripts/kill-port.js <port>
 * Example: node scripts/kill-port.js 5000
 */

const { exec } = require('child_process');
const os = require('os');

const port = process.argv[2];

if (!port) {
  console.error('❌ Please provide a port number');
  console.log('Usage: node scripts/kill-port.js <port>');
  console.log('Example: node scripts/kill-port.js 5000');
  process.exit(1);
}

function killProcessOnPort(port) {
  const isWindows = os.platform() === 'win32';
  
  if (isWindows) {
    // Windows command to find process using the port
    exec(`netstat -ano | findstr :${port}`, (error, stdout, stderr) => {
      if (error) {
        console.log(`ℹ️  No process found on port ${port}`);
        return;
      }

      const lines = stdout.trim().split('\n');
      const pids = new Set();

      lines.forEach(line => {
        const match = line.match(/\s+(\d+)$/);
        if (match && match[1] !== '0') { // Skip PID 0 (system process)
          pids.add(match[1]);
        }
      });

      if (pids.size === 0) {
        console.log(`ℹ️  No process found on port ${port}`);
        return;
      }

      console.log(`🔍 Found ${pids.size} process(es) using port ${port}`);
      
      pids.forEach(pid => {
        exec(`taskkill /F /PID ${pid}`, (killError, killStdout, killStderr) => {
          if (killError) {
            console.error(`❌ Failed to kill process ${pid}:`, killError.message);
          } else {
            console.log(`✅ Successfully killed process ${pid}`);
          }
        });
      });
    });
  } else {
    // Unix/Linux/Mac command
    exec(`lsof -ti:${port}`, (error, stdout, stderr) => {
      if (error) {
        console.log(`ℹ️  No process found on port ${port}`);
        return;
      }

      const pids = stdout.trim().split('\n').filter(pid => pid);
      
      if (pids.length === 0) {
        console.log(`ℹ️  No process found on port ${port}`);
        return;
      }

      console.log(`🔍 Found ${pids.length} process(es) using port ${port}`);
      
      pids.forEach(pid => {
        exec(`kill -9 ${pid}`, (killError) => {
          if (killError) {
            console.error(`❌ Failed to kill process ${pid}:`, killError.message);
          } else {
            console.log(`✅ Successfully killed process ${pid}`);
          }
        });
      });
    });
  }
}

console.log(`🔍 Checking for processes on port ${port}...`);
killProcessOnPort(port);
