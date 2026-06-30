import React, { useState, useEffect, useRef } from "react";
import { User } from "firebase/auth";
import { SchoolDatabase, Announcement, NewsItem, Teacher, GalleryItem, TableName, SpreadsheetInfo } from "../types";
import { 
  googleSignIn, 
  logout, 
  initAuth 
} from "../lib/firebase";
import { 
  listUserSpreadsheets, 
  createCmsSpreadsheet, 
  fetchCmsData, 
  appendRow, 
  updateRow, 
  deleteRow, 
  uploadFileToDrive 
} from "../lib/googleApi";
import { 
  FileSpreadsheet, 
  Database, 
  Plus, 
  Trash2, 
  Edit3, 
  UploadCloud, 
  Sparkles, 
  LogOut, 
  Check, 
  RefreshCw, 
  ExternalLink, 
  BookOpen, 
  AlertCircle,
  FileText,
  UserCheck,
  Image,
  ChevronRight,
  Info,
  Flame,
  Search,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface CmsDashboardProps {
  accessToken: string | null;
  user: User | null;
  onAuthSuccess: (user: User, token: string) => void;
  onAuthLogout: () => void;
  spreadsheet: SpreadsheetInfo | null;
  onSpreadsheetConnect: (info: SpreadsheetInfo) => void;
  onSpreadsheetDisconnect: () => void;
  cmsData: SchoolDatabase | null;
  onDataRefresh: (data: SchoolDatabase) => void;
  language: "en" | "id";
}

export default function CmsDashboard({
  accessToken,
  user,
  onAuthSuccess,
  onAuthLogout,
  spreadsheet,
  onSpreadsheetConnect,
  onSpreadsheetDisconnect,
  cmsData,
  onDataRefresh,
  language,
}: CmsDashboardProps) {
  // Auth state
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [connectingDb, setConnectingDb] = useState(false);
  const [spreadsheetsList, setSpreadsheetsList] = useState<{ id: string; name: string }[]>([]);
  const [selectedSheetId, setSelectedSheetId] = useState("");

  // CMS active section
  const [activeTable, setActiveTable] = useState<TableName>("Announcements");
  const [dbError, setDbError] = useState<string | null>(null);

  // Forms
  const [isEditing, setIsEditing] = useState<number | null>(null); // row number being edited
  const [announcementForm, setAnnouncementForm] = useState<Omit<Announcement, "ID">>({
    Title: "",
    Category: "Academic",
    Date: new Date().toISOString().split("T")[0],
    Description: "",
    File_URL: ""
  });
  const [newsForm, setNewsForm] = useState<Omit<NewsItem, "ID">>({
    Title: "",
    Date: new Date().toISOString().split("T")[0],
    Content: "",
    Image_URL: ""
  });
  const [teacherForm, setTeacherForm] = useState<Omit<Teacher, "ID">>({
    Name: "",
    Role: "",
    Photo_URL: ""
  });
  const [galleryForm, setGalleryForm] = useState<Omit<GalleryItem, "ID">>({
    Title: "",
    Category: "Campus",
    Image_URL: ""
  });

  // Action loading states
  const [submittingRow, setSubmittingRow] = useState(false);
  const [deletingRowId, setDeletingRowId] = useState<number | null>(null);
  const [refreshingData, setRefreshingData] = useState(false);

  // File Upload states
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(false);

  // Gemini AI Optimization states
  const [aiOptimizing, setAiOptimizing] = useState<string | null>(null);
  const [aiSuggestion, setAiSuggestion] = useState<string | null>(null);

  // Initialize auth state
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        onAuthSuccess(currentUser, token);
        setLoadingAuth(false);
      },
      () => {
        setLoadingAuth(false);
      }
    );
    return () => unsubscribe();
  }, []);

  // Fetch available spreadsheets once authenticated
  useEffect(() => {
    if (accessToken && user) {
      listUserSpreadsheets(accessToken)
        .then(list => setSpreadsheetsList(list))
        .catch(err => console.error("Error retrieving spreadsheet lists:", err));
    }
  }, [accessToken, user]);

  // Handle User Login
  const handleLogin = async () => {
    try {
      setLoadingAuth(true);
      const res = await googleSignIn();
      if (res) {
        onAuthSuccess(res.user, res.accessToken);
      }
    } catch (err: any) {
      console.error("Authentication failed:", err);
    } finally {
      setLoadingAuth(false);
    }
  };

  // Handle User Logout
  const handleLogout = async () => {
    await logout();
    onAuthLogout();
    onSpreadsheetDisconnect();
  };

  // Connect existing Spreadsheet
  const handleConnectSpreadsheet = async (sheetId: string) => {
    if (!sheetId || !accessToken) return;
    setConnectingDb(true);
    setDbError(null);
    try {
      const list = spreadsheetsList.length > 0 ? spreadsheetsList : await listUserSpreadsheets(accessToken);
      const matched = list.find(s => s.id === sheetId);
      const sheetName = matched ? matched.name : "School_CMS_Database";

      // Verify and load initial data
      const data = await fetchCmsData(sheetId, accessToken);
      onSpreadsheetConnect({
        id: sheetId,
        name: sheetName,
        url: `https://docs.google.com/spreadsheets/d/${sheetId}/edit`,
      });
      onDataRefresh(data);
    } catch (err: any) {
      console.error("Connect DB error:", err);
      setDbError("Unable to read data from this sheet. Make sure it has the correct table tabs (Announcements, News, Teachers, Gallery) and headers.");
    } finally {
      setConnectingDb(false);
    }
  };

  // Bootstrap a brand new "School_CMS_Database"
  const handleBootstrapCms = async () => {
    if (!accessToken) return;
    setConnectingDb(true);
    setDbError(null);
    try {
      const sheetInfo = await createCmsSpreadsheet(accessToken);
      const data = await fetchCmsData(sheetInfo.id, accessToken);
      
      onSpreadsheetConnect({
        id: sheetInfo.id,
        name: "School_CMS_Database",
        url: sheetInfo.url,
      });
      onDataRefresh(data);

      // Refresh drive lists
      const freshList = await listUserSpreadsheets(accessToken);
      setSpreadsheetsList(freshList);
    } catch (err: any) {
      console.error("Bootstrap error:", err);
      setDbError("Database creation failed. Please check your internet connection and permissions.");
    } finally {
      setConnectingDb(false);
    }
  };

  // Refresh entire CMS Spreadsheet data
  const handleRefreshData = async () => {
    if (!spreadsheet || !accessToken) return;
    setRefreshingData(true);
    try {
      const data = await fetchCmsData(spreadsheet.id, accessToken);
      onDataRefresh(data);
    } catch (err: any) {
      console.error("Refresh error:", err);
    } finally {
      setRefreshingData(false);
    }
  };

  // File upload to Google Drive Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: "File_URL" | "Image_URL" | "Photo_URL") => {
    const file = e.target.files?.[0];
    if (!file || !accessToken) return;

    setUploadingField(fieldName);
    setUploadProgress(true);
    try {
      const fileUrl = await uploadFileToDrive(file, accessToken);
      
      // Update form field
      if (activeTable === "Announcements") {
        setAnnouncementForm(prev => ({ ...prev, File_URL: fileUrl }));
      } else if (activeTable === "News") {
        setNewsForm(prev => ({ ...prev, Image_URL: fileUrl }));
      } else if (activeTable === "Teachers") {
        setTeacherForm(prev => ({ ...prev, Photo_URL: fileUrl }));
      } else if (activeTable === "Gallery") {
        setGalleryForm(prev => ({ ...prev, Image_URL: fileUrl }));
      }
    } catch (err: any) {
      alert("Asset upload failed. Please try again.");
    } finally {
      setUploadingField(null);
      setUploadProgress(false);
    }
  };

  // Gemini AI text content generation API
  const handleGeminiEnhance = async (type: "bio" | "news" | "announcement", content: string, context?: any) => {
    if (!content.trim()) return;
    setAiOptimizing(type);
    setAiSuggestion(null);
    try {
      const response = await fetch("/api/gemini/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, content, context }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "AI Endpoint returned an error.");
      }
      const data = await response.json();
      setAiSuggestion(data.result);
    } catch (err: any) {
      console.error(err);
      alert(`AI Polish failed: ${err.message}`);
    } finally {
      setAiOptimizing(null);
    }
  };

  // Confirm and Apply AI optimization
  const applyAiSuggestion = () => {
    if (!aiSuggestion) return;
    if (activeTable === "Announcements") {
      setAnnouncementForm(prev => ({ ...prev, Description: aiSuggestion }));
    } else if (activeTable === "News") {
      setNewsForm(prev => ({ ...prev, Content: aiSuggestion }));
    } else if (activeTable === "Teachers") {
      setTeacherForm(prev => ({ ...prev, Role: aiSuggestion }));
    }
    setAiSuggestion(null);
  };

  // Submit Add or Edit Row Form
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!spreadsheet || !accessToken) return;

    setSubmittingRow(true);
    try {
      let rowValues: string[] = [];
      const id = isEditing ? String(isEditing) : `ID_${Date.now().toString().slice(-6)}`;

      if (activeTable === "Announcements") {
        rowValues = [id, announcementForm.Title, announcementForm.Category, announcementForm.Date, announcementForm.Description, announcementForm.File_URL];
      } else if (activeTable === "News") {
        rowValues = [id, newsForm.Title, newsForm.Date, newsForm.Content, newsForm.Image_URL];
      } else if (activeTable === "Teachers") {
        rowValues = [id, teacherForm.Name, teacherForm.Role, teacherForm.Photo_URL];
      } else if (activeTable === "Gallery") {
        rowValues = [id, galleryForm.Title, galleryForm.Category, galleryForm.Image_URL];
      }

      if (isEditing) {
        // Confirmation before mutation
        const confirmed = window.confirm(`Apply changes and update Row #${isEditing} inside '${activeTable}' sheet?`);
        if (!confirmed) {
          setSubmittingRow(false);
          return;
        }
        await updateRow(spreadsheet.id, activeTable, isEditing, rowValues, accessToken);
      } else {
        await appendRow(spreadsheet.id, activeTable, rowValues, accessToken);
      }

      // Reset forms and state
      handleCancelEdit();
      
      // Refresh list data
      const data = await fetchCmsData(spreadsheet.id, accessToken);
      onDataRefresh(data);
    } catch (err: any) {
      alert(`Transaction failed: ${err.message}`);
    } finally {
      setSubmittingRow(false);
    }
  };

  // Delete Row Handler with Mandatory Confirmation
  const handleDeleteRow = async (rowNum: number) => {
    if (!spreadsheet || !accessToken) return;

    const confirmed = window.confirm(`Warning: Are you absolutely sure you want to permanently delete row #${rowNum} inside the '${activeTable}' sheet? This cannot be undone.`);
    if (!confirmed) return;

    setDeletingRowId(rowNum);
    try {
      await deleteRow(spreadsheet.id, activeTable, rowNum, accessToken);
      const data = await fetchCmsData(spreadsheet.id, accessToken);
      onDataRefresh(data);
    } catch (err: any) {
      alert(`Delete failed: ${err.message}`);
    } finally {
      setDeletingRowId(null);
    }
  };

  // Populate Edit states
  const handleStartEdit = (rowNum: number, rowData: any) => {
    setIsEditing(rowNum);
    if (activeTable === "Announcements") {
      setAnnouncementForm({
        Title: rowData.Title,
        Category: rowData.Category,
        Date: rowData.Date,
        Description: rowData.Description,
        File_URL: rowData.File_URL
      });
    } else if (activeTable === "News") {
      setNewsForm({
        Title: rowData.Title,
        Date: rowData.Date,
        Content: rowData.Content,
        Image_URL: rowData.Image_URL
      });
    } else if (activeTable === "Teachers") {
      setTeacherForm({
        Name: rowData.Name,
        Role: rowData.Role,
        Photo_URL: rowData.Photo_URL
      });
    } else if (activeTable === "Gallery") {
      setGalleryForm({
        Title: rowData.Title,
        Category: rowData.Category,
        Image_URL: rowData.Image_URL
      });
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(null);
    setAiSuggestion(null);
    // Reset forms
    setAnnouncementForm({
      Title: "",
      Category: "Academic",
      Date: new Date().toISOString().split("T")[0],
      Description: "",
      File_URL: ""
    });
    setNewsForm({
      Title: "",
      Date: new Date().toISOString().split("T")[0],
      Content: "",
      Image_URL: ""
    });
    setTeacherForm({
      Name: "",
      Role: "",
      Photo_URL: ""
    });
    setGalleryForm({
      Title: "",
      Category: "Campus",
      Image_URL: ""
    });
  };

  // Loading indicator for Auth
  if (loadingAuth) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-4">
        <RefreshCw className="h-10 w-10 text-blue-900 animate-spin" />
        <p className="text-sm font-mono text-slate-500">
          {language === "en" ? "Connecting Google Workspace Accounts..." : "Menghubungkan Akun Google Workspace..."}
        </p>
      </div>
    );
  }

  // LOGIN PAGE
  if (!user || !accessToken) {
    return (
      <div className="max-w-md mx-auto my-12 bg-white rounded-3xl border border-slate-100 shadow-xl p-8 space-y-6 text-center">
        <div className="h-14 w-14 bg-blue-100 rounded-2xl flex items-center justify-center text-blue-900 mx-auto shadow-md">
          <Database className="h-7 w-7" />
        </div>
        
        <div className="space-y-2">
          <h2 className="text-2xl font-serif font-black text-slate-900">
            {language === "en" ? "CMS Database Console" : "Konsol Database CMS"}
          </h2>
          <p className="text-sm text-slate-500 leading-relaxed">
            {language === "en" 
              ? "Authenticates using your school administrator Google account to connect a CMS spreadsheet in Google Drive and upload website assets."
              : "Melakukan autentikasi menggunakan akun Google administrator sekolah Anda untuk menghubungkan spreadsheet CMS di Google Drive dan mengunggah aset situs web."}
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 text-xs text-left border border-slate-100 space-y-2 text-slate-600 leading-normal">
          <p className="font-bold text-slate-700 flex items-center gap-1">
            <Info className="h-3.5 w-3.5 text-blue-900" />
            {language === "en" ? "Workspace Permissions Required:" : "Izin Workspace yang Diperlukan:"}
          </p>
          <ul className="list-disc list-inside space-y-1">
            <li>{language === "en" ? "Access your Google Sheets CMS" : "Mengakses CMS Google Sheets Anda"}</li>
            <li>{language === "en" ? "Upload attachments and files to Drive" : "Mengunggah lampiran dan file ke Drive"}</li>
          </ul>
        </div>

        {/* Official Google Material Sign-In Button */}
        <button 
          onClick={handleLogin}
          className="w-full flex items-center justify-center gap-3 px-5 py-3 border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 font-bold text-sm rounded-xl transition-all shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-900 cursor-pointer"
        >
          <svg version="1.1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" className="h-5 w-5">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
          </svg>
          <span>{language === "en" ? "Sign in with Google" : "Masuk dengan Google"}</span>
        </button>
      </div>
    );
  }

  // UNCONNECTED DATABASE - PICKER PAGE
  if (!spreadsheet) {
    return (
      <div className="max-w-3xl mx-auto space-y-8 p-2 sm:p-6">
        {/* User Profile Ribbon */}
        <div className="flex justify-between items-center bg-white rounded-2xl border border-slate-100 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <img src={user.photoURL || ""} alt={user.displayName || "Admin"} className="h-9 w-9 rounded-full bg-slate-100 border border-slate-200" />
            <div>
              <p className="text-xs text-slate-400">
                {language === "en" ? "Authenticated Administrator" : "Administrator Terautentikasi"}
              </p>
              <h4 className="font-bold text-slate-800 text-sm">{user.displayName}</h4>
            </div>
          </div>
          <button onClick={handleLogout} className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors flex items-center gap-1.5 text-xs font-bold font-mono">
            <LogOut className="h-4 w-4" />
            {language === "en" ? "Sign Out" : "Keluar"}
          </button>
        </div>

        {/* Database Connection Hub */}
        <div className="grid md:grid-cols-2 gap-8">
          {/* Option A: Quick Bootstrap */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-md p-6 sm:p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="h-12 w-12 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-900">
                <Flame className="h-6 w-6 text-blue-900 fill-blue-900" />
              </div>
              <h3 className="text-xl font-serif font-bold text-slate-900">
                {language === "en" ? "Bootstrap New Database" : "Inisialisasi Database Baru"}
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                {language === "en"
                  ? "Creates a new spreadsheet called 'School_CMS_Database' automatically preconfigured with all the required pages (Announcements, News, Teachers, Gallery) and column header rows inside your Google Sheets."
                  : "Membuat spreadsheet baru bernama 'School_CMS_Database' secara otomatis yang dikonfigurasi sebelumnya dengan semua halaman yang diperlukan (Pengumuman, Berita, Guru, Galeri) dan baris header kolom di dalam Google Sheets Anda."}
              </p>
            </div>
            <button
              onClick={handleBootstrapCms}
              disabled={connectingDb}
              className="w-full mt-6 py-3 bg-blue-900 hover:bg-blue-800 active:bg-blue-950 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
            >
              {connectingDb ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {language === "en" ? "Bootstrap School CMS Database" : "Inisialisasi Database CMS Sekolah"}
            </button>
          </div>

          {/* Option B: Search Drive files */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-md p-6 sm:p-8 space-y-6 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="h-12 w-12 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-600">
                <FileSpreadsheet className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-serif font-bold text-slate-900">
                {language === "en" ? "Link Existing Spreadsheet" : "Hubungkan Spreadsheet yang Ada"}
              </h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                {language === "en"
                  ? "Connect an existing spreadsheet from your Google Drive. Ensure the sheet conforms to the 4-tab template structure to allow proper preview rendering."
                  : "Hubungkan spreadsheet yang ada dari Google Drive Anda. Pastikan lembar tersebut sesuai dengan struktur templat 4-tab untuk memungkinkan rendering pratinjau yang tepat."}
              </p>
              
              <div className="space-y-1.5 pt-2">
                <label className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest block">
                  {language === "en" ? "Choose Spreadsheet" : "Pilih Spreadsheet"}
                </label>
                <select
                  value={selectedSheetId}
                  onChange={(e) => setSelectedSheetId(e.target.value)}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-700"
                >
                  <option value="">{language === "en" ? "Select a drive file..." : "Pilih file drive..."}</option>
                  {spreadsheetsList.map(sheet => (
                    <option key={sheet.id} value={sheet.id}>
                      {sheet.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <button
              onClick={() => handleConnectSpreadsheet(selectedSheetId)}
              disabled={!selectedSheetId || connectingDb}
              className="w-full mt-6 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-white font-bold text-sm rounded-xl transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
            >
              {connectingDb ? <RefreshCw className="h-4 w-4 animate-spin" /> : <ChevronRight className="h-4 w-4" />}
              {language === "en" ? "Connect Selected Sheet" : "Hubungkan Sheet Terpilih"}
            </button>
          </div>
        </div>

        {/* Database Error Banner */}
        {dbError && (
          <div className="bg-red-50 border border-red-100 rounded-2xl p-4 flex gap-3 text-red-800">
            <AlertCircle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-bold text-sm font-serif">
                {language === "en" ? "Database Connection Error" : "Kesalahan Koneksi Database"}
              </h4>
              <p className="text-xs leading-normal">{dbError}</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ACTIVE MAIN CMS DASHBOARD
  return (
    <div className="max-w-7xl mx-auto space-y-8 p-2 sm:p-6 pb-20">
      {/* Connected Header Ribbon */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
          <div className="h-12 w-12 bg-emerald-50 rounded-2xl border border-emerald-100 flex items-center justify-center text-emerald-600 shadow-sm">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-mono uppercase bg-emerald-100 border border-emerald-200 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                {language === "en" ? "ACTIVE WORKSPACE DB" : "DATABASE WORKSPACE AKTIF"}
              </span>
              <span className="text-xs font-mono text-slate-400">ID: {spreadsheet.id.slice(0, 12)}...</span>
            </div>
            <h3 className="font-serif font-black text-xl text-slate-900 mt-1 flex items-center gap-2">
              {spreadsheet.name}
              <a href={spreadsheet.url} target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-900" title={language === "en" ? "Open Google Sheet directly" : "Buka Google Sheet langsung"}>
                <ExternalLink className="h-4 w-4" />
              </a>
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button 
            onClick={handleRefreshData}
            disabled={refreshingData}
            className="px-4 py-2 bg-slate-50 hover:bg-slate-100 active:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl flex items-center gap-1.5 border border-slate-200 shadow-sm disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshingData ? "animate-spin" : ""}`} />
            {language === "en" ? "Refresh Data" : "Segarkan Data"}
          </button>
          
          <button 
            onClick={onSpreadsheetDisconnect}
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-500 text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            {language === "en" ? "Disconnect Sheet" : "Putuskan Sambungan"}
          </button>

          <button 
            onClick={handleLogout}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm"
          >
            <LogOut className="h-3.5 w-3.5" />
            {language === "en" ? "Logout" : "Keluar"}
          </button>
        </div>
      </div>

      {/* Main CMS Body Panel */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        
        {/* Table Selector sidebar (4 Tables) */}
        <div className="lg:col-span-3 space-y-4">
          <div className="bg-white rounded-3xl border border-slate-100 p-4 shadow-sm space-y-1.5">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest px-3 block mb-2">
              {language === "en" ? "CMS Database Tabs" : "Tab Database CMS"}
            </span>
            
            {(["Announcements", "News", "Teachers", "Gallery"] as TableName[]).map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTable(tab);
                  handleCancelEdit();
                }}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 text-xs font-bold rounded-xl transition-all ${
                  activeTable === tab
                    ? "bg-blue-900 text-white shadow-md shadow-blue-900/10"
                    : "text-slate-600 hover:text-blue-900 hover:bg-slate-50"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {tab === "Announcements" ? <FileText className="h-4 w-4" /> :
                   tab === "News" ? <BookOpen className="h-4 w-4" /> :
                   tab === "Teachers" ? <UserCheck className="h-4 w-4" /> :
                   <Image className="h-4 w-4" />}
                  {tab === "Announcements" ? (language === "en" ? "Announcements" : "Pengumuman") :
                   tab === "News" ? (language === "en" ? "News" : "Berita") :
                   tab === "Teachers" ? (language === "en" ? "Teachers" : "Guru") :
                   (language === "en" ? "Gallery" : "Galeri")}
                </div>
                <span className={`text-[10px] px-2 py-0.5 rounded-full font-mono ${
                  activeTable === tab ? "bg-white/10 text-blue-100" : "bg-slate-100 text-slate-500"
                }`}>
                  {tab === "Announcements" ? cmsData?.announcements?.length || 0 :
                   tab === "News" ? cmsData?.news?.length || 0 :
                   tab === "Teachers" ? cmsData?.teachers?.length || 0 :
                   cmsData?.gallery?.length || 0}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* CMS CRUD Interface and Tables list */}
        <div className="lg:col-span-9 space-y-8">
          
          {/* Add / Edit Form Card */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-6">
            <h3 className="text-xl font-serif font-bold text-slate-900 border-b border-slate-100 pb-4 flex justify-between items-center">
              <span>
                {isEditing 
                  ? (language === "en" ? `📝 Edit ${activeTable} Row #${isEditing}` : `📝 Edit ${activeTable === "Announcements" ? "Pengumuman" : activeTable === "News" ? "Berita" : activeTable === "Teachers" ? "Guru" : "Galeri"} Baris #${isEditing}`)
                  : (language === "en" ? `➕ Add Record into '${activeTable}'` : `➕ Tambah Rekaman ke '${activeTable === "Announcements" ? "Pengumuman" : activeTable === "News" ? "Berita" : activeTable === "Teachers" ? "Guru" : "Galeri"}'`)}
              </span>
              {isEditing && (
                <button onClick={handleCancelEdit} className="text-xs font-mono font-bold text-slate-400 hover:text-slate-700 flex items-center gap-1">
                  <X className="h-3.5 w-3.5" /> {language === "en" ? "Cancel Edit" : "Batal Edit"}
                </button>
              )}
            </h3>

            <form onSubmit={handleSubmitForm} className="space-y-6">
              
              {/* ANNOUNCEMENTS FORM */}
              {activeTable === "Announcements" && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Announcement Title" : "Judul Pengumuman"}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Enrollment Open"
                        value={announcementForm.Title}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, Title: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Category" : "Kategori"}
                      </label>
                      <select
                        value={announcementForm.Category}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, Category: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-700"
                      >
                        <option value="Academic">{language === "en" ? "Academic" : "Akademik"}</option>
                        <option value="Events">{language === "en" ? "Events" : "Acara"}</option>
                        <option value="Athletics">{language === "en" ? "Athletics" : "Atletik"}</option>
                        <option value="General">{language === "en" ? "General" : "Umum"}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Date" : "Tanggal"}
                      </label>
                      <input
                        type="date"
                        required
                        value={announcementForm.Date}
                        onChange={(e) => setAnnouncementForm({ ...announcementForm, Date: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                    </div>
                    {/* File Attachment Upload */}
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "File/Circular URL" : "URL File/Surat Edaran"}
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="https://example.com/handbook.pdf"
                          value={announcementForm.File_URL}
                          onChange={(e) => setAnnouncementForm({ ...announcementForm, File_URL: e.target.value })}
                          className="flex-grow px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                        />
                        <div className="relative">
                          <input 
                            type="file" 
                            id="announcement_file_upload" 
                            className="hidden" 
                            onChange={(e) => handleFileUpload(e, "File_URL")} 
                            disabled={uploadProgress}
                          />
                          <label 
                            htmlFor="announcement_file_upload" 
                            className="px-4 py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <UploadCloud className="h-4 w-4" />
                            {language === "en" ? "Upload" : "Unggah"}
                          </label>
                        </div>
                      </div>
                      <p className="text-[10px] text-slate-400">
                        {language === "en"
                          ? <>Supports uploading PDFs or documents straight to your <strong>School_Website_Assets</strong> Google Drive folder.</>
                          : <>Mendukung pengunggahan PDF atau dokumen langsung ke folder Google Drive <strong>School_Website_Assets</strong> Anda.</>}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 relative">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Description" : "Deskripsi"}
                      </label>
                      <button
                        type="button"
                        onClick={() => handleGeminiEnhance("announcement", announcementForm.Description)}
                        disabled={!announcementForm.Description.trim() || aiOptimizing !== null}
                        className="px-3 py-1 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-blue-950 text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm border border-amber-400 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="h-3 w-3 fill-blue-950" />
                        {language === "en" ? "✨ Gemini AI Polish" : "✨ Poles dengan Gemini AI"}
                      </button>
                    </div>
                    <textarea
                      rows={3}
                      required
                      placeholder={language === "en" ? "Input announcement bulletin details here..." : "Masukkan detail buletin pengumuman di sini..."}
                      value={announcementForm.Description}
                      onChange={(e) => setAnnouncementForm({ ...announcementForm, Description: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                    ></textarea>
                  </div>
                </div>
              )}

              {/* NEWS FORM */}
              {activeTable === "News" && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "News Headline Title" : "Judul Berita Utama"}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Science Fair Winners"
                        value={newsForm.Title}
                        onChange={(e) => setNewsForm({ ...newsForm, Title: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Publication Date" : "Tanggal Publikasi"}
                      </label>
                      <input
                        type="date"
                        required
                        value={newsForm.Date}
                        onChange={(e) => setNewsForm({ ...newsForm, Date: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                      {language === "en" ? "Cover Image URL" : "URL Gambar Sampul"}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/..."
                        value={newsForm.Image_URL}
                        onChange={(e) => setNewsForm({ ...newsForm, Image_URL: e.target.value })}
                        className="flex-grow px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                      <div className="relative">
                        <input 
                          type="file" 
                          id="news_image_upload" 
                          className="hidden" 
                          onChange={(e) => handleFileUpload(e, "Image_URL")} 
                          disabled={uploadProgress}
                        />
                        <label 
                          htmlFor="news_image_upload" 
                          className="px-4 py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <UploadCloud className="h-4 w-4" />
                          {language === "en" ? "Upload" : "Unggah"}
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Article Content" : "Konten Artikel"}
                      </label>
                      <button
                        type="button"
                        onClick={() => handleGeminiEnhance("news", newsForm.Content)}
                        disabled={!newsForm.Content.trim() || aiOptimizing !== null}
                        className="px-3 py-1 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-blue-950 text-[10px] font-bold rounded-lg flex items-center gap-1 shadow-sm border border-amber-400 cursor-pointer disabled:opacity-50"
                      >
                        <Sparkles className="h-3 w-3 fill-blue-950" />
                        {language === "en" ? "✨ Gemini AI Article Polisher" : "✨ Pemoles Artikel Gemini AI"}
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      required
                      placeholder={language === "en" ? "Paste raw drafts or bullet points of news occurrences..." : "Tempel draf kasar atau poin-poin penting dari peristiwa berita..."}
                      value={newsForm.Content}
                      onChange={(e) => setNewsForm({ ...newsForm, Content: e.target.value })}
                      className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                    ></textarea>
                  </div>
                </div>
              )}

              {/* TEACHERS FORM */}
              {activeTable === "Teachers" && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Educator Name" : "Nama Pendidik"}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Dr. Evelyn Vance"
                        value={teacherForm.Name}
                        onChange={(e) => setTeacherForm({ ...teacherForm, Name: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                          {language === "en" ? "Staff Role / Subject" : "Peran Staf / Mata Pelajaran"}
                        </label>
                        <button
                          type="button"
                          onClick={() => handleGeminiEnhance("bio", teacherForm.Role, { name: teacherForm.Name })}
                          disabled={!teacherForm.Role.trim() || aiOptimizing !== null}
                          className="px-3.5 py-0.5 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-blue-950 text-[9px] font-bold rounded-lg flex items-center gap-0.5 shadow-sm border border-amber-400 cursor-pointer disabled:opacity-50"
                        >
                          <Sparkles className="h-2.5 w-2.5 fill-blue-950" />
                          {language === "en" ? "✨ Gemini AI Bio" : "✨ Bio Gemini AI"}
                        </button>
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="AP Physics Coach"
                        value={teacherForm.Role}
                        onChange={(e) => setTeacherForm({ ...teacherForm, Role: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                      {language === "en" ? "Profile Photo URL" : "URL Foto Profil"}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/..."
                        value={teacherForm.Photo_URL}
                        onChange={(e) => setTeacherForm({ ...teacherForm, Photo_URL: e.target.value })}
                        className="flex-grow px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                      <div className="relative">
                        <input 
                          type="file" 
                          id="teacher_photo_upload" 
                          className="hidden" 
                          onChange={(e) => handleFileUpload(e, "Photo_URL")} 
                          disabled={uploadProgress}
                        />
                        <label 
                          htmlFor="teacher_photo_upload" 
                          className="px-4 py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <UploadCloud className="h-4 w-4" />
                          {language === "en" ? "Upload" : "Unggah"}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* GALLERY FORM */}
              {activeTable === "Gallery" && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Image Caption Title" : "Judul Keterangan Gambar"}
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Classroom Physics Experiment"
                        value={galleryForm.Title}
                        onChange={(e) => setGalleryForm({ ...galleryForm, Title: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                        {language === "en" ? "Category Tag" : "Tag Kategori"}
                      </label>
                      <select
                        value={galleryForm.Category}
                        onChange={(e) => setGalleryForm({ ...galleryForm, Category: e.target.value })}
                        className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-700"
                      >
                        <option value="Academics">{language === "en" ? "Academics" : "Akademik"}</option>
                        <option value="Sports">{language === "en" ? "Sports" : "Olahraga"}</option>
                        <option value="Arts">{language === "en" ? "Arts" : "Kesenian"}</option>
                        <option value="Campus">{language === "en" ? "Campus" : "Kampus"}</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                      {language === "en" ? "Source Image URL" : "URL Gambar Sumber"}
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://images.unsplash.com/..."
                        value={galleryForm.Image_URL}
                        onChange={(e) => setGalleryForm({ ...galleryForm, Image_URL: e.target.value })}
                        className="flex-grow px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-900 focus:bg-white transition-all text-slate-800"
                      />
                      <div className="relative">
                        <input 
                          type="file" 
                          id="gallery_image_upload" 
                          className="hidden" 
                          onChange={(e) => handleFileUpload(e, "Image_URL")} 
                          disabled={uploadProgress}
                        />
                        <label 
                          htmlFor="gallery_image_upload" 
                          className="px-4 py-3 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 rounded-xl border border-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <UploadCloud className="h-4 w-4" />
                          {language === "en" ? "Upload" : "Unggah"}
                        </label>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Upload spinner & Gemini AI Draft Dialog overlay */}
              <AnimatePresence>
                {uploadProgress && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 p-3.5 bg-blue-50 border border-blue-100 rounded-xl text-xs text-blue-900 font-mono font-bold"
                  >
                    <RefreshCw className="h-4 w-4 animate-spin text-blue-900" />
                    {language === "en"
                      ? "Uploading file asset to 'School_Website_Assets' in Google Drive..."
                      : "Mengunggah aset file ke 'School_Website_Assets' di Google Drive..."}
                  </motion.div>
                )}

                {aiOptimizing && (
                  <motion.div 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex items-center gap-2 p-3.5 bg-amber-50 border border-amber-100 rounded-xl text-xs text-amber-900 font-mono font-bold"
                  >
                    <RefreshCw className="h-4 w-4 animate-spin text-amber-600" />
                    {language === "en"
                      ? "Gemini AI analyzing & polishing drafted details..."
                      : "Gemini AI menganalisis & memoles detail draf..."}
                  </motion.div>
                )}

                {aiSuggestion && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="p-5 bg-amber-50/50 border border-amber-200/60 rounded-2xl space-y-3.5 shadow-sm"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-mono font-bold text-amber-800 flex items-center gap-1">
                        <Sparkles className="h-3.5 w-3.5 fill-amber-800 text-amber-800" />
                        {language === "en" ? "Gemini AI Polished Proposal" : "Usulan Poles Gemini AI"}
                      </span>
                      <button 
                        type="button" 
                        onClick={() => setAiSuggestion(null)}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-800 leading-relaxed font-sans bg-white p-4 rounded-xl border border-slate-100 italic">
                      "{aiSuggestion}"
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={applyAiSuggestion}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-blue-950 text-xs font-bold rounded-xl flex items-center gap-1 shadow-sm border border-amber-400 cursor-pointer"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {language === "en" ? "Apply Proposal" : "Terapkan Usulan"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setAiSuggestion(null)}
                        className="px-4 py-2 border border-slate-200 text-slate-600 text-xs font-bold rounded-xl hover:bg-slate-50 cursor-pointer"
                      >
                        {language === "en" ? "Discard" : "Buang"}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit / Action buttons */}
              <div className="flex gap-3 border-t border-slate-100 pt-5">
                <button
                  type="submit"
                  disabled={submittingRow || uploadProgress}
                  className="px-6 py-3 bg-blue-900 hover:bg-blue-800 active:bg-blue-950 text-white font-bold text-sm rounded-xl transition-all shadow-md flex items-center gap-2 cursor-pointer disabled:opacity-55"
                >
                  {submittingRow ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                  {isEditing 
                    ? (language === "en" ? "Save Row Updates" : "Simpan Pembaruan Baris") 
                    : (language === "en" ? "Commit Row Entry" : "Kirim Entri Baris")}
                </button>
                {isEditing && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-5 py-3 border border-slate-200 text-slate-600 font-bold text-sm rounded-xl hover:bg-slate-50 transition-all cursor-pointer"
                  >
                    {language === "en" ? "Cancel Edit" : "Batal Edit"}
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* Table Data list panel */}
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <div className="px-6 py-4 bg-slate-50/60 border-b border-slate-100 flex justify-between items-center">
              <h4 className="font-serif font-bold text-slate-800 text-base">
                {language === "en" ? `Spreadsheet Row Index: ${activeTable}` : `Indeks Baris Spreadsheet: ${activeTable === "Announcements" ? "Pengumuman" : activeTable === "News" ? "Berita" : activeTable === "Teachers" ? "Guru" : "Galeri"}`}
              </h4>
              <span className="text-xs font-mono text-slate-400 font-bold">
                {language === "en" ? "1-INDEXED EXCLUDING HEADERS" : "DIMULAI DARI 1 TIDAK TERMASUK HEADER"}
              </span>
            </div>

            <div className="overflow-x-auto">
              
              {/* ANNOUNCEMENTS LIST */}
              {activeTable === "Announcements" && (
                <table className="w-full text-left text-xs divide-y divide-slate-100 whitespace-nowrap">
                  <thead className="bg-slate-50/45 text-slate-500 font-mono font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3">{language === "en" ? "Row" : "Baris"}</th>
                      <th className="px-6 py-3">ID</th>
                      <th className="px-6 py-3">{language === "en" ? "Title" : "Judul"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Category" : "Kategori"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Date" : "Tanggal"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Attachment" : "Lampiran"}</th>
                      <th className="px-6 py-3 text-right">{language === "en" ? "Actions" : "Tindakan"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {cmsData?.announcements && cmsData.announcements.length > 0 ? (
                      cmsData.announcements.map((item: any) => (
                        <tr key={item._rowNum} className="hover:bg-slate-50/40">
                          <td className="px-6 py-3.5 font-mono text-slate-400 font-bold">{item._rowNum}</td>
                          <td className="px-6 py-3.5 font-mono">{item.ID}</td>
                          <td className="px-6 py-3.5 font-bold truncate max-w-xs">{item.Title}</td>
                          <td className="px-6 py-3.5">
                            <span className="px-2 py-0.5 bg-slate-100 border rounded-full font-mono text-[10px]">
                              {item.Category === "Academic" ? (language === "en" ? "Academic" : "Akademik") :
                               item.Category === "Events" ? (language === "en" ? "Events" : "Acara") :
                               item.Category === "Athletics" ? (language === "en" ? "Athletics" : "Atletik") :
                               (language === "en" ? item.Category : "Umum")}
                            </span>
                          </td>
                          <td className="px-6 py-3.5 font-mono">{item.Date}</td>
                          <td className="px-6 py-3.5 truncate max-w-[150px] font-mono text-slate-400 text-[11px]">
                            {item.File_URL ? (
                              <a href={item.File_URL} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline flex items-center gap-1">
                                <FileText className="h-3 w-3" /> {language === "en" ? "View Asset" : "Lihat Aset"}
                              </a>
                            ) : "-"}
                          </td>
                          <td className="px-6 py-3.5 text-right space-x-2">
                            <button onClick={() => handleStartEdit(item._rowNum, item)} className="p-1.5 text-slate-400 hover:text-blue-900 rounded hover:bg-slate-100 cursor-pointer inline-flex" title={language === "en" ? "Edit row" : "Edit baris"}>
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteRow(item._rowNum)} 
                              disabled={deletingRowId === item._rowNum}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 cursor-pointer inline-flex disabled:opacity-50" 
                              title={language === "en" ? "Delete row" : "Hapus baris"}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                          {language === "en" ? "No announcements recorded in Google Sheet." : "Tidak ada pengumuman yang tercatat di Google Sheet."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {/* NEWS LIST */}
              {activeTable === "News" && (
                <table className="w-full text-left text-xs divide-y divide-slate-100 whitespace-nowrap">
                  <thead className="bg-slate-50/45 text-slate-500 font-mono font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3">{language === "en" ? "Row" : "Baris"}</th>
                      <th className="px-6 py-3">ID</th>
                      <th className="px-6 py-3">{language === "en" ? "Title" : "Judul"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Date" : "Tanggal"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Content" : "Konten"}</th>
                      <th className="px-6 py-3 text-right">{language === "en" ? "Actions" : "Tindakan"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {cmsData?.news && cmsData.news.length > 0 ? (
                      cmsData.news.map((item: any) => (
                        <tr key={item._rowNum} className="hover:bg-slate-50/40">
                          <td className="px-6 py-3.5 font-mono text-slate-400 font-bold">{item._rowNum}</td>
                          <td className="px-6 py-3.5 font-mono">{item.ID}</td>
                          <td className="px-6 py-3.5 font-bold truncate max-w-xs">{item.Title}</td>
                          <td className="px-6 py-3.5 font-mono">{item.Date}</td>
                          <td className="px-6 py-3.5 truncate max-w-md">{item.Content}</td>
                          <td className="px-6 py-3.5 text-right space-x-2">
                            <button onClick={() => handleStartEdit(item._rowNum, item)} className="p-1.5 text-slate-400 hover:text-blue-900 rounded hover:bg-slate-100 cursor-pointer inline-flex" title={language === "en" ? "Edit row" : "Edit baris"}>
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteRow(item._rowNum)} 
                              disabled={deletingRowId === item._rowNum}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 cursor-pointer inline-flex disabled:opacity-50" 
                              title={language === "en" ? "Delete row" : "Hapus baris"}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                          {language === "en" ? "No news articles recorded in Google Sheet." : "Tidak ada artikel berita yang tercatat di Google Sheet."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {/* TEACHERS LIST */}
              {activeTable === "Teachers" && (
                <table className="w-full text-left text-xs divide-y divide-slate-100 whitespace-nowrap">
                  <thead className="bg-slate-50/45 text-slate-500 font-mono font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3">{language === "en" ? "Row" : "Baris"}</th>
                      <th className="px-6 py-3">ID</th>
                      <th className="px-6 py-3">{language === "en" ? "Name" : "Nama"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Role / Subject" : "Peran / Mata Pelajaran"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Photo" : "Foto"}</th>
                      <th className="px-6 py-3 text-right">{language === "en" ? "Actions" : "Tindakan"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {cmsData?.teachers && cmsData.teachers.length > 0 ? (
                      cmsData.teachers.map((item: any) => (
                        <tr key={item._rowNum} className="hover:bg-slate-50/40">
                          <td className="px-6 py-3.5 font-mono text-slate-400 font-bold">{item._rowNum}</td>
                          <td className="px-6 py-3.5 font-mono">{item.ID}</td>
                          <td className="px-6 py-3.5 font-bold">{item.Name}</td>
                          <td className="px-6 py-3.5 truncate max-w-sm">{item.Role}</td>
                          <td className="px-6 py-3.5">
                            {item.Photo_URL ? (
                              <img src={item.Photo_URL} referrerPolicy="no-referrer" alt={item.Name} className="h-8 w-8 rounded-full object-cover border border-slate-200" />
                            ) : "-"}
                          </td>
                          <td className="px-6 py-3.5 text-right space-x-2">
                            <button onClick={() => handleStartEdit(item._rowNum, item)} className="p-1.5 text-slate-400 hover:text-blue-900 rounded hover:bg-slate-100 cursor-pointer inline-flex" title={language === "en" ? "Edit row" : "Edit baris"}>
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteRow(item._rowNum)} 
                              disabled={deletingRowId === item._rowNum}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 cursor-pointer inline-flex disabled:opacity-50" 
                              title={language === "en" ? "Delete row" : "Hapus baris"}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                          {language === "en" ? "No educators recorded in Google Sheet." : "Tidak ada pendidik yang tercatat di Google Sheet."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}

              {/* GALLERY LIST */}
              {activeTable === "Gallery" && (
                <table className="w-full text-left text-xs divide-y divide-slate-100 whitespace-nowrap">
                  <thead className="bg-slate-50/45 text-slate-500 font-mono font-bold uppercase tracking-wider">
                    <tr>
                      <th className="px-6 py-3">{language === "en" ? "Row" : "Baris"}</th>
                      <th className="px-6 py-3">ID</th>
                      <th className="px-6 py-3">{language === "en" ? "Caption Title" : "Judul Keterangan"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Category" : "Kategori"}</th>
                      <th className="px-6 py-3">{language === "en" ? "Image Preview" : "Pratinjau Gambar"}</th>
                      <th className="px-6 py-3 text-right">{language === "en" ? "Actions" : "Tindakan"}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700">
                    {cmsData?.gallery && cmsData.gallery.length > 0 ? (
                      cmsData.gallery.map((item: any) => (
                        <tr key={item._rowNum} className="hover:bg-slate-50/40">
                          <td className="px-6 py-3.5 font-mono text-slate-400 font-bold">{item._rowNum}</td>
                          <td className="px-6 py-3.5 font-mono">{item.ID}</td>
                          <td className="px-6 py-3.5 font-bold truncate max-w-xs">{item.Title}</td>
                          <td className="px-6 py-3.5">
                            <span className="px-2 py-0.5 bg-slate-100 border rounded-full font-mono text-[10px]">
                              {item.Category === "Academics" ? (language === "en" ? "Academics" : "Akademik") :
                               item.Category === "Sports" ? (language === "en" ? "Sports" : "Olahraga") :
                               item.Category === "Arts" ? (language === "en" ? "Arts" : "Kesenian") :
                               (language === "en" ? item.Category : "Kampus")}
                            </span>
                          </td>
                          <td className="px-6 py-3.5">
                            {item.Image_URL ? (
                              <img src={item.Image_URL} referrerPolicy="no-referrer" alt={item.Title} className="h-8 w-12 rounded object-cover border border-slate-200" />
                            ) : "-"}
                          </td>
                          <td className="px-6 py-3.5 text-right space-x-2">
                            <button onClick={() => handleStartEdit(item._rowNum, item)} className="p-1.5 text-slate-400 hover:text-blue-900 rounded hover:bg-slate-100 cursor-pointer inline-flex" title={language === "en" ? "Edit row" : "Edit baris"}>
                              <Edit3 className="h-3.5 w-3.5" />
                            </button>
                            <button 
                              onClick={() => handleDeleteRow(item._rowNum)} 
                              disabled={deletingRowId === item._rowNum}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded hover:bg-slate-100 cursor-pointer inline-flex disabled:opacity-50" 
                              title={language === "en" ? "Delete row" : "Hapus baris"}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={6} className="px-6 py-12 text-center text-slate-400">
                          {language === "en" ? "No images recorded in Google Sheet." : "Tidak ada gambar yang tercatat di Google Sheet."}
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
