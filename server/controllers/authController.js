const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { UserRepo } = require('../models/User');

const generateToken = (id) => {
  const secret = process.env.JWT_SECRET || 'enterprise_knowledge_hub_super_secret_jwt_key_2026';
  return jwt.sign({ id }, secret, { expiresIn: '30d' });
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Please provide email and password' });
  }

  const user = await UserRepo.findOne({ email: email.toLowerCase().trim() });

  if (user && (await bcrypt.compare(password, user.password))) {
    res.json({
      _id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      department: user.department,
      title: user.title,
      avatar: user.avatar,
      token: generateToken(user._id || user.id)
    });
  } else {
    res.status(401).json({ message: 'Invalid email or password' });
  }
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password, role = 'viewer', department = 'Engineering', title = 'Team Member' } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Please provide all required fields' });
  }

  const userExists = await UserRepo.findOne({ email: email.toLowerCase().trim() });

  if (userExists) {
    return res.status(400).json({ message: 'User with this email already exists' });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = await UserRepo.create({
    name,
    email: email.toLowerCase().trim(),
    password: hashedPassword,
    role,
    department,
    title,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`
  });

  res.status(201).json({
    _id: newUser._id || newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
    department: newUser.department,
    title: newUser.title,
    avatar: newUser.avatar,
    token: generateToken(newUser._id || newUser.id)
  });
};

// @desc    Get current user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  const user = await UserRepo.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.json({
    _id: user._id || user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    title: user.title,
    avatar: user.avatar
  });
};

// @desc    Demo fast role switcher for instant role evaluation
// @route   POST /api/auth/demo-switch
// @access  Public
const demoSwitch = async (req, res) => {
  const { targetRole } = req.body; // 'admin', 'editor', 'viewer'
  const targetEmail = {
    admin: 'admin@enterprise.internal',
    editor: 'editor@enterprise.internal',
    viewer: 'viewer@enterprise.internal'
  }[targetRole] || 'viewer@enterprise.internal';

  const user = await UserRepo.findOne({ email: targetEmail });
  if (!user) {
    return res.status(404).json({ message: `Demo user for role ${targetRole} not found` });
  }

  res.json({
    _id: user._id || user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    department: user.department,
    title: user.title,
    avatar: user.avatar,
    token: generateToken(user._id || user.id)
  });
};

module.exports = {
  loginUser,
  registerUser,
  getMe,
  demoSwitch
};
