import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { useAuth } from './context/AuthContext';
import AuthPage from './components/Auth/AuthPage';
import Sidebar from './components/Sidebar/Sidebar';
import ChatHeader from './components/ChatHeader/ChatHeader';
import MessageList from './components/MessageList/MessageList';
import ChatInput from './components/ChatInput/ChatInput';
import './App.css';

const API_BASE_URL = 'https://chatgpt-clone-backend-rvih.onrender.com/api';

function App() {
  const { user, loading, logout, isGuest } = useAuth();

  const [conversations, setConversations]       = useState([]);
  const [isLoading, setIsLoading]               = useState(false);
  const [sessions, setSessions]                 = useState([]);
  const [activeSessionId, setActiveSessionId]   = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(
    typeof window !== 'undefined' && window.innerWidth <= 768
  );
  const [latestAssistantId, setLatestAssistantId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load sessions whenever a user signs in
  useEffect(() => {
    if (user) {
      loadSessions(true);  // auto-open most recent chat on login
    } else {
      // Clear state on logout
      setSessions([]);
      setActiveSessionId(null);
      setConversations([]);
    }
  }, [user]);

  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  // ── Sessions ──────────────────────────────────────────────

  const loadSessions = async (autoSelectLatest = false) => {
    try {
      const res = await axios.get(`${API_BASE_URL}/sessions`);
      if (res.data.success) {
        const data = res.data.data;
        setSessions(data);
        // On login, auto-open the most recent session
        if (autoSelectLatest && data.length > 0) {
          const latest = data[0];
          setActiveSessionId(latest.id);
          const msgs = await axios.get(`${API_BASE_URL}/sessions/${latest.id}/messages`);
          if (msgs.data.success) setConversations(msgs.data.data);
        }
      }
    } catch (err) {
      console.error('Error loading sessions:', err);
    }
  };

  const handleNewChat = () => {
    setActiveSessionId(null);
    setConversations([]);
    if (window.innerWidth <= 768) setSidebarCollapsed(true);
  };

  const handleSelectSession = async id => {
    if (id === activeSessionId) return;
    setActiveSessionId(id);
    setConversations([]);
    // Close sidebar on mobile after selecting a chat
    if (window.innerWidth <= 768) setSidebarCollapsed(true);
    try {
      const res = await axios.get(`${API_BASE_URL}/sessions/${id}/messages`);
      if (res.data.success) setConversations(res.data.data);
    } catch (err) {
      console.error('Error loading session messages:', err);
    }
  };

  const handleDeleteSession = async id => {
    try {
      await axios.delete(`${API_BASE_URL}/sessions/${id}`);
      setSessions(prev => prev.filter(s => s.id !== id));
      if (activeSessionId === id) {
        setActiveSessionId(null);
        setConversations([]);
      }
    } catch (err) {
      console.error('Error deleting session:', err);
    }
  };

  const handleRenameSession = async (id, title) => {
    try {
      await axios.patch(`${API_BASE_URL}/sessions/${id}`, { title });
      setSessions(prev =>
        prev.map(s => (s.id === id ? { ...s, title } : s))
      );
    } catch (err) {
      console.error('Error renaming session:', err);
    }
  };

  // ── Messages ──────────────────────────────────────────────

  const handleSendMessage = async question => {
    // If no session is active, the backend will auto-create one
    let sessionId = activeSessionId;

    // Optimistically add user message
    const tempUserMessage = {
      id: Date.now(),
      role: 'user',
      content: question,
    };
    setConversations(prev => [...prev, tempUserMessage]);
    setIsLoading(true);

    try {
      const response = await axios.post(`${API_BASE_URL}/chat/conversations`, {
        question,
        sessionId,
      });
      if (response.data.success) {
        const { userConversation, assistantConversation, sessionId: returnedSessionId } = response.data.data;

        // If a new session was auto-created on the backend, adopt its id
        if (!sessionId && returnedSessionId) {
          setActiveSessionId(returnedSessionId);
        }

        setConversations(prev => {
          const filtered = prev.filter(msg => msg.id !== tempUserMessage.id);
          return [...filtered, userConversation, assistantConversation];
        });
        setLatestAssistantId(assistantConversation.id);

        // Refresh session list so new title / timestamp appears in sidebar
        loadSessions(false);
      }
    } catch (error) {
      console.error('Error posting conversation:', error);
      const errorMessage =
        error.response?.data?.message ||
        'There was an error generating a response.';
      const errorConversation = {
        id: Date.now() + 1,
        role: 'assistant',
        content: errorMessage,
      };
      setConversations(prev => [...prev, errorConversation]);
    } finally {
      setIsLoading(false);
    }
  };

  // ── Render ────────────────────────────────────────────────

  // Show a blank screen while verifying the stored token
  if (loading) return null;

  // Show auth page when not logged in and not a guest
  if (!user && !isGuest) return <AuthPage />;

  return (
    <div className='app'>
      <Sidebar
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onDeleteSession={handleDeleteSession}
        onRenameSession={handleRenameSession}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(c => !c)}
        user={user}
        onLogout={logout}
        isGuest={isGuest}
      />

      <main className='chat'>
        <ChatHeader user={user} onLogout={logout} onOpenSidebar={() => setSidebarCollapsed(false)} />

        <MessageList
          conversations={conversations}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
          latestAssistantId={latestAssistantId}
        />

        <ChatInput
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
}

export default App;
