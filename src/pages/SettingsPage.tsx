"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { motion } from "framer-motion";
import { Settings, Globe, Moon, Sun, Key, User, Shield, Bell } from "lucide-react";

export const SettingsPage = () => {
  const { t, i18n } = useTranslation();
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [language, setLanguage] = useState(i18n.language);
  const [role, setRole] = useState("operator");
  const [notifications, setNotifications] = useState(true);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    document.documentElement.classList.toggle("dark", newTheme === "dark");
  };

  const changeLanguage = (lng: string) => {
    setLanguage(lng);
    i18n.changeLanguage(lng);
    localStorage.setItem("raksha360-language", lng);
  };

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-3xl font-bold text-foreground mb-2">{t("settings.title")}</h1>
        <p className="text-muted-foreground">{t("settings.description")}</p>
      </motion.div>

      {/* Settings Sections */}
      <div className="space-y-6">
        {/* Appearance */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            {theme === "dark" ? (
              <Moon className="w-6 h-6 text-[#ff6f00]" />
            ) : (
              <Sun className="w-6 h-6 text-[#ff6f00]" />
            )}
            <h2 className="text-xl font-semibold text-foreground">Appearance</h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Theme</p>
              <p className="text-sm text-muted-foreground">Choose your preferred theme</p>
            </div>
            <button
              onClick={toggleTheme}
              className="px-4 py-2 bg-[#042a5f] text-white rounded-lg hover:bg-[#042a5f]/90 transition-colors"
            >
              {theme === "dark" ? "Switch to Light" : "Switch to Dark"}
            </button>
          </div>
        </motion.div>

        {/* Language */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Globe className="w-6 h-6 text-[#ff6f00]" />
            <h2 className="text-xl font-semibold text-foreground">Language</h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Interface Language</p>
              <p className="text-sm text-muted-foreground">Select your preferred language</p>
            </div>
            <select
              value={language}
              onChange={(e) => changeLanguage(e.target.value)}
              className="px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[#0ea5a4]"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="pa">ਪੰਜਾਬੀ (Punjabi)</option>
            </select>
          </div>
        </motion.div>

        {/* User Role */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-6 h-6 text-[#ff6f00]" />
            <h2 className="text-xl font-semibold text-foreground">User Role</h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Access Level</p>
              <p className="text-sm text-muted-foreground">Your current role and permissions</p>
            </div>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[#0ea5a4]"
            >
              <option value="viewer">Viewer</option>
              <option value="operator">Operator</option>
              <option value="admin">Admin</option>
            </select>
          </div>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Bell className="w-6 h-6 text-[#ff6f00]" />
            <h2 className="text-xl font-semibold text-foreground">Notifications</h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-foreground">Alert Notifications</p>
              <p className="text-sm text-muted-foreground">Receive real-time emergency alerts</p>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`w-12 h-6 rounded-full transition-colors ${
                notifications ? "bg-[#0ea5a4]" : "bg-muted"
              }`}
            >
              <div
                className={`w-5 h-5 rounded-full bg-white transition-transform ${
                  notifications ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>
        </motion.div>

        {/* API Configuration */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <Key className="w-6 h-6 text-[#ff6f00]" />
            <h2 className="text-xl font-semibold text-foreground">API Configuration</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                OpenMeteo API Key
              </label>
              <input
                type="password"
                placeholder="Enter API key..."
                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[#0ea5a4]"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Used for weather data integration
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Gemini API Key
              </label>
              <input
                type="password"
                placeholder="Enter API key..."
                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[#0ea5a4]"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Used for AI-powered decision support
              </p>
            </div>
          </div>
          <div className="mt-6 p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
            <p className="text-sm text-amber-600 dark:text-amber-400">
              ⚠️ For security, API keys should be stored server-side in environment variables.
            </p>
          </div>
        </motion.div>

        {/* User Profile */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-card/50 backdrop-blur-sm border border-border rounded-2xl p-6"
        >
          <div className="flex items-center gap-3 mb-6">
            <User className="w-6 h-6 text-[#ff6f00]" />
            <h2 className="text-xl font-semibold text-foreground">User Profile</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Name</label>
              <input
                type="text"
                defaultValue="Emergency Operator"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[#0ea5a4]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Email</label>
              <input
                type="email"
                defaultValue="operator@raksha360.gov.in"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[#0ea5a4]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Department</label>
              <input
                type="text"
                defaultValue="Emergency Response"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg text-foreground focus:outline-none focus:ring-2 focus:ring-[#0ea5a4]"
              />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Save Button */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="flex justify-end"
      >
        <button className="px-6 py-3 bg-[#0ea5a4] text-white rounded-lg hover:bg-[#0ea5a4]/90 transition-colors font-medium">
          Save Changes
        </button>
      </motion.div>
    </div>
  );
};