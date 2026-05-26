import app from './src/app.js';
import dotenv from 'dotenv';

dotenv.config({ path: '../.env' });

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 WatchVerse Server running on port ${PORT}`);
  console.log(`📡 Environment: ${process.env.NODE_ENV || 'development'}`);
});
