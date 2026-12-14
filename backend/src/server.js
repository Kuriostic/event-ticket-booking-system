require('dotenv').config({ quiet: true });

const app = require('./app');
const connectDB = require('./config/db');

const PORT = Number(process.env.PORT || 5000);

const startServer = async () => {
    try {
        if (
            !process.env.JWT_SECRET ||
            process.env.JWT_SECRET.length < 64
        ) {
            throw new Error('Invalid JWT secret');
        }

        await connectDB();

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });

    } catch (error) {
        console.error('Server startup failed:', error.name);
        process.exit(1);
    }
};

startServer();