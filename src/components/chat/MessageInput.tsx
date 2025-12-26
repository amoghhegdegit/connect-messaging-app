import React, { useState, useRef } from 'react';
import { Paperclip, Send, Mic, Smile } from 'lucide-react';

interface MessageInputProps {
  onSend: (text: string) => void;
  onSendFile?: (file: File) => void;
}

export default function MessageInput({ onSend, onSendFile }: MessageInputProps) {
  const [text, setText] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSend = () => {
    if (text.trim()) {
      onSend(text);
      setText('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && onSendFile) {
        onSendFile(e.target.files[0]);
    }
    // Reset input so same file can be selected again
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  return (
    <div className="bg-gray-50 p-3 flex items-center border-t">
      <input 
        type="file" 
        ref={fileInputRef} 
        className="hidden" 
        onChange={handleFileChange} 
      />
      <button className="p-2 text-gray-500 hover:text-gray-700">
        <Smile className="w-6 h-6" />
      </button>
      <button 
        className="p-2 text-gray-500 hover:text-gray-700 mr-2"
        onClick={() => fileInputRef.current?.click()}
      >
        <Paperclip className="w-6 h-6" />
      </button>
      
      <div className="flex-1">
        <input
          type="text"
          placeholder="Type a message"
          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:border-green-500"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyPress}
        />
      </div>

      {text.trim() ? (
        <button 
          className="ml-2 p-2 bg-green-500 text-white rounded-full hover:bg-green-600 shadow-sm"
          onClick={handleSend}
        >
          <Send className="w-5 h-5" />
        </button>
      ) : (
        <button className="ml-2 p-2 text-gray-500 hover:text-gray-700">
          <Mic className="w-6 h-6" />
        </button>
      )}
    </div>
  );
}
