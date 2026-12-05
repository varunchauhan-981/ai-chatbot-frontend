import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import {
  ArrowLeft,
  Check,
  Copy,
  Menu,
  Pin,
  Plus,
  Send,
  Trash2,
  UserCog,
  X
} from "lucide-react";
import { chatAPI } from "../api/client";
import { BotIcon, getAccentClasses } from "../utils/botIcons";

export default function ChatWorkspace({
  user,
  activeBot,
  initialConversation,
  onBackToBots,
  onOpenProfile
}) {
  const [conversations, setConversations] = useState([]);
  const [activeConvoId, setActiveConvoId] = useState(initialConversation?._id || "");
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [streaming, setStreaming] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [copiedId, setCopiedId] = useState("");
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  const loadConversations = async (preferredId = "") => {
    try {
      const list = await chatAPI.getConversations(activeBot.id);
      setConversations(list);
      const targetId = preferredId || activeConvoId || list[0]?._id || "";
      if (targetId) {
        setActiveConvoId(targetId);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const loadMessages = async (convoId) => {
    if (!convoId) return;
    try {
      const data = await chatAPI.getMessages(convoId);
      setMessages(data.messages || []);
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadConversations(initialConversation?._id || "");
  }, [activeBot.id]);

  useEffect(() => {
    if (activeConvoId) {
      loadMessages(activeConvoId);
    } else {
      setMessages([]);
    }
  }, [activeConvoId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, streaming]);

  const handleNewChat = async () => {
    if (streaming) return;
    setError("");
    try {
      const created = await chatAPI.createConversation({
        botId: activeBot.id,
        title: `New ${activeBot.name} Chat`
      });
      setConversations((prev) => [created, ...prev]);
      setActiveConvoId(created._id);
      setMessages([]);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleTogglePin = async (e, convoId) => {
    e.stopPropagation();
    try {
      const updated = await chatAPI.togglePin(convoId);
      setConversations((prev) => {
        const next = prev.map((c) => (c._id === convoId ? updated : c));
        return next.sort((a, b) => {
          if (a.isPinned === b.isPinned) {
            return new Date(b.updatedAt) - new Date(a.updatedAt);
          }
          return a.isPinned ? -1 : 1;
        });
      });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteChat = async (e, convoId) => {
    e.stopPropagation();
    try {
      await chatAPI.deleteConversation(convoId);
      const remaining = conversations.filter((c) => c._id !== convoId);
      setConversations(remaining);
      if (activeConvoId === convoId) {
        setActiveConvoId(remaining[0]?._id || "");
        setMessages([]);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  const sendPromptText = async (rawText) => {
    const text = (rawText || "").trim();
    if (!text || streaming) return;

    setError("");
    setPrompt("");

    let targetConvoId = activeConvoId;
    if (!targetConvoId) {
      const created = await chatAPI.createConversation({
        botId: activeBot.id,
        title: text.slice(0, 42)
      });
      targetConvoId = created._id;
      setActiveConvoId(targetConvoId);
      setConversations((prev) => [created, ...prev]);
    }

    const tempUserMsg = { _id: `u-${Date.now()}`, role: "user", content: text };
    const tempBotMsg = { _id: `a-${Date.now()}`, role: "assistant", content: "" };

    setMessages((prev) => [...prev, tempUserMsg, tempBotMsg]);
    setStreaming(true);

    await chatAPI.streamMessage(targetConvoId, text, {
      onToken: (token) => {
        setMessages((prev) => {
          const copy = [...prev];
          const lastIdx = copy.length - 1;
          if (lastIdx >= 0 && copy[lastIdx].role === "assistant") {
            copy[lastIdx] = {
              ...copy[lastIdx],
              content: copy[lastIdx].content + token
            };
          }
          return copy;
        });
      },
      onDone: (payload) => {
        setStreaming(false);
        setConversations((prev) =>
          prev.map((c) =>
            c._id === targetConvoId
              ? {
                  ...c,
                  title: payload.title || c.title,
                  updatedAt: new Date().toISOString()
                }
              : c
          )
        );
      },
      onError: (err) => {
        setStreaming(false);
        setError(err.message);
      }
    });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    await sendPromptText(prompt);
  };

  const handleCopy = async (msgId, text) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(msgId);
      setTimeout(() => setCopiedId(""), 1500);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const pinnedChats = conversations.filter((c) => c.isPinned);
  const pastChats = conversations.filter((c) => !c.isPinned);

  return (
    <div className="h-screen bg-zinc-950 text-zinc-100 flex overflow-hidden">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-72" : "w-0"
        } transition-all duration-200 bg-zinc-900 border-r border-zinc-800 flex flex-col overflow-hidden shrink-0`}
      >
        <div className="p-3 border-b border-zinc-800 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToBots}
            className="flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white px-2.5 py-2 rounded-lg hover:bg-zinc-800 transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Bots</span>
          </button>

          <button
            type="button"
            onClick={handleNewChat}
            className="flex items-center gap-1.5 text-xs font-medium bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-lg transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Chat</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-5">
          <div>
            <div className="px-2 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Pin className="w-3 h-3 text-amber-400" />
              <span>Pinned Chats ({pinnedChats.length})</span>
            </div>
            {pinnedChats.length === 0 ? (
              <p className="px-2 text-xs text-zinc-500">No pinned chats yet</p>
            ) : (
              <div className="space-y-1">
                {pinnedChats.map((c) => (
                  <ChatListItem
                    key={c._id}
                    convo={c}
                    active={c._id === activeConvoId}
                    onSelect={() => setActiveConvoId(c._id)}
                    onTogglePin={(e) => handleTogglePin(e, c._id)}
                    onDelete={(e) => handleDeleteChat(e, c._id)}
                  />
                ))}
              </div>
            )}
          </div>

          <div>
            <div className="px-2 mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Past Chats ({pastChats.length})
            </div>
            {pastChats.length === 0 ? (
              <p className="px-2 text-xs text-zinc-500">No previous chats</p>
            ) : (
              <div className="space-y-1">
                {pastChats.map((c) => (
                  <ChatListItem
                    key={c._id}
                    convo={c}
                    active={c._id === activeConvoId}
                    onSelect={() => setActiveConvoId(c._id)}
                    onTogglePin={(e) => handleTogglePin(e, c._id)}
                    onDelete={(e) => handleDeleteChat(e, c._id)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onOpenProfile}
          className="p-3 border-t border-zinc-800 hover:bg-zinc-800/60 text-left flex items-center justify-between gap-2 text-xs text-zinc-400 transition cursor-pointer"
        >
          <span className="truncate">
            <strong className="text-zinc-200 font-medium">{user?.name}</strong>
          </span>
          <UserCog className="w-4 h-4 text-indigo-400 shrink-0" />
        </button>
      </aside>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-zinc-800/80 bg-zinc-900/50 px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen((s) => !s)}
              className="p-2 rounded-lg hover:bg-zinc-800 text-zinc-300 cursor-pointer"
              title="Toggle sidebar"
            >
              {sidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <div
              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${getAccentClasses(
                activeBot.accent
              )}`}
            >
              <BotIcon name={activeBot.icon} className="w-4 h-4" />
            </div>

            <div className="min-w-0">
              <h1 className="text-sm font-semibold truncate">{activeBot.name}</h1>
              <p className="text-[11px] text-zinc-400 truncate">{activeBot.domain}</p>
            </div>
          </div>
        </header>

        {error && (
          <div className="mx-4 mt-3 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs sm:text-sm">
            {error}
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-3xl mx-auto space-y-5">
            {messages.length === 0 ? (
              <div className="text-center py-12 px-4">
                <div
                  className={`w-12 h-12 rounded-2xl border mx-auto mb-3 flex items-center justify-center ${getAccentClasses(
                    activeBot.accent
                  )}`}
                >
                  <BotIcon name={activeBot.icon} className="w-6 h-6" />
                </div>
                <h2 className="text-lg font-semibold">{activeBot.name}</h2>
                <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
                  {activeBot.description}
                </p>
                <p className="text-xs text-zinc-500 mt-2">
                  Domain: <span className="text-zinc-300">{activeBot.domain}</span>
                </p>

                {Array.isArray(activeBot.starterPrompts) && activeBot.starterPrompts.length > 0 && (
                  <div className="mt-6 flex flex-wrap justify-center gap-2 max-w-xl mx-auto">
                    {activeBot.starterPrompts.map((item) => (
                      <button
                        key={item}
                        type="button"
                        onClick={() => sendPromptText(item)}
                        disabled={streaming}
                        className="text-xs text-left px-3.5 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 transition cursor-pointer"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.role === "user";
                return (
                  <div
                    key={msg._id}
                    className={`flex ${isUser ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? "bg-indigo-600 text-white rounded-br-sm whitespace-pre-wrap"
                          : "bg-zinc-900 border border-zinc-800 text-zinc-100 rounded-bl-sm"
                      }`}
                    >
                      {isUser ? (
                        msg.content
                      ) : msg.content ? (
                        <div>
                          <div className="prose prose-invert prose-sm max-w-none space-y-2">
                            <ReactMarkdown>{msg.content}</ReactMarkdown>
                          </div>
                          {!streaming && (
                            <div className="mt-2 pt-1.5 border-t border-zinc-800/70 flex justify-end">
                              <button
                                type="button"
                                onClick={() => handleCopy(msg._id, msg.content)}
                                className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 cursor-pointer"
                              >
                                {copiedId === msg._id ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-400" />
                                    <span className="text-emerald-400">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <span className="text-zinc-400 animate-pulse">Typing...</span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Bar */}
        <div className="border-t border-zinc-800/80 bg-zinc-950 p-3 sm:p-4">
          <form
            onSubmit={handleSend}
            className="max-w-3xl mx-auto flex items-center gap-2 bg-zinc-900 border border-zinc-800 focus-within:border-indigo-500 rounded-2xl px-3.5 py-2"
          >
            <input
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder={`Message ${activeBot.name}...`}
              disabled={streaming}
              className="flex-1 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 outline-none py-1.5"
            />
            <button
              type="submit"
              disabled={streaming || !prompt.trim()}
              className="p-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ChatListItem({ convo, active, onSelect, onTogglePin, onDelete }) {
  return (
    <div
      onClick={onSelect}
      className={`group flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-xs cursor-pointer transition ${
        active
          ? "bg-zinc-800 text-white font-medium"
          : "text-zinc-300 hover:bg-zinc-800/60"
      }`}
    >
      <span className="truncate flex-1">{convo.title}</span>
      <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 shrink-0">
        <button
          type="button"
          onClick={onTogglePin}
          title={convo.isPinned ? "Unpin chat" : "Pin chat"}
          className={`p-1 rounded hover:bg-zinc-700 cursor-pointer ${
            convo.isPinned ? "text-amber-400" : "text-zinc-400"
          }`}
        >
          <Pin className="w-3.5 h-3.5" />
        </button>
        <button
          type="button"
          onClick={onDelete}
          title="Delete chat"
          className="p-1 rounded text-zinc-400 hover:text-red-400 hover:bg-zinc-700 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}