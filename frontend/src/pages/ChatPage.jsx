import React, { useState } from 'react';
import Sidebar from '../components/chat/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';
import { useChat } from '../context/ChatContext';
import CallScreen from '../components/call/CallScreen';
import { CallProvider } from '../context/CallContext';

const ChatPage = () => {
  const { activeChat } = useChat();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(true);

  return (
    <CallProvider>
      <div className="app-layout">
        <div className={`sidebar ${!mobileSidebarOpen ? 'mobile-hidden' : ''}`}>
          <Sidebar onChatSelect={() => setMobileSidebarOpen(false)} />
        </div>
        <div className="main-content">
          {activeChat ? (
            <ChatWindow onBack={() => setMobileSidebarOpen(true)} />
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">💬</div>
              <h3>Welcome to MSG APP</h3>
              <p>Select a conversation to start chatting, or search for someone new to communicate with.</p>
            </div>
          )}
        </div>
      </div>
      <CallScreen />
    </CallProvider>
  );
};

export default ChatPage;
