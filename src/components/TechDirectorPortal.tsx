import React, { useState, useEffect, Suspense, lazy } from "react";
import {
  Folder,
  File,
  FileText,
  Plus,
  LogOut,
  ChevronRight,
  Settings as SettingsIcon,
  LayoutGrid,
  Users,
  BookOpenText,
  Calendar,
  Menu,
  X,
  Bell,
  Search,
  Filter,
  Phone,
  BarChart3,
  Presentation,
  Users2,
  ShieldCheck,
  Gamepad2,
  ChevronLeft,
  Video,
  ClipboardList,
  FileSpreadsheet,
  Trophy,
  CheckCircle2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useFirebase } from "../contexts/FirebaseContext";
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "../firebase";
import { motion, AnimatePresence } from "motion/react";
import { setDoc, deleteDoc } from "../utils/audit";

import { BAMLiteLogo } from "./BAMLogo";
import { toast } from "sonner";

import {
  handleFirestoreError,
  OperationType,
} from "../utils/firestoreErrorHandler";

const PracticalFile = lazy(() => import("./technical/PracticalFile"));
const SharedFolder = lazy(() => import("./technical/SharedFolder"));
const PracticePlansReview = lazy(() =>
  import("./technical/PracticePlansReview").then((m) => ({
    default: m.PracticePlansReview,
  })),
);
const OnlineMeeting = lazy(() => import("./technical/OnlineMeeting"));
const SeminarSetup = lazy(() => import("./technical/SeminarSetup"));
const AgeCategories = lazy(() => import("./technical/AgeCategories"));

export default function TechDirectorPortal() {
  const { userData, logout } = useFirebase();
  const navigate = useNavigate();
  const handleExportData = () => {
    // Basic CSV export logic
    const headers = ["Type", "Name", "Date", "Status"];
    const dataRows = [
      ...games.map((g) => [
        "Game",
        `${g.teamName || "Team"} vs ${g.opponentTeam}`,
        g.date,
        g.status,
      ]),
      ...meetings.map((m) => ["Meeting", m.title, m.date, "Active"]),
      ...seminars.map((s) => ["Seminar", s.title, s.date, "Active"]),
    ];

    const csvContent = [headers, ...dataRows]
      .map((r) => r.join(","))
      .join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `academy-data-export-${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    toast.success("Data exported successfully");
  };
  const [sport, setSport] = useState<
    "football" | "basketball" | "martial_arts"
  >("football");
  const [isDarkMode, setIsDarkMode] = useState(
    document.documentElement.classList.contains("dark"),
  );
  const [activeTab, setActiveTab] = useState<
    | "overview"
    | "practical"
    | "shared"
    | "approvals"
    | "meetings"
    | "seminars"
    | "plans"
    | "games"
    | "export"
    | "age_categories"
  >("overview");
  const [isFormSaving, setIsFormSaving] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [seminars, setSeminars] = useState<any[]>([]);
  const [coaches, setCoaches] = useState<any[]>([]);
  const [games, setGames] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [showAddMeeting, setShowAddMeeting] = useState(false);
  const [showAddSeminar, setShowAddSeminar] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [selectedSeminarCoachIds, setSelectedSeminarCoachIds] = useState<
    string[]
  >([]);
  const [seminarCoachSearch, setSeminarCoachSearch] = useState("");
  const [stats, setStats] = useState({
    pendingApprovals: 0,
    activeForms: 0,
    coachCount: 0,
    upcomingMeetings: 0,
    upcomingSeminars: 0,
    pendingGames: 0,
  });

  useEffect(() => {
    if (!userData?.customerId) return;

    // Listen to settings for sport theme using query to be robust
    const qSettings = query(
      collection(db, "academySettings"),
      where("customerId", "==", userData.customerId),
    );
    const unsubSettings = onSnapshot(
      qSettings,
      (snap) => {
        if (!snap.empty) {
          const data = snap.docs[0].data();
          if (data.sport) setSport(data.sport);
        }
      },
      (error) =>
        handleFirestoreError(error, OperationType.LIST, "academySettings"),
    );

    // Listen to teams
    const qTeams = query(
      collection(db, "academyTeams"),
      where("customerId", "==", userData.customerId),
    );
    const unsubTeams = onSnapshot(
      qTeams,
      (snap) => {
        setTeams(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      },
      (error) =>
        handleFirestoreError(error, OperationType.LIST, "academyTeams"),
    );

    // Listen to submissions for approvals
    const qSub = query(
      collection(db, "academySubmissions"),
      where("customerId", "==", userData.customerId),
    );
    const unsubSub = onSnapshot(
      qSub,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as any);
        setSubmissions(data);
        setStats((prev) => ({
          ...prev,
          pendingApprovals: data.filter((s: any) => s.status === "pending")
            .length,
        }));
      },
      (error) =>
        handleFirestoreError(error, OperationType.LIST, "academySubmissions"),
    );

    // Listen to meetings
    const qMeetings = query(
      collection(db, "academyMeetings"),
      where("customerId", "==", userData.customerId),
    );
    const unsubMeetings = onSnapshot(
      qMeetings,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setMeetings(data);
        setStats((prev) => ({ ...prev, upcomingMeetings: data.length }));
      },
      (error) =>
        handleFirestoreError(error, OperationType.LIST, "academyMeetings"),
    );

    // Listen to seminars
    const qSeminars = query(
      collection(db, "academySeminars"),
      where("customerId", "==", userData.customerId),
    );
    const unsubSeminars = onSnapshot(
      qSeminars,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setSeminars(data);
        setStats((prev) => ({ ...prev, upcomingSeminars: data.length }));
      },
      (error) =>
        handleFirestoreError(error, OperationType.LIST, "academySeminars"),
    );

    // Listen to games for approval
    const qGames = query(
      collection(db, "academyGames"),
      where("customerId", "==", userData.customerId),
    );
    const unsubGames = onSnapshot(
      qGames,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setGames(data);
        setStats((prev) => ({
          ...prev,
          pendingGames: data.filter((g: any) => g.status === "pending").length,
        }));
      },
      (error) =>
        handleFirestoreError(error, OperationType.LIST, "academyGames"),
    );

    // Listen to coaches
    const qCoaches = query(
      collection(db, "academyCoaches"),
      where("customerId", "==", userData.customerId),
    );
    const unsubCoaches = onSnapshot(
      qCoaches,
      (snap) => {
        const data = snap.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .filter((c: any) => !c.isArchived);
        setCoaches(data);
        setStats((prev) => ({
          ...prev,
          coachCount: data.length,
        }));
      },
      (error) =>
        handleFirestoreError(error, OperationType.LIST, "academyCoaches"),
    );

    return () => {
      unsubSettings();
      unsubSub();
      unsubCoaches();
      unsubMeetings();
      unsubSeminars();
      unsubGames();
      unsubTeams();
    };
  }, [userData]);

  const toggleTheme = () => {
    const newDark = !isDarkMode;
    setIsDarkMode(newDark);
    if (newDark) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  };

  const deleteDocHandler = async (col: string, id: string) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await deleteDoc(doc(db, col, id));
      toast.success("Item deleted successfully");
    } catch (e) {
      toast.error("Failed to delete item");
      handleFirestoreError(e, OperationType.DELETE, col);
    }
  };

  const handleAddMeeting = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userData) return;
    setIsFormSaving(true);
    const formData = new FormData(e.currentTarget);
    const meetingData = {
      title: formData.get("title") as string,
      date: formData.get("date") as string,
      time: formData.get("time") as string,
      link: formData.get("link") as string,
      uid: userData.uid,
      customerId: userData.customerId || "none",
    };
    try {
      const meetingDoc = editingItem
        ? doc(db, "academyMeetings", editingItem.id)
        : doc(collection(db, "academyMeetings"));
      await setDoc(meetingDoc, meetingData, { merge: true });
      toast.success(editingItem ? "Meeting updated" : "Meeting scheduled");
      setShowAddMeeting(false);
      setEditingItem(null);
    } catch (e) {
      toast.error("Failed to schedule meeting");
      handleFirestoreError(
        e,
        editingItem ? OperationType.UPDATE : OperationType.CREATE,
        "academyMeetings",
      );
    } finally {
      setIsFormSaving(false);
    }
  };

  const handleAddSeminar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!userData) return;
    setIsFormSaving(true);
    const formData = new FormData(e.currentTarget);
    const seminarData = {
      title: formData.get("title") as string,
      description: formData.get("description") as string,
      date: formData.get("date") as string,
      time: formData.get("time") as string,
      location: formData.get("location") as string,
      uid: userData.uid,
      customerId: userData.customerId || "none",
      coachIds: selectedSeminarCoachIds,
      coachAttendance: editingItem?.coachAttendance || [],
    };
    try {
      const seminarDoc = editingItem
        ? doc(db, "academySeminars", editingItem.id)
        : doc(collection(db, "academySeminars"));
      await setDoc(seminarDoc, seminarData, { merge: true });
      toast.success(editingItem ? "Seminar updated" : "Seminar scheduled");
      setShowAddSeminar(false);
      setEditingItem(null);
      setSelectedSeminarCoachIds([]);
      setSeminarCoachSearch("");
    } catch (e) {
      toast.error("Failed to schedule seminar");
      handleFirestoreError(
        e,
        editingItem ? OperationType.UPDATE : OperationType.CREATE,
        "academySeminars",
      );
    } finally {
      setIsFormSaving(false);
    }
  };

  const menuItems = [
    { id: "overview", name: "Overview", icon: LayoutGrid },
    { id: "plans", name: "Practice Plans", icon: ClipboardList },
    { id: "practical", name: "Practical Files", icon: BookOpenText },
    { id: "shared", name: "Shared Drive", icon: Folder },
    { id: "meetings", name: "Online Meetings", icon: Video },
    { id: "seminars", name: "Seminars", icon: Presentation },
    { id: "age_categories", name: "Age Categories", icon: Users },
    {
      id: "games",
      name: "Game Approval",
      icon: Gamepad2,
      badge: stats.pendingGames,
    },
    {
      id: "approvals",
      name: "Approvals",
      icon: ShieldCheck,
      badge: stats.pendingApprovals,
    },
    { id: "export", name: "Data Export", icon: FileSpreadsheet },
  ];

  const sportColor = {
    football: "from-emerald-500 to-teal-700",
    basketball: "from-orange-500 to-red-600",
    martial_arts: "from-red-700 to-black",
  }[sport];

  return (
    <div
      className={`flex flex-col h-[100dvh] ${isDarkMode ? "bg-zinc-950 text-zinc-100" : "bg-zinc-50 text-zinc-900"} font-sans selection:bg-orange-500/30 overflow-hidden`}
    >
      {/* Top Bar */}
      <div
        className={`flex-none px-4 h-14 flex items-center justify-between border-b ${isDarkMode ? "bg-zinc-950/80 border-zinc-800" : "bg-white/80 border-zinc-200"} backdrop-blur-md z-40`}
      >
        <div className="flex items-center gap-3 max-w-5xl w-full mx-auto px-1">
          <div className="flex items-center gap-1">
            <button
              onClick={() => navigate("/app")}
              className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
              title="Back to Academy"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={() => setIsMenuOpen(true)}
              className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors lg:hidden"
            >
              <Menu size={20} />
            </button>
          </div>
          <div className="flex flex-col">
            <h1 className="text-[11px] font-black tracking-tight uppercase leading-none">
              Technical Portal
            </h1>
            <p className="text-[9px] font-bold text-orange-500 tracking-widest uppercase mt-0.5 leading-none">
              Admin Central
            </p>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-xs shadow-sm overflow-hidden border-2 border-orange-500/20">
              {userData?.photoURL ? (
                <img
                  src={userData.photoURL}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                userData?.firstName?.[0]
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto relative w-full p-4 pb-20">
        <div className="max-w-5xl mx-auto w-full">
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="space-y-6"
              >
                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div
                    className={`p-4 rounded-3xl bg-gradient-to-br ${sportColor} text-white shadow-lg`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <ShieldCheck size={20} className="opacity-80" />
                    </div>
                    <div className="text-2xl font-black">
                      {stats.pendingApprovals}
                    </div>
                    <div className="text-[10px] font-bold uppercase opacity-80">
                      Pending Approvals
                    </div>
                  </div>
                  <div
                    className={`p-4 rounded-3xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} shadow-sm`}
                  >
                    <div className="flex justify-between items-start mb-2 text-zinc-400">
                      <Users2 size={20} />
                    </div>
                    <div className="text-2xl font-black">
                      {stats.coachCount}
                    </div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase">
                      Coaches
                    </div>
                  </div>
                  <div
                    className={`p-4 rounded-3xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} shadow-sm`}
                  >
                    <div className="flex justify-between items-start mb-2 text-zinc-400">
                      <Video size={20} />
                    </div>
                    <div className="text-2xl font-black">
                      {stats.upcomingMeetings}
                    </div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase">
                      Meetings
                    </div>
                  </div>
                  <div
                    className={`p-4 rounded-3xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} shadow-sm`}
                  >
                    <div className="flex justify-between items-start mb-2 text-zinc-400">
                      <Trophy size={20} />
                    </div>
                    <div className="text-2xl font-black">
                      {stats.pendingGames}
                    </div>
                    <div className="text-[10px] font-bold text-zinc-500 uppercase">
                      Pending Games
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="space-y-4">
                  <h3 className="text-[10px] font-black text-zinc-400 uppercase tracking-widest ml-1">
                    Technical Management
                  </h3>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    <button
                      onClick={() => setActiveTab("plans")}
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? "bg-zinc-800/50 border-zinc-700 text-white" : "bg-white border-zinc-100"}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-cyan-100 dark:bg-cyan-500/10 flex items-center justify-center text-cyan-500">
                        <ClipboardList size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">Practice Plans</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">
                          Review Cycles
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setActiveTab("practical")}
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? "bg-zinc-800/50 border-zinc-700 text-white" : "bg-white border-zinc-100"}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center text-orange-500">
                        <BookOpenText size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">
                          Practical Files
                        </div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">
                          Form Builder
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setActiveTab("games")}
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? "bg-zinc-800/50 border-zinc-700 text-white" : "bg-white border-zinc-100"}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-500/10 flex items-center justify-center text-amber-500">
                        <Gamepad2 size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">Game Approval</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">
                          {stats.pendingGames} Pending
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setActiveTab("age_categories")}
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? "bg-zinc-800/50 border-zinc-700 text-white" : "bg-white border-zinc-100"}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-500/10 flex items-center justify-center text-orange-500">
                        <Users size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">Age Categories</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">
                          Setup Rules
                        </div>
                      </div>
                    </button>

                    <button
                      onClick={() => setActiveTab("export")}
                      className={`p-4 rounded-2xl border flex flex-col items-start gap-3 transition-all active:scale-95 ${isDarkMode ? "bg-zinc-800/50 border-zinc-700 text-white" : "bg-white border-zinc-100"}`}
                    >
                      <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-500/10 flex items-center justify-center text-indigo-500">
                        <FileSpreadsheet size={20} />
                      </div>
                      <div className="text-left">
                        <div className="text-xs font-black">Data Export</div>
                        <div className="text-[10px] text-zinc-500 font-bold uppercase">
                          CSV Logs
                        </div>
                      </div>
                    </button>
                  </div>

                  <button
                    onClick={() => setActiveTab("shared")}
                    className={`w-full p-4 rounded-2xl border flex items-center gap-4 transition-all active:scale-98 ${isDarkMode ? "bg-zinc-800/50 border-zinc-700 text-white" : "bg-white border-zinc-100"}`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-100 dark:bg-blue-500/10 flex items-center justify-center text-blue-500">
                      <Folder size={20} />
                    </div>
                    <div className="flex-1 text-left">
                      <div className="text-sm font-black">
                        Shared Drive Resources
                      </div>
                      <div className="text-[10px] text-zinc-500 font-bold uppercase">
                        Documentation & Media
                      </div>
                    </div>
                    <ChevronRight size={16} className="text-zinc-300" />
                  </button>
                </div>

                {/* Recent Activity */}
                <div className="space-y-3">
                  <h3 className="text-xs font-black text-zinc-400 uppercase tracking-widest ml-1">
                    Recent Submissions
                  </h3>
                  <div className="space-y-2">
                    {submissions.slice(0, 5).map((sub) => (
                      <div
                        key={sub.id}
                        className={`p-4 rounded-2xl border ${isDarkMode ? "bg-zinc-900/50 border-zinc-800" : "bg-white border-zinc-50"} flex items-center gap-3`}
                      >
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold ${sub.status === "completed" ? "bg-green-100 text-green-600" : "bg-amber-100 text-amber-600"}`}
                        >
                          {sub.itemName[0]}
                        </div>
                        <div className="flex-1">
                          <div className="text-xs font-black truncate max-w-[150px]">
                            {sub.itemName}
                          </div>
                          <div className="text-[9px] text-zinc-500 font-bold uppercase">
                            {new Date(sub.date).toLocaleDateString()}
                          </div>
                        </div>
                        <div
                          className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${sub.status === "completed" ? "bg-green-500/10 text-green-500" : "bg-amber-500/10 text-amber-500"}`}
                        >
                          {sub.status}
                        </div>
                      </div>
                    ))}
                    {submissions.length === 0 && (
                      <div className="text-center py-8 text-zinc-500 text-xs font-bold italic">
                        No recent activity
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab !== "overview" && activeTab !== "approvals" && (
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="flex items-center gap-3 mb-2">
                  <button
                    onClick={() => setActiveTab("overview")}
                    className="p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-zinc-400"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <h2 className="text-2xl font-black tracking-tight uppercase">
                    {activeTab.replace("_", " ")} Dashboard
                  </h2>
                </div>

                <Suspense
                  fallback={
                    <div className="h-64 flex items-center justify-center font-bold text-zinc-400 animate-pulse">
                      Loading Content...
                    </div>
                  }
                >
                  {activeTab === "practical" && (
                    <PracticalFile
                      currentUser={userData}
                      isDarkMode={isDarkMode}
                      sport={sport}
                      activeButtonColor="orange"
                      colorMap={{ orange: "bg-orange-500 hover:bg-orange-600" }}
                      onDelete={(id: string) =>
                        deleteDocHandler("technicalFiles", id)
                      }
                      onBroadcast={(msg: string) =>
                        window.open(
                          `https://wa.me/?text=${encodeURIComponent(msg)}`,
                          "_blank",
                        )
                      }
                    />
                  )}
                  {activeTab === "shared" && (
                    <SharedFolder
                      currentUser={userData}
                      isDarkMode={isDarkMode}
                      activeButtonColor="blue"
                      colorMap={{ blue: "bg-blue-600 hover:bg-blue-700" }}
                      onDelete={(id: string) =>
                        deleteDocHandler("technicalFiles", id)
                      }
                      onBroadcast={(msg: string) =>
                        window.open(
                          `https://wa.me/?text=${encodeURIComponent(msg)}`,
                          "_blank",
                        )
                      }
                    />
                  )}
                  {activeTab === "meetings" && (
                    <OnlineMeeting
                      currentUser={userData}
                      isDarkMode={isDarkMode}
                      meetings={meetings}
                      colorMap={{ purple: "bg-purple-600 hover:bg-purple-700" }}
                      activeButtonColor="purple"
                      onAdd={() => setShowAddMeeting(true)}
                      onEdit={(m: any) => {
                        setEditingItem(m);
                        setShowAddMeeting(true);
                      }}
                      onDelete={(id: string) =>
                        deleteDocHandler("academyMeetings", id)
                      }
                    />
                  )}
                  {activeTab === "seminars" && (
                    <SeminarSetup
                      currentUser={userData}
                      isDarkMode={isDarkMode}
                      seminars={seminars}
                      coaches={coaches}
                      colorMap={{ indigo: "bg-indigo-600 hover:bg-indigo-700" }}
                      activeButtonColor="indigo"
                      onAdd={() => {
                        setSelectedSeminarCoachIds([]);
                        setShowAddSeminar(true);
                      }}
                      onEdit={(s: any) => {
                        setEditingItem(s);
                        setSelectedSeminarCoachIds(s.coachIds || []);
                        setShowAddSeminar(true);
                      }}
                      onDelete={(id: string) =>
                        deleteDocHandler("academySeminars", id)
                      }
                    />
                  )}
                  {activeTab === "plans" && (
                    <PracticePlansReview isDarkMode={isDarkMode} />
                  )}
                  {activeTab === "age_categories" && (
                    <AgeCategories
                      isDarkMode={isDarkMode}
                      activeButtonColor="orange"
                      colorMap={{ orange: "bg-orange-500 hover:bg-orange-600" }}
                    />
                  )}
                  {activeTab === "games" && (
                    <div className="space-y-8">
                      <section>
                        <h2 className="text-2xl font-black uppercase tracking-tight mb-4">
                          Pending Approval
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {games
                            .filter((g) => g.status === "pending")
                            .map((game) => {
                              const team = teams.find(
                                (t) => t.id === game.teamId,
                              );
                              return (
                                <div
                                  key={game.id}
                                  className={`p-5 rounded-3xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} space-y-4`}
                                >
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h3 className="text-lg font-black">
                                        {team?.name || "Unknown Team"} vs{" "}
                                        {game.opponentTeam}
                                      </h3>
                                      <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                                        {game.gameType} • {game.date} @{" "}
                                        {game.time}
                                      </p>
                                    </div>
                                    <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
                                      <Gamepad2 size={20} />
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={async () => {
                                        try {
                                          await updateDoc(
                                            doc(db, "academyGames", game.id),
                                            {
                                              status: "approved",
                                              updatedAt: serverTimestamp(),
                                            },
                                          );
                                          toast.success("Game Approved");
                                        } catch (e) {
                                          toast.error("Failed to approve");
                                        }
                                      }}
                                      className="flex-1 h-12 bg-green-500 text-white rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95 shadow-lg shadow-green-500/20"
                                    >
                                      Approve
                                    </button>
                                    <button
                                      onClick={async () => {
                                        try {
                                          await updateDoc(
                                            doc(db, "academyGames", game.id),
                                            {
                                              status: "rejected",
                                              updatedAt: serverTimestamp(),
                                            },
                                          );
                                          toast.error("Game Rejected");
                                        } catch (e) {
                                          toast.error("Failed to reject");
                                        }
                                      }}
                                      className="flex-1 h-12 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95"
                                    >
                                      Reject
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          {games.filter((g) => g.status === "pending")
                            .length === 0 && (
                            <div className="md:col-span-2 text-center py-12 text-zinc-500">
                              <CheckCircle2
                                size={32}
                                className="mx-auto mb-2 opacity-20"
                              />
                              <p className="font-bold italic text-sm">
                                No pending games.
                              </p>
                            </div>
                          )}
                        </div>
                      </section>

                      <section>
                        <h2 className="text-2xl font-black uppercase tracking-tight mb-4">
                          Pending Parents Approval
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {games
                            .filter(
                              (g) =>
                                g.status === "approved" && !g.parentsApproved,
                            )
                            .map((game) => {
                              const team = teams.find(
                                (t) => t.id === game.teamId,
                              );
                              return (
                                <div
                                  key={game.id}
                                  className={`p-5 rounded-3xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} space-y-4`}
                                >
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h3 className="text-lg font-black">
                                        {team?.name || "Unknown Team"} vs{" "}
                                        {game.opponentTeam}
                                      </h3>
                                      <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                                        {game.gameType} • {game.date} @{" "}
                                        {game.time}
                                      </p>
                                      <p className="text-[10px] text-orange-500 font-bold mt-1 uppercase">
                                        Waiting on parents confirmation
                                      </p>
                                    </div>
                                    <div className="w-10 h-10 rounded-2xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
                                      <CheckCircle2 size={20} />
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={async () => {
                                        try {
                                          await updateDoc(
                                            doc(db, "academyGames", game.id),
                                            { parentsApproved: true },
                                          );
                                          toast.success(
                                            "Approved for parents!",
                                          );
                                        } catch (e) {
                                          toast.error(
                                            "Failed to update status",
                                          );
                                        }
                                      }}
                                      className="w-full h-12 bg-orange-100 hover:bg-orange-200 text-orange-700 dark:bg-orange-500/10 dark:hover:bg-orange-500/20 dark:text-orange-500 rounded-2xl text-xs font-black uppercase tracking-widest transition-all active:scale-95"
                                    >
                                      Confirm Parents Approved
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          {games.filter(
                            (g) =>
                              g.status === "approved" && !g.parentsApproved,
                          ).length === 0 && (
                            <div className="md:col-span-2 text-center py-12 text-zinc-500">
                              <CheckCircle2
                                size={32}
                                className="mx-auto mb-2 opacity-20"
                              />
                              <p className="font-bold italic text-sm">
                                No games pending parents approval.
                              </p>
                            </div>
                          )}
                        </div>
                      </section>

                      <section>
                        <h2 className="text-2xl font-black uppercase tracking-tight mb-4">
                          Upcoming Games (Fully Approved)
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {games
                            .filter(
                              (g) =>
                                g.status === "approved" && g.parentsApproved,
                            )
                            .map((game) => {
                              const team = teams.find(
                                (t) => t.id === game.teamId,
                              );
                              return (
                                <div
                                  key={game.id}
                                  className={`p-5 rounded-3xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} space-y-4`}
                                >
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <h3 className="text-lg font-black">
                                        {team?.name || "Unknown Team"} vs{" "}
                                        {game.opponentTeam}
                                      </h3>
                                      <p className="text-xs text-zinc-500 font-bold uppercase tracking-wider">
                                        {game.gameType} • {game.date} @{" "}
                                        {game.time}
                                      </p>
                                      <p className="text-[10px] text-green-500 font-bold mt-1 uppercase">
                                        Fully Approved (Awaiting Match Report)
                                      </p>
                                    </div>
                                    <div className="w-10 h-10 rounded-2xl bg-green-500/10 text-green-500 flex items-center justify-center">
                                      <CheckCircle2 size={20} />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          {games.filter(
                            (g) =>
                              g.status === "approved" && g.parentsApproved,
                          ).length === 0 && (
                            <div className="md:col-span-2 text-center py-12 text-zinc-500">
                              <CheckCircle2
                                size={32}
                                className="mx-auto mb-2 opacity-20"
                              />
                              <p className="font-bold italic text-sm">
                                No fully approved upcoming games.
                              </p>
                            </div>
                          )}
                        </div>
                      </section>

                      <section>
                        <h2 className="text-2xl font-black uppercase tracking-tight mb-4">
                          Completed Games
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {games
                            .filter((g) => g.status === "completed")
                            .slice(0, 10)
                            .map((game) => {
                              const team = teams.find(
                                (t) => t.id === game.teamId,
                              );
                              return (
                                <div
                                  key={game.id}
                                  className={`p-4 rounded-2xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} flex items-center gap-4`}
                                >
                                  <div className="w-12 h-12 rounded-xl bg-green-500/10 text-green-500 flex items-center justify-center shrink-0">
                                    <Trophy size={20} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <h3 className="font-bold text-sm truncate">
                                      {team?.name || "Team"} vs{" "}
                                      {game.opponentTeam}
                                    </h3>
                                    <p className="text-[10px] text-zinc-500 font-bold uppercase">
                                      {game.date} • {game.gameType}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${isDarkMode ? "bg-zinc-800 text-zinc-400" : "bg-zinc-100 text-zinc-600"}`}
                                    >
                                      {game.score &&
                                      typeof game.score === "object"
                                        ? `${game.score.our || 0} - ${game.score.opponent || 0}`
                                        : game.score || "Final"}
                                    </span>
                                  </div>
                                </div>
                              );
                            })}
                          {games.filter((g) => g.status === "completed")
                            .length === 0 && (
                            <div className="md:col-span-2 text-center py-12 text-zinc-500">
                              <p className="font-bold italic text-sm">
                                No completed games found.
                              </p>
                            </div>
                          )}
                        </div>
                      </section>
                    </div>
                  )}
                  {activeTab === "export" && (
                    <div className="flex flex-col items-center justify-center py-20 text-center space-y-6">
                      <div className="w-24 h-24 rounded-full bg-blue-500/10 text-blue-500 flex items-center justify-center">
                        <FileSpreadsheet size={48} />
                      </div>
                      <div className="max-w-md mx-auto">
                        <h2 className="text-2xl font-black uppercase tracking-tight">
                          Technical Data Export
                        </h2>
                        <p className="text-zinc-500 mt-2">
                          Generate a comprehensive report of all technical
                          activities including games, meetings, and seminars.
                        </p>
                      </div>
                      <button
                        onClick={handleExportData}
                        className="h-14 px-8 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-black uppercase tracking-widest shadow-xl transition-all active:scale-95"
                      >
                        Export to CSV
                      </button>
                    </div>
                  )}
                </Suspense>
              </motion.div>
            )}

            {activeTab === "approvals" && (
              <motion.div
                key="approvals"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 1.05 }}
                className="space-y-4"
              >
                <h2 className="text-xl font-black uppercase tracking-tight">
                  Pending Approvals
                </h2>
                <div className="space-y-3">
                  {submissions
                    .filter((s) => s.status === "pending")
                    .map((sub) => (
                      <div
                        key={sub.id}
                        className={`p-4 rounded-3xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} space-y-4`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center text-amber-600">
                            <ShieldCheck size={20} />
                          </div>
                          <div>
                            <h4 className="text-sm font-black">
                              {sub.itemName}
                            </h4>
                            <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider">
                              {sub.itemType} submission
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button className="flex-1 h-10 bg-zinc-900 dark:bg-white dark:text-black text-white rounded-xl text-[10px] font-black uppercase tracking-widest">
                            Review
                          </button>
                          <button className="flex-1 h-10 bg-green-500 text-white rounded-xl text-[10px] font-black uppercase tracking-widest">
                            Approve
                          </button>
                        </div>
                      </div>
                    ))}
                  {submissions.filter((s) => s.status === "pending").length ===
                    0 && (
                    <div className="text-center py-12">
                      <p className="text-zinc-500 font-bold italic text-sm">
                        All clear! No pending tasks.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Modals for meetings and seminars */}
      <AnimatePresence>
        {showAddMeeting && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className={`w-full max-w-md rounded-xl p-6 ${isDarkMode ? "bg-zinc-900 border border-zinc-800" : "bg-white"}`}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">
                  {editingItem
                    ? "Edit Online Meeting"
                    : "Schedule Online Meeting"}
                </h2>
                <button
                  onClick={() => {
                    setShowAddMeeting(false);
                    setEditingItem(null);
                  }}
                  className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddMeeting} className="space-y-4">
                <input
                  name="title"
                  placeholder="Meeting Title"
                  required
                  defaultValue={editingItem?.title}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="date"
                    type="date"
                    required
                    defaultValue={editingItem?.date}
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                  />
                  <input
                    name="time"
                    type="time"
                    required
                    defaultValue={editingItem?.time}
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                  />
                </div>
                <input
                  name="link"
                  type="url"
                  placeholder="Google Meet / Zoom Link"
                  required
                  defaultValue={editingItem?.link}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                />
                <button
                  type="submit"
                  disabled={isFormSaving}
                  className={`w-full bg-purple-600 hover:bg-purple-700 text-white p-3 rounded-xl font-bold flex items-center justify-center gap-2`}
                >
                  {isFormSaving
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Schedule"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}

        {showAddSeminar && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className={`w-full max-w-md rounded-xl p-6 ${isDarkMode ? "bg-zinc-900 border border-zinc-800" : "bg-white"}`}
            >
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">
                  {editingItem ? "Edit Seminar" : "Schedule Seminar"}
                </h2>
                <button
                  onClick={() => {
                    setShowAddSeminar(false);
                    setEditingItem(null);
                    setSelectedSeminarCoachIds([]);
                    setSeminarCoachSearch("");
                  }}
                  className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={handleAddSeminar} className="space-y-4">
                <input
                  name="title"
                  placeholder="Seminar Title"
                  required
                  defaultValue={editingItem?.title}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                />
                <textarea
                  name="description"
                  placeholder="Seminar Description"
                  required
                  defaultValue={editingItem?.description}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"} h-24`}
                />
                <div className="grid grid-cols-2 gap-4">
                  <input
                    name="date"
                    type="date"
                    required
                    defaultValue={editingItem?.date}
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                  />
                  <input
                    name="time"
                    type="time"
                    required
                    defaultValue={editingItem?.time}
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                  />
                </div>
                <input
                  name="location"
                  placeholder="Location"
                  required
                  defaultValue={editingItem?.location}
                  className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                />
                <div className="space-y-2">
                  <label className="block text-sm font-medium opacity-70">
                    Add Coaches
                  </label>
                  <input
                    type="text"
                    placeholder="Search coaches..."
                    value={seminarCoachSearch}
                    onChange={(e) => setSeminarCoachSearch(e.target.value)}
                    className={`w-full p-3 rounded-xl border ${isDarkMode ? "bg-[#09090b] border border-zinc-700 text-zinc-100 shadow-inner" : "bg-white border-zinc-200"}`}
                  />
                  <div className="flex flex-wrap gap-2 pt-2 max-h-32 overflow-y-auto">
                    {coaches
                      .filter(
                        (c) =>
                          !seminarCoachSearch ||
                          (c.firstName + " " + c.lastName)
                            .toLowerCase()
                            .includes(seminarCoachSearch.toLowerCase()),
                      )
                      .map((coach) => (
                        <button
                          key={coach.id}
                          type="button"
                          onClick={() =>
                            setSelectedSeminarCoachIds((prev) =>
                              prev.includes(coach.id)
                                ? prev.filter((id) => id !== coach.id)
                                : [...prev, coach.id],
                            )
                          }
                          className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${selectedSeminarCoachIds.includes(coach.id) ? "bg-indigo-500 border-indigo-500 text-white" : isDarkMode ? "border-zinc-700 text-zinc-300 hover:bg-zinc-800" : "border-zinc-300 text-zinc-600 hover:bg-zinc-100"}`}
                        >
                          {coach.firstName} {coach.lastName}
                        </button>
                      ))}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={isFormSaving}
                  className={`w-full bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded-xl font-bold flex items-center justify-center gap-2`}
                >
                  {isFormSaving
                    ? "Saving..."
                    : editingItem
                      ? "Save Changes"
                      : "Schedule"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side Slide Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              className={`fixed inset-y-0 left-0 w-72 z-50 p-6 ${isDarkMode ? "bg-zinc-900" : "bg-white"} shadow-2xl overflow-hidden flex flex-col`}
            >
              <div className="flex justify-between items-start mb-10">
                <div className="flex flex-col gap-1">
                  <div className="scale-75 origin-left mb-2">
                    <BAMLiteLogo isDarkMode={isDarkMode} />
                  </div>
                  <div>
                    <h2 className="text-sm font-black uppercase tracking-widest text-orange-500">
                      Technical Portal
                    </h2>
                    <p className="text-[10px] font-bold text-zinc-500 uppercase">
                      Academy Management
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsMenuOpen(false)}
                  className="p-2 -mr-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors"
                >
                  <X />
                </button>
              </div>

              <div className="flex-1 space-y-2">
                {menuItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setActiveTab(item.id as any);
                      setIsMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between p-4 rounded-2xl font-black text-xs uppercase tracking-[0.1em] transition-all ${
                      activeTab === item.id
                        ? isDarkMode
                          ? "bg-zinc-800 text-white shadow-lg"
                          : "bg-zinc-100 text-zinc-900 shadow-sm"
                        : "text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <item.icon size={18} />
                      {item.name}
                    </div>
                    {item.badge ? (
                      <span className="w-5 h-5 rounded-full bg-orange-500 text-white flex items-center justify-center text-[9px]">
                        {item.badge}
                      </span>
                    ) : (
                      <ChevronRight size={14} className="opacity-30" />
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-auto space-y-3 pt-6 border-t border-zinc-200 dark:border-zinc-800">
                <button
                  onClick={() => navigate("/app")}
                  className="w-full flex items-center justify-between p-4 rounded-2xl font-black text-xs uppercase tracking-[0.1em] text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <LayoutGrid size={18} />
                    Dashboard
                  </div>
                  <ChevronRight size={14} className="opacity-30" />
                </button>
                <button
                  onClick={() => logout()}
                  className="w-full flex items-center gap-3 p-4 text-xs font-black text-red-500 uppercase tracking-widest hover:bg-red-50 dark:hover:bg-red-500/10 rounded-2xl transition-all"
                >
                  <LogOut size={18} /> Log Out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Persistent Bottom Bar */}
      <div
        className={`flex-none bg-white/95 dark:bg-zinc-900/95 backdrop-blur-xl border-t ${isDarkMode ? "border-zinc-900" : "border-zinc-100"} shadow-[0_-1px_10px_rgba(0,0,0,0.05)] z-40`}
      >
        <div className="max-w-5xl w-full mx-auto h-14 flex items-center justify-around px-2">
          {menuItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`flex-1 flex flex-col items-center justify-center h-full transition-all duration-300 relative group ${activeTab === item.id ? "text-orange-500" : "text-zinc-400 opacity-60"}`}
            >
              <item.icon
                size={20}
                strokeWidth={activeTab === item.id ? 2.5 : 2}
                className="group-active:scale-95 transition-transform"
              />
              <span
                className={`text-[9px] mt-1 font-bold uppercase tracking-tight text-center px-1 line-clamp-1 transition-opacity ${activeTab === item.id ? "opacity-100" : "opacity-60"}`}
              >
                {item.name === "Overview" ? "Home" : item.name.split(" ")[0]}
              </span>
              {activeTab === item.id && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute -top-[1px] w-8 h-[2px] bg-orange-500 rounded-full"
                />
              )}
            </button>
          ))}
          <button
            onClick={() => setIsMenuOpen(true)}
            className={`flex-1 flex flex-col items-center justify-center h-full text-zinc-400 opacity-60 transition-all group lg:hidden`}
          >
            <Menu
              size={20}
              strokeWidth={2}
              className="group-active:scale-95 transition-transform"
            />
            <span className="text-[9px] mt-1 font-bold uppercase tracking-tight">
              More
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
