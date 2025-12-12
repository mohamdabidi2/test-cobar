"use client";

import { useEffect, useState } from "react";

type GroupChat = {
    id: string;
    name: string;
    description: string;
    icon: string;
};

type GroupMessage = {
    id: number;
    content: string;
    senderId: string;
    senderName: string;
    senderRole: string;
    timestamp: string;
};

export default function GroupChatsPanel({ myId, myName }: { myId: string; myName: string }) {
    const [groups, setGroups] = useState<GroupChat[]>([]);
    const [selectedGroup, setSelectedGroup] = useState<GroupChat | null>(null);
    const [messages, setMessages] = useState<GroupMessage[]>([]);
    const [newMessage, setNewMessage] = useState("");

    // Fetch available groups
    useEffect(() => {
        console.log('[GroupChatsPanel] Fetching groups...');
        fetch("/api/messages/groups/list")
            .then((r) => {
                console.log('[GroupChatsPanel] Response status:', r.status);
                return r.json();
            })
            .then((data) => {
                console.log('[GroupChatsPanel] Groups received:', data);
                setGroups(data);
            })
            .catch((err) => {
                console.error('[GroupChatsPanel] Error fetching groups:', err);
                setGroups([]);
            });
    }, []);

    // Fetch messages for selected group
    useEffect(() => {
        if (!selectedGroup) return;

        const fetchMessages = () => {
            fetch(`/api/messages/groups?groupId=${selectedGroup.id}`)
                .then((r) => r.json())
                .then((data) => setMessages(data.reverse()))
                .catch(() => setMessages([]));
        };

        fetchMessages();
        const interval = setInterval(fetchMessages, 3000); // Poll every 3 seconds
        return () => clearInterval(interval);
    }, [selectedGroup]);

    const sendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !selectedGroup) return;

        try {
            await fetch("/api/messages/groups", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    groupId: selectedGroup.id,
                    content: newMessage,
                    senderName: myName,
                }),
            });

            setNewMessage("");
            // Refresh messages
            const res = await fetch(`/api/messages/groups?groupId=${selectedGroup.id}`);
            const data = await res.json();
            setMessages(data.reverse());
        } catch (error) {
            console.error("Error sending message:", error);
        }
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
        return `il y a ${days} j`;
    };

    return (
        <div className="flex h-full">
            {/* Groups List */}
            <div className="w-80 border-r border-slate-200/50 flex flex-col bg-slate-50/50">
                <div className="p-4 border-b border-slate-200/50 bg-white/80 backdrop-blur-sm">
                    <h2 className="text-lg font-bold text-slate-800">Groupes de discussion</h2>
                    <p className="text-xs text-slate-500 mt-1">{groups.length} groupe{groups.length > 1 ? "s" : ""} disponible{groups.length > 1 ? "s" : ""}</p>
                </div>

                <div className="flex-1 overflow-y-auto p-2">
                    {groups.map((group) => (
                        <button
                            key={group.id}
                            onClick={() => setSelectedGroup(group)}
                            className={`w-full text-left p-4 rounded-xl mb-2 transition-all ${selectedGroup?.id === group.id
                                ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-medium"
                                : "bg-white hover:bg-blue-50 border border-slate-200/50"
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <span className="text-2xl">{group.icon}</span>
                                <div className="flex-1 min-w-0">
                                    <div className={`font-semibold truncate ${selectedGroup?.id === group.id ? "text-white" : "text-slate-800"}`}>
                                        {group.name}
                                    </div>
                                    <div className={`text-xs truncate ${selectedGroup?.id === group.id ? "text-white/80" : "text-slate-500"}`}>
                                        {group.description}
                                    </div>
                                </div>
                            </div>
                        </button>
                    ))}

                    {groups.length === 0 && (
                        <div className="text-center py-8 text-slate-400">
                            <p className="text-4xl mb-2">💬</p>
                            <p className="text-sm">Aucun groupe disponible</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col bg-white">
                {selectedGroup ? (
                    <>
                        {/* Chat Header */}
                        <div className="p-4 border-b border-slate-200/50 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                            <div className="flex items-center gap-3">
                                <span className="text-3xl">{selectedGroup.icon}</span>
                                <div>
                                    <h3 className="font-bold text-lg">{selectedGroup.name}</h3>
                                    <p className="text-sm text-white/80">{selectedGroup.description}</p>
                                </div>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3">
                            {messages.map((msg) => {
                                const isMe = msg.senderId === myId;
                                return (
                                    <div key={msg.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                        <div className={`max-w-[70%] ${isMe ? "items-end" : "items-start"} flex flex-col`}>
                                            {!isMe && (
                                                <div className="text-xs font-semibold text-slate-600 mb-1 px-2">
                                                    {msg.senderName}
                                                </div>
                                            )}
                                            <div
                                                className={`rounded-2xl px-4 py-2 ${isMe
                                                    ? "bg-gradient-to-r from-blue-500 to-blue-600 text-white"
                                                    : "bg-slate-100 text-slate-800"
                                                    }`}
                                            >
                                                <p className="text-sm whitespace-pre-wrap break-words">{msg.content}</p>
                                            </div>
                                            <div className={`text-xs text-slate-400 mt-1 px-2`}>
                                                {timeAgo(msg.timestamp)}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}

                            {messages.length === 0 && (
                                <div className="text-center py-12 text-slate-400">
                                    <p className="text-4xl mb-2">💬</p>
                                    <p className="text-sm">Aucun message pour l'instant</p>
                                    <p className="text-xs mt-1">Soyez le premier à envoyer un message!</p>
                                </div>
                            )}
                        </div>

                        {/* Message Input */}
                        <form onSubmit={sendMessage} className="p-4 border-t border-slate-200/50 bg-slate-50/50">
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    value={newMessage}
                                    onChange={(e) => setNewMessage(e.target.value)}
                                    placeholder="Écrire un message..."
                                    className="flex-1 px-4 py-3 rounded-full border border-slate-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 outline-none transition-all"
                                />
                                <button
                                    type="submit"
                                    disabled={!newMessage.trim()}
                                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-full font-semibold hover:shadow-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Envoyer
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <div className="flex-1 flex items-center justify-center text-slate-400">
                        <div className="text-center">
                            <p className="text-6xl mb-4">💬</p>
                            <p className="text-lg font-semibold">Sélectionnez un groupe</p>
                            <p className="text-sm mt-2">Choisissez un groupe pour commencer à discuter</p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
