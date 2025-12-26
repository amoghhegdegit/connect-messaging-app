import React, { useEffect, useRef, useState } from 'react';
import { useChatStore, Message } from '../../store/useChatStore';
import MessageInput from './MessageInput';
import CallInterface from './CallInterface';
import { Phone, Video, MoreVertical, Paperclip } from 'lucide-react';

export default function ChatWindow() {
  const { activeContactId, contacts, messages, addMessage } = useChatStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isInCall, setIsInCall] = useState(false);
  const [isVideoCall, setIsVideoCall] = useState(false);

  const activeContact = contacts.find((c) => c.id === activeContactId);
  const currentMessages = activeContactId ? messages[activeContactId] || [] : [];

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, activeContactId]);

  const handleSendMessage = (text: string) => {
    if (activeContactId) {
      const newMessage: Message = {
        id: Date.now().toString(),
        sender_id: 'me',
        content: text,
        sent_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        is_me: true,
      };
      addMessage(activeContactId, newMessage);
      
      // Simulate reply
      setTimeout(() => {
        const reply: Message = {
          id: (Date.now() + 1).toString(),
          sender_id: activeContactId,
          content: `Echo: ${text}`,
          sent_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          is_me: false,
        };
        addMessage(activeContactId, reply);
      }, 1000);
    }
  };

  const handleSendFile = (file: File) => {
    if (activeContactId) {
        const newMessage: Message = {
            id: Date.now().toString(),
            sender_id: 'me',
            content: `Sent file: ${file.name}`,
            sent_at: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            is_me: true,
            type: 'file',
            file_name: file.name,
            file_url: URL.createObjectURL(file)
        };
        addMessage(activeContactId, newMessage);
    }
  };

  const startCall = (video: boolean) => {
    setIsVideoCall(video);
    setIsInCall(true);
  };

  if (!activeContact) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100 border-l border-gray-200">
        <div className="text-center">
          <div className="w-64 h-64 bg-gray-200 rounded-full mx-auto mb-6 flex items-center justify-center">
            <span className="text-6xl text-gray-400">👋</span>
          </div>
          <h2 className="text-2xl font-light text-gray-600 mb-2">Welcome to Connect</h2>
          <p className="text-gray-500">Select a chat to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#efeae2] relative">
      {isInCall && (
        <CallInterface
          contactName={activeContact.name}
          contactAvatar={activeContact.avatar}
          isVideo={isVideoCall}
          onEndCall={() => setIsInCall(false)}
        />
      )}
      {/* Header */}
      <div className="p-3 bg-gray-50 border-b flex justify-between items-center shadow-sm z-10">
        <div className="flex items-center cursor-pointer">
          <div className="w-10 h-10 rounded-full bg-gray-300 mr-3 overflow-hidden">
             {activeContact.avatar ? (
                 <img src={activeContact.avatar} alt={activeContact.name} className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-gray-500 font-semibold">
                   {activeContact.name[0]}
                 </div>
               )}
          </div>
          <div>
            <h3 className="font-semibold text-gray-800">{activeContact.name}</h3>
            <span className="text-xs text-gray-500">last seen {activeContact.time}</span>
          </div>
        </div>
        <div className="flex space-x-4 text-gray-600">
          <Video className="w-6 h-6 cursor-pointer hover:text-gray-800" onClick={() => startCall(true)} />
          <Phone className="w-6 h-6 cursor-pointer hover:text-gray-800" onClick={() => startCall(false)} />
          <div className="w-px h-6 bg-gray-300 mx-2"></div>
          <SearchIcon />
          <MoreVertical className="w-6 h-6 cursor-pointer hover:text-gray-800" />
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {currentMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.is_me ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[70%] rounded-lg p-2 px-3 shadow-sm relative ${
                msg.is_me ? 'bg-[#d9fdd3] rounded-tr-none' : 'bg-white rounded-tl-none'
              }`}
            >
              <p className="text-gray-800 text-sm leading-relaxed">{msg.content}</p>
              <span className="text-[10px] text-gray-500 block text-right mt-1">
                {msg.sent_at}
              </span>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <MessageInput onSend={handleSendMessage} onSendFile={handleSendFile} />
    </div>
  );
}

function SearchIcon() {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-search w-6 h-6 cursor-pointer hover:text-gray-800"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
    )
}
