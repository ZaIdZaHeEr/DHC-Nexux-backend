const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        const connString = process.env.MONGODB_URI;
        
        if (!connString) {
            throw new Error("MONGODB_URI is not defined in your .env file.");
        }

        const conn = await mongoose.connect(connString);
        console.log(`MongoDB Connected successfully to Atlas Cluster: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error connecting to MongoDB: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;