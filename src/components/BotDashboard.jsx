import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  LogOut,
  MessageSquare,
  ShieldCheck,
  UserCog
} from "lucide-react";
import { chatAPI } from "../api/client";
import { BotIcon, getAccentClasses } from "../utils/botIcons";

export default function BotDashboard({
  user,
  onSelectBot,
  onOpenProfile,
  onLogout
}) {
  const [bots, setBots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openingBotId, setOpeningBotId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    chatAPI
      .getBots()
      .then((data) => {
        if (active) setBots(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCardClick = async (bot) => {
    if (openingBotId) return;
    setOpeningBotId(bot.id);
    setError("");
    try {
      const convo = await chatAPI.createConversation({
        botId: bot.id,
        title: `New ${bot.name} Chat`
      });
      onSelectBot(bot, convo);
    } catch (err) {
      setError(err.message);
      setOpeningBotId("");
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col">
      <header className="border-b border-zinc-800/80 bg-zinc-900/60 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/15 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
              <MessageSquare className="w-4 h-4" />
            </div>
            <span className="font-semibold text-base">AI Chat Bot</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onOpenProfile}
              className="flex items-center gap-1.5 text-xs sm:text-sm px-3 py-1.5 rounded-lg bg-zinc-800/90 hover:bg-zinc-700 text-zinc-200 transition cursor-pointer"
            >
              <UserCog className="w-4 h-4 text-indigo-400" />
              <span className="max-w-[110px] sm:max-w-[160px] truncate">
                {user?.name || "Profile"}
              </span>
            </button>

            <button
              type="button"
              onClick={onLogout}
              className="flex items-center gap-1.5 text-xs sm:text-sm px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 flex-1">
        <div className="mb-8">
          <div className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-300 mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>6 Specialized AI Assistants • Strict Domain Guardrails</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Choose a Specialist Bot
          </h1>
          <p className="text-sm sm:text-base text-zinc-400 mt-1.5 max-w-2xl">
            Har bot apne specific domain ke sawalon ka jawab dega. Out-of-scope sawalon par bot politely mana karke sahi bot suggest karega.
          </p>
        </div>

        {error && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-44 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 animate-pulse"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {bots.map((bot) => {
              const isOpening = openingBotId === bot.id;
              return (
                <button
                  key={bot.id}
                  type="button"
                  onClick={() => handleCardClick(bot)}
                  disabled={Boolean(openingBotId)}
                  className="text-left group bg-zinc-900/70 hover:bg-zinc-900 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-5 transition flex flex-col justify-between cursor-pointer disabled:opacity-70"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-4">
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center ${getAccentClasses(
                          bot.accent
                        )}`}
                      >
                        <BotIcon name={bot.icon} className="w-5 h-5" />
                      </div>
                      <span className="p-1.5 rounded-lg text-zinc-500 group-hover:text-zinc-200 group-hover:bg-zinc-800 transition">
                        <ArrowUpRight className="w-4 h-4" />
                      </span>
                    </div>

                    <h2 className="text-lg font-semibold text-zinc-100">{bot.name}</h2>
                    <p className="text-xs font-medium text-indigo-400 mt-0.5">{bot.domain}</p>
                    <p className="text-sm text-zinc-400 mt-2.5 leading-relaxed">
                      {bot.description}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-zinc-800/80 flex items-center justify-between text-xs text-zinc-400">
                    <span>{isOpening ? "Opening chat..." : "Start conversation"}</span>
                    <span className="text-zinc-500 group-hover:text-zinc-300">Strict Scope</span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}