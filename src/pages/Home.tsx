import React from 'react';
import Sidebar from '../components/chat/Sidebar';
import ChatWindow from '../components/chat/ChatWindow';

export default function Home() {
  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      <div className="flex w-full max-w-[1600px] mx-auto h-full shadow-lg my-0 md:my-4 md:h-[calc(100vh-2rem)] bg-white overflow-hidden rounded-none md:rounded-xl">
        <Sidebar />
        <ChatWindow />
      </div>
    </div>
  );
}
