import { useState, useEffect } from "react";
import cpdLogo from "@assets/CPD logo_1751089757209.png";

export function Header() {
  const [currentTime, setCurrentTime] = useState("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const timeString = now.toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit',
        hour12: true 
      });
      setCurrentTime(timeString);
    };

    updateTime();
    const interval = setInterval(updateTime, 60000);

    return () => clearInterval(interval);
  }, []);

  return (
    <header className="border-b border-border p-4 lg:p-6" style={{ backgroundColor: 'var(--nardo-gray)' }}>
      <div className="flex items-center justify-between max-w-none mx-auto">
        <div className="flex items-center space-x-3 lg:space-x-4">
          <img 
            src={cpdLogo} 
            alt="CPD Logo" 
            className="h-8 lg:h-10 xl:h-12 w-auto object-contain"
          />
          <h1 className="text-2xl lg:text-3xl xl:text-4xl font-bold text-black">Service Board</h1>
        </div>
        <div className="flex flex-col items-end space-y-1">
          <div className="text-xl lg:text-2xl xl:text-3xl text-black">
            <span className="font-mono font-bold">{currentTime}</span>
          </div>
          <div className="text-base lg:text-lg xl:text-xl text-black">
            <span className="font-semibold">{new Date().toLocaleDateString('en-US', { 
              weekday: 'long', 
              year: 'numeric', 
              month: 'long', 
              day: 'numeric' 
            })}</span>
          </div>
        </div>
      </div>
    </header>
  );
}
