import React, { useState, useEffect } from 'react';
import { Mic, MicOff, Video, VideoOff, PhoneOff } from 'lucide-react';

interface CallInterfaceProps {
  contactName: string;
  contactAvatar?: string;
  isVideo: boolean;
  onEndCall: () => void;
}

export default function CallInterface({ contactName, contactAvatar, isVideo, onEndCall }: CallInterfaceProps) {
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoEnabled, setIsVideoEnabled] = useState(isVideo);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setDuration((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex flex-col items-center justify-center text-white">
      <div className="flex flex-col items-center mb-12">
        <div className="w-32 h-32 rounded-full overflow-hidden mb-6 border-4 border-gray-700">
           {contactAvatar ? (
             <img src={contactAvatar} alt={contactName} className="w-full h-full object-cover" />
           ) : (
             <div className="w-full h-full bg-gray-600 flex items-center justify-center text-4xl font-bold">
               {contactName[0]}
             </div>
           )}
        </div>
        <h2 className="text-3xl font-semibold mb-2">{contactName}</h2>
        <p className="text-gray-300 mb-4">{isVideo ? 'Video Call' : 'Voice Call'}</p>
        <p className="text-xl font-mono">{formatDuration(duration)}</p>
      </div>

      <div className="flex items-center space-x-8">
        <button
          onClick={() => setIsMuted(!isMuted)}
          className={`p-4 rounded-full ${isMuted ? 'bg-white text-black' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          {isMuted ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
        </button>
        
        <button
          onClick={onEndCall}
          className="p-4 rounded-full bg-red-600 hover:bg-red-700"
        >
          <PhoneOff className="w-8 h-8" />
        </button>

        <button
          onClick={() => setIsVideoEnabled(!isVideoEnabled)}
          className={`p-4 rounded-full ${!isVideoEnabled ? 'bg-white text-black' : 'bg-gray-700 hover:bg-gray-600'}`}
        >
          {!isVideoEnabled ? <VideoOff className="w-8 h-8" /> : <Video className="w-8 h-8" />}
        </button>
      </div>
    </div>
  );
}
