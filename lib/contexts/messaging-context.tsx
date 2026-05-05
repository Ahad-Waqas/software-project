'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';

export interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  jobId?: string;
  content: string;
  createdAt: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participantIds: [string, string];
  jobId?: string;
  lastMessage?: Message;
  createdAt: string;
}

interface MessagingContextType {
  conversations: Conversation[];
  messages: Message[];
  sendMessage: (senderId: string, recipientId: string, content: string, jobId?: string) => void;
  ensureConversation: (userId1: string, userId2: string, jobId?: string) => Conversation;
  getConversation: (userId1: string, userId2: string) => Conversation | undefined;
  getMessages: (conversationId: string) => Message[];
  markAsRead: (messageId: string) => void;
  getUnreadCount: (userId: string) => number;
}

const MessagingContext = createContext<MessagingContextType | undefined>(undefined);

export function MessagingProvider({ children }: { children: React.ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);

  // Load from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('conversations');
    const storedMessages = localStorage.getItem('messages');
    if (stored) {
      try {
        setConversations(JSON.parse(stored));
      } catch (error) {
        console.log('[v0] Failed to parse conversations');
      }
    }
    if (storedMessages) {
      try {
        setMessages(JSON.parse(storedMessages));
      } catch (error) {
        console.log('[v0] Failed to parse messages');
      }
    }
  }, []);

  const ensureConversation = useCallback((userId1: string, userId2: string, jobId?: string) => {
    const conversationId = [userId1, userId2].sort().join('-');
    const existing = conversations.find(c => c.id === conversationId);

    if (existing) {
      return existing;
    }

    const newConversation: Conversation = {
      id: conversationId,
      participantIds: [userId1, userId2] as [string, string],
      jobId,
      createdAt: new Date().toISOString(),
    };

    setConversations(prev => {
      const alreadyExists = prev.find(c => c.id === conversationId);
      if (alreadyExists) {
        return prev;
      }

      const updated = [...prev, newConversation];
      localStorage.setItem('conversations', JSON.stringify(updated));
      return updated;
    });

    return newConversation;
  }, [conversations]);

  const sendMessage = useCallback((senderId: string, recipientId: string, content: string, jobId?: string) => {
    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      senderId,
      recipientId,
      jobId,
      content,
      createdAt: new Date().toISOString(),
      read: false,
    };

    setMessages(prev => {
      const updated = [...prev, newMessage];
      localStorage.setItem('messages', JSON.stringify(updated));
      return updated;
    });

    // Update or create conversation
    setConversations(prev => {
      const conversationId = [newMessage.senderId, newMessage.recipientId].sort().join('-');
      const existing = prev.find(c => c.id === conversationId);

      let updated;
      if (existing) {
        updated = prev.map(c =>
          c.id === conversationId
            ? { ...c, lastMessage: newMessage }
            : c
        );
      } else {
        updated = [
          ...prev,
          {
            id: conversationId,
            participantIds: [newMessage.senderId, newMessage.recipientId] as [string, string],
            jobId,
            lastMessage: newMessage,
            createdAt: new Date().toISOString(),
          },
        ];
      }

      localStorage.setItem('conversations', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getConversation = useCallback((userId1: string, userId2: string) => {
    const conversationId = [userId1, userId2].sort().join('-');
    return conversations.find(c => c.id === conversationId);
  }, [conversations]);

  const getMessages = useCallback((conversationId: string) => {
    return messages.filter(m => {
      const [user1, user2] = conversationId.split('-');
      return (m.senderId === user1 && m.recipientId === user2) ||
             (m.senderId === user2 && m.recipientId === user1);
    });
  }, [messages]);

  const markAsRead = useCallback((messageId: string) => {
    setMessages(prev => {
      const updated = prev.map(m =>
        m.id === messageId ? { ...m, read: true } : m
      );
      localStorage.setItem('messages', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getUnreadCount = useCallback((userId: string) => {
    return messages.filter(m => m.recipientId === userId && !m.read).length;
  }, [messages]);

  const value: MessagingContextType = {
    conversations,
    messages,
    sendMessage,
    ensureConversation,
    getConversation,
    getMessages,
    markAsRead,
    getUnreadCount,
  };

  return (
    <MessagingContext.Provider value={value}>
      {children}
    </MessagingContext.Provider>
  );
}

export function useMessaging() {
  const context = useContext(MessagingContext);
  if (context === undefined) {
    throw new Error('useMessaging must be used within MessagingProvider');
  }
  return context;
}
