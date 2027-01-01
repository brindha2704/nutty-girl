import dotenv from 'dotenv';
import path from 'node:path';
import { execSync } from 'node:child_process';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

import app from './app';

const PORT = Number(process.env.BACKEND_PORT) || Number(process.env.PORT) || 5000;

/**
 * Free an occupied TCP port on Windows before binding so EADDRINUSE does not crash startup.
 */
function freePort(port: number): void {
  if (process.platform !== 'win32') return;
  try {
    const output = execSync('netstat -ano', {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'ignore'],
    });
    const portSuffix = `:${port}`;
    const pids = new Set<string>();
    for (const line of output.split(/\r?\n/)) {
      if (!line.includes('LISTENING')) continue;
      const parts = line.trim().split(/\s+/);
      if (parts.length < 5) continue;
      const localAddr = parts[1];
      const pid = parts[parts.length - 1];
      if (localAddr.endsWith(portSuffix) && pid && pid !== '0' && pid !== String(process.pid)) {
        pids.add(pid);
      }
    }
    for (const pid of pids) {
      try {
        execSync(`taskkill /F /PID ${pid}`, { stdio: 'ignore' });
        console.log(`🧹 Freed port ${port} (terminated stale process PID ${pid})`);
      } catch {
        // Ignore if process already exited
      }
    }
  } catch {
    // Ignore netstat errors
  }
}

function startServer(attempt = 1): void {
  freePort(PORT);

  const server = app.listen(PORT, () => {
    console.log(`🌰 Nutty Girl API Server running on http://localhost:${PORT}`);
    console.log(`📦 Health check: http://localhost:${PORT}/health`);
    console.log(`🛍️ API base: http://localhost:${PORT}/api/v1`);
  });

  server.on('error', (err: NodeJS.ErrnoException) => {
    if (err.code === 'EADDRINUSE') {
      if (attempt < 4) {
        console.warn(`⚠️ Port ${PORT} occupied (attempt ${attempt}/3). Freeing and retrying...`);
        freePort(PORT);
        setTimeout(() => startServer(attempt + 1), 800);
      } else {
        console.error(
          `❌ Could not free port ${PORT}. Another process (possibly running as Administrator or in another session) is using it.\n` +
            `   Stop the existing process on port ${PORT} or set BACKEND_PORT to another port.`
        );
        process.exit(1);
      }
    } else {
      throw err;
    }
  });
}

startServer();
