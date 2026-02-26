const axios = require('axios');

// Simple in-memory cache
const stockCache = {
    quotes: {},
    charts: {},
    search: {}
};

const CACHE_TTL = 5 * 60 * 1000; // 5 minutes
const STOCK_API_BASE_URL = process.env.STOCK_API_BASE_URL || 'https://api.twelvedata.com';

const getTwelveDataError = (payload) => {
    if (payload && payload.status === 'error') {
        return payload.message || 'Stock API request failed';
    }
    return null;
};

// @desc    Get current price and other details for a stock symbol
// @route   GET /api/stocks/:symbol
// @access  Private
exports.getStockData = async (req, res, next) => {
    const { symbol } = req.params;
    const cleanSymbol = symbol.toUpperCase();
    const apiKey = process.env.STOCK_API_KEY;

    // Check cache
    if (stockCache.quotes[cleanSymbol] && (Date.now() - stockCache.quotes[cleanSymbol].timestamp < CACHE_TTL)) {
        console.log(`Serving cached quote for: ${cleanSymbol}`);
        return res.status(200).json({
            success: true,
            data: stockCache.quotes[cleanSymbol].data
        });
    }

    try {
        console.log(`Fetching stock data for: ${cleanSymbol}`);
        const response = await axios.get(`${STOCK_API_BASE_URL}/quote`, {
            params: {
                symbol: cleanSymbol,
                apikey: apiKey
            },
            headers: { 'User-Agent': 'axios/1.13.5' },
            family: 4,
            timeout: 10000
        });
        const payload = response.data;
        const apiError = getTwelveDataError(payload);

        if (apiError) {
            const statusCode = payload.code === 429 || /limit/i.test(apiError) ? 429 : 400;
            return res.status(statusCode).json({ success: false, message: apiError, error: payload });
        }

        if (!payload || !payload.symbol || !payload.close) {
            return res.status(404).json({ success: false, message: `Stock symbol '${symbol}' not found` });
        }

        const stockInfo = {
            symbol: payload.symbol,
            price: parseFloat(payload.close),
            high: parseFloat(payload.high),
            low: parseFloat(payload.low),
            previousClose: parseFloat(payload.previous_close),
            change: parseFloat(payload.change),
            changePercent: payload.percent_change ? `${payload.percent_change}%` : null
        };

        // Save to cache
        stockCache.quotes[cleanSymbol] = {
            timestamp: Date.now(),
            data: stockInfo
        };

        res.status(200).json({
            success: true,
            data: stockInfo
        });
    } catch (err) {
        console.error('Stock Data Fetch Error:', err.message);
        res.status(err.response?.status || 500).json({ 
            success: false, 
            message: `Stock API Error: ${err.message}`,
            error: err.response?.data || err.message 
        });
    }
};

// @desc    Get historical data for charts
// @route   GET /api/stocks/:symbol/chart
// @access  Private
exports.getStockChart = async (req, res, next) => {
    const { symbol } = req.params;
    const cleanSymbol = symbol.toUpperCase();
    const apiKey = process.env.STOCK_API_KEY;

    // Check cache
    if (stockCache.charts[cleanSymbol] && (Date.now() - stockCache.charts[cleanSymbol].timestamp < CACHE_TTL)) {
        console.log(`Serving cached chart for: ${cleanSymbol}`);
        return res.status(200).json({
            success: true,
            data: stockCache.charts[cleanSymbol].data
        });
    }

    try {
        const response = await axios.get(`${STOCK_API_BASE_URL}/time_series`, {
            params: {
                symbol: cleanSymbol,
                interval: '1day',
                outputsize: 30,
                order: 'ASC',
                apikey: apiKey
            },
            headers: { 'User-Agent': 'axios/1.13.5' },
            family: 4,
            timeout: 10000
        });
        const payload = response.data;
        const apiError = getTwelveDataError(payload);

        if (apiError) {
            const statusCode = payload.code === 429 || /limit/i.test(apiError) ? 429 : 400;
            return res.status(statusCode).json({ success: false, message: apiError, error: payload });
        }

        const values = Array.isArray(payload.values) ? payload.values : [];

        if (values.length === 0) {
            return res.status(404).json({ success: false, message: `Historical data for '${symbol}' not found` });
        }

        // Transform data for frontend chart
        const chartData = values.slice(-30).map(point => ({
            date: point.datetime,
            price: parseFloat(point.close)
        }));

        // Save to cache
        stockCache.charts[cleanSymbol] = {
            timestamp: Date.now(),
            data: chartData
        };

        res.status(200).json({
            success: true,
            data: chartData
        });
    } catch (err) {
        res.status(err.response?.status || 500).json({ 
            success: false, 
            message: `Chart Error: ${err.message}`,
            error: err.response?.data || err.message 
        });
    }
};

// @desc    Search for stock symbols
// @route   GET /api/stocks/search/:keywords
// @access  Private
exports.searchStocks = async (req, res) => {
    const { keywords } = req.params;
    const cleanKeywords = keywords.toLowerCase();
    const apiKey = process.env.STOCK_API_KEY;

    // Check cache
    if (stockCache.search[cleanKeywords] && (Date.now() - stockCache.search[cleanKeywords].timestamp < CACHE_TTL)) {
        console.log(`Serving cached search results for: ${cleanKeywords}`);
        return res.status(200).json({
            success: true,
            data: stockCache.search[cleanKeywords].data
        });
    }

    try {
        console.log(`Searching stocks for: ${cleanKeywords}`);
        const response = await axios.get(`${STOCK_API_BASE_URL}/symbol_search`, {
            params: {
                symbol: cleanKeywords,
                apikey: apiKey
            },
            headers: { 'User-Agent': 'axios/1.13.5' },
            family: 4,
            timeout: 10000
        });
        const payload = response.data;
        const apiError = getTwelveDataError(payload);

        if (apiError) {
            const statusCode = payload.code === 429 || /limit/i.test(apiError) ? 429 : 400;
            return res.status(statusCode).json({ success: false, message: apiError, error: payload });
        }

        const results = Array.isArray(payload.data) ? payload.data : [];

        if (results.length === 0) {
            return res.status(200).json({ success: true, data: [] });
        }

        const formattedResults = results.map(item => ({
            symbol: item.symbol,
            name: item.instrument_name,
            type: item.instrument_type,
            region: item.country,
            currency: item.currency
        }));

        // Save to cache
        stockCache.search[cleanKeywords] = {
            timestamp: Date.now(),
            data: formattedResults
        };

        res.status(200).json({
            success: true,
            data: formattedResults
        });
    } catch (err) {
        res.status(err.response?.status || 500).json({ 
            success: false, 
            message: `Search Error: ${err.message}`,
            error: err.response?.data || err.message 
        });
    }
};
