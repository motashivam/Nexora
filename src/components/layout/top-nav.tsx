'use client';

import { useState, useEffect, useRef } from 'react';
import { Sparkles, Volume2, VolumeX, Bell, Check, Trash2, ShieldAlert, Award, TrendingUp, Info } from 'lucide-react';
import { Logo } from '@/components/brand/logo';
import { Button } from '@/components/ui/button';
import { useAvatarStore } from '@/store/avatar-store';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'portfolio' | 'goal' | 'ai' | 'system';
}

export function TopNav() {
  const muted = useAvatarStore((s) => s.muted);
  const toggleMute = useAvatarStore((s) => s.setMuted);

  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: '1',
      title: 'Portfolio Milestone',
      message: 'Shivam, your private wealth portfolio reached an all-time high of ₹18.95L today (+1.8%).',
      time: '10m ago',
      read: false,
      type: 'portfolio',
    },
    {
      id: '2',
      title: 'Goal Target Alert',
      message: 'Your Child Education goal is now 74% completed. Keep it up!',
      time: '2h ago',
      read: false,
      type: 'goal',
    },
    {
      id: '3',
      title: 'AI Smart Advisory',
      message: 'Tax-optimization recommendations for FY 2026-27 are now ready.',
      time: '5h ago',
      read: false,
      type: 'ai',
    },
    {
      id: '4',
      title: 'System Activation',
      message: 'Private advisory line is active. Tap to connect with IDBI RM desk.',
      time: '1d ago',
      read: true,
      type: 'system',
    },
  ]);

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleToggleMute = () => {
    toggleMute(!muted);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  const handleMarkAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleClearAll = () => {
    setNotifications([]);
  };

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'portfolio':
        return <TrendingUp className="size-4 text-emerald-400" />;
      case 'goal':
        return <Award className="size-4 text-gold" />;
      case 'ai':
        return <Sparkles className="size-4 text-blue-400" />;
      default:
        return <Info className="size-4 text-silver-dark" />;
    }
  };

  return (
    <header className="sticky top-0 z-50 glass-nav">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4 lg:px-10">
        <div className="flex items-center gap-4">
          <Logo />
          <div className="hidden md:block">
            <p className="text-[10px] uppercase tracking-[0.38em] text-gold-deep font-semibold">
              NEXORA WealthOS
            </p>
            <h1 className="mt-0.5 text-sm font-medium text-silver">
              Digital Private Banker Experience
            </h1>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={handleToggleMute}
            className="flex items-center gap-2 px-3 py-1.5 rounded-sm border border-white/5 bg-white/5 hover:bg-white/10 hover:border-white/10 text-xs text-silver transition-all"
            title={muted ? 'Unmute AI Voice' : 'Mute AI Voice'}
          >
            {muted ? (
              <>
                <VolumeX className="size-3.5 text-danger" />
                <span>Voice Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="size-3.5 text-gold" />
                <span>Voice Ready</span>
              </>
            )}
          </button>

          {/* Interactive Notifications Bell */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="relative flex items-center justify-center p-2 rounded-sm border border-white/5 bg-white/5 hover:bg-white/10 text-silver transition-all active:scale-95"
              aria-label="Toggle notifications"
            >
              <Bell className="size-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex size-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-gold opacity-75"></span>
                  <span className="relative inline-flex rounded-full size-2 bg-gold"></span>
                </span>
              )}
            </button>

            {/* Notification Dropdown Panel */}
            {isOpen && (
              <div className="absolute right-0 mt-3 w-80 md:w-96 origin-top-right rounded-lg border border-white/10 bg-charcoal-deep/95 backdrop-blur-xl shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none transition-all duration-200">
                <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-silver">
                      Alerts & Updates
                    </span>
                    {unreadCount > 0 && (
                      <span className="rounded-full bg-gold/15 px-2 py-0.5 text-[10px] font-medium text-gold">
                        {unreadCount} New
                      </span>
                    )}
                  </div>
                  <div className="flex gap-2">
                    {unreadCount > 0 && (
                      <button
                        onClick={handleMarkAllRead}
                        className="text-[10px] text-silver-dark hover:text-gold transition-colors flex items-center gap-1"
                        title="Mark all as read"
                      >
                        <Check className="size-3" />
                        <span>Read All</span>
                      </button>
                    )}
                    {notifications.length > 0 && (
                      <button
                        onClick={handleClearAll}
                        className="text-[10px] text-silver-dark hover:text-danger transition-colors flex items-center gap-1"
                        title="Clear all alerts"
                      >
                        <Trash2 className="size-3" />
                        <span>Clear All</span>
                      </button>
                    )}
                  </div>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-white/5 custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-8 text-center px-4">
                      <Bell className="size-6 text-silver-dark/40 mb-2" />
                      <p className="text-xs text-silver-dark">No new notifications</p>
                      <p className="text-[10px] text-silver-dark/60 mt-1">
                        We'll alert you about major portfolio events.
                      </p>
                    </div>
                  ) : (
                    notifications.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleMarkAsRead(item.id)}
                        className={`flex gap-3 px-4 py-3 hover:bg-white/5 cursor-pointer transition-colors relative ${
                          !item.read ? 'bg-gold/5' : ''
                        }`}
                      >
                        <div className="flex-shrink-0 mt-0.5">
                          <div className="flex size-7 items-center justify-center rounded-sm bg-white/5 border border-white/5">
                            {getIcon(item.type)}
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p
                              className={`text-xs truncate ${
                                !item.read ? 'font-semibold text-silver' : 'text-silver-dark'
                              }`}
                            >
                              {item.title}
                            </p>
                            <span className="text-[9px] text-silver-dark whitespace-nowrap">
                              {item.time}
                            </span>
                          </div>
                          <p className="mt-1 text-[11px] leading-relaxed text-silver-dark line-clamp-2">
                            {item.message}
                          </p>
                        </div>
                        {!item.read && (
                          <span className="absolute top-1/2 right-3 -translate-y-1/2 size-1.5 rounded-full bg-gold" />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
