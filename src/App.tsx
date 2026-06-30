import { useState } from "react";
import { User } from "firebase/auth";
import { SchoolDatabase, SpreadsheetInfo } from "./types";
import LiveWebsite from "./components/LiveWebsite";
import CmsDashboard from "./components/CmsDashboard";
import PublishGuide from "./components/PublishGuide";
import { 
  Monitor, 
  Settings, 
  HelpCircle, 
  BookOpen, 
  ExternalLink,
  ChevronRight,
  Database
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Navigation tabs
  const [activePanel, setActivePanel] = useState<"preview" | "cms" | "guide">("preview");

  // Dual language state ("en" or "id")
  const [language, setLanguage] = useState<"en" | "id">(() => {
    return (localStorage.getItem("preferred_lang") as "en" | "id") || "en";
  });

  const handleLanguageChange = (lang: "en" | "id") => {
    setLanguage(lang);
    localStorage.setItem("preferred_lang", lang);
  };

  // Shared authenticated states
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);

  // Connected spreadsheet information
  const [spreadsheet, setSpreadsheet] = useState<SpreadsheetInfo | null>(null);

  // Live database records loaded from Google Sheets (null falls back to realistic mock previews)
  const [cmsData, setCmsData] = useState<SchoolDatabase | null>(null);

  const handleAuthSuccess = (currentUser: User, token: string) => {
    setUser(currentUser);
    setAccessToken(token);
  };

  const handleAuthLogout = () => {
    setUser(null);
    setAccessToken(null);
  };

  const handleSpreadsheetConnect = (info: SpreadsheetInfo) => {
    setSpreadsheet(info);
  };

  const handleSpreadsheetDisconnect = () => {
    setSpreadsheet(null);
    setCmsData(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      
      {/* Universal Workspace Control bar */}
      <nav className="bg-slate-900 text-slate-100 border-b border-slate-800 sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            
            {/* Title / Brand */}
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 bg-brand-orange rounded-xl flex items-center justify-center text-white font-bold shadow-sm">
                <Database className="h-5 w-5" />
              </div>
              <div className="hidden sm:block">
                <h1 className="text-sm font-black tracking-tight text-white leading-none">
                  {language === "en" ? "School CMS Portal" : "Portal CMS Sekolah"}
                </h1>
                <p className="text-[9px] uppercase font-mono tracking-wider text-slate-400 font-bold mt-1">
                  {language === "en" ? "Google Workspace Engine" : "Mesin Google Workspace"}
                </p>
              </div>
            </div>

            {/* Dashboard Selector */}
            <div className="flex items-center bg-slate-950/45 p-1 rounded-2xl border border-slate-800/80 gap-1">
              <button
                onClick={() => setActivePanel("preview")}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  activePanel === "preview"
                    ? "bg-brand-blue text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Monitor className="h-4 w-4" />
                <span className="hidden md:inline">
                  {language === "en" ? "Live Preview" : "Pratinjau Langsung"}
                </span>
              </button>

              <button
                onClick={() => setActivePanel("cms")}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  activePanel === "cms"
                    ? "bg-brand-blue text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Settings className="h-4 w-4" />
                <span className="hidden md:inline">
                  {language === "en" ? "CMS Database" : "Database CMS"}
                </span>
              </button>

              <button
                onClick={() => setActivePanel("guide")}
                className={`flex items-center gap-2 px-3.5 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  activePanel === "guide"
                    ? "bg-brand-blue text-white shadow-sm"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <HelpCircle className="h-4 w-4" />
                <span className="hidden md:inline">
                  {language === "en" ? "Handover Guide" : "Panduan Serah Terima"}
                </span>
              </button>
            </div>

            {/* Account indicators and Language Selector */}
            <div className="flex items-center gap-3">
              {/* Language Selector */}
              <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-[10px] font-mono">
                <button 
                  onClick={() => handleLanguageChange("en")} 
                  className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                    language === "en" 
                      ? "bg-brand-blue text-white font-black" 
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  EN
                </button>
                <button 
                  onClick={() => handleLanguageChange("id")} 
                  className={`px-2 py-0.5 rounded-md font-bold transition-all ${
                    language === "id" 
                      ? "bg-brand-blue text-white font-black" 
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  ID
                </button>
              </div>

              {user ? (
                <div className="flex items-center gap-2">
                  <div className="hidden lg:block text-right">
                    <p className="text-[10px] text-slate-400 uppercase font-mono leading-none">
                      {language === "en" ? "Authorized Admin" : "Admin Terotorisasi"}
                    </p>
                    <p className="text-xs text-slate-200 font-bold mt-0.5">{user.displayName?.split(" ")[0]}</p>
                  </div>
                  <img 
                    src={user.photoURL || ""} 
                    alt={user.displayName || "Admin"} 
                    className="h-8 w-8 rounded-full border border-slate-700 bg-slate-800" 
                  />
                </div>
              ) : (
                <span className="text-[10px] uppercase font-mono text-slate-400 bg-slate-800 border border-slate-700 px-2.5 py-1 rounded-full font-bold">
                  {language === "en" ? "OFFLINE PREVIEW" : "PRATINJAU OFFLINE"}
                </span>
              )}
            </div>

          </div>
        </div>
      </nav>

      {/* Main Content Area */}
      <div className="flex-grow">
        <AnimatePresence mode="wait">
          {activePanel === "preview" && (
            <motion.div
              key="preview_panel"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <LiveWebsite 
                data={cmsData} 
                spreadsheetName={spreadsheet?.name}
                isCustomDatabase={!!spreadsheet}
                language={language}
                onLanguageChange={handleLanguageChange}
              />
            </motion.div>
          )}

          {activePanel === "cms" && (
            <motion.div
              key="cms_panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="py-6 px-4"
            >
              <CmsDashboard
                accessToken={accessToken}
                user={user}
                onAuthSuccess={handleAuthSuccess}
                onAuthLogout={handleAuthLogout}
                spreadsheet={spreadsheet}
                onSpreadsheetConnect={handleSpreadsheetConnect}
                onSpreadsheetDisconnect={handleSpreadsheetDisconnect}
                cmsData={cmsData}
                onDataRefresh={setCmsData}
                language={language}
              />
            </motion.div>
          )}

          {activePanel === "guide" && (
            <motion.div
              key="guide_panel"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              className="py-10 px-4"
            >
              <PublishGuide language={language} />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
}
