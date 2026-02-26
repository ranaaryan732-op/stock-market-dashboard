const mongoose = require('mongoose');
const dns = require('dns');

const connectDB = async () => {
    try {
        const conn = await mongoose.connect(process.env.MONGO_URI);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        // Work around SRV DNS lookup failures on some local DNS resolvers.
        const isSrvDnsIssue =
            process.env.MONGO_URI &&
            process.env.MONGO_URI.startsWith('mongodb+srv://') &&
            (error.code === 'ECONNREFUSED' ||
                error.message.includes('querySrv ECONNREFUSED'));

        if (isSrvDnsIssue) {
            try {
                const fallbackServers = (
                    process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1'
                )
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean);

                dns.setServers(fallbackServers);
                const conn = await mongoose.connect(process.env.MONGO_URI);
                console.log(
                    `MongoDB Connected (DNS fallback): ${conn.connection.host}`
                );
                return;
            } catch (retryError) {
                console.error(`Error: ${retryError.message}`);
                process.exit(1);
            }
        }

        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
