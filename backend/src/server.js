import { app } from './app.js';
import { config } from './config.js';
import { connectDatabase } from './db.js';

try {
  await connectDatabase(config.mongoUri);
} catch (error) {
  console.error(`Could not connect to MongoDB. Is it running?\n${error.message}`);
  process.exit(1);
}

app.listen(config.port, (error) => {
  if (error) {
    console.error(`Could not start on port ${config.port}: ${error.message}`);
    process.exit(1);
  }
  console.log(`Laundry Mate API running at http://localhost:${config.port}/api`);
});
