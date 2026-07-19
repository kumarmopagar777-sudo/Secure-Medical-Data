const ethers = require('ethers');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.register = async (req, res) => {
    const { publicAddress, signature, role, fullName, email } = req.body;

    if (!publicAddress || !signature || !role || !fullName) {
        return res.status(400).json({ error: 'Payload missing required parameters' });
    }

    try {
        const msg = `Welcome to MedChain!\\n\\nClick "Sign" to securely authenticate.\\n\\nAddress: ${publicAddress}`;
        const recoveredAddress = ethers.utils.verifyMessage(msg, signature);
        
        if (recoveredAddress.toLowerCase() !== publicAddress.toLowerCase()) {
             return res.status(401).json({ error: 'Cryptographic signature mismatch' });
        }

        // Check if user exists
        let user = await User.findOne({ publicAddress: publicAddress.toLowerCase() });
        if (user) {
            return res.status(400).json({ error: 'User already registered' });
        }

        user = new User({
            publicAddress: publicAddress.toLowerCase(),
            role,
            fullName,
            email
        });
        await user.save();

        const token = jwt.sign({ payload: user.publicAddress, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '12h' });
        return res.json({ token, user, success: true });
    } catch (err) {
        return res.status(500).json({ error: 'Registration processing failed', details: err.message });
    }
};

exports.login = async (req, res) => {
    const { publicAddress, signature, role } = req.body;
    
    if (!publicAddress || !signature) {
        return res.status(400).json({ error: 'Payload missing required parameters' });
    }

    try {
        const msg = `Welcome to MedChain!\\n\\nClick "Sign" to securely authenticate.\\n\\nAddress: ${publicAddress}`;
        const recoveredAddress = ethers.utils.verifyMessage(msg, signature);
        
        if (recoveredAddress.toLowerCase() !== publicAddress.toLowerCase()) {
            return res.status(401).json({ error: 'Cryptographic signature mismatch' });
        }

        const user = await User.findOne({ publicAddress: publicAddress.toLowerCase() });
        if (!user) {
            return res.status(404).json({ error: 'User not found. Please register first.' });
        }

        // Optional logic: verify login role vs db role
        if (role && user.role !== role) {
             return res.status(403).json({ error: 'Role mismatch' });
        }

        const token = jwt.sign({ payload: user.publicAddress, role: user.role }, process.env.JWT_SECRET || 'secret', { expiresIn: '12h' });
        return res.json({ token, user, success: true });
    } catch (err) {
        return res.status(500).json({ error: 'Authentication processing failed', details: err.message });
    }
};

exports.getCurrentUser = async (req, res) => {
    try {
        // req.user is set by auth middleware
        if(!req.user) return res.status(401).json({ error: "Unauthorized" });
        const user = await User.findOne({ publicAddress: req.user.payload.toLowerCase() });
        if(!user) return res.status(404).json({ error: "User not found" });
        return res.json({ user });
    } catch (err) {
       return res.status(500).json({ error: err.message });
    }
};
