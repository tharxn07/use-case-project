import React, { createContext, useContext, useState, useEffect } from 'react';

const KnowledgeContext = createContext(null);

export const KnowledgeProvider = ({ children }) => {
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isAiAssistantOpen, setIsAiAssistantOpen] = useState(false);
  
  // Bookmarks saved in local storage
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      const saved = localStorage.getItem('ekh_bookmarks');
      return saved ? JSON.parse(saved) : ['doc-001', 'doc-004'];
    } catch {
      return ['doc-001', 'doc-004'];
    }
  });

  // Recently viewed documents
  const [recentlyViewed, setRecentlyViewed] = useState(() => {
    try {
      const saved = localStorage.getItem('ekh_recent');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Global Ctrl+K / Cmd+K listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setIsCommandPaletteOpen(prev => !prev);
      }
      if (e.key === 'Escape' && isCommandPaletteOpen) {
        setIsCommandPaletteOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen]);

  const toggleBookmark = (docId, docTitle = '') => {
    setBookmarks(prev => {
      const existingIdx = prev.findIndex(b => (typeof b === 'string' ? b === docId : (b.id === docId || b._id === docId)));
      let updated;
      if (existingIdx >= 0) {
        updated = prev.filter((_, i) => i !== existingIdx);
      } else {
        updated = [...prev, { id: docId, title: docTitle || docId }];
      }
      localStorage.setItem('ekh_bookmarks', JSON.stringify(updated));
      return updated;
    });
  };

  const isBookmarked = (docId) => {
    return bookmarks.some(b => (typeof b === 'string' ? b === docId : (b.id === docId || b._id === docId)));
  };

  const recordView = (doc) => {
    if (!doc) return;
    setRecentlyViewed(prev => {
      const filtered = prev.filter(d => (d._id || d.id) !== (doc._id || doc.id));
      const updated = [{
        id: doc._id || doc.id,
        title: doc.title,
        type: doc.type,
        category: doc.category,
        classification: doc.classification,
        viewedAt: new Date()
      }, ...filtered].slice(0, 8);
      localStorage.setItem('ekh_recent', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <KnowledgeContext.Provider value={{
      isCommandPaletteOpen,
      setIsCommandPaletteOpen,
      openCommandPalette: () => setIsCommandPaletteOpen(true),
      closeCommandPalette: () => setIsCommandPaletteOpen(false),
      isAiAssistantOpen,
      setIsAiAssistantOpen,
      toggleAiAssistant: () => setIsAiAssistantOpen(prev => !prev),
      bookmarks,
      toggleBookmark,
      isBookmarked,
      recentlyViewed,
      recordView
    }}>
      {children}
    </KnowledgeContext.Provider>
  );
};

export const useKnowledge = () => useContext(KnowledgeContext);
