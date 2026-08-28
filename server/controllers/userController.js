const { UserRepo } = require('../models/User');

// @desc    Get all users
// @route   GET /api/users
// @access  Private (Admin only)
const getUsers = async (req, res) => {
  try {
    const users = await UserRepo.find();
    // Exclude hashed passwords from output
    const safeUsers = users.map(u => ({
      _id: u._id || u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      department: u.department,
      title: u.title,
      avatar: u.avatar,
      createdAt: u.createdAt
    }));
    res.json(safeUsers);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user role & department
// @route   PUT /api/users/:id/role
// @access  Private (Admin only)
const updateUserRole = async (req, res) => {
  try {
    const { role, department, title } = req.body;

    if (role && !['admin', 'editor', 'viewer'].includes(role)) {
      return res.status(400).json({ message: 'Invalid role. Must be admin, editor, or viewer' });
    }

    const updated = await UserRepo.findByIdAndUpdate(req.params.id, {
      ...(role && { role }),
      ...(department && { department }),
      ...(title && { title })
    });

    if (!updated) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      _id: updated._id || updated.id,
      name: updated.name,
      email: updated.email,
      role: updated.role,
      department: updated.department,
      title: updated.title
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getUsers,
  updateUserRole
};
