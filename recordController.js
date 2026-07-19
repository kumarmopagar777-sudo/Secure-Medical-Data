const { uploadToIPFS } = require('../services/ipfsService');

exports.uploadMedicalRecord = async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ error: 'No file provided' });
        
        const { patientId } = req.body;
        if (!patientId) return res.status(400).json({ error: 'Patient ID missing' });

        const fileBuffer = req.file.buffer;
        
        // Upload encrypted buffer to IPFS
        const ipfsHash = await uploadToIPFS(fileBuffer, patientId);
        
        return res.status(200).json({
            success: true,
            ipfsHash: ipfsHash,
            message: 'File encrypted and stored securely on IPFS.'
        });
    } catch (err) {
        console.error("IPFS Upload Error:", err);
        return res.status(500).json({ error: 'Failed to process medical record upload' });
    }
};
