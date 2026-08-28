const fs = require('fs');
const path = require('path');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');

class FileParserService {
  /**
   * Extract plain text content from uploaded file
   */
  static async extractText(filePath, originalFilename) {
    const ext = path.extname(originalFilename || filePath).toLowerCase();
    
    try {
      if (ext === '.pdf') {
        const dataBuffer = fs.readFileSync(filePath);
        const data = await pdfParse(dataBuffer);
        return data.text || '';
      } else if (ext === '.docx' || ext === '.doc') {
        const result = await mammoth.extractRawText({ path: filePath });
        return result.value || '';
      } else if (ext === '.json') {
        const raw = fs.readFileSync(filePath, 'utf-8');
        try {
          const parsed = JSON.parse(raw);
          return typeof parsed === 'object' ? JSON.stringify(parsed, null, 2) : raw;
        } catch {
          return raw;
        }
      } else {
        // Plain text, Markdown, YAML, etc.
        return fs.readFileSync(filePath, 'utf-8');
      }
    } catch (error) {
      console.error(`Error extracting text from ${originalFilename}:`, error);
      throw new Error(`Failed to extract text from file: ${error.message}`);
    }
  }

  /**
   * Split document text into semantic chunks for vector indexing and citation matching
   */
  static chunkText(text, chunkSize = 500, overlap = 100) {
    if (!text) return [];
    
    // Split by paragraphs or double newlines first
    const paragraphs = text.split(/\n\s*\n/).map(p => p.trim()).filter(Boolean);
    const chunks = [];
    let currentChunk = '';

    for (const para of paragraphs) {
      if ((currentChunk + '\n\n' + para).length <= chunkSize) {
        currentChunk = currentChunk ? currentChunk + '\n\n' + para : para;
      } else {
        if (currentChunk) {
          chunks.push(currentChunk);
        }
        // If single paragraph is longer than chunkSize, split by words
        if (para.length > chunkSize) {
          const words = para.split(/\s+/);
          let subChunk = '';
          for (const word of words) {
            if ((subChunk + ' ' + word).length <= chunkSize) {
              subChunk = subChunk ? subChunk + ' ' + word : word;
            } else {
              if (subChunk) chunks.push(subChunk);
              subChunk = word;
            }
          }
          if (subChunk) chunks.push(subChunk);
          currentChunk = '';
        } else {
          currentChunk = para;
        }
      }
    }

    if (currentChunk) {
      chunks.push(currentChunk);
    }

    return chunks;
  }

  /**
   * Extract basic keywords/tags from text
   */
  static extractSuggestedTags(text, title = '') {
    const stopWords = new Set([
      'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'are', 'not', 'can', 'will',
      'your', 'all', 'any', 'each', 'were', 'been', 'which', 'their', 'about', 'would', 'there',
      'into', 'more', 'other', 'some', 'than', 'them', 'these', 'they', 'then', 'also', 'such'
    ]);

    const combined = `${title} ${text}`.toLowerCase();
    const words = combined.match(/[a-zA-Z0-9_-]{3,25}/g) || [];
    const freq = {};

    for (const w of words) {
      if (!stopWords.has(w) && isNaN(w)) {
        freq[w] = (freq[w] || 0) + 1;
      }
    }

    const sorted = Object.entries(freq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([word]) => word.charAt(0).toUpperCase() + word.slice(1));

    return sorted;
  }
}

module.exports = FileParserService;
