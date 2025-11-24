const mongoose = require('mongoose');
require('dotenv').config({ path: './config.env' });

async function testConnection() {
  try {
    console.log('🔍 Testing MongoDB connection...');
    console.log('🔍 MONGODB_URI:', process.env.MONGODB_URI);
    
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    
    console.log('✅ MongoDB Connected:', conn.connection.host);
    console.log('✅ Database:', conn.connection.name);
    
    // Test a simple query
    const collections = await conn.connection.db.listCollections().toArray();
    console.log('✅ Collections found:', collections.map(c => c.name));
    
    await mongoose.connection.close();
    console.log('✅ Connection closed successfully');
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.log('💡 Solutions:');
    console.log('1. Install MongoDB locally and start it');
    console.log('2. Or use MongoDB Atlas (cloud)');
    console.log('3. Check if the URI is correct in config.env');
  }
}

testConnection();
