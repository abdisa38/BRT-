// Quick diagnostic script
console.log('🔍 Diagnosing connection issue...\n');

console.log('Environment variables:');
console.log('- MONGODB_URI:', process.env.MONGODB_URI ? '✅ Set' : '❌ Missing');
console.log('- APP_ORIGIN:', process.env.APP_ORIGIN || '❌ Missing');
console.log('- PORT:', process.env.PORT || '❌ Missing');

if (!process.env.MONGODB_URI) {
  console.log('\n❌ MONGODB_URI is not set!');
  console.log('\nTrying to load from .env file manually...\n');
  
  try {
    const fs = await import('fs');
    const envContent = fs.readFileSync('.env', 'utf8');
    console.log('.env file contents:');
    console.log(envContent.split('\n').filter(line => line && !line.startsWith('#')).join('\n'));
  } catch (err) {
    console.log('Error reading .env:', err.message);
  }
}

console.log('\n📡 Testing MongoDB connection...');

try {
  const { MongoClient } = await import('mongodb');
  
  const uri = process.env.MONGODB_URI || 'mongodb+srv://abdisaawel313_db_user:hXG8vfCTcDGfLwTf@cluster0.pb18gba.mongodb.net/?retryWrites=true&w=majority&appName=mwu-bce';
  
  console.log('Connecting to MongoDB Atlas...');
  console.log('URI format:', uri.substring(0, 30) + '...');
  
  const client = new MongoClient(uri, {
    serverSelectionTimeoutMS: 5000,
  });
  
  await client.connect();
  console.log('✅ Connected successfully!');
  
  await client.close();
  console.log('✅ Connection test passed!\n');
  
} catch (error) {
  console.log('\n❌ Connection failed!');
  console.log('Error:', error.message);
  console.log('\nCommon issues:');
  console.log('1. Internet connection');
  console.log('2. MongoDB Atlas IP whitelist (add 0.0.0.0/0 for testing)');
  console.log('3. Incorrect username or password');
  console.log('4. Database user permissions');
}
