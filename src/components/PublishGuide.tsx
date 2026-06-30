import { useState } from "react";
import { 
  Clipboard, 
  Check, 
  ExternalLink, 
  Layers, 
  Globe, 
  Play, 
  Copy,
  FolderOpen
} from "lucide-react";

const APPS_SCRIPT_CODE = `/**
 * SCHOOL CMS ENGINE
 * Custom dynamic renderer for Google Sites
 */

function doGet(e) {
  const page = e.parameter.page;
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  if (page === 'announcements') {
    return renderAnnouncements(ss);
  } else if (page === 'news') {
    return renderNews(ss);
  } else if (page === 'gallery') {
    return renderGallery(ss);
  } else {
    return HtmlService.createHtmlOutput("<b>Error:</b> Invalid page parameter.");
  }
}

function getData(ss, sheetName) {
  const sheet = ss.getSheetByName(sheetName);
  const values = sheet.getDataRange().getDisplayValues();
  const headers = values.shift();
  return values.map(row => {
    const obj = {};
    headers.forEach((header, i) => obj[header] = row[i]);
    return obj;
  });
}

function renderAnnouncements(ss) {
  const data = getData(ss, 'Announcements');
  let html = styleHeader();
  html += '<div class="container mt-3">';
  data.reverse().forEach(item => {
    html += \`
      <div class="card mb-3 border-left-blue">
        <div class="card-body">
          <span class="badge bg-warning text-dark">\${item.Category}</span>
          <h5 class="card-title mt-2">\${item.Title}</h5>
          <p class="text-muted small">\${item.Date}</p>
          <p class="card-text">\${item.Description}</p>
          \${item.File_URL ? \`<a href="\${item.File_URL}" target="_blank" class="btn btn-sm btn-outline-primary">Download Attachment</a>\` : ''}
        </div>
      </div>\`;
  });
  html += '</div>' + styleFooter();
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function renderNews(ss) {
  const data = getData(ss, 'News');
  let html = styleHeader();
  html += '<div class="container mt-3"><div class="row">';
  data.reverse().forEach(item => {
    html += \`
      <div class="col-md-6 mb-4">
        <div class="card h-100 shadow-sm">
          <img src="\${item.Image_URL}" class="card-img-top" style="height:200px; object-fit:cover;">
          <div class="card-body">
            <p class="text-primary small mb-1">\${item.Date}</p>
            <h5 class="card-title">\${item.Title}</h5>
            <p class="card-text small">\${item.Content.substring(0, 100)}...</p>
          </div>
        </div>
      </div>\`;
  });
  html += '</div></div>' + styleFooter();
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function renderGallery(ss) {
  const data = getData(ss, 'Gallery');
  let html = styleHeader();
  html += '<div class="container mt-3"><div class="row">';
  data.forEach(item => {
    html += \`
      <div class="col-6 col-md-4 mb-3">
        <div class="img-gradient">
          <img src="\${item.Image_URL}" class="img-fluid rounded shadow-sm" alt="\${item.Title}">
          <div class="img-caption small">\${item.Title}</div>
        </div>
      </div>\`;
  });
  html += '</div></div>' + styleFooter();
  return HtmlService.createHtmlOutput(html).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function styleHeader() {
  return \`
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
    <style>
      body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background: transparent; }
      .border-left-blue { border-left: 5px solid #004aad; }
      .text-primary { color: #004aad !important; }
      .btn-outline-primary { color: #004aad; border-color: #004aad; }
      .bg-warning { background-color: #ff9100 !important; }
      .img-gradient { position: relative; overflow: hidden; }
      .img-caption { position: absolute; bottom: 0; background: rgba(0,74,173,0.8); color: white; width: 100%; padding: 5px; }
    </style>\`;
}

function styleFooter() {
  return \`<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/js/bootstrap.bundle.min.js"></script>\`;
}`;

export default function PublishGuide({ language }: { language: "en" | "id" }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-10 p-2 sm:p-6">
      {/* Introduction Card */}
      <div className="bg-gradient-to-br from-blue-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 right-10 w-48 h-48 bg-amber-400 rounded-full filter blur-2xl"></div>
        </div>
        <div className="relative z-10 space-y-4">
          <span className="text-xs uppercase font-mono tracking-widest text-amber-400 font-bold bg-white/10 px-3 py-1 rounded-full">
            {language === "en" ? "Client Delivery Assets" : "Aset Pengiriman Klien"}
          </span>
          <h2 className="text-2xl sm:text-3xl font-serif font-bold">
            {language === "en" ? "School CMS Handover Toolkit" : "Perangkat Serah Terima CMS Sekolah"}
          </h2>
          <p className="text-blue-200 text-sm sm:text-base leading-relaxed max-w-2xl">
            {language === "en"
              ? "This guide contains the exact backend deployment steps, Sheets database schema, and custom high-performance Apps Script code required to link your Google Sheets CMS to a Google Sites template with zero hosting costs."
              : "Panduan ini berisi langkah-langkah penerapan backend yang tepat, skema database Sheets, dan kode Apps Script berkinerja tinggi khusus yang diperlukan untuk menghubungkan CMS Google Sheets Anda ke templat Google Sites dengan biaya hosting nol."}
          </p>
          <div className="flex flex-wrap gap-4 pt-2">
            <a 
              href="https://script.google.com" 
              target="_blank" 
              rel="noreferrer"
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 active:bg-amber-600 text-blue-950 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/10"
            >
              {language === "en" ? "Open Google Apps Script" : "Buka Google Apps Script"} <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a 
              href="https://sites.google.com" 
              target="_blank" 
              rel="noreferrer"
              className="px-5 py-2.5 bg-white/10 hover:bg-white/15 text-white font-bold text-xs rounded-xl border border-white/20 flex items-center gap-1.5 transition-all"
            >
              {language === "en" ? "Open Google Sites" : "Buka Google Sites"} <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* 2-Hour Setup Steps */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="text-xl font-serif font-bold text-slate-900 flex items-center gap-2">
          <Layers className="h-5 w-5 text-blue-900" />
          {language === "en" ? "The 2-Hour Setup Guide (For Agency Deployments)" : "Panduan Setup 2 Jam (Untuk Penerapan Agensi)"}
        </h3>
        
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-3">
            <div className="h-8 w-8 bg-blue-100 text-blue-900 rounded-full flex items-center justify-center font-bold text-sm">
              1
            </div>
            <h4 className="font-serif font-bold text-slate-800 text-sm">
              {language === "en" ? "Bootstrap Sheet" : "Inisialisasi Sheet"}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {language === "en"
                ? "Use the CMS Dashboard in this applet to create a brand-new School_CMS_Database with the correct structure in your Google Drive."
                : "Gunakan Dasbor CMS di applet ini untuk membuat database baru bernama School_CMS_Database dengan struktur yang benar di Google Drive Anda."}
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-3">
            <div className="h-8 w-8 bg-blue-100 text-blue-900 rounded-full flex items-center justify-center font-bold text-sm">
              2
            </div>
            <h4 className="font-serif font-bold text-slate-800 text-sm">
              {language === "en" ? "Deploy Apps Script" : "Terapkan Apps Script"}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {language === "en"
                ? "Open the spreadsheet, go to Extensions > Apps Script, paste the code below, and deploy as a Web App accessible by \"Anyone\"."
                : "Buka spreadsheet, buka Ekstensi > Apps Script, tempel kode di bawah ini, dan terapkan sebagai Aplikasi Web yang dapat diakses oleh \"Siapa saja\"."}
            </p>
          </div>

          <div className="bg-slate-50 rounded-2xl p-5 border border-slate-100 space-y-3">
            <div className="h-8 w-8 bg-blue-100 text-blue-900 rounded-full flex items-center justify-center font-bold text-sm">
              3
            </div>
            <h4 className="font-serif font-bold text-slate-800 text-sm">
              {language === "en" ? "Embed on Google Sites" : "Sematkan di Google Sites"}
            </h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              {language === "en"
                ? "In Google Sites, add an Embed Component, select \"By URL\", and paste your Web App URL appended with the specific page parameter (e.g. ?page=news)."
                : "Di Google Sites, tambahkan Komponen Semat (Embed), pilih \"Berdasarkan URL\", dan tempel URL Aplikasi Web Anda yang ditambahkan dengan parameter halaman tertentu (misalnya ?page=news)."}
            </p>
          </div>
        </div>
      </div>

      {/* Copyable Code Section */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="bg-slate-900 px-6 py-4 flex justify-between items-center text-slate-300 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Play className="h-4 w-4 text-emerald-400 fill-emerald-400" />
            <span className="font-mono text-xs font-bold tracking-wide">CMS_Engine.gs</span>
          </div>
          <button
            onClick={handleCopy}
            className="px-3.5 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 focus:outline-none"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                {language === "en" ? "Copied Code!" : "Kode Disalin!"}
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                {language === "en" ? "Copy Code" : "Salin Kode"}
              </>
            )}
          </button>
        </div>
        <div className="p-6 bg-slate-950 overflow-x-auto max-h-[420px] scrollbar-thin">
          <pre className="text-xs text-slate-300 font-mono leading-relaxed select-all">
            {APPS_SCRIPT_CODE}
          </pre>
        </div>
      </div>

      {/* Embedded Parameters Guide */}
      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6 sm:p-8 space-y-6">
        <h3 className="text-xl font-serif font-bold text-slate-900 flex items-center gap-2">
          <Globe className="h-5 w-5 text-blue-900" />
          {language === "en" ? "Embed URL Parameter Reference" : "Referensi Parameter URL Sematan"}
        </h3>
        <p className="text-sm text-slate-500 leading-relaxed">
          {language === "en"
            ? "When configuring the Google Sites frames, use the deployed Web App URL from your Apps Script. For each custom section, append the following query parameters:"
            : "Saat mengonfigurasi bingkai Google Sites, gunakan URL Aplikasi Web yang diterapkan dari Apps Script Anda. Untuk setiap bagian khusus, tambahkan parameter kueri berikut:"}
        </p>

        <div className="divide-y divide-slate-100 font-sans">
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-sm text-slate-800 font-serif">
                {language === "en" ? "Latest News Embed" : "Sematan Berita Terbaru"}
              </h4>
              <p className="text-xs text-slate-500">
                {language === "en" ? "Render news articles as responsive cards" : "Merender artikel berita sebagai kartu responsif"}
              </p>
            </div>
            <code className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs text-blue-900 font-mono font-bold select-all">
              YOUR_WEB_APP_URL?page=news
            </code>
          </div>

          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-sm text-slate-800 font-serif">
                {language === "en" ? "Announcements List Embed" : "Sematan Daftar Pengumuman"}
              </h4>
              <p className="text-xs text-slate-500">
                {language === "en" ? "Render official classified notifications" : "Merender pemberitahuan resmi terklasifikasi"}
              </p>
            </div>
            <code className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs text-blue-900 font-mono font-bold select-all">
              YOUR_WEB_APP_URL?page=announcements
            </code>
          </div>

          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h4 className="font-bold text-sm text-slate-800 font-serif">
                {language === "en" ? "Student Photo Gallery Embed" : "Sematan Galeri Foto Siswa"}
              </h4>
              <p className="text-xs text-slate-500">
                {language === "en" ? "Render clean responsive masonry layouts" : "Merender tata letak masonry responsif yang bersih"}
              </p>
            </div>
            <code className="px-3 py-1.5 bg-slate-100 rounded-lg text-xs text-blue-900 font-mono font-bold select-all">
              YOUR_WEB_APP_URL?page=gallery
            </code>
          </div>
        </div>
      </div>
    </div>
  );
}
