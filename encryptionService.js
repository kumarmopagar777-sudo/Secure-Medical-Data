const crypto = require('crypto');

const ENCRYPTION_KEY = process.env.SYSTEM_ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex'); // 256 bits
const IV_LENGTH = 16; 

exports.encryptBuffer = (buffer) => {
    // Generate a secure initialization vector
    const iv = crypto.randomBytes(IV_LENGTH);
    const key = crypto.createHash('sha256').update(String(ENCRYPTION_KEY)).digest('base64').substring(0, 32);
    
    const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
    
    const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
    const authTag = cipher.getAuthTag();
    
    // Prefix IV and AuthTag to encrypted buffer for decryption later
    return Buffer.concat([iv, authTag, encrypted]);
};

exports.decryptBuffer = (buffer) => {
    const iv = buffer.slice(0, IV_LENGTH);
    const authTag = buffer.slice(IV_LENGTH, IV_LENGTH + 16);
    const encryptedText = buffer.slice(IV_LENGTH + 16);
    
    const key = crypto.createHash('sha256').update(String(ENCRYPTION_KEY)).digest('base64').substring(0, 32);
    const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
    decipher.setAuthTag(authTag);
    
    return Buffer.concat([decipher.update(encryptedText), decipher.final()]);
};
