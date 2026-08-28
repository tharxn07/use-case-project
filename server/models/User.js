const mongoose = require('mongoose');
const { localStore, isMongoConnected } = require('../config/db');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'editor', 'viewer'], default: 'viewer' },
  department: { type: String, default: 'General' },
  title: { type: String, default: 'Team Member' },
  avatar: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.models.User || mongoose.model('User', userSchema);

class UserRepo {
  static async findOne(query) {
    if (isMongoConnected()) {
      return await UserModel.findOne(query);
    }
    const users = localStore.getCollection('users');
    return users.find(u => {
      for (let key in query) {
        if (u[key] !== query[key]) return false;
      }
      return true;
    }) || null;
  }

  static async findById(id) {
    if (isMongoConnected()) {
      return await UserModel.findById(id);
    }
    const users = localStore.getCollection('users');
    return users.find(u => u._id === id || u.id === id) || null;
  }

  static async find(query = {}) {
    if (isMongoConnected()) {
      return await UserModel.find(query);
    }
    const users = localStore.getCollection('users');
    return users.filter(u => {
      for (let key in query) {
        if (u[key] !== query[key]) return false;
      }
      return true;
    });
  }

  static async create(userData) {
    if (isMongoConnected()) {
      return await UserModel.create(userData);
    }
    const users = localStore.getCollection('users');
    const newUser = {
      _id: userData._id || 'user-' + Date.now(),
      createdAt: new Date(),
      ...userData
    };
    users.push(newUser);
    localStore.save();
    return newUser;
  }

  static async findByIdAndUpdate(id, updateData) {
    if (isMongoConnected()) {
      return await UserModel.findByIdAndUpdate(id, updateData, { new: true });
    }
    const users = localStore.getCollection('users');
    const index = users.findIndex(u => u._id === id || u.id === id);
    if (index === -1) return null;
    users[index] = { ...users[index], ...updateData, updatedAt: new Date() };
    localStore.save();
    return users[index];
  }

  static async findByIdAndDelete(id) {
    if (isMongoConnected()) {
      return await UserModel.findByIdAndDelete(id);
    }
    const users = localStore.getCollection('users');
    const index = users.findIndex(u => u._id === id || u.id === id);
    if (index === -1) return null;
    const deleted = users.splice(index, 1);
    localStore.save();
    return deleted[0];
  }
}

module.exports = { UserModel, UserRepo };
