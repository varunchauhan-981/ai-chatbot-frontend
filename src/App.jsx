import { useEffect, useState } from "react";
import { authAPI, clearAuthSession, getStoredUser, getToken } from "./api/client";
import AuthPage from "./components/AuthPage";
import BotDashboard from "./components/BotDashboard";
import ChatWorkspace from "./components/ChatWorkspace";
import UserProfileModal from "./components/UserProfileModal";

export default function App() {
  const [user, setUser] = useState(() => getStoredUser());
  const [checkingAuth, setCheckingAuth] = useState(() => Boolean(getToken()));
  const [selectedBot, setSelectedBot] = useState(null);
  const [activeConversation, setActiveConversation] = useState(null);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setCheckingAuth(false);
      return;
    }

    authAPI
      .me()
      .then((me) => setUser(me))
      .catch(() => {
        clearAuthSession();
        setUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  const handleLogout = () => {
    clearAuthSession();
    setUser(null);
    setSelectedBot(null);
    setActiveConversation(null);
    setProfileOpen(false);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-zinc-950 text-zinc-400 flex items-center justify-center text-sm">
        Loading...
      </div>
    );
  }

  if (!user) {
    return <AuthPage onAuthSuccess={(loggedInUser) => setUser(loggedInUser)} />;
  }

  return (
    <>
      {!selectedBot ? (
        <BotDashboard
          user={user}
          onSelectBot={(bot, convo) => {
            setSelectedBot(bot);
            setActiveConversation(convo);
          }}
          onOpenProfile={() => setProfileOpen(true)}
          onLogout={handleLogout}
        />
      ) : (
        <ChatWorkspace
          user={user}
          activeBot={selectedBot}
          initialConversation={activeConversation}
          onBackToBots={() => {
            setSelectedBot(null);
            setActiveConversation(null);
          }}
          onOpenProfile={() => setProfileOpen(true)}
        />
      )}

      {profileOpen && (
        <UserProfileModal
          user={user}
          onClose={() => setProfileOpen(false)}
          onUserUpdated={(updatedUser) => setUser(updatedUser)}
        />
      )}
    </>
  );
}