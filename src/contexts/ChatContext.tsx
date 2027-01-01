import { createContext, useContext, useState, useEffect, ReactNode } from "react";

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: "pecheur" | "mareyeur" | "acheteur" | "expert";
  content: string;
  timestamp: string;
  read: boolean;
}

export interface Conversation {
  id: string;
  participantIds: string[];
  participantNames: string[];
  productId?: string;
  productName?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  status: "active" | "negotiating" | "closed";
}

interface ChatContextType {
  conversations: Conversation[];
  activeConversation: Conversation | null;
  messages: Message[];
  sendMessage: (content: string) => void;
  setActiveConversation: (conversation: Conversation | null) => void;
  startConversation: (productId: string, productName: string, sellerId: string, sellerName: string) => void;
  markAsRead: (conversationId: string) => void;
  getTotalUnread: () => number;
  isChatOpen: boolean;
  setIsChatOpen: (open: boolean) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

// Mock current user
const currentUser = {
  id: "user-1",
  name: "Mamadou Diallo",
  role: "acheteur" as const,
};

// Mock conversations
const mockConversations: Conversation[] = [
  {
    id: "conv-1",
    participantIds: ["user-1", "seller-1"],
    participantNames: ["Mamadou Diallo", "Ibrahima Sow"],
    productId: "fish-1",
    productName: "Thon Jaune Premium",
    lastMessage: "Je peux faire 4500 FCFA/kg pour une commande de 50kg",
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
    unreadCount: 2,
    status: "negotiating",
  },
  {
    id: "conv-2",
    participantIds: ["user-1", "seller-2"],
    participantNames: ["Mamadou Diallo", "Ousmane Fall"],
    productId: "fish-2",
    productName: "Mérou Frais",
    lastMessage: "D'accord, je prépare votre commande",
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    unreadCount: 0,
    status: "active",
  },
  {
    id: "conv-3",
    participantIds: ["user-1", "seller-3"],
    participantNames: ["Mamadou Diallo", "Fatou Ndiaye"],
    productName: "Crevettes Royales",
    lastMessage: "Livraison possible demain matin",
    lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    unreadCount: 1,
    status: "negotiating",
  },
];

// Mock messages
const mockMessages: Record<string, Message[]> = {
  "conv-1": [
    {
      id: "msg-1",
      senderId: "seller-1",
      senderName: "Ibrahima Sow",
      senderRole: "pecheur",
      content: "Bonjour ! Je viens d'arriver avec du Thon Jaune frais, pêché ce matin à Dakar.",
      timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      read: true,
    },
    {
      id: "msg-2",
      senderId: "user-1",
      senderName: "Mamadou Diallo",
      senderRole: "acheteur",
      content: "Excellent ! Quel est votre meilleur prix pour 50kg ?",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      read: true,
    },
    {
      id: "msg-3",
      senderId: "seller-1",
      senderName: "Ibrahima Sow",
      senderRole: "pecheur",
      content: "Pour cette quantité, je propose 5000 FCFA/kg. Qualité premium garantie.",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      read: true,
    },
    {
      id: "msg-4",
      senderId: "user-1",
      senderName: "Mamadou Diallo",
      senderRole: "acheteur",
      content: "C'est un peu au-dessus de mon budget. Pouvez-vous faire 4200 FCFA/kg ?",
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      read: true,
    },
    {
      id: "msg-5",
      senderId: "seller-1",
      senderName: "Ibrahima Sow",
      senderRole: "pecheur",
      content: "Je peux faire 4500 FCFA/kg pour une commande de 50kg",
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      read: false,
    },
  ],
  "conv-2": [
    {
      id: "msg-6",
      senderId: "seller-2",
      senderName: "Ousmane Fall",
      senderRole: "mareyeur",
      content: "Le Mérou est arrivé frais de Saint-Louis !",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      read: true,
    },
    {
      id: "msg-7",
      senderId: "user-1",
      senderName: "Mamadou Diallo",
      senderRole: "acheteur",
      content: "Parfait, je prends 20kg à 7500 FCFA/kg",
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      read: true,
    },
    {
      id: "msg-8",
      senderId: "seller-2",
      senderName: "Ousmane Fall",
      senderRole: "mareyeur",
      content: "D'accord, je prépare votre commande",
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      read: true,
    },
  ],
  "conv-3": [
    {
      id: "msg-9",
      senderId: "seller-3",
      senderName: "Fatou Ndiaye",
      senderRole: "mareyeur",
      content: "Crevettes royales disponibles, 15000 FCFA/kg",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
      read: true,
    },
    {
      id: "msg-10",
      senderId: "user-1",
      senderName: "Mamadou Diallo",
      senderRole: "acheteur",
      content: "Intéressé par 10kg, livraison possible ?",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2.5).toISOString(),
      read: true,
    },
    {
      id: "msg-11",
      senderId: "seller-3",
      senderName: "Fatou Ndiaye",
      senderRole: "mareyeur",
      content: "Livraison possible demain matin",
      timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
      read: false,
    },
  ],
};

export function ChatProvider({ children }: { children: ReactNode }) {
  const [conversations, setConversations] = useState<Conversation[]>(() => {
    const saved = localStorage.getItem("chat_conversations");
    return saved ? JSON.parse(saved) : mockConversations;
  });

  const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem("chat_conversations", JSON.stringify(conversations));
  }, [conversations]);

  useEffect(() => {
    if (activeConversation) {
      const saved = localStorage.getItem(`chat_messages_${activeConversation.id}`);
      setMessages(saved ? JSON.parse(saved) : mockMessages[activeConversation.id] || []);
    }
  }, [activeConversation]);

  const sendMessage = (content: string) => {
    if (!activeConversation || !content.trim()) return;

    const newMessage: Message = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.name,
      senderRole: currentUser.role,
      content: content.trim(),
      timestamp: new Date().toISOString(),
      read: true,
    };

    const updatedMessages = [...messages, newMessage];
    setMessages(updatedMessages);
    localStorage.setItem(`chat_messages_${activeConversation.id}`, JSON.stringify(updatedMessages));

    // Update conversation
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === activeConversation.id
          ? {
              ...conv,
              lastMessage: content.trim(),
              lastMessageTime: newMessage.timestamp,
            }
          : conv
      )
    );
  };

  const startConversation = (productId: string, productName: string, sellerId: string, sellerName: string) => {
    const existing = conversations.find(
      (c) => c.productId === productId && c.participantIds.includes(sellerId)
    );

    if (existing) {
      setActiveConversation(existing);
    } else {
      const newConv: Conversation = {
        id: `conv-${Date.now()}`,
        participantIds: [currentUser.id, sellerId],
        participantNames: [currentUser.name, sellerName],
        productId,
        productName,
        lastMessage: "",
        lastMessageTime: new Date().toISOString(),
        unreadCount: 0,
        status: "active",
      };
      setConversations((prev) => [newConv, ...prev]);
      setActiveConversation(newConv);
    }
    setIsChatOpen(true);
  };

  const markAsRead = (conversationId: string) => {
    setConversations((prev) =>
      prev.map((conv) =>
        conv.id === conversationId ? { ...conv, unreadCount: 0 } : conv
      )
    );
  };

  const getTotalUnread = () => {
    return conversations.reduce((total, conv) => total + conv.unreadCount, 0);
  };

  return (
    <ChatContext.Provider
      value={{
        conversations,
        activeConversation,
        messages,
        sendMessage,
        setActiveConversation,
        startConversation,
        markAsRead,
        getTotalUnread,
        isChatOpen,
        setIsChatOpen,
      }}
    >
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const context = useContext(ChatContext);
  if (!context) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
}
