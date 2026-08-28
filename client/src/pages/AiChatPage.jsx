import React from 'react';
import { AiChatAssistant } from '../components/ai/AiChatAssistant';

export const AiChatPage = () => {
  return (
    <div className="max-w-7xl mx-auto py-2">
      <AiChatAssistant isStandalone={true} />
    </div>
  );
};
