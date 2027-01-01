const dns = require('dns');
const mongoose = require('mongoose');

// Use the working Windows DNS server
dns.setServers(['10.27.126.16']);

async function connectDB() {
    try {
        console.log('Connecting to MongoDB Atlas...');

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000
        });

        console.log('MongoDB connected successfully!');

    } catch (error) {
        console.log('\nMongoDB Connection Failed');
        console.log('Error name:', error.name);
        console.log('Error message:', error.message);

        // Display individual server errors
        if (error.reason?.servers) {
            for (const [address, server] of error.reason.servers) {
                console.log('\nServer:', address);
                console.log('Server error:', server.error);
            }
        }

        throw error;
    }
}

module.exports = connectDB;