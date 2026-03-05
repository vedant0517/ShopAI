const jwt = require('jsonwebtoken');
const User = require('../models/User');

const generateTokens = (id) => {
    const accessToken = jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '7d' });
    return { accessToken, refreshToken };
};

const register = async (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
        return res.status(400).json({ message: 'All fields are required' });
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password });
    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save();
    res.status(201).json({ _id: user._id, name: user.name, email: user.email, role: user.role, accessToken, refreshToken });
};

const login = async (req, res) => {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !(await user.matchPassword(password)))
        return res.status(401).json({ message: 'Invalid email or password' });
    const { accessToken, refreshToken } = generateTokens(user._id);
    user.refreshToken = refreshToken;
    await user.save();
    res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, accessToken, refreshToken });
};

const refresh = async (req, res) => {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: 'No refresh token' });
    try {
        const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
        const user = await User.findById(decoded.id);
        if (!user || user.refreshToken !== refreshToken)
            return res.status(403).json({ message: 'Invalid refresh token' });
        const tokens = generateTokens(user._id);
        user.refreshToken = tokens.refreshToken;
        await user.save();
        res.json(tokens);
    } catch {
        res.status(403).json({ message: 'Token expired or invalid' });
    }
};

const getMe = async (req, res) => { res.json(req.user); };

const logout = async (req, res) => {
    const user = await User.findById(req.user._id);
    if (user) { user.refreshToken = null; await user.save(); }
    res.json({ message: 'Logged out successfully' });
};

module.exports = { register, login, refresh, getMe, logout };
