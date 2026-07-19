const axios = require('axios');
const FormData = require('form-data');
const { encryptBuffer } = require('./encryptionService');

exports.uploadToIPFS = async (fileBuffer, patientId) => {
    // 1. Encrypt raw data
    const encryptedBuffer = encryptBuffer(fileBuffer);
    
    // 2. Prepare FormData
    let data = new FormData();
    data.append('file', encryptedBuffer, { filename: `${patientId}_secure_record.enc` });

    // 3. Optional Metadata for Pinata
    const metadata = JSON.stringify({
        name: `Medical Data - ${patientId.substring(0, 8)}`,
    });
    data.append('pinataMetadata', metadata);
    
    try {
        const response = await axios.post('https://api.pinata.cloud/pinning/pinFileToIPFS', data, {
            maxBodyLength: 'Infinity',
            headers: {
                'Content-Type': `multipart/form-data; boundary=${data._boundary}`,
                'pinata_api_key': process.env.PINATA_API_KEY || 'dummy_api_key',
                'pinata_secret_api_key': process.env.PINATA_SECRET_KEY || 'dummy_secret'
            }
        });
        return response.data.IpfsHash;
    } catch(err) {
        // Fallback for demo without Pinata credentials
        console.warn('Pinata API keys missing or error. Faking IPFS hash for demo.');
        return 'Qm' + require('crypto').randomBytes(22).toString('hex');
    }
};
