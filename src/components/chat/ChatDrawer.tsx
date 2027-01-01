import { useState, useRef, useEffect } from "react";
import { useChat } from "@/contexts/ChatContext";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  MessageCircle,
  Send,
  ArrowLeft,
  Fish,
  User,
  Anchor,
  Shield,
  Clock,
} from "lucide-react";

const roleIcons: Record<string, React.ReactNode> = {
  pecheur: <Anchor className="h-3 w-3" />,
  mareyeur: <Fish className="h-3 w-3" />,
  acheteur: <User className="h-3 w-3" />,
  expert: <Shield className="h-3 w-3" />,
};

const roleColors: Record<string, string> = {
  pecheur: "bg-primary text-primary-foreground",
  mareyeur: "bg-accent text-accent-foreground",
  acheteur: "bg-secondary text-secondary-foreground",
  expert: "bg-coral text-white",
};

function formatTime(timestamp: string) {
  const date = new Date(timestamp);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / (1000 * 60));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

  if (diffMins < 1) return "À l'instant";
  if (diffMins < 60) return `Il y a ${diffMins} min`;
  if (diffHours < 24) return `Il y a ${diffHours}h`;
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export function ChatDrawer() {
  const {
    conversations,
    activeConversation,
    messages,
    sendMessage,
    setActiveConversation,
    markAsRead,
    isChatOpen,
    setIsChatOpen,
  } = useChat();

  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  useEffect(() => {
    if (activeConversation) {
      markAsRead(activeConversation.id);
    }
  }, [activeConversation]);

  const handleSend = () => {
    if (newMessage.trim()) {
      sendMessage(newMessage);
      setNewMessage("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <Sheet open={isChatOpen} onOpenChange={setIsChatOpen}>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-lg">
        <SheetHeader className="border-b border-border p-4">
          <SheetTitle className="flex items-center gap-2">
            {activeConversation ? (
              <>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => setActiveConversation(null)}
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                  <p className="text-sm font-semibold">
                    {activeConversation.participantNames[1]}
                  </p>
                  {activeConversation.productName && (
                    <p className="text-xs text-muted-foreground">
                      {activeConversation.productName}
                    </p>
                  )}
                </div>
                <Badge
                  variant={activeConversation.status === "negotiating" ? "default" : "secondary"}
                >
                  {activeConversation.status === "negotiating" ? "Négociation" : "Actif"}
                </Badge>
              </>
            ) : (
              <>
                <MessageCircle className="h-5 w-5 text-primary" />
                Mes Conversations
              </>
            )}
          </SheetTitle>
        </SheetHeader>

        {!activeConversation ? (
          // Conversation List
          <div className="flex-1 overflow-y-auto">
            {conversations.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted">
                  <MessageCircle className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground">
                  Aucune conversation
                </h3>
                <p className="text-center text-muted-foreground">
                  Commencez une négociation depuis le marketplace pour discuter avec les vendeurs.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {conversations.map((conv) => (
                  <button
                    key={conv.id}
                    className="flex w-full items-start gap-3 p-4 text-left transition-colors hover:bg-muted/50"
                    onClick={() => setActiveConversation(conv)}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
                      <Fish className="h-6 w-6 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-foreground truncate">
                          {conv.participantNames[1]}
                        </p>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {formatTime(conv.lastMessageTime)}
                        </span>
                      </div>
                      {conv.productName && (
                        <p className="text-xs text-primary truncate">{conv.productName}</p>
                      )}
                      <p className="text-sm text-muted-foreground truncate">
                        {conv.lastMessage || "Nouvelle conversation"}
                      </p>
                    </div>
                    {conv.unreadCount > 0 && (
                      <Badge className="bg-coral text-white">
                        {conv.unreadCount}
                      </Badge>
                    )}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          // Messages View
          <>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => {
                const isMe = msg.senderId === "user-1";
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                        isMe
                          ? "bg-primary text-primary-foreground rounded-br-md"
                          : "bg-muted text-foreground rounded-bl-md"
                      }`}
                    >
                      {!isMe && (
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${roleColors[msg.senderRole]}`}
                          >
                            {roleIcons[msg.senderRole]}
                            {msg.senderRole.charAt(0).toUpperCase() + msg.senderRole.slice(1)}
                          </span>
                        </div>
                      )}
                      <p className="text-sm">{msg.content}</p>
                      <p
                        className={`text-xs mt-1 ${
                          isMe ? "text-primary-foreground/70" : "text-muted-foreground"
                        }`}
                      >
                        {formatTime(msg.timestamp)}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Actions */}
            <div className="border-t border-border p-2">
              <div className="flex gap-2 overflow-x-auto pb-2">
                {[
                  "Quel est votre meilleur prix ?",
                  "Livraison possible ?",
                  "Je suis intéressé",
                  "Merci !",
                ].map((quick) => (
                  <Button
                    key={quick}
                    variant="outline"
                    size="sm"
                    className="whitespace-nowrap text-xs"
                    onClick={() => {
                      sendMessage(quick);
                    }}
                  >
                    {quick}
                  </Button>
                ))}
              </div>
            </div>

            {/* Message Input */}
            <div className="border-t border-border p-4">
              <div className="flex gap-2">
                <Input
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={handleKeyPress}
                  placeholder="Votre message..."
                  className="flex-1"
                />
                <Button size="icon" onClick={handleSend} disabled={!newMessage.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
