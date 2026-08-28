const mongoose = require('mongoose');
const { localStore, isMongoConnected } = require('../config/db');

const faqSchema = new mongoose.Schema({
  question: { type: String, required: true },
  answer: { type: String, required: true },
  category: { type: String, default: 'General' },
  tags: [{ type: String }],
  helpfulCount: { type: Number, default: 0 },
  notHelpfulCount: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const FAQModel = mongoose.models.FAQ || mongoose.model('FAQ', faqSchema);

class FAQRepo {
  static async find(query = {}) {
    if (isMongoConnected()) {
      return await FAQModel.find(query);
    }
    const faqs = localStore.getCollection('faqs');
    return faqs.filter(f => {
      if (query.category && f.category !== query.category) return false;
      return true;
    });
  }

  static async findById(id) {
    if (isMongoConnected()) {
      return await FAQModel.findById(id);
    }
    const faqs = localStore.getCollection('faqs');
    return faqs.find(f => f._id === id || f.id === id) || null;
  }

  static async create(faqData) {
    if (isMongoConnected()) {
      return await FAQModel.create(faqData);
    }
    const faqs = localStore.getCollection('faqs');
    const newFaq = {
      _id: faqData._id || 'faq-' + Date.now(),
      helpfulCount: 0,
      notHelpfulCount: 0,
      createdAt: new Date(),
      ...faqData
    };
    faqs.unshift(newFaq);
    localStore.save();
    return newFaq;
  }

  static async vote(id, type) {
    if (isMongoConnected()) {
      const inc = type === 'helpful' ? { helpfulCount: 1 } : { notHelpfulCount: 1 };
      return await FAQModel.findByIdAndUpdate(id, { $inc: inc }, { new: true });
    }
    const faqs = localStore.getCollection('faqs');
    const faq = faqs.find(f => f._id === id || f.id === id);
    if (faq) {
      if (type === 'helpful') {
        faq.helpfulCount = (faq.helpfulCount || 0) + 1;
      } else {
        faq.notHelpfulCount = (faq.notHelpfulCount || 0) + 1;
      }
      localStore.save();
    }
    return faq;
  }

  static async findByIdAndDelete(id) {
    if (isMongoConnected()) {
      return await FAQModel.findByIdAndDelete(id);
    }
    const faqs = localStore.getCollection('faqs');
    const index = faqs.findIndex(f => f._id === id || f.id === id);
    if (index === -1) return null;
    const deleted = faqs.splice(index, 1);
    localStore.save();
    return deleted[0];
  }
}

module.exports = { FAQModel, FAQRepo };
