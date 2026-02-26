const { S3Client, PutObjectCommand, GetObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');

const s3Client = new S3Client({
    region: 'us-east-1', // Massive.com endpoint usually expects a region but it might be ignored
    endpoint: process.env.S3_ENDPOINT,
    credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY
    },
    forcePathStyle: true // Massive.com usually requires path style
});

/**
 * Upload a string content to S3
 * @param {string} fileName 
 * @param {string} content 
 * @param {string} contentType 
 */
exports.uploadFile = async (fileName, content, contentType = 'text/plain') => {
    try {
        const command = new PutObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: fileName,
            Body: content,
            ContentType: contentType
        });

        await s3Client.send(command);
        console.log(`Successfully uploaded ${fileName} to S3`);
        
        // Return a signed URL or just the file path
        return {
            success: true,
            fileName,
            bucket: process.env.S3_BUCKET
        };
    } catch (err) {
        console.error('S3 Upload Error:', err.message);
        throw err;
    }
};

/**
 * Generate a signed URL for a file
 * @param {string} fileName 
 */
exports.getDownloadUrl = async (fileName) => {
    try {
        const command = new GetObjectCommand({
            Bucket: process.env.S3_BUCKET,
            Key: fileName
        });

        // URL expires in 1 hour
        const url = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
        return url;
    } catch (err) {
        console.error('S3 Signed URL Error:', err.message);
        throw err;
    }
};
