import {
  Wallet,
  Briefcase,
  Dumbbell,
  Code2,
  Scale,
  BookOpen,
  Bot,
  Sparkles
} from "lucide-react";

const ICON_MAP = {
  Wallet,
  Briefcase,
  Dumbbell,
  Code2,
  Scale,
  BookOpen,
  Sparkles
};

const ACCENT_MAP = {
  emerald: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  blue: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  orange: "bg-orange-500/15 text-orange-400 border-orange-500/30",
  violet: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  amber: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  cyan: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30"
};

export function BotIcon({ name, className = "w-5 h-5" }) {
  const IconComponent = ICON_MAP[name] || Bot;
  return <IconComponent className={className} />;
}

export function getAccentClasses(accent) {
  return ACCENT_MAP[accent] || "bg-indigo-500/15 text-indigo-400 border-indigo-500/30";
}