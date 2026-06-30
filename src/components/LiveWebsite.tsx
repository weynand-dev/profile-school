import React, { useState, useMemo, useEffect } from "react";
import { SchoolDatabase, Announcement, NewsItem, Teacher, GalleryItem } from "../types";
import { 
  BookOpen, 
  Clock, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  ArrowRight, 
  Search, 
  Filter, 
  Download, 
  FileText, 
  Award, 
  Users, 
  GraduationCap,
  MessageSquare,
  ChevronRight,
  ExternalLink,
  X,
  Globe
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Fallback placeholder data in English
const PLACEHOLDER_DATA_EN: SchoolDatabase = {
  announcements: [
    {
      ID: "A1",
      Title: "New Student Admission (PPDB) 2026/2027 Now Open",
      Category: "Academic",
      Date: "2026-07-15",
      Description: "Registration for the 2026/2027 academic year at SD Inpres Aru is officially open. We welcome new pupils for Grade 1 and transfer students. Registration forms and requirements checklists can be obtained at the school administration desk or downloaded here.",
      File_URL: "https://example.com/ppdb-handbook.pdf"
    },
    {
      ID: "A2",
      Title: "Pancasila Student Profile Project (P5) Cultural Showcase",
      Category: "Events",
      Date: "2026-08-10",
      Description: "Join us at the school courtyard for our student-led P5 Showcase. This year's theme is 'Papuan Cultural Wisdom,' featuring traditional Yosim Pancar dance performances, noken weaving demonstrations, and Papuan handicraft booths crafted by our Grades 4-6 students.",
      File_URL: ""
    },
    {
      ID: "A3",
      Title: "Pramuka Siaga & Penggalang Scout Day Camp",
      Category: "General",
      Date: "2026-06-28",
      Description: "All SD Inpres Aru students in Grades 3 to 6 are invited to participate in our Scout character-building and camping activity in the school yard this weekend. Please download the gear checklist and parents' consent form.",
      File_URL: "https://example.com/scout-equipment.pdf"
    }
  ],
  news: [
    {
      ID: "N1",
      Title: "Adrianus Rumaropen Wins 1st Place in Regency Math Olympiad",
      Date: "2026-06-20",
      Content: "Our Grade 5 pupil, Adrianus Rumaropen, won First Place at the Biak Numfor Regency Mathematics Olympiad. Adrianus competed against talented students from across the regency, demonstrating exceptional logic and analytical skill. SD Inpres Aru continues to foster young intellectual talents in Papua.",
      Image_URL: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "N2",
      Title: "New 'Pojok Baca Cenderawasih' Interactive Library Launched",
      Date: "2026-05-14",
      Content: "SD Inpres Aru has officially opened the 'Pojok Baca Cenderawasih' reading center. This dedicated space features 10 learning tablets, a comfortable reading rug, and over 1,500 new illustrated children's books, textbooks, and interactive storybooks to promote reading literacy.",
      Image_URL: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "N3",
      Title: "SD Inpres Aru Futsal Team Clinches Bupati Biak Numfor Cup",
      Date: "2026-04-30",
      Content: "Our school futsal team emerged victorious in the final match of the Bupati Biak Numfor Cup. Facing a tough opponent, our students showcased amazing coordination and team spirit, winning 3-1. Congratulations to our young athletes!",
      Image_URL: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800"
    }
  ],
  teachers: [
    {
      ID: "T1",
      Name: "Bapak Yosep Rumabar, S.Pd.",
      Role: "School Principal & Senior Educator",
      Photo_URL: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=500"
    },
    {
      ID: "T2",
      Name: "Ibu Martha Koibur, S.Pd.",
      Role: "Grade 4 Lead & Yosim Pancar Dance Instructor",
      Photo_URL: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=500"
    },
    {
      ID: "T3",
      Name: "Bapak Yohanis Manson, S.Pd.",
      Role: "Grade 6 Lead & Scout Master Coordinator",
      Photo_URL: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=500"
    }
  ],
  gallery: [
    {
      ID: "G1",
      Title: "Monday Morning Flag Ceremony",
      Category: "Academics",
      Image_URL: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G2",
      Title: "Pramuka Siaga Scout Activities",
      Category: "Sports",
      Image_URL: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G3",
      Title: "Tari Yosim Pancar (Yopan) Performance",
      Category: "Arts",
      Image_URL: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G4",
      Title: "P5 Exhibition Weaving Noken Bags",
      Category: "Academics",
      Image_URL: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G5",
      Title: "SD Inpres Aru Learning Garden",
      Category: "Campus",
      Image_URL: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G6",
      Title: "School Futsal Team Practice",
      Category: "Sports",
      Image_URL: "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&q=80&w=800"
    }
  ]
};

// Fallback placeholder data in Indonesian (Bahasa Indonesia)
const PLACEHOLDER_DATA_ID: SchoolDatabase = {
  announcements: [
    {
      ID: "A1",
      Title: "Penerimaan Peserta Didik Baru (PPDB) 2026/2027 Resmi Dibuka",
      Category: "Akademik",
      Date: "2026-07-15",
      Description: "Pendaftaran siswa baru tingkat Sekolah Dasar di SD Inpres Aru tahun ajaran 2026/2027 resmi dibuka. Kami menerima pendaftaran murid baru Kelas 1 serta siswa pindahan. Formulir pendaftaran dan rincian persyaratan dapat diambil langsung di meja administrasi sekolah atau diunduh di bawah ini.",
      File_URL: "https://example.com/ppdb-handbook.pdf"
    },
    {
      ID: "A2",
      Title: "Gelar Karya Projek Penguatan Profil Pelajar Pancasila (P5) Budaya Papua",
      Category: "Acara",
      Date: "2026-08-10",
      Description: "Saksikan pameran karya P5 siswa-siswi SD Inpres Aru di halaman sekolah dengan tema 'Kearifan Lokal Papua'. Acara ini akan menampilkan pertunjukan Tari Yosim Pancar (Yopan) bersama, demonstrasi menganyam tas Noken, dan stan kerajinan khas Papua buatan siswa Kelas 4 hingga Kelas 6.",
      File_URL: ""
    },
    {
      ID: "A3",
      Title: "Persiapan Persami Pramuka Siaga & Penggalang",
      Category: "Umum",
      Date: "2026-06-28",
      Description: "Seluruh siswa Kelas 3 hingga Kelas 6 SD Inpres Aru diharapkan ikut serta dalam kegiatan Perkemahan Sabtu Minggu (Persami) pembentukan karakter di lapangan sekolah akhir pekan ini. Silakan unduh daftar perlengkapan dan surat izin orang tua.",
      File_URL: "https://example.com/scout-equipment.pdf"
    }
  ],
  news: [
    {
      ID: "N1",
      Title: "Adrianus Rumaropen Raih Juara 1 Olimpiade Matematika Tingkat Kabupaten",
      Date: "2026-06-20",
      Content: "Siswa Kelas 5 SD Inpres Aru, Adrianus Rumaropen, berhasil meraih peringkat pertama dalam Olimpiade Matematika tingkat Kabupaten Biak Numfor. Adrianus bersaing dengan puluhan siswa terbaik dari berbagai sekolah dasar lainnya di Biak Numfor. Prestasi ini membuktikan komitmen SD Inpres Aru dalam mendidik generasi muda Papua yang cerdas.",
      Image_URL: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "N2",
      Title: "Perpustakaan Interaktif 'Pojok Baca Cenderawasih' Resmi Dibuka",
      Date: "2026-05-14",
      Content: "SD Inpres Aru meluncurkan fasilitas perpustakaan ramah anak bernama 'Pojok Baca Cenderawasih'. Pojok baca ini dilengkapi dengan 10 unit tablet belajar interaktif, karpet baca yang nyaman, serta koleksi lebih dari 1,500 buku cerita bergambar, ensiklopedia anak, dan buku pelajaran guna meningkatkan minat baca siswa.",
      Image_URL: "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "N3",
      Title: "Tim Futsal SD Inpres Aru Juarai Piala Bupati Biak Numfor",
      Date: "2026-04-30",
      Content: "Melalui perjuangan luar biasa di babak final, Tim Futsal SD Inpres Aru berhasil memenangkan kompetisi Piala Bupati Biak Numfor tingkat Sekolah Dasar dengan skor akhir 3-1. Kerja sama tim yang solid serta bimbingan pelatih mengantarkan piala emas bergengsi ini ke sekolah kita.",
      Image_URL: "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=800"
    }
  ],
  teachers: [
    {
      ID: "T1",
      Name: "Bapak Yosep Rumabar, S.Pd.",
      Role: "Kepala Sekolah & Guru Senior",
      Photo_URL: "https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&q=80&w=500"
    },
    {
      ID: "T2",
      Name: "Ibu Martha Koibur, S.Pd.",
      Role: "Wali Kelas 4 & Pembina Tari Yosim Pancar",
      Photo_URL: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=500"
    },
    {
      ID: "T3",
      Name: "Bapak Yohanis Manson, S.Pd.",
      Role: "Wali Kelas 6 & Pembina Pramuka",
      Photo_URL: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&q=80&w=500"
    }
  ],
  gallery: [
    {
      ID: "G1",
      Title: "Upacara Bendera Hari Senin",
      Category: "Akademik",
      Image_URL: "https://images.unsplash.com/photo-1507668077129-56e32842fceb?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G2",
      Title: "Kegiatan Pramuka Siaga",
      Category: "Olahraga",
      Image_URL: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G3",
      Title: "Pertunjukan Tari Yosim Pancar (Yopan)",
      Category: "Seni",
      Image_URL: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G4",
      Title: "Pameran P5 Membuat Tas Noken",
      Category: "Akademik",
      Image_URL: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G5",
      Title: "Taman Belajar & Halaman Sekolah",
      Category: "Kampus",
      Image_URL: "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=800"
    },
    {
      ID: "G6",
      Title: "Latihan Tim Futsal Sekolah",
      Category: "Olahraga",
      Image_URL: "https://images.unsplash.com/photo-1587280501635-68a0e82cd5ff?auto=format&fit=crop&q=80&w=800"
    }
  ]
};

interface LiveWebsiteProps {
  data: SchoolDatabase | null;
  spreadsheetName?: string;
  isCustomDatabase?: boolean;
  language: "en" | "id";
  onLanguageChange: (lang: "en" | "id") => void;
}

export default function LiveWebsite({ data, spreadsheetName, isCustomDatabase, language, onLanguageChange }: LiveWebsiteProps) {
  const [activeTab, setActiveTab] = useState<"home" | "announcements" | "gallery" | "contact">("home");
  const [announcementSearch, setAnnouncementSearch] = useState("");
  const [announcementCategory, setAnnouncementCategory] = useState(language === "en" ? "All" : "Semua");
  const [galleryCategory, setGalleryCategory] = useState(language === "en" ? "All" : "Semua");
  const [selectedImage, setSelectedImage] = useState<GalleryItem | null>(null);

  // Sync category selections when language changes
  useEffect(() => {
    setAnnouncementCategory(language === "en" ? "All" : "Semua");
    setGalleryCategory(language === "en" ? "All" : "Semua");
  }, [language]);

  // Form states for Contact Page
  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [formSubmitted, setFormSubmitted] = useState(false);

  // Active database source (user sheet or placeholder fallback)
  const activeDb = useMemo(() => {
    const placeholder = language === "en" ? PLACEHOLDER_DATA_EN : PLACEHOLDER_DATA_ID;
    if (!data) return placeholder;
    // Ensure lists aren't undefined/empty
    return {
      announcements: data.announcements?.length > 0 ? data.announcements : placeholder.announcements,
      news: data.news?.length > 0 ? data.news : placeholder.news,
      teachers: data.teachers?.length > 0 ? data.teachers : placeholder.teachers,
      gallery: data.gallery?.length > 0 ? data.gallery : placeholder.gallery,
    };
  }, [data, language]);

  // Announcements Category List
  const announcementCategories = useMemo(() => {
    const cats = new Set(activeDb.announcements.map(a => a.Category).filter(Boolean));
    const allLabel = language === "en" ? "All" : "Semua";
    return [allLabel, ...Array.from(cats)];
  }, [activeDb.announcements, language]);

  // Gallery Category List
  const galleryCategories = useMemo(() => {
    const cats = new Set(activeDb.gallery.map(g => g.Category).filter(Boolean));
    const allLabel = language === "en" ? "All" : "Semua";
    return [allLabel, ...Array.from(cats)];
  }, [activeDb.gallery, language]);

  // Filtered Announcements
  const filteredAnnouncements = useMemo(() => {
    return activeDb.announcements.filter(item => {
      const matchesSearch = 
        item.Title?.toLowerCase().includes(announcementSearch.toLowerCase()) ||
        item.Description?.toLowerCase().includes(announcementSearch.toLowerCase());
      const allLabel = language === "en" ? "All" : "Semua";
      const matchesCategory = announcementCategory === allLabel || item.Category === announcementCategory;
      return matchesSearch && matchesCategory;
    });
  }, [activeDb.announcements, announcementSearch, announcementCategory, language]);

  // Filtered Gallery Items
  const filteredGallery = useMemo(() => {
    return activeDb.gallery.filter(item => {
      const allLabel = language === "en" ? "All" : "Semua";
      return galleryCategory === allLabel || item.Category === galleryCategory;
    });
  }, [activeDb.gallery, galleryCategory, language]);

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email) {
      setFormSubmitted(true);
      setTimeout(() => {
        setContactForm({ name: "", email: "", subject: "", message: "" });
        setFormSubmitted(false);
      }, 4000);
    }
  };

  return (
    <div id="live_website_viewport" className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      {/* CMS Connection Alert Ribbon */}
      <div className={`text-xs py-2 px-4 flex justify-between items-center transition-colors duration-300 ${
        isCustomDatabase 
          ? "bg-emerald-600 text-white" 
          : "bg-amber-500 text-slate-950 font-medium"
      }`}>
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${isCustomDatabase ? "bg-emerald-300" : "bg-amber-900"}`}></span>
            <span className={`relative inline-flex rounded-full h-2 w-2 ${isCustomDatabase ? "bg-emerald-400" : "bg-amber-950"}`}></span>
          </span>
          {isCustomDatabase ? (
            language === "en" ? (
              <span>Connected to Live Spreadsheet Database: <strong>{spreadsheetName || "School_CMS_Database"}</strong></span>
            ) : (
              <span>Terhubung ke Database Spreadsheet Langsung: <strong>{spreadsheetName || "School_CMS_Database"}</strong></span>
            )
          ) : (
            language === "en" ? (
              <span>Viewing with <strong>Demo Database</strong>. Connect your Google Sheets in the <strong>CMS Dashboard</strong> tab.</span>
            ) : (
              <span>Melihat dengan <strong>Database Demo</strong>. Hubungkan Google Sheets Anda di tab <strong>Dasbor CMS</strong>.</span>
            )
          )}
        </div>
        <div className="hidden sm:block text-[10px] opacity-80 uppercase tracking-widest font-bold">
          {language === "en" ? "Website Preview Engine" : "Mesin Pratinjau Situs"}
        </div>
      </div>

      {/* Main School Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 bg-brand-blue rounded-lg flex items-center justify-center text-white font-sans text-xl font-bold shadow-sm">
              A
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-950 tracking-tight leading-none">
                SD Inpres Aru Biak
              </h1>
              <p className="text-[9px] uppercase font-mono tracking-wider text-brand-orange font-bold mt-1">
                {language === "en" ? "Nurturing Character & Excellence" : "Membentuk Karakter & Prestasi Bangsa"}
              </p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex items-center gap-1 sm:gap-4">
            {(["home", "announcements", "gallery", "contact"] as const).map(tab => {
              const label = language === "en" 
                ? tab 
                : tab === "home" 
                ? "Beranda" 
                : tab === "announcements" 
                ? "Pengumuman" 
                : tab === "gallery" 
                ? "Galeri" 
                : "Kontak";
              return (
                <button
                  key={tab}
                  id={`nav_btn_${tab}`}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-full transition-all capitalize ${
                    activeTab === tab 
                      ? "text-brand-blue bg-blue-50 font-bold" 
                      : "text-slate-600 hover:text-brand-blue hover:bg-slate-50"
                  }`}
                >
                  {label}
                </button>
              );
            })}
            
            {/* Live website language switcher badge */}
            <div className="h-4 w-[1px] bg-slate-200 mx-1 hidden sm:block"></div>
            <button
              onClick={() => onLanguageChange(language === "en" ? "id" : "en")}
              className="text-[10px] font-bold text-slate-500 hover:text-brand-blue px-2 py-1 rounded bg-slate-100 border border-slate-200 transition-all uppercase font-mono flex items-center gap-1"
              title={language === "en" ? "Switch to Indonesian" : "Ubah ke Bahasa Inggris"}
            >
              <Globe className="h-3 w-3" />
              <span>{language === "en" ? "ID" : "EN"}</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Main Page Area */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {activeTab === "home" && (
            <motion.div
              key="home"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="pb-16"
            >
              {/* Hero Banner Section */}
              <div className="relative bg-white border-b border-slate-200 py-16 lg:py-20 overflow-hidden">
                <div className="absolute inset-0 opacity-5">
                  <div className="absolute top-0 left-0 w-96 h-96 bg-brand-blue rounded-full mix-blend-multiply filter blur-3xl"></div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 grid lg:grid-cols-12 gap-12 items-center">
                  <div className="lg:col-span-7 space-y-6">
                    <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-100 rounded-full border border-slate-200 text-slate-600 text-xs font-mono tracking-wide">
                      <span className="h-2 w-2 rounded-full bg-brand-orange animate-pulse"></span>
                      {language === "en" ? "Now Enrolling for Academic Year 2026-27" : "Pendaftaran Dibuka untuk Tahun Ajaran 2026-27"}
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-sans font-extrabold text-slate-900 leading-tight tracking-tight">
                      {language === "en" ? (
                        <>Nurturing Noble Character and <span className="text-brand-blue">Academic Excellence</span>.</>
                      ) : (
                        <>Membentuk Karakter Unggul, <span className="text-brand-blue">Cerdas & Berakhlak Mulia</span>.</>
                      )}
                    </h2>
                    <p className="text-slate-500 text-sm sm:text-base leading-relaxed max-w-xl">
                      {language === "en" 
                        ? "SD Inpres Aru provides a high-quality, character-building primary education in Biak Numfor Regency, Papua. Operating under Kurikulum Merdeka, we integrate Papuan cultural values with essential literacy, numeracy, and digital discovery."
                        : "SD Inpres Aru menyelenggarakan pendidikan dasar berkualitas yang berfokus pada pembentukan karakter dan kecerdasan anak di Kabupaten Biak Numfor, Papua. Melalui Kurikulum Merdeka, kami memadukan nilai budaya lokal Papua dengan literasi, numerasi, dan pengenalan teknologi digital."}
                    </p>
                    <div className="flex flex-wrap gap-4 pt-2">
                      <button 
                        onClick={() => setActiveTab("announcements")} 
                        className="px-6 py-3 bg-brand-blue hover:opacity-90 text-white font-bold text-sm rounded-full shadow-sm flex items-center gap-2 group transition-all"
                      >
                        {language === "en" ? "Enrollment Handbooks" : "Buku Panduan Pendaftaran"}
                        <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                      </button>
                      <button 
                        onClick={() => setActiveTab("contact")} 
                        className="px-6 py-3 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm rounded-full border border-slate-200 shadow-sm transition-all"
                      >
                        {language === "en" ? "Book a Tour" : "Pesan Tur Kampus"}
                      </button>
                    </div>
                  </div>
                  {/* Stats / Side Panel */}
                  <div className="lg:col-span-5">
                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200/80 space-y-6 text-slate-800 shadow-sm">
                      <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
                        <BookOpen className="h-6 w-6 text-brand-blue" />
                        <div>
                          <h4 className="font-bold text-base font-sans text-slate-900">
                            {language === "en" ? "School Quick Facts" : "Fakta Cepat Sekolah"}
                          </h4>
                          <p className="text-xs text-slate-500">
                            {language === "en" ? "Our institution by the numbers" : "Institusi kami dalam angka"}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-center">
                        <div>
                          <p className="text-2xl sm:text-3xl font-extrabold text-brand-blue">100%</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono mt-1 font-bold">
                            {language === "en" ? "Graduation Rate" : "Tingkat Kelulusan"}
                          </p>
                        </div>
                        <div>
                          <p className="text-2xl sm:text-3xl font-extrabold text-brand-blue">15:1</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono mt-1 font-bold">
                            {language === "en" ? "Student-Teacher" : "Rasio Siswa"}
                          </p>
                        </div>
                        <div>
                          <p className="text-2xl sm:text-3xl font-extrabold text-brand-blue">15+</p>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wider font-mono mt-1 font-bold">
                            {language === "en" ? "Extracurriculars" : "Ekstrakurikuler"}
                          </p>
                        </div>
                      </div>
                      <div className="bg-white rounded-xl p-4 border border-slate-200 flex gap-3 items-center">
                        <Award className="h-5 w-5 text-brand-orange flex-shrink-0" />
                        <p className="text-xs text-slate-600 leading-normal">
                          {language === "en" ? (
                            <>Officially accredited <strong>Grade A (Akreditasi A)</strong> and recognized as a model Pioneer School (Sekolah Penggerak).</>
                          ) : (
                            <>Terakreditasi <strong>Peringkat A (Sangat Baik)</strong> dan ditetapkan sebagai Sekolah Penggerak percontohan nasional.</>
                          )}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic News & Stories Section */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
                  <div>
                    <span className="text-xs uppercase font-mono tracking-wider text-brand-orange font-bold">
                      {language === "en" ? "Latest School Stories" : "Cerita Sekolah Terbaru"}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-sans font-extrabold text-slate-900 mt-1">
                      {language === "en" ? "News & Events" : "Berita & Acara"}
                    </h3>
                  </div>
                  <button 
                    onClick={() => setActiveTab("gallery")} 
                    className="text-xs font-bold text-brand-blue flex items-center gap-1 hover:underline"
                  >
                    {language === "en" ? "View All Student Gallery" : "Lihat Semua Galeri Siswa"} <ChevronRight className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid md:grid-cols-3 gap-8">
                  {activeDb.news.slice(0, 3).map((item, idx) => (
                    <div 
                      key={item.ID || idx} 
                      className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col overflow-hidden group"
                    >
                      <div className="h-48 overflow-hidden relative bg-slate-200">
                        {item.Image_URL ? (
                          <img 
                            src={item.Image_URL} 
                            alt={item.Title} 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              // If image fails, replace with default Unsplash placeholder
                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=800";
                            }}
                          />
                        ) : (
                          <div className="w-full h-full bg-slate-100 flex items-center justify-center text-slate-400">
                            <BookOpen className="h-10 w-10 opacity-40" />
                          </div>
                        )}
                        <span className="absolute top-4 left-4 bg-brand-blue text-white text-[10px] font-mono font-bold uppercase tracking-widest px-2.5 py-1 rounded-full shadow-sm">
                          {language === "en" ? "NEWS" : "BERITA"}
                        </span>
                      </div>
                      <div className="p-6 flex-grow flex flex-col">
                        <span className="text-xs font-mono text-slate-400 flex items-center gap-1.5 mb-2">
                          <Calendar className="h-3.5 w-3.5" />
                          {item.Date}
                        </span>
                        <h4 className="font-sans font-bold text-base text-slate-900 group-hover:text-brand-blue transition-colors line-clamp-2">
                          {item.Title}
                        </h4>
                        <p className="text-slate-600 text-sm mt-3 line-clamp-3 leading-relaxed flex-grow">
                          {item.Content}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Faculty Highlights */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
                <div className="bg-slate-50 border border-slate-200 rounded-3xl p-8 sm:p-12 overflow-hidden relative shadow-sm">
                  {/* Background Accents */}
                  <div className="absolute top-0 right-0 w-64 h-64 bg-slate-100 rounded-full filter blur-3xl opacity-50 -mr-20 -mt-20"></div>

                  <div className="text-center max-w-2xl mx-auto mb-12">
                    <span className="text-xs uppercase font-mono tracking-wider text-brand-blue font-bold">
                      {language === "en" ? "Our World-Class Faculty" : "Staf Pengajar Kelas Dunia Kami"}
                    </span>
                    <h3 className="text-2xl sm:text-3xl font-sans font-extrabold text-slate-900 mt-1">
                      {language === "en" ? "Dedicated Educators" : "Pendidik yang Berdedikasi"}
                    </h3>
                    <p className="text-slate-500 text-sm sm:text-base mt-2">
                      {language === "en" 
                        ? "Meet some of our leaders inspiring curiosity and discipline every day." 
                        : "Temui beberapa pemimpin kami yang menginspirasi rasa ingin tahu dan disiplin setiap hari."}
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-8 text-slate-800">
                    {activeDb.teachers.slice(0, 3).map((teacher, idx) => (
                      <div key={teacher.ID || idx} className="bg-white rounded-2xl p-6 border border-slate-200 text-center space-y-4 shadow-sm">
                        <div className="w-24 h-24 mx-auto rounded-full overflow-hidden border-2 border-brand-orange bg-slate-100 shadow-sm">
                          {teacher.Photo_URL ? (
                            <img 
                              src={teacher.Photo_URL} 
                              alt={teacher.Name} 
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=500";
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-400 font-bold text-2xl">
                              {teacher.Name?.charAt(0)}
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="font-sans font-bold text-slate-950 text-lg">{teacher.Name}</h4>
                          <p className="text-xs font-mono text-brand-blue uppercase tracking-widest mt-1 font-bold">{teacher.Role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Announcements Tab */}
          {activeTab === "announcements" && (
            <motion.div
              key="announcements"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
            >
              <div className="mb-10 text-center max-w-xl mx-auto">
                <span className="text-xs uppercase font-mono tracking-wider text-brand-orange font-bold">
                  {language === "en" ? "Important Information" : "Informasi Penting"}
                </span>
                <h2 className="text-3xl font-sans font-extrabold text-slate-900 mt-1">
                  {language === "en" ? "School Announcements" : "Pengumuman Sekolah"}
                </h2>
                <p className="text-slate-500 text-sm mt-2">
                  {language === "en" 
                    ? "Stay updated with critical circulars, dates, and handbook attachments directly from our front office." 
                    : "Tetap diperbarui dengan surat edaran penting, tanggal, dan lampiran buku panduan langsung dari kantor depan kami."}
                </p>
              </div>

              {/* Search & Filter bar */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-4 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:max-w-md">
                  <Search className="absolute left-4 top-3.5 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder={language === "en" ? "Search announcements..." : "Cari pengumuman..."}
                    value={announcementSearch}
                    onChange={(e) => setAnnouncementSearch(e.target.value)}
                    className="w-full pl-11 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white"
                  />
                </div>
                
                <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                  <span className="text-xs font-mono text-slate-400 flex items-center gap-1 mr-2">
                    <Filter className="h-3.5 w-3.5" />
                    {language === "en" ? "Category:" : "Kategori:"}
                  </span>
                  {announcementCategories.map(cat => (
                    <button
                      key={cat}
                      onClick={() => setAnnouncementCategory(cat)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-full transition-all ${
                        announcementCategory === cat
                          ? "bg-brand-blue text-white font-bold shadow-sm"
                          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Announcements Grid / List */}
              <div className="space-y-6">
                {filteredAnnouncements.length > 0 ? (
                  filteredAnnouncements.map((item, idx) => (
                    <div 
                       key={item.ID || idx} 
                       className="bg-white rounded-2xl border-l-4 border-l-brand-blue border border-slate-200 shadow-sm p-6 hover:shadow-md transition-shadow flex flex-col md:flex-row gap-6 justify-between items-start md:items-center"
                    >
                      <div className="space-y-3 flex-grow">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                            item.Category?.toLowerCase() === "academic" || item.Category === "Akademik"
                              ? "bg-blue-50 text-brand-blue border border-blue-100" 
                              : item.Category?.toLowerCase() === "events" || item.Category === "Acara"
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-100"
                              : "bg-amber-50 text-brand-orange border border-amber-100"
                          }`}>
                            {item.Category || (language === "en" ? "General" : "Umum")}
                          </span>
                          <span className="text-xs font-mono text-slate-400 flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {item.Date}
                          </span>
                        </div>
                        <h3 className="text-lg font-sans font-bold text-slate-900">{item.Title}</h3>
                        <p className="text-slate-600 text-sm leading-relaxed max-w-4xl">{item.Description}</p>
                      </div>

                      {item.File_URL && (
                        <a 
                          href={item.File_URL} 
                          target="_blank" 
                          rel="noreferrer"
                          className="flex-shrink-0 inline-flex items-center gap-2 px-4 py-2.5 border border-slate-200 text-slate-700 hover:text-brand-blue hover:bg-slate-50 text-xs font-bold rounded-full transition-all w-full md:w-auto justify-center shadow-sm"
                        >
                          <FileText className="h-4 w-4" />
                          {language === "en" ? "Download Attachment" : "Unduh Lampiran"}
                          <Download className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ))
                ) : (
                  <div className="bg-white rounded-2xl border border-slate-200 text-center py-12 px-6 shadow-sm">
                    <FileText className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="font-sans font-bold text-slate-700">
                      {language === "en" ? "No Announcements Found" : "Pengumuman Tidak Ditemukan"}
                    </h3>
                    <p className="text-slate-500 text-sm mt-1">
                      {language === "en" ? "Try resetting your filters or search keywords." : "Caba atur ulang filter Anda atau kata kunci pencarian."}
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* Gallery Tab */}
          {activeTab === "gallery" && (
            <motion.div
              key="gallery"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
            >
              <div className="mb-10 text-center max-w-xl mx-auto">
                <span className="text-xs uppercase font-mono tracking-wider text-brand-orange font-bold">
                  {language === "en" ? "Campus Life" : "Kehidupan Kampus"}
                </span>
                <h2 className="text-3xl font-sans font-extrabold text-slate-900 mt-1">
                  {language === "en" ? "Student Gallery" : "Galeri Siswa"}
                </h2>
                <p className="text-slate-500 text-sm mt-2">
                  {language === "en" 
                    ? "A vibrant window into academic achievements, artistic performances, and athletic journeys." 
                    : "Jendela penuh warna menuju pencapaian akademik, pertunjukan seni, dan perjalanan atletik."}
                </p>
              </div>

              {/* Filter Tabs */}
              <div className="flex flex-wrap items-center justify-center gap-2 mb-10">
                {galleryCategories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setGalleryCategory(cat)}
                    className={`px-4 py-2 text-xs font-medium rounded-full transition-all ${
                      galleryCategory === cat
                        ? "bg-brand-blue text-white font-bold shadow-md shadow-brand-blue/10"
                        : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Gallery Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                {filteredGallery.length > 0 ? (
                  filteredGallery.map((item, idx) => (
                    <div 
                      key={item.ID || idx}
                      onClick={() => setSelectedImage(item)}
                      className="group cursor-pointer bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md transition-all duration-300 relative"
                    >
                      <div className="aspect-[4/3] bg-slate-100 overflow-hidden relative">
                        {item.Image_URL ? (
                          <img 
                            src={item.Image_URL} 
                            alt={item.Title} 
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=800";
                            }}
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300">
                            <BookOpen className="h-8 w-8 opacity-40" />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                          <span className="text-[10px] font-mono text-brand-orange uppercase tracking-widest font-bold">{item.Category || "Campus"}</span>
                          <h4 className="text-white text-sm font-bold mt-1 font-sans flex items-center gap-1">
                            {item.Title}
                            <ExternalLink className="h-3 w-3" />
                          </h4>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full bg-white rounded-2xl border border-slate-200 text-center py-12 px-6 shadow-sm">
                    <BookOpen className="h-12 w-12 text-slate-300 mx-auto mb-3" />
                    <h3 className="font-sans font-bold text-slate-700">
                      {language === "en" ? "No Gallery Items Found" : "Item Galeri Tidak Ditemukan"}
                    </h3>
                    <p className="text-slate-500 text-sm mt-1 font-sans">
                      {language === "en" ? "Connect or edit your Google Sheet database." : "Hubungkan atau edit database Google Sheet Anda."}
                    </p>
                  </div>
                )}
              </div>

              {/* Lightbox Modal */}
              {selectedImage && (
                <div 
                  className="fixed inset-0 bg-slate-950/95 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
                  onClick={() => setSelectedImage(null)}
                >
                  <button 
                    onClick={() => setSelectedImage(null)} 
                    className="absolute top-6 right-6 h-12 w-12 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center transition-all focus:outline-none"
                  >
                    <X className="h-6 w-6" />
                  </button>
                  
                  <div 
                    className="max-w-4xl w-full bg-slate-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="aspect-[16/10] bg-slate-950 overflow-hidden flex items-center justify-center">
                      <img 
                        src={selectedImage.Image_URL} 
                        alt={selectedImage.Title} 
                        referrerPolicy="no-referrer"
                        className="max-w-full max-h-full object-contain"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&q=80&w=800";
                        }}
                      />
                    </div>
                    <div className="p-6 bg-slate-950 text-white border-t border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <span className="text-xs font-mono text-brand-orange uppercase tracking-wider font-bold">{selectedImage.Category || "Campus Life"}</span>
                        <h3 className="text-xl font-sans font-bold mt-1 text-slate-100">{selectedImage.Title}</h3>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase bg-white/5 border border-white/10 px-3 py-1 rounded-full">
                        {language === "en" ? "IMAGE ID:" : "ID GAMBAR:"} {selectedImage.ID}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Contact Tab */}
          {activeTab === "contact" && (
            <motion.div
              key="contact"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12"
            >
              <div className="mb-12 text-center max-w-xl mx-auto">
                <span className="text-xs uppercase font-mono tracking-wider text-brand-orange font-bold">
                  {language === "en" ? "Get In Touch" : "Hubungi Kami"}
                </span>
                <h2 className="text-3xl font-sans font-extrabold text-slate-900 mt-1">
                  {language === "en" ? "Contact SD Inpres Aru" : "Hubungi SD Inpres Aru"}
                </h2>
                <p className="text-slate-500 text-sm mt-2">
                  {language === "en" 
                    ? "Have inquiries about admissions, extracurriculars, or tours? We're here to assist you." 
                    : "Punya pertanyaan tentang pendaftaran, kegiatan ekstrakurikuler, atau tur? Kami di sini untuk membantu Anda."}
                </p>
              </div>

              <div className="grid lg:grid-cols-12 gap-12 items-start">
                {/* Left Column: Direct info */}
                <div className="lg:col-span-5 space-y-8">
                  <div className="bg-brand-blue text-white rounded-3xl p-8 space-y-6 shadow-sm relative overflow-hidden">
                    {/* Decorative shape */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange rounded-full mix-blend-multiply filter blur-2xl opacity-15 -mr-10 -mt-10"></div>
                    
                    <h3 className="text-xl font-sans font-bold border-b border-white/10 pb-4">
                      {language === "en" ? "School Administration Office" : "Kantor Administrasi Sekolah"}
                    </h3>
                    
                    <div className="space-y-4 text-sm text-blue-100">
                      <div className="flex gap-3.5">
                        <MapPin className="h-5 w-5 text-brand-orange flex-shrink-0 mt-0.5" />
                        <p>Jl. Aru Raya No. I, Biak Kota, Kabupaten Biak Numfor, Papua 98111</p>
                      </div>
                      <div className="flex gap-3.5">
                        <Phone className="h-5 w-5 text-brand-orange flex-shrink-0" />
                        <p>+62 981 21040 (NPSN: 60300406)</p>
                      </div>
                      <div className="flex gap-3.5">
                        <Mail className="h-5 w-5 text-brand-orange flex-shrink-0" />
                        <p>sd.inpres.aru@gmail.com</p>
                      </div>
                      <div className="flex gap-3.5">
                        <Clock className="h-5 w-5 text-brand-orange flex-shrink-0 mt-0.5" />
                        <div>
                          <p>{language === "en" ? "Mon - Fri: 7:00 AM - 3:30 PM" : "Sen - Jum: 07.00 - 15.30"}</p>
                          <p className="text-xs text-blue-200 mt-0.5">
                            {language === "en" ? "Sat - Sun: Closed" : "Sab - Min: Tutup"}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-white/10">
                      <p className="text-xs text-blue-200 font-mono">
                        {language === "en" ? "Parent Information Hotline:" : "Layanan Hotline Orang Tua:"}
                      </p>
                      <p className="text-base font-mono font-bold mt-1 text-brand-orange">+62 811 1234 5678</p>
                    </div>
                  </div>

                  {/* Google Map Mock Card */}
                  <div className="bg-white rounded-3xl border border-slate-200 p-4 shadow-sm h-64 overflow-hidden relative">
                    <div className="absolute inset-0 bg-slate-200 flex flex-col justify-center items-center text-center p-6">
                      <MapPin className="h-10 w-10 text-rose-500 animate-bounce mb-3" />
                      <h4 className="font-sans font-bold text-slate-800">
                        {language === "en" ? "Campus Location Map" : "Peta Lokasi Kampus"}
                      </h4>
                      <p className="text-xs text-slate-500 max-w-xs mt-1">
                        {language === "en" 
                          ? "Located at Jl. Aru Raya No. I, Biak Kota. Easily accessible near local transport in Biak Numfor, Papua." 
                          : "Berlokasi di Jl. Aru Raya No. I, Biak Kota. Sangat mudah diakses di pusat daerah Biak Numfor, Papua."}
                      </p>
                      <a 
                        href="https://maps.google.com" 
                        target="_blank" 
                        rel="noreferrer"
                        className="mt-4 px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-full flex items-center gap-1.5 transition-all shadow-sm"
                      >
                        {language === "en" ? "Open Google Maps" : "Buka Google Maps"} <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>

                 {/* Right Column: Styled Form */}
                 <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 shadow-sm p-8 space-y-6">
                  <h3 className="text-xl font-sans font-bold text-slate-900 border-b border-slate-100 pb-4">
                    {language === "en" ? "Submit an Inquiry" : "Kirim Pertanyaan"}
                  </h3>
                  
                  {formSubmitted ? (
                    <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl p-6 text-center space-y-3">
                      <MessageSquare className="h-10 w-10 text-emerald-600 mx-auto" />
                      <h4 className="font-bold text-lg font-sans">
                        {language === "en" ? "Inquiry Received Successfully!" : "Pertanyaan Berhasil Diterima!"}
                      </h4>
                      <p className="text-sm">
                        {language === "en" 
                          ? "Thank you for contacting us. A representative from our Admissions Office will review your details and reach out to you within 24 business hours."
                          : "Terima kasih telah menghubungi kami. Perwakilan dari Kantor Pendaftaran kami akan meninjau rincian Anda dan menghubungi Anda dalam waktu 24 jam kerja."}
                      </p>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-5">
                      <div className="grid md:grid-cols-2 gap-5">
                        <div className="space-y-1.5">
                          <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                            {language === "en" ? "Your Name" : "Nama Anda"}
                          </label>
                          <input
                            type="text"
                            required
                            placeholder="John Doe"
                            value={contactForm.name}
                            onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition-all"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                            {language === "en" ? "Email Address" : "Alamat Email"}
                          </label>
                          <input
                            type="email"
                            required
                            placeholder="john@example.com"
                            value={contactForm.email}
                            onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                            className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition-all"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                          {language === "en" ? "Subject" : "Subjek"}
                        </label>
                        <select
                          value={contactForm.subject}
                          onChange={(e) => setContactForm({ ...contactForm, subject: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition-all"
                        >
                          <option value="">{language === "en" ? "Select a topic" : "Pilih topik"}</option>
                          <option value="admissions">{language === "en" ? "Admissions & Enrollment" : "Pendaftaran & Penerimaan"}</option>
                          <option value="athletics">{language === "en" ? "Athletics Program" : "Program Atletik"}</option>
                          <option value="careers">{language === "en" ? "Employment Opportunities" : "Peluang Kerja"}</option>
                          <option value="other">{language === "en" ? "General Inquiry" : "Pertanyaan Umum"}</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-mono font-bold text-slate-500 uppercase">
                          {language === "en" ? "Message" : "Pesan"}
                        </label>
                        <textarea
                          rows={4}
                          required
                          placeholder={language === "en" ? "Tell us about your student and any questions you have..." : "Beri tahu kami tentang siswa Anda dan pertanyaan apa pun yang Anda miliki..."}
                          value={contactForm.message}
                          onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                          className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition-all"
                        ></textarea>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 bg-brand-blue hover:opacity-90 active:scale-95 text-white font-bold text-sm rounded-full transition-all shadow-md shadow-brand-blue/10"
                      >
                        {language === "en" ? "Submit Inquiry" : "Kirim Pertanyaan"}
                      </button>
                    </form>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                    <span className="text-xs text-slate-400 font-sans">
                      {language === "en" ? "Prefer direct messaging via WhatsApp?" : "Lebih suka pesan langsung via WhatsApp?"}
                    </span>
                    <a 
                      href="https://wa.me/15552042" 
                      target="_blank" 
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-full transition-all shadow-md shadow-emerald-600/10"
                    >
                      <MessageSquare className="h-4 w-4" />
                      {language === "en" ? "Chat on WhatsApp" : "Hubungi via WhatsApp"}
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-white text-slate-500 border-t border-slate-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-brand-blue rounded-lg flex items-center justify-center text-white text-base font-sans font-bold">
                A
              </div>
              <h4 className="text-slate-900 font-sans font-bold text-base">
                SD Inpres Aru Biak
              </h4>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed max-w-sm">
              {language === "en"
                ? "Officially registered state school (NPSN: 60300406) under BAN-PDM Kemendikbudristek RI, providing outstanding, character-based primary (SD) education in Biak Numfor, Papua."
                : "Sekolah Dasar Negeri resmi (NPSN: 60300406) di bawah BAN-PDM Kemendikbudristek RI, menyelenggarakan pendidikan dasar berkarakter Pancasila di Biak Numfor, Papua."}
            </p>
          </div>
          <div>
            <h5 className="text-slate-900 text-xs uppercase font-mono tracking-widest font-bold mb-4">
              {language === "en" ? "Academics" : "Akademik"}
            </h5>
            <ul className="space-y-2 text-xs">
              <li><button onClick={() => setActiveTab("announcements")} className="hover:text-brand-blue transition-colors">{language === "en" ? "Enrollment Info" : "Info Pendaftaran"}</button></li>
              <li><button onClick={() => setActiveTab("announcements")} className="hover:text-brand-blue transition-colors">{language === "en" ? "P5 Curriculum" : "Kurikulum P5"}</button></li>
              <li><button onClick={() => setActiveTab("gallery")} className="hover:text-brand-blue transition-colors">{language === "en" ? "School Life Highlights" : "Sorotan Kehidupan Sekolah"}</button></li>
            </ul>
          </div>
          <div>
            <h5 className="text-slate-900 text-xs uppercase font-mono tracking-widest font-bold mb-4">
              {language === "en" ? "Administrative Office" : "Kantor Administratif"}
            </h5>
            <p className="text-xs leading-relaxed">
              Jl. Aru Raya No. I<br />
              Biak Kota, Biak Numfor, Papua 98111<br />
              sd.inpres.aru@gmail.com
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-200 mt-8 pt-8 flex flex-col sm:flex-row justify-between text-xs text-slate-400 gap-4">
          <p>&copy; 2026 SD Inpres Aru. {language === "en" ? "All rights reserved." : "Hak cipta dilindungi undang-undang."}</p>
          <div className="flex gap-4">
            <a href="#live_website_viewport" className="hover:underline hover:text-brand-blue">{language === "en" ? "Privacy Policy" : "Kebijakan Privasi"}</a>
            <a href="#live_website_viewport" className="hover:underline hover:text-brand-blue">{language === "en" ? "Terms of Use" : "Syarat Penggunaan"}</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
