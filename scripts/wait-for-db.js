const { Client } = require('pg');

async function waitForDatabase() {
  const client = new Client({
    connectionString: process.env.DATABASE_URL || 'postgresql://devuser:devpass@localhost:5432/devdb'
  });

  const maxRetries = 30;
  const retryDelay = 1000;

  for (let i = 0; i < maxRetries; i++) {
    try {
      await client.connect();
      console.log('Database is ready!');
      await client.end();
      return;
    } catch (error) {
      console.log(`Waiting for database... (${i + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, retryDelay));
    }
  }

  console.error('Database failed to become ready');
  process.exit(1);
}

waitForDatabase();
