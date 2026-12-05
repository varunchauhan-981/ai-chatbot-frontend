import { useState } from "react";
import { CheckCircle2, Eye, EyeOff, KeyRound, User, X } from "lucide-react";
import { authAPI, updateStoredUser } from "../api/client";

const ONLY_LETTERS_REGEX = /^[A-Za-z ]+$/;

export default function UserProfileModal({ user, onClose, onUserUpdated }) {
  const [name, setName] = useState(user?.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrentPwd, setShowCurrentPwd] = useState(false);
  const [showNewPwd, setShowNewPwd] = useState(false);

  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdMsg, setPwdMsg] = useState("");
  const [pwdErr, setPwdErr] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  const handleNameInput = (e) => {
    setName(e.target.value.replace(/[^A-Za-z ]/g, ""));
  };

  const handleUpdateName = async (e) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");

    const cleanName = name.trim().replace(/\s+/g, " ");
    if (!cleanName || !ONLY_LETTERS_REGEX.test(cleanName)) {
      setProfileErr("Name me sirf letters aur spaces hone chahiye.");
      return;
    }

    setSavingProfile(true);
    try {
      const res = await authAPI.updateProfile({ name: cleanName });
      updateStoredUser(res.user);
      onUserUpdated(res.user);
      setName(res.user.name);
      setProfileMsg(res.message || "Name updated successfully.");
    } catch (err) {
      setProfileErr(err.message);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg("");
    setPwdErr("");

    if (!currentPassword || !newPassword) {
      setPwdErr("Current password aur new password dono zaroori hain.");
      return;
    }

    if (newPassword.length < 6) {
      setPwdErr("New password kam se kam 6 characters ka hona chahiye.");
      return;
    }

    setSavingPwd(true);
    try {
      const res = await authAPI.changePassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setPwdMsg(res.message || "Password updated successfully.");
    } catch (err) {
      setPwdErr(err.message);
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-zinc-900 border border-zinc-800 rounded-2xl p-5 sm:p-6 text-zinc-100 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
          <div>
            <h2 className="text-lg font-semibold">User Dashboard & Account</h2>
            <p className="text-xs text-zinc-400">{user?.email}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Update Name Form */}
        <form onSubmit={handleUpdateName} className="mt-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <User className="w-4 h-4 text-indigo-400" />
            <span>Change Display Name</span>
          </div>

          {profileErr && (
            <div className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {profileErr}
            </div>
          )}
          {profileMsg && (
            <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{profileMsg}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={name}
              onChange={handleNameInput}
              placeholder="Enter new name (letters only)"
              className="flex-1 bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl px-3.5 py-2 text-sm outline-none"
            />
            <button
              type="submit"
              disabled={savingProfile}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-sm font-medium text-white transition cursor-pointer shrink-0"
            >
              {savingProfile ? "Saving..." : "Save Name"}
            </button>
          </div>
        </form>

        <hr className="my-6 border-zinc-800" />

        {/* Change Password Form */}
        <form onSubmit={handleChangePassword} className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
            <KeyRound className="w-4 h-4 text-indigo-400" />
            <span>Change Password</span>
          </div>

          {pwdErr && (
            <div className="px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-xs">
              {pwdErr}
            </div>
          )}
          {pwdMsg && (
            <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{pwdMsg}</span>
            </div>
          )}

          <div>
            <label className="block text-xs text-zinc-400 mb-1">Current Password</label>
            <div className="relative">
              <input
                type={showCurrentPwd ? "text" : "password"}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl pl-3.5 pr-10 py-2 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPwd((s) => !s)}
                className="text-zinc-400 hover:text-zinc-200 absolute right-3 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
              >
                {showCurrentPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs text-zinc-400 mb-1">New Password</label>
            <div className="relative">
              <input
                type={showNewPwd ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full bg-zinc-950 border border-zinc-800 focus:border-indigo-500 rounded-xl pl-3.5 pr-10 py-2 text-sm outline-none"
              />
              <button
                type="button"
                onClick={() => setShowNewPwd((s) => !s)}
                className="text-zinc-400 hover:text-zinc-200 absolute right-3 top-1/2 -translate-y-1/2 p-1 cursor-pointer"
              >
                {showNewPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={savingPwd}
            className="w-full mt-1 py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-sm font-medium text-white transition cursor-pointer"
          >
            {savingPwd ? "Updating Password..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}