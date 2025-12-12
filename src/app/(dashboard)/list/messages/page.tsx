"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import GroupChatsPanel from "@/components/GroupChatsPanel";

type Msg = {
  id: number;
  subject: string;
  content: string;
  createdAt: string;
  read: boolean;
  senderId: string;
  recipientId: string;
  sender?: { img?: string | null; name?: string; surname?: string } | null;
};

type UserOpt = { id: string; label: string; role: string };

export default function MessagesPage() {
  const [tab, setTab] = useState<'all' | 'compose' | 'groups'>('all');
  const [inbox, setInbox] = useState<Msg[]>([]);
  const [outbox, setOutbox] = useState<Msg[]>([]);
  const [users, setUsers] = useState<UserOpt[]>([]);
  const [active, setActive] = useState<Msg | null>(null);
  const [thread, setThread] = useState<Msg[]>([]);
  const [replyText, setReplyText] = useState("");
  const [compose, setCompose] = useState({ recipientId: '', subject: '', content: '' });
  const [myId, setMyId] = useState<string | null>(null);
  const [myRole, setMyRole] = useState<string | null>(null);
  const [myName, setMyName] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");

  const uniqueByPeer = (items: Msg[]) => {
    const seen = new Set<string>();
    const result: Msg[] = [];
    for (const m of items) {
      const peerId = (myId && m.senderId === myId) ? m.recipientId : m.senderId;
      const key = peerId || 'unknown';
      if (seen.has(key)) continue;
      seen.add(key);
      result.push(m);
    }
    return result;
  };

  const getPeerLabel = (m: Msg) => {
    const peerId = (myId && m.senderId === myId) ? m.recipientId : m.senderId;
    const u = users.find(x => x.id === peerId);
    return u?.label || 'Utilisateur inconnu';
  };

  const getPeerRole = (m: Msg) => {
    const peerId = (myId && m.senderId === myId) ? m.recipientId : m.senderId;
    const u = users.find(x => x.id === peerId);
    return u?.role || '';
  };

  const timeAgo = (iso: string) => {
    const d = new Date(iso);
    const diff = Date.now() - d.getTime();
    const sec = Math.floor(diff / 1000);
    if (sec < 10) return "à l'instant";
    if (sec < 60) return `il y a ${sec}s`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `il y a ${min} min`;
    const hrs = Math.floor(min / 60);
    if (hrs < 24) return `il y a ${hrs} h`;
    const days = Math.floor(hrs / 24);
    if (days < 30) return `il y a ${days} j`;
    const months = Math.floor(days / 30);
    if (months < 12) return `il y a ${months} mois`;
    const years = Math.floor(months / 12);
    return `il y a ${years} an${years > 1 ? 's' : ''}`;
  };

  const limitText = (text: string, max: number) => {
    if (!text) return '';
    return text.length > max ? `${text.slice(0, max)}...` : text;
  };

  const refresh = async () => {
    try {
      const [ibRes, obRes] = await Promise.all([
        fetch('/api/messages/inbox'),
        fetch('/api/messages/outbox'),
      ]);
      const ib = ibRes.ok ? await ibRes.json() : [];
      const ob = obRes.ok ? await obRes.json() : [];
      setInbox(ib);
      setOutbox(ob);
    } catch {
      setInbox([]);
      setOutbox([]);
    }
  };

  useEffect(() => {
    refresh();
    fetch('/api/users-min').then(r => r.json()).then(setUsers);
    fetch('/api/me').then(r => r.json()).then(d => {
      setMyId(d?.id || null);
      setMyRole(d?.role || null);
      setMyName(d?.name ? `${d.name} ${d.surname || ''}`.trim() : 'Utilisateur');
    }).catch(() => {
      setMyId(null);
      setMyRole(null);
      setMyName('');
    });
  }, []);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/actions/send-message', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(compose)
    });
    if (res.ok) {
      setCompose({ recipientId: '', subject: '', content: '' });
      setTab('all');
      refresh();
    }
  };

  const allMessages = uniqueByPeer([...inbox, ...outbox].sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  ));

  const filteredMessages = searchTerm
    ? allMessages.filter(m =>
      getPeerLabel(m).toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.content.toLowerCase().includes(searchTerm.toLowerCase())
    )
    : allMessages;

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-purple-100 text-purple-700';
      case 'teacher': return 'bg-blue-100 text-blue-700';
      case 'student': return 'bg-green-100 text-green-700';
      case 'parent': return 'bg-orange-100 text-orange-700';
      case 'staff': return 'bg-pink-100 text-pink-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-soft m-0 md:m-4 h-[calc(100vh-2rem)] md:h-[calc(100vh-2rem)] flex flex-col border border-slate-200/50">
      {/* Header */}
      <div className="flex items-center justify-between p-4 md:p-6 border-b border-slate-200/50 shrink-0">
        <div>
          <h1 className="text-xl md:text-2xl font-bold font-display bg-gradient-to-r from-primary-600 to-purple-600 bg-clip-text text-transparent">
            Messages
          </h1>
          <p className="text-xs md:text-sm text-slate-500 font-medium mt-1 hidden sm:block">
            {myRole === 'admin' && 'Contacter tout le monde'}
            {myRole === 'teacher' && 'Contacter le personnel'}
            {(myRole === 'parent' || myRole === 'student') && 'Contacter le personnel'}
            {myRole === 'staff' && 'Contacter tout le monde'}
            {myRole === 'finance' && 'Contacter enseignants et staff'}
            {(myRole === 'director' || myRole === 'administration' || myRole === 'administrateur') && 'Contacter tout le monde'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-3 md:px-4 py-2 rounded-full hover:shadow-medium transition-all hover:-translate-y-0.5 font-semibold flex items-center gap-1 md:gap-2 text-sm md:text-base"
            onClick={() => setTab('compose')}
          >
            <span className="text-base md:text-lg">✉️</span>
            <span className="hidden sm:inline">Nouveau message</span>
            <span className="sm:hidden">Nouveau</span>
          </button>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 md:gap-2 px-3 md:px-6 py-3 border-b border-slate-200/50 bg-slate-50/50 shrink-0 overflow-x-auto">
        <button
          onClick={() => setTab('all')}
          className={`px-3 md:px-4 py-2 rounded-lg font-semibold transition-all text-sm md:text-base whitespace-nowrap ${tab === 'all' || tab === 'compose'
            ? 'bg-white text-blue-600 shadow-soft'
            : 'text-slate-600 hover:bg-white/50'
            }`}
        >
          💬 <span className="hidden sm:inline">Messages Directs</span><span className="sm:hidden">Directs</span>
        </button>
        <button
          onClick={() => setTab('groups')}
          className={`px-3 md:px-4 py-2 rounded-lg font-semibold transition-all text-sm md:text-base whitespace-nowrap ${tab === 'groups'
            ? 'bg-white text-blue-600 shadow-soft'
            : 'text-slate-600 hover:bg-white/50'
            }`}
        >
          👥 Groupes
        </button>
      </div>

      {/* Groups Tab */}
      {tab === 'groups' && myId ? (
        <div className="flex-1 min-h-0">
          <GroupChatsPanel myId={myId} myName={myName} />
        </div>
      ) : (
        <div className="flex flex-1 min-h-0">
          {/* Conversation List */}
          <div className={`${active ? 'hidden md:flex' : 'flex'} w-full md:w-96 border-r border-slate-200/50 flex-col min-h-0 bg-slate-50/50`}>
            {/* Search Bar */}
            <div className="p-4 sticky top-0 bg-white/80 backdrop-blur-sm z-10 border-b border-slate-200/50 shrink-0">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher une conversation..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-full border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all text-sm"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
              </div>
            </div>

            {/* Conversations */}
            <div className="flex-1 min-h-0 overflow-y-auto">
              {filteredMessages.map(m => (
                <div
                  key={m.id}
                  onClick={async () => {
                    setActive(m);
                    setTab('all');
                    if (myId && m.recipientId === myId && !m.read) {
                      try {
                        await fetch('/api/messages/mark-read', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ id: m.id })
                        });
                        refresh();
                      } catch { }
                    }
                    const peerId = myId && m.senderId === myId ? m.recipientId : m.senderId;
                    try {
                      const res = await fetch(`/api/messages/thread?peerId=${peerId}`);
                      const data = res.ok ? await res.json() : [];
                      setThread(data);
                    } catch {
                      setThread([]);
                    }
                  }}
                  className={`p-4 border-b border-slate-200/50 hover:bg-blue-50/50 cursor-pointer transition-all ${active?.id === m.id ? 'bg-blue-50 border-l-4 border-l-blue-600' : ''
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <Image
                        src="/noAvatar.png"
                        alt="Avatar"
                        width={48}
                        height={48}
                        className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-200"
                      />
                      {!m.read && myId && m.recipientId === myId && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 border-2 border-white"></span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <div className="font-semibold truncate max-w-[180px] text-slate-900">
                          {getPeerLabel(m)}
                        </div>
                        <div className="text-[10px] text-slate-500 whitespace-nowrap">
                          {timeAgo(m.createdAt)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${getRoleBadgeColor(getPeerRole(m))}`}>
                          {getPeerRole(m)}
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 truncate">
                        {(() => {
                          const isMe = !!myId && m.senderId === myId;
                          const senderName = isMe ? 'Vous' : (users.find(u => u.id === m.senderId)?.label || 'Expéditeur');
                          return `${senderName}: ${limitText(m.content, 40)}`;
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              {filteredMessages.length === 0 && (
                <div className="p-6 text-center text-sm text-slate-500">
                  {searchTerm ? 'Aucune conversation trouvée' : 'Aucun message'}
                </div>
              )}
            </div>
          </div>

          {/* Message Thread / Compose */}
          <div className={`${!active && tab !== 'compose' ? 'hidden md:flex' : 'flex'} flex-1 min-w-0 flex-col p-0 bg-white`}>
            {tab === 'compose' ? (
              <form onSubmit={send} className="flex-1 flex flex-col p-4 md:p-6 gap-4 max-w-4xl mx-auto w-full">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTab('all')}
                      className="md:hidden text-slate-600 hover:text-slate-900 transition"
                    >
                      ←
                    </button>
                    <h2 className="text-lg md:text-xl font-bold text-slate-900">Nouveau message</h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => setTab('all')}
                    className="text-slate-400 hover:text-slate-600 transition"
                  >
                    ✕
                  </button>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Destinataire</label>
                  <select
                    className="w-full ring-2 ring-slate-200 focus:ring-blue-500 p-3 rounded-lg text-sm outline-none transition-all"
                    value={compose.recipientId}
                    onChange={(e) => setCompose({ ...compose, recipientId: e.target.value })}
                    required
                  >
                    <option value="">Sélectionner un destinataire</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>
                        {u.label} ({u.role})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Objet</label>
                  <input
                    className="w-full ring-2 ring-slate-200 focus:ring-blue-500 p-3 rounded-lg text-sm outline-none transition-all"
                    value={compose.subject}
                    onChange={(e) => setCompose({ ...compose, subject: e.target.value })}
                    placeholder="Sujet du message"
                    required
                  />
                </div>

                <div className="flex-1 min-h-0 flex flex-col">
                  <label className="text-sm font-medium text-slate-700 mb-2 block">Message</label>
                  <div className="flex-1 min-h-0 border-2 border-slate-200 rounded-lg bg-slate-50 p-4 overflow-auto">
                    <textarea
                      className="w-full h-full bg-transparent outline-none resize-none text-sm text-slate-700"
                      value={compose.content}
                      onChange={(e) => setCompose({ ...compose, content: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          send(e as any);
                        }
                      }}
                      placeholder={"Écrire votre message...\\n(Entrée pour envoyer, Shift+Entrée pour nouvelle ligne)"}
                      required
                    />
                  </div>
                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setTab('all')}
                      className="px-6 py-2 rounded-full border-2 border-slate-300 text-slate-700 hover:bg-slate-100 transition-all font-semibold"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-2 rounded-full hover:shadow-medium transition-all hover:-translate-y-0.5 font-semibold"
                    >
                      ✉️ Envoyer
                    </button>
                  </div>
                </div>
              </form>
            ) : active ? (
              <div className="flex-1 min-h-0 flex flex-col">
                {/* Thread Header */}
                <div className="p-4 md:p-6 border-b border-slate-200/50 sticky top-0 bg-white/95 backdrop-blur-sm z-10 flex items-center justify-between">
                  <div className="flex items-center gap-2 md:gap-3">
                    <button
                      onClick={() => setActive(null)}
                      className="md:hidden text-slate-600 hover:text-slate-900 transition p-1"
                    >
                      ←
                    </button>
                    <Image
                      src="/noAvatar.png"
                      alt="Avatar"
                      width={40}
                      height={40}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-200"
                    />
                    <div>
                      <div className="text-lg font-bold text-slate-900 truncate">{getPeerLabel(active)}</div>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getRoleBadgeColor(getPeerRole(active))}`}>
                        {getPeerRole(active)}
                      </span>
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">{timeAgo(active.createdAt)}</div>
                </div>

                {/* Messages */}
                <div className="flex-1 min-h-0 overflow-auto p-6 bg-slate-50/30">
                  <div className="max-w-3xl mx-auto space-y-4">
                    {thread.map((tm) => (
                      <div key={tm.id} className={`flex items-end gap-2 ${tm.senderId === active.senderId ? 'justify-start' : 'justify-end'}`}>
                        {tm.senderId === active.senderId && (
                          <Image
                            src={tm.sender?.img || "/noAvatar.png"}
                            alt="Avatar"
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full object-cover ring-2 ring-slate-200"
                          />
                        )}
                        <div className={`max-w-[85%] md:max-w-[75%] rounded-2xl px-3 md:px-4 py-2 md:py-3 whitespace-pre-line break-words leading-6 shadow-sm text-sm md:text-base ${tm.senderId === active.senderId
                          ? 'bg-white border border-slate-200 text-slate-900'
                          : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white'
                          }`}>
                          <div className="flex items-center justify-between gap-2 mb-1">
                            <div className="text-xs font-semibold opacity-90">
                              {tm.senderId === myId ? 'Vous' : (tm.sender?.name ? `${tm.sender.name} ${tm.sender.surname || ''}`.trim() : 'Expéditeur')}
                            </div>
                            <div className="text-[10px] opacity-70">{timeAgo(tm.createdAt)}</div>
                          </div>
                          <div>{tm.content}</div>
                        </div>
                        {tm.senderId !== active.senderId && (
                          <Image
                            src={tm.sender?.img || "/noAvatar.png"}
                            alt="Avatar"
                            width={32}
                            height={32}
                            className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-200"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Reply Form */}
                <div className="p-4 md:p-6 border-t border-slate-200/50 bg-white">
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const recipientId = myId && active.senderId === myId ? active.recipientId : active.senderId;
                      const subject = active.subject?.startsWith('Re:') ? active.subject : `Re: ${active.subject}`;
                      if (!replyText.trim()) return;
                      const res = await fetch('/api/actions/send-message', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ recipientId, subject, content: replyText })
                      });
                      if (res.ok) {
                        setReplyText("");
                        refresh();
                        // Refresh thread
                        const peerId = myId && active.senderId === myId ? active.recipientId : active.senderId;
                        const threadRes = await fetch(`/api/messages/thread?peerId=${peerId}`);
                        const data = threadRes.ok ? await threadRes.json() : [];
                        setThread(data);
                      }
                    }}
                    className="flex flex-col md:flex-row items-end gap-2 md:gap-3"
                  >
                    <div className="flex-1">
                      <textarea
                        className="w-full ring-2 ring-slate-200 focus:ring-blue-500 p-3 rounded-lg text-sm outline-none transition-all resize-none"
                        placeholder="Écrire une réponse..."
                        value={replyText}
                        onChange={(e) => setReplyText(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            (e.currentTarget.parentElement?.parentElement as HTMLFormElement)?.requestSubmit();
                          }
                        }}
                        rows={3}
                      />
                    </div>
                    <button
                      disabled={!replyText.trim()}
                      className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 rounded-full hover:shadow-medium transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                    >
                      ↗️ Répondre
                    </button>
                  </form>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6 text-center">
                <div className="max-w-md">
                  <div className="text-6xl mb-4">💬</div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">Aucune conversation sélectionnée</h3>
                  <p className="text-sm text-slate-500">
                    Sélectionnez un message dans la liste pour l'aperçu ou cliquez sur "Nouveau message" pour écrire.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
