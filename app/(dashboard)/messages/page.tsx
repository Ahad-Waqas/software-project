'use client';

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/lib/contexts/auth-context';
import { useMessaging } from '@/lib/contexts/messaging-context';
import { useJobs } from '@/lib/contexts/jobs-context';
import { useReports } from '@/lib/contexts/reports-context';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Send, MessageSquare, User, Briefcase, ArrowLeft, Flag } from 'lucide-react';
import { mockUsers } from '@/lib/mock-data';

export default function MessagesPage() {
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { conversations, sendMessage, getMessages, ensureConversation } = useMessaging();
  const { getJobById } = useJobs();
  const { createReport } = useReports();
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);
  const [messageText, setMessageText] = useState('');
  const [reportReason, setReportReason] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);

  if (!user) {
    return <div>Loading...</div>;
  }

  const userConversations = useMemo(() => {
    return conversations.filter(c => c.participantIds.includes(user.id));
  }, [conversations, user.id]);

  useEffect(() => {
    const recipientId = searchParams.get('recipientId');
    const jobId = searchParams.get('jobId') ?? undefined;

    if (!recipientId || recipientId === user.id) {
      return;
    }

    const conversation = ensureConversation(user.id, recipientId, jobId);
    setSelectedConversationId(conversation.id);
  }, [ensureConversation, searchParams, user.id]);

  const selectedConversation = selectedConversationId
    ? userConversations.find(c => c.id === selectedConversationId)
    : null;

  const conversationMessages = selectedConversation
    ? getMessages(selectedConversation.id)
    : [];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedConversation) return;

    const otherParticipant = selectedConversation.participantIds.find(id => id !== user.id);
    if (otherParticipant) {
      sendMessage(user.id, otherParticipant, messageText, selectedConversation.jobId);
      setMessageText('');
    }
  };

  if (selectedConversation) {
    const otherParticipantId = selectedConversation.participantIds.find(id => id !== user.id);
    const job = selectedConversation.jobId ? getJobById(selectedConversation.jobId) : null;
    const handleReportConversation = () => {
      if (!reportReason.trim()) return;
      createReport({
        type: 'user',
        title: 'Conversation reported by user',
        description: `Conversation: ${selectedConversation.id}${selectedConversation.jobId ? ` | Job ID: ${selectedConversation.jobId}` : ''}`,
        reason: reportReason.trim(),
        severity: 'medium',
        reportedBy: user.id,
        queue: 'moderator',
      });
      setReportReason('');
      setShowReportForm(false);
    };

    return (
      <div className="space-y-4">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => {
              setSelectedConversationId(null);
              setMessageText('');
            }}
            className="p-2 hover:bg-muted rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-foreground">
              Conversation with {otherParticipantId ? (mockUsers[otherParticipantId]?.name || otherParticipantId.slice(0, 8)) : 'User'}
            </h1>
            {job && (
              <p className="text-sm text-muted-foreground">
                <Briefcase className="w-4 h-4 inline mr-1" />
                {job.title}
              </p>
            )}
          </div>
          <Button variant="outline" onClick={() => setShowReportForm(prev => !prev)}>
            <Flag className="w-4 h-4 mr-2" />
            Report
          </Button>
        </div>
        {showReportForm && (
          <Card className="p-4 border-destructive/30">
            <p className="font-semibold text-foreground mb-2">Report this conversation</p>
            <Textarea
              placeholder="Enter report reason..."
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              className="mb-3"
            />
            <div className="flex gap-2">
              <Button onClick={handleReportConversation} disabled={!reportReason.trim()}>
                Submit Report
              </Button>
              <Button variant="outline" onClick={() => setShowReportForm(false)}>
                Cancel
              </Button>
            </div>
          </Card>
        )}

        {/* Messages */}
        <Card className="p-6 h-[500px] overflow-y-auto space-y-4">
          {conversationMessages.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-3 opacity-50" />
              <p className="text-muted-foreground">No messages yet. Start the conversation!</p>
            </div>
          ) : (
            conversationMessages.map(msg => (
              <div
                key={msg.id}
                className={`flex ${msg.senderId === user.id ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    msg.senderId === user.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-foreground'
                  }`}
                >
                  <p className="break-words">{msg.content}</p>
                  <p className={`text-xs mt-1 ${
                    msg.senderId === user.id
                      ? 'text-primary-foreground/70'
                      : 'text-muted-foreground'
                  }`}>
                    {new Date(msg.createdAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))
          )}
        </Card>

        {/* Input */}
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            type="text"
            placeholder="Type a message..."
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            className="flex-1"
          />
          <Button
            type="submit"
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            disabled={!messageText.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Messages</h1>
        <p className="text-muted-foreground mt-2">Connect with freelancers and job posters</p>
      </div>

      {userConversations.length === 0 ? (
        <Card className="p-12 text-center">
          <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
          <h3 className="text-lg font-semibold text-foreground">No conversations yet</h3>
          <p className="text-muted-foreground mt-2">Start messaging by viewing a job or proposal</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {userConversations.map(conversation => {
            const otherParticipant = conversation.participantIds.find(id => id !== user.id);
            const job = conversation.jobId ? getJobById(conversation.jobId) : null;
            const lastMessage = conversation.lastMessage;

            return (
              <button
                key={conversation.id}
                onClick={() => setSelectedConversationId(conversation.id)}
                className="w-full text-left"
              >
                <Card className="p-4 hover:border-primary transition-colors cursor-pointer">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <User className="w-6 h-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="font-bold text-foreground">
                          {otherParticipant ? (mockUsers[otherParticipant]?.name || otherParticipant.slice(0, 8)) : 'Unknown User'}
                        </p>
                        {job && (
                          <span className="text-xs bg-primary/10 text-primary px-2 py-1 rounded">
                            {job.title.length > 20 ? job.title.slice(0, 20) + '...' : job.title}
                          </span>
                        )}
                      </div>
                      {lastMessage && (
                        <p className="text-sm text-muted-foreground truncate">
                          {lastMessage.content}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {lastMessage && new Date(lastMessage.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                </Card>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
