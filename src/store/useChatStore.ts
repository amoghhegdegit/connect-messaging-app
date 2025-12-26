import { create } from 'zustand';

export interface Message {
  id: string;
  sender_id: string;
  content: string;
  sent_at: string;
  is_me: boolean;
  type?: 'text' | 'image' | 'file';
  file_url?: string;
  file_name?: string;
}

interface Contact {
  id: string;
  name: string;
  avatar?: string;
  lastMessage?: string;
  time?: string;
  unread?: number;
}

interface ChatState {
  contacts: Contact[];
  activeContactId: string | null;
  messages: Record<string, Message[]>; // contactId -> messages
  setActiveContact: (id: string) => void;
  addMessage: (contactId: string, message: Message) => void;
  setContacts: (contacts: Contact[]) => void;
}

export const useChatStore = create<ChatState>((set) => ({
  contacts: [
    { id: '1', name: 'Alice', lastMessage: 'Hey there!', time: '10:00 AM', unread: 2 },
    { id: '2', name: 'Bob', lastMessage: 'Can you send the file?', time: 'Yesterday', unread: 0 },
  ], // Dummy data
  activeContactId: null,
  messages: {},
  setActiveContact: (id) => set({ activeContactId: id }),
  addMessage: (contactId, message) => set((state) => {
    const contactMessages = state.messages[contactId] || [];
    return {
      messages: {
        ...state.messages,
        [contactId]: [...contactMessages, message],
      }
    };
  }),
  setContacts: (contacts) => set({ contacts }),
}));
