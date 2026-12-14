import { createApp } from './app.js';
import { getEnv } from './config/env.js';

const env = getEnv();
const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`\n🚀 Server running on http://localhost:${env.PORT}`);
  console.log(`📝 Health check: GET http://localhost:${env.PORT}/health`);
  console.log(`🔄 Ready check: GET http://localhost:${env.PORT}/ready`);
  console.log(`🌐 Frontend: ${env.FRONTEND_URL}\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n📍 Shutting down gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});
