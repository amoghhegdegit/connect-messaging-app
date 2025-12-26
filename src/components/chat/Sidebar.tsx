import React from 'react';
import { useChatStore } from '../../store/useChatStore';
import { Search, Plus, MoreVertical } from 'lucide-react';

export default function Sidebar() {
  const { contacts, activeContactId, setActiveContact } = useChatStore();

  return (
    <div className="w-1/3 border-r bg-white flex flex-col h-full">
      {/* Header */}
      <div className="p-4 bg-gray-50 flex justify-between items-center border-b">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 rounded-full bg-gray-300 overflow-hidden">
             <img src="https://github.com/shadcn.png" alt="Profile" className="w-full h-full object-cover" />
          </div>
          <span className="font-semibold text-gray-700">Me</span>
        </div>
        <div className="flex space-x-3 text-gray-600">
          <Plus className="w-6 h-6 cursor-pointer hover:text-gray-800" />
          <MoreVertical className="w-6 h-6 cursor-pointer hover:text-gray-800" />
        </div>
      </div>

      {/* Search */}
      <div className="p-3 border-b">
        <div className="relative">
          <input
            type="text"
            placeholder="Search or start new chat"
            className="w-full pl-10 pr-4 py-2 bg-gray-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-green-500"
          />
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
        </div>
      </div>

      {/* Contacts List */}
      <div className="flex-1 overflow-y-auto">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            onClick={() => setActiveContact(contact.id)}
            className={`flex items-center p-3 cursor-pointer hover:bg-gray-50 ${activeContactId === contact.id ? 'bg-gray-100' : ''}`}
          >
            <div className="w-12 h-12 rounded-full bg-gray-200 flex-shrink-0 mr-3 overflow-hidden">
               {contact.avatar ? (
                 <img src={contact.avatar} alt={contact.name} className="w-full h-full object-cover" />
               ) : (
                 <div className="w-full h-full flex items-center justify-center text-gray-500 text-lg font-semibold">
                   {contact.name[0]}
                 </div>
               )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-baseline mb-1">
                <h3 className="text-sm font-semibold text-gray-900 truncate">{contact.name}</h3>
                <span className="text-xs text-gray-500">{contact.time}</span>
              </div>
              <p className="text-sm text-gray-600 truncate">{contact.lastMessage}</p>
            </div>
            {contact.unread ? (
              <div className="ml-2 bg-green-500 text-white text-xs font-bold w-5 h-5 flex items-center justify-center rounded-full">
                {contact.unread}
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
