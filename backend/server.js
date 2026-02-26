const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./config/db');

// Load env vars
dotenv.config({ path: path.join(__dirname, '.env') });

// Connect to database
connectDB();

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors({
  origin: [
    'http://localhost:3000',
    'https://stock-market-dashboard-d8df.onrender.com'
  ],
  credentials: true
}));


// Mount routers
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/stocks', require('./routes/stockRoutes'));
app.use('/api/watchlist', require('./routes/watchlistRoutes'));
app.use('/api/transactions', require('./routes/transactionRoutes'));

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Stock Market Dashboard API is running...' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});
