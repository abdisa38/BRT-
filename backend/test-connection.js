// Test MongoDB Connection
// Run with: node --env-file-if-exists=.env test-connection.js

import { connect } from './db.js';

console.log('🔍 Testing MongoDB Connection...\n');

try {
  console.log('📡 Connecting to MongoDB Atlas...');
  const client = await connect();
  
  console.log('✅ Connected successfully!\n');
  
  const db = client.db('mwu_bce');
  
  console.log('📊 Testing database access...');
  const collections = await db.listCollections().toArray();
  console.log(`✅ Found ${collections.length} collections:\n`);
  
  collections.forEach(col => {
    console.log(`   - ${col.name}`);
  });
  
  console.log('\n🔍 Testing venue collection...');
  const venue = await db.collection('venue').findOne({ _id: 'restaurant' });
  
  if (venue) {
    console.log('✅ Venue data found:');
    console.log(`   - ${venue.items?.length || 0} menu items`);
    console.log(`   - ${venue.categories?.length || 0} categories`);
    console.log(`   - ${venue.tables?.length || 0} tables`);
  } else {
    console.log('⚠️  No venue data found. Run "pnpm run seed" to initialize.');
  }
  
  console.log('\n🔍 Checking users collection...');
  const userCount = await db.collection('users').countDocuments();
  console.log(`✅ Found ${userCount} users`);
  
  console.log('\n🔍 Checking orders collection...');
  const orderCount = await db.collection('orders').countDocuments();
  console.log(`✅ Found ${orderCount} orders`);
  
  await client.close();
  
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('✅ All database tests passed!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  
  console.log('Next steps:');
  console.log('1. Start backend: npm run dev');
  console.log('2. Start frontend: cd .. && npm run dev');
  console.log('3. Open browser: http://localhost:8443\n');
  
} catch (error) {
  console.error('\n❌ Connection failed!');
  console.error('Error:', error.message);
  console.error('\nTroubleshooting:');
  console.error('1. Check that .env file exists in backend/ directory');
  console.error('2. Verify MONGODB_URI in .env is correct');
  console.error('3. Check your internet connection');
  console.error('4. Verify MongoDB Atlas network access allows your IP\n');
  process.exit(1);
}
