import React, { useCallback, useMemo, useState } from "react";
import {
  Trophy,
  ShieldCheck,
  Users,
  Clock3,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  LogOut,
  Eye,
  Check,
  X,
  Phone,
  MapPin,
  CalendarDays,
  UserRound,
  AlertCircle,
  LoaderCircle,
  ArrowLeft,
  Hash,
  CreditCard,
  Trash2,
  Download,
  Wallet,
  Building2,
  Mail,
  Handshake,
  Image as ImageIcon,
} from "lucide-react";

const API = {
  admin: "/api/admin",
  approve: "/api/approve",
  reject: "/api/reject",
  payment: "/api/payment",
  delete: "/api/delete",
  deleteAll: "/api/deleteAll",
  ownerAdmin: "/api/owner-admin",
  ownerPayment: "/api/owner-payment",
  ownerDelete: "/api/owner-delete",
};

const STATUS = {
  PENDING: { label: "অপেক্ষমাণ", className: "bg-amber-100 text-amber-800" },
  CONFIRMED: { label: "অনুমোদিত", className: "bg-green-100 text-green-800" },
  REJECTED: { label: "বাতিল", className: "bg-red-100 text-red-800" },
};

const OWNER_PAYMENT = {
  PAID: {
    label: "সম্পূর্ণ Paid",
    className: "border-green-200 bg-green-50 text-green-700",
  },
  PARTIAL: {
    label: "আংশিক Paid",
    className: "border-blue-200 bg-blue-50 text-blue-700",
  },
  DUE: {
    label: "বাকি / Due",
    className: "border-amber-200 bg-amber-50 text-amber-800",
  },
};

const formatDate = (date) => {
  if (!date) return "তথ্য নেই";
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "তথ্য নেই";
  return value.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatTime = (date) => {
  if (!date) return "";
  const value = new Date(date);
  if (Number.isNaN(value.getTime())) return "";
  return value.toLocaleTimeString("bn-BD", {
    hour: "numeric",
    minute: "2-digit",
  });
};

const StatCard = ({ title, value, icon: Icon, color, description }) => (
  <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
    <div className="flex items-center justify-between gap-3">
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <h3 className="mt-3 text-3xl font-black text-[#092D21]">{value}</h3>
        <p className="mt-1 text-xs text-gray-400">{description}</p>
      </div>
      <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl ${color}`}>
        <Icon size={24} />
      </div>
    </div>
  </div>
);

const StatusBadge = ({ status }) => {
  const item = STATUS[status] || STATUS.PENDING;
  return (
    <span className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-bold ${item.className}`}>
      {item.label}
    </span>
  );
};

const OwnerPaymentBadge = ({ status }) => {
  const item = OWNER_PAYMENT[status] || OWNER_PAYMENT.DUE;
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1.5 text-xs font-bold ${item.className}`}>
      {item.label}
    </span>
  );
};

export default function AdminDashboard({ onBack }) {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [ownerRows, setOwnerRows] = useState([]);
  const [ownerLoading, setOwnerLoading] = useState(false);
  const [ownerError, setOwnerError] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [search, setSearch] = useState("");
  const [ownerSearch, setOwnerSearch] = useState("");
  const [activeTab, setActiveTab] = useState("ALL");
  const [selectedPlayer, setSelectedPlayer] = useState(null);
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [rejectPlayer, setRejectPlayer] = useState(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const [deletePlayer, setDeletePlayer] = useState(null);
  const [deleteOwner, setDeleteOwner] = useState(null);
  const [showDeleteAll, setShowDeleteAll] = useState(false);
  const [deleteAllConfirmation, setDeleteAllConfirmation] = useState("");
  const [activeSection, setActiveSection] = useState("players");

  const apiRequest = async (url, options = {}) => {
    const result = await fetch(url, {
      ...options,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-admin-password": password.trim(),
        ...options.headers,
      },
    });

    let data;
    try {
      data = await result.json();
    } catch {
      throw new Error("সার্ভার থেকে সঠিক উত্তর পাওয়া যায়নি");
    }

    if (!result.ok) {
      throw new Error(data.error || "অনুরোধ সম্পন্ন করা যায়নি");
    }
    return data;
  };

  // Existing player data is loaded from the existing /api/admin endpoint.
  const loadPlayers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest(API.admin);
      setRows(Array.isArray(data.rows) ? data.rows : []);
      setAuthenticated(true);
      return true;
    } catch (err) {
      setError(err.message);
      setAuthenticated(false);
      return false;
    } finally {
      setLoading(false);
    }
  }, [password]);

  // Owner records use their own API and the separate owner/ storage prefix.
  const loadOwners = useCallback(async () => {
    setOwnerLoading(true);
    setOwnerError("");
    try {
      const data = await apiRequest(API.ownerAdmin);
      setOwnerRows(Array.isArray(data.rows) ? data.rows : []);
    } catch (err) {
      setOwnerError(err.message || "Team Owner-এর তথ্য লোড করা যায়নি।");
    } finally {
      setOwnerLoading(false);
    }
  }, [password]);

  const refreshDashboard = async () => {
    const playersLoaded = await loadPlayers();
    if (playersLoaded) await loadOwners();
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!password.trim()) {
      setError("অ্যাডমিন পাসওয়ার্ড দাও");
      return;
    }
    const playersLoaded = await loadPlayers();
    if (playersLoaded) await loadOwners();
  };

  const handleLogout = () => {
    setPassword("");
    setRows([]);
    setOwnerRows([]);
    setAuthenticated(false);
    setSelectedPlayer(null);
    setSelectedOwner(null);
    setRejectPlayer(null);
    setDeletePlayer(null);
    setShowDeleteAll(false);
    setDeleteAllConfirmation("");
    setSearch("");
    setOwnerSearch("");
    setActiveTab("ALL");
    setActiveSection("players");
    setError("");
    setOwnerError("");
    setNotice("");
    setDeleteOwner(null);
  };

  const handleApprove = async (player) => {
    const confirmed = window.confirm(`${player.name} এর আবেদন অনুমোদন করতে চাও?`);
    if (!confirmed) return;
    setActionLoading(player.id);
    setError("");
    setNotice("");
    try {
      await apiRequest(API.approve, {
        method: "POST",
        body: JSON.stringify({ id: player.id }),
      });
      setNotice("আবেদন সফলভাবে অনুমোদন করা হয়েছে।");
      setSelectedPlayer(null);
      await loadPlayers();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectPlayer) return;
    setActionLoading(rejectPlayer.id);
    setError("");
    setNotice("");
    try {
      await apiRequest(API.reject, {
        method: "POST",
        body: JSON.stringify({ id: rejectPlayer.id, reason: rejectReason }),
      });
      setNotice("আবেদন বাতিল করা হয়েছে।");
      setRejectPlayer(null);
      setRejectReason("");
      setSelectedPlayer(null);
      await loadPlayers();
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const handlePaymentChange = async (player, paymentStatus) => {
    if (!["PAID", "DUE"].includes(paymentStatus)) return;
    setActionLoading(`PAYMENT_${player.id}`);
    setError("");
    setNotice("");
    try {
      const result = await apiRequest(API.payment, {
        method: "POST",
        body: JSON.stringify({ id: player.id, paymentStatus }),
      });
      if (result.ok !== true) {
        throw new Error(result.error || "Payment status update করা যায়নি।");
      }
      setRows((currentRows) =>
        currentRows.map((row) =>
          row.id === player.id
            ? {
                ...row,
                paymentStatus: result.paymentStatus,
                paymentUpdatedAt: result.updatedAt,
              }
            : row
        )
      );
      setSelectedPlayer((current) =>
        current?.id === player.id
          ? {
              ...current,
              paymentStatus: result.paymentStatus,
              paymentUpdatedAt: result.updatedAt,
            }
          : current
      );
      setNotice(`${player.name} এর Payment Status ${paymentStatus === "PAID" ? "Paid" : "Due"} করা হয়েছে।`);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

// ==========================================
// DELETE TEAM OWNER
// ==========================================

const handleDeleteOwner = async () => {
  if (!deleteOwner) return;

  const owner = deleteOwner;
  const loadingId = `OWNER_DELETE_${owner.id}`;

  setActionLoading(loadingId);
  setOwnerError("");
  setNotice("");
  setError("");

  try {
    const result = await apiRequest(API.ownerDelete, {
      method: "POST",
      body: JSON.stringify({
        id: owner.id,
      }),
    });

    if (result.ok !== true) {
      throw new Error(
        result.error || "Team Owner delete করা যায়নি।"
      );
    }

    setOwnerRows((current) =>
      current.filter((item) => item.id !== owner.id)
    );

    setSelectedOwner((current) =>
      current?.id === owner.id ? null : current
    );

    setDeleteOwner(null);

    setNotice(
      `${owner.teamName || owner.ownerName} সফলভাবে মুছে ফেলা হয়েছে।`
    );

  } catch (err) {
    setOwnerError(
      err.message || "Team Owner delete করা যায়নি।"
    );

  } finally {
    setActionLoading("");
  }
};



  const handleOwnerPaymentChange = async (owner, paymentStatus) => {
    if (!["PAID", "PARTIAL", "DUE"].includes(paymentStatus)) return;
    setActionLoading(`OWNER_PAYMENT_${owner.id}`);
    setError("");
    setNotice("");
    setOwnerError("");
    try {
      const result = await apiRequest(API.ownerPayment, {
        method: "POST",
        body: JSON.stringify({ id: owner.id, paymentStatus }),
      });
      if (result.ok !== true || !result.owner) {
        throw new Error(result.error || "Team Owner-এর Payment Status update করা যায়নি।");
      }
      const updatedOwner = result.owner;
      setOwnerRows((current) =>
        current.map((item) => (item.id === owner.id ? updatedOwner : item))
      );
      setSelectedOwner((current) =>
        current?.id === owner.id ? updatedOwner : current
      );
      setNotice(`${owner.teamName || owner.ownerName || "Team Owner"}-এর ফি স্ট্যাটাস আপডেট হয়েছে।`);
    } catch (err) {
      setOwnerError(err.message);
    } finally {
      setActionLoading("");
    }
  };






  const exportPlayers = () => {
    if (!rows.length) {
      setError("Export করার মতো কোনো আবেদন নেই।");
      return;
    }
    const headers = [
      "Registration ID",
      "Player Name",
      "Date of Birth",
      "Father's Name",
      "Phone",
      "Address",
      "Category",
      "Role",
      "Registration Date",
      "Application Status",
      "Payment Status",
      "Jersey Name",
      "Jersey Number",
      "Jersey Size",
    ];
    const safeCell = (value) => {
      let text = String(value ?? "");
      if (/^[=+@\-\t\r]/.test(text)) text = `'${text}`;
      return `"${text.replace(/"/g, '""')}"`;
    };
    const records = rows.map((player) => [
      player.id,
      player.name,
      player.dob,
      player.father,
      player.phone,
      player.address,
      player.category,
      player.role,
      player.createdAt ? new Date(player.createdAt).toLocaleString("en-GB") : "",
      player.status || "PENDING",
      player.paymentStatus || "DUE",
      player.jerseyName,
      player.jerseyNumber,
      player.jerseySize,
    ]);
    const csv = [
      headers.map(safeCell).join(","),
      ...records.map((record) => record.map(safeCell).join(",")),
    ].join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `Tournament_Players_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
    setNotice("সব খেলোয়াড়ের Excel-compatible CSV ফাইল ডাউনলোড হয়েছে।");
    setError("");
  };

  const handleDeletePlayer = async () => {
    if (!deletePlayer) return;
    setActionLoading(deletePlayer.id);
    setError("");
    setNotice("");
    try {
      const result = await apiRequest(API.delete, {
        method: "POST",
        body: JSON.stringify({ id: deletePlayer.id }),
      });
      if (result.ok !== true) {
        throw new Error(result.error || "Player delete নিশ্চিত করা যায়নি।");
      }
      const deletedId = deletePlayer.id;
      const deletedName = deletePlayer.name;
      setRows((currentRows) => currentRows.filter((player) => player.id !== deletedId));
      setNotice(`${deletedName} এর আবেদন মুছে ফেলা হয়েছে।`);
      setSelectedPlayer(null);
      setDeletePlayer(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const handleDeleteAll = async (e) => {
    e.preventDefault();
    if (deleteAllConfirmation !== "DELETE ALL") {
      setError('নিশ্চিত করতে ঠিক "DELETE ALL" লিখতে হবে।');
      return;
    }
    setActionLoading("DELETE_ALL");
    setError("");
    setNotice("");
    try {
      const data = await apiRequest(API.deleteAll, {
        method: "POST",
        body: JSON.stringify({ confirmation: "DELETE ALL" }),
      });
      if (data.ok !== true) {
        throw new Error(data.error || "সব Player delete নিশ্চিত করা যায়নি।");
      }
      const deletedCount = Number(data.deletedCount);
      if (!Number.isFinite(deletedCount)) {
        throw new Error("Server deleted count ফেরত দেয়নি। আবার Refresh করে যাচাই করো।");
      }
      setRows([]);
      setNotice(`${deletedCount} টি আবেদন মুছে ফেলা হয়েছে।`);
      setSelectedPlayer(null);
      setDeletePlayer(null);
      setShowDeleteAll(false);
      setDeleteAllConfirmation("");
    } catch (err) {
      setError(err.message);
    } finally {
      setActionLoading("");
    }
  };

  const stats = useMemo(
    () => ({
      total: rows.length,
      pending: rows.filter((p) => p.status === "PENDING").length,
      confirmed: rows.filter((p) => p.status === "CONFIRMED").length,
      rejected: rows.filter((p) => p.status === "REJECTED").length,
      paid: rows.filter((p) => (p.paymentStatus || "DUE") === "PAID").length,
      due: rows.filter((p) => (p.paymentStatus || "DUE") !== "PAID").length,
    }),
    [rows]
  );

  const ownerStats = useMemo(
    () => ({
      total: ownerRows.length,
      paid: ownerRows.filter((o) => (o.paymentStatus || "DUE") === "PAID").length,
      partial: ownerRows.filter((o) => o.paymentStatus === "PARTIAL").length,
      due: ownerRows.filter((o) => !["PAID", "PARTIAL"].includes(o.paymentStatus || "DUE")).length,
    }),
    [ownerRows]
  );

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((player) => {
      const matchesTab = activeTab === "ALL" || player.status === activeTab;
      const searchable = [
        player.name,
        player.id,
        player.phone,
        player.father,
        player.category,
        player.role,
      ]
        .join(" ")
        .toLowerCase();
      return matchesTab && searchable.includes(q);
    });
  }, [rows, search, activeTab]);

  const filteredOwners = useMemo(() => {
    const q = ownerSearch.trim().toLowerCase();
    return ownerRows.filter((owner) =>
      [owner.teamName, owner.ownerName, owner.phone, owner.email, owner.sponsor, owner.id]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [ownerRows, ownerSearch]);

  if (!authenticated) {
    return (
      <section className="flex min-h-[75vh] items-center justify-center bg-[#F3F7F2] px-4 py-12">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xl">
          <div className="bg-gradient-to-br from-[#092D21] to-[#18583E] px-7 py-9 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-white/20 bg-white/10 text-amber-300">
              <ShieldCheck size={34} />
            </div>
            <h1 className="mt-5 text-2xl font-black text-white">Admin Login</h1>
            <p className="mt-2 text-sm text-green-100">Tournament Management System</p>
          </div>
          <form onSubmit={handleLogin} className="space-y-5 p-7">
            <div>
              <label className="text-sm font-bold text-[#092D21]">অ্যাডমিন পাসওয়ার্ড</label>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setError("");
                }}
                placeholder="Enter admin password"
                className="mt-2 w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3.5 outline-none transition focus:border-[#18583E] focus:bg-white focus:ring-4 focus:ring-green-100"
              />
            </div>
            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} className="shrink-0" />
                {error}
              </div>
            )}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white transition hover:bg-[#092D21] disabled:opacity-60"
            >
              {loading ? <LoaderCircle className="animate-spin" /> : <ShieldCheck size={19} />}
              {loading ? "যাচাই হচ্ছে..." : "Login to Dashboard"}
            </button>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold text-gray-500 hover:text-[#18583E]"
              >
                <ArrowLeft size={17} /> হোমে ফিরে যাও
              </button>
            )}
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#F3F7F2] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#E6F1DF] text-[#18583E]">
              <Trophy size={26} />
            </div>
            <div>
              <h1 className="text-xl font-black text-[#092D21] sm:text-2xl">Tournament Admin</h1>
              <p className="text-xs text-gray-500">Player & Team Owner Management</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={exportPlayers}
              disabled={rows.length === 0 || Boolean(actionLoading)}
              className="flex items-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-[#18583E] transition hover:bg-green-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download size={17} /> Export Players
            </button>
            <button
              type="button"
              onClick={() => {
                setDeleteAllConfirmation("");
                setShowDeleteAll(true);
              }}
              disabled={rows.length === 0 || Boolean(actionLoading)}
              className="flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 size={17} /> Clear Players
            </button>
            <button
              type="button"
              onClick={refreshDashboard}
              disabled={loading || ownerLoading}
              className="flex items-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-[#18583E] transition hover:bg-green-50 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading || ownerLoading ? "animate-spin" : ""} /> Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-100"
            >
              <LogOut size={17} /> Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} />
            {error}
            <button onClick={() => setError("")} className="ml-auto" type="button">
              <X size={17} />
            </button>
          </div>
        )}
        {notice && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={19} />
            {notice}
            <button onClick={() => setNotice("")} className="ml-auto" type="button">
              <X size={17} />
            </button>
          </div>
        )}

        <div className="mb-6 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveSection("players")}
            className={`rounded-xl px-5 py-3 text-sm font-bold transition ${activeSection === "players" ? "bg-[#18583E] text-white shadow" : "border border-green-100 bg-white text-[#18583E] hover:bg-green-50"}`}
          >
            <span className="inline-flex items-center gap-2"><Users size={17} /> Player Management</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSection("owners")}
            className={`rounded-xl px-5 py-3 text-sm font-bold transition ${activeSection === "owners" ? "bg-[#18583E] text-white shadow" : "border border-green-100 bg-white text-[#18583E] hover:bg-green-50"}`}
          >
            <span className="inline-flex items-center gap-2"><Building2 size={17} /> Team Owner Management</span>
          </button>
        </div>

        {activeSection === "players" && (
          <>
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard title="মোট আবেদন" value={stats.total} icon={Users} color="bg-blue-50 text-blue-700" description="Total Applications" />
              <StatCard title="অপেক্ষমাণ" value={stats.pending} icon={Clock3} color="bg-amber-50 text-amber-700" description="Pending Applications" />
              <StatCard title="অনুমোদিত" value={stats.confirmed} icon={CheckCircle2} color="bg-green-50 text-green-700" description="Confirmed Players" />
              <StatCard title="বাতিল" value={stats.rejected} icon={XCircle} color="bg-red-50 text-red-700" description="Rejected Applications" />
              <StatCard title="পেমেন্ট সম্পন্ন" value={stats.paid} icon={CreditCard} color="bg-emerald-50 text-emerald-700" description="Paid Players" />
              <StatCard title="পেমেন্ট বাকি" value={stats.due} icon={Clock3} color="bg-orange-50 text-orange-700" description="Due Players" />
            </div>

            <div className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
              <div className="border-b border-gray-100 p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-xl font-black text-[#092D21]">Player Applications</h2>
                    <p className="mt-1 text-sm text-gray-500">সকল খেলোয়াড়ের আবেদন পরিচালনা করো</p>
                  </div>
                  <div className="relative w-full lg:max-w-sm">
                    <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="নাম, ID বা ফোন দিয়ে খুঁজুন"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#18583E] focus:bg-white"
                    />
                  </div>
                </div>
                <div className="mt-6 flex gap-2 overflow-x-auto pb-1">
                  {[
                    { id: "ALL", label: "সব আবেদন", count: stats.total },
                    { id: "PENDING", label: "অপেক্ষমাণ", count: stats.pending },
                    { id: "CONFIRMED", label: "অনুমোদিত", count: stats.confirmed },
                    { id: "REJECTED", label: "বাতিল", count: stats.rejected },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${activeTab === tab.id ? "bg-[#18583E] text-white shadow-sm" : "bg-gray-100 text-gray-600 hover:bg-green-50 hover:text-[#18583E]"}`}
                    >
                      {tab.label}
                      <span className={`rounded-full px-2 py-0.5 text-xs ${activeTab === tab.id ? "bg-white/20" : "bg-white"}`}>{tab.count}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead className="bg-[#F5F8F4]">
                    <tr className="text-xs uppercase tracking-wide text-gray-500">
                      <th className="px-5 py-4">Player</th>
                      <th className="px-5 py-4">Registration ID</th>
                      <th className="px-5 py-4">Category / Role</th>
                      <th className="px-5 py-4">Phone</th>
                      <th className="px-5 py-4">Date</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4">Payment</th>
                      <th className="px-5 py-4 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredRows.map((player) => (
                      <tr key={player.id} className="transition hover:bg-[#F8FBF8]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {player.photo ? (
                              <img src={player.photo} alt={player.name} className="h-11 w-11 rounded-xl border border-gray-200 object-cover" />
                            ) : (
                              <div className="grid h-11 w-11 place-items-center rounded-xl bg-green-50 text-green-700"><UserRound size={20} /></div>
                            )}
                            <div>
                              <p className="font-bold text-[#092D21]">{player.name}</p>
                              <p className="text-xs text-gray-400">{player.father}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4"><span className="font-mono text-xs font-semibold text-[#18583E]">{player.id}</span></td>
                        <td className="px-5 py-4"><p className="text-sm font-semibold text-gray-700">{player.category}</p><p className="mt-1 text-xs text-gray-400">{player.role}</p></td>
                        <td className="px-5 py-4 text-sm text-gray-600">{player.phone}</td>
                        <td className="px-5 py-4"><p className="text-sm text-gray-700">{formatDate(player.createdAt)}</p><p className="text-xs text-gray-400">{formatTime(player.createdAt)}</p></td>
                        <td className="px-5 py-4"><StatusBadge status={player.status} /></td>
                        <td className="px-5 py-4">
                          <select
                            aria-label={`${player.name} payment status`}
                            value={player.paymentStatus || "DUE"}
                            disabled={Boolean(actionLoading)}
                            onChange={(e) => handlePaymentChange(player, e.target.value)}
                            className={`rounded-lg border px-3 py-2 text-xs font-bold outline-none disabled:opacity-50 ${(player.paymentStatus || "DUE") === "PAID" ? "border-green-200 bg-green-50 text-green-700" : "border-amber-200 bg-amber-50 text-amber-800"}`}
                          >
                            <option value="PAID">PAID</option>
                            <option value="DUE">DUE</option>
                          </select>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center justify-end gap-2">
                            <button type="button" title="View Details" onClick={() => setSelectedPlayer(player)} className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700 transition hover:bg-blue-100"><Eye size={17} /></button>
                            <button type="button" title="Delete Player" disabled={Boolean(actionLoading)} onClick={() => setDeletePlayer(player)} className="grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-red-700 transition hover:bg-red-100 disabled:opacity-50"><Trash2 size={17} /></button>
                            {player.status === "PENDING" && (
                              <>
                                <button type="button" title="Approve" disabled={actionLoading === player.id} onClick={() => handleApprove(player)} className="grid h-9 w-9 place-items-center rounded-lg bg-green-50 text-green-700 transition hover:bg-green-100 disabled:opacity-50"><Check size={18} /></button>
                                <button type="button" title="Reject" disabled={actionLoading === player.id} onClick={() => { setRejectPlayer(player); setRejectReason(""); }} className="grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-red-700 transition hover:bg-red-100 disabled:opacity-50"><X size={18} /></button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredRows.length === 0 && (
                  <div className="px-5 py-16 text-center">
                    <Users size={40} className="mx-auto text-gray-300" />
                    <h3 className="mt-4 font-bold text-gray-700">কোনো আবেদন পাওয়া যায়নি</h3>
                    <p className="mt-2 text-sm text-gray-400">Search অথবা filter পরিবর্তন করে দেখো।</p>
                  </div>
                )}
              </div>
              <div className="border-t border-gray-100 bg-gray-50 px-5 py-4">
                <p className="text-xs text-gray-500">মোট {filteredRows.length} টি আবেদন দেখানো হচ্ছে</p>
              </div>
            </div>
          </>
        )}

        {activeSection === "owners" && (
          <>
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard title="মোট টিম মালিক" value={ownerStats.total} icon={Building2} color="bg-blue-50 text-blue-700" description="Total Team Owners" />
              <StatCard title="সম্পূর্ণ Paid" value={ownerStats.paid} icon={CheckCircle2} color="bg-green-50 text-green-700" description="Full Payment Received" />
              <StatCard title="আংশিক Paid" value={ownerStats.partial} icon={Wallet} color="bg-indigo-50 text-indigo-700" description="Partial Payment Received" />
              <StatCard title="বাকি / Due" value={ownerStats.due} icon={Clock3} color="bg-amber-50 text-amber-700" description="Payment Pending" />
            </div>

            <div className="overflow-hidden rounded-2xl border border-green-100 bg-white shadow-sm">
              <div className="border-b border-gray-100 p-5 sm:p-6">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                  <div>
                    <h2 className="text-xl font-black text-[#092D21]">Team Owner Applications</h2>
                    <p className="mt-1 text-sm text-gray-500">টিম মালিকদের নিবন্ধন ও ফি-এর অবস্থা পরিচালনা করো</p>
                  </div>
                  <div className="relative w-full lg:max-w-sm">
                    <Search size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                      value={ownerSearch}
                      onChange={(e) => setOwnerSearch(e.target.value)}
                      placeholder="টিম, মালিক, ফোন বা ID দিয়ে খুঁজুন"
                      className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-[#18583E] focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              {ownerError && (
                <div className="m-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                  <AlertCircle size={18} className="mt-0.5 shrink-0" />
                  <div><p className="font-bold">Team Owner data load/update error</p><p className="mt-1">{ownerError}</p></div>
                  <button type="button" onClick={loadOwners} className="ml-auto shrink-0 font-bold underline">আবার চেষ্টা</button>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[1050px] text-left">
                  <thead className="bg-[#F5F8F4]">
                    <tr className="text-xs uppercase tracking-wide text-gray-500">
                      <th className="px-5 py-4">Team / Owner</th>
                      <th className="px-5 py-4">Owner ID</th>
                      <th className="px-5 py-4">Mobile</th>
                      <th className="px-5 py-4">Email / Facebook</th>
                      <th className="px-5 py-4">Sponsor</th>
                      <th className="px-5 py-4">Registration Date</th>
                      <th className="px-5 py-4">Fee Status</th>
                      <th className="px-5 py-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredOwners.map((owner) => (
                      <tr key={owner.id} className="transition hover:bg-[#F8FBF8]">
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            {owner.photo ? (
                              <img src={owner.photo} alt={owner.ownerName || "Owner"} className="h-12 w-12 rounded-xl border border-gray-200 object-cover" />
                            ) : (
                              <div className="grid h-12 w-12 place-items-center rounded-xl bg-green-50 text-green-700"><UserRound size={21} /></div>
                            )}
                            <div>
                              <p className="font-bold text-[#092D21]">{owner.teamName || "টিমের নাম নেই"}</p>
                              <p className="mt-1 text-xs text-gray-500">{owner.ownerName || "মালিকের নাম নেই"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-5 py-4"><span className="font-mono text-xs font-semibold text-[#18583E]">{owner.id}</span></td>
                        <td className="px-5 py-4 text-sm text-gray-600">{owner.phone || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-600">{owner.email || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-600">{owner.sponsor || "—"}</td>
                        <td className="px-5 py-4 text-sm text-gray-700">{formatDate(owner.createdAt)}</td>
                        <td className="px-5 py-4">
                          <select
                            aria-label={`${owner.teamName || owner.ownerName || "Owner"} fee status`}
                            value={owner.paymentStatus || "DUE"}
                            disabled={Boolean(actionLoading)}
                            onChange={(e) => handleOwnerPaymentChange(owner, e.target.value)}
                            className={`rounded-lg border px-3 py-2 text-xs font-bold outline-none disabled:opacity-50 ${(OWNER_PAYMENT[owner.paymentStatus] || OWNER_PAYMENT.DUE).className}`}
                          >
                            <option value="PAID">সম্পূর্ণ Paid</option>
                            <option value="PARTIAL">আংশিক Paid</option>
                            <option value="DUE">বাকি / Due</option>
                          </select>
                        </td>
                        <td className="px-5 py-4 text-right">

  <div className="flex items-center justify-end gap-2">

    {/* View Owner */}

    <button
      type="button"
      title="Owner Details"
      onClick={() => setSelectedOwner(owner)}
      className="grid h-9 w-9 place-items-center rounded-lg bg-blue-50 text-blue-700 transition hover:bg-blue-100"
    >
      <Eye size={17} />
    </button>

    {/* Delete Owner */}

    <button
      type="button"
      title="Delete Team Owner"
      disabled={Boolean(actionLoading)}
      onClick={() => {
        setOwnerError("");
        setDeleteOwner(owner);
      }}
      className="grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 size={17} />
    </button>

  </div>

</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {ownerLoading && (
                  <div className="flex items-center justify-center gap-2 px-5 py-12 text-sm text-gray-500"><LoaderCircle size={18} className="animate-spin" /> Team Owner-এর তথ্য লোড হচ্ছে...</div>
                )}
                {!ownerLoading && filteredOwners.length === 0 && !ownerError && (
                  <div className="px-5 py-16 text-center">
                    <Building2 size={40} className="mx-auto text-gray-300" />
                    <h3 className="mt-4 font-bold text-gray-700">কোনো Team Owner পাওয়া যায়নি</h3>
                    <p className="mt-2 text-sm text-gray-400">Owner registration জমা হলে এখানে দেখা যাবে।</p>
                  </div>
                )}
              </div>
              <div className="border-t border-gray-100 bg-gray-50 px-5 py-4">
                <p className="text-xs text-gray-500">মোট {filteredOwners.length} জন Team Owner দেখানো হচ্ছে</p>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedPlayer && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedPlayer(null); }}>
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#092D21] px-5 py-5 text-white">
              <div><h3 className="text-lg font-bold">Player Details</h3><p className="mt-1 text-xs text-green-200">Application Information</p></div>
              <button type="button" onClick={() => setSelectedPlayer(null)} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 hover:bg-white/20"><X size={20} /></button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto p-5 sm:p-7">
              <div className="flex flex-col items-center gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-start">
                {selectedPlayer.photo && <img src={selectedPlayer.photo} alt={selectedPlayer.name} className="h-32 w-32 rounded-2xl border-4 border-white object-cover shadow-lg" />}
                <div className="text-center sm:text-left">
                  <h2 className="text-2xl font-black text-[#092D21]">{selectedPlayer.name}</h2>
                  <p className="mt-2 font-mono text-sm text-[#18583E]">{selectedPlayer.id}</p>
                  <div className="mt-3"><StatusBadge status={selectedPlayer.status} /></div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                {[
                  { label: "পিতার নাম", value: selectedPlayer.father, icon: UserRound },
                  { label: "মোবাইল নম্বর", value: selectedPlayer.phone, icon: Phone },
                  { label: "জন্মতারিখ", value: selectedPlayer.dob, icon: CalendarDays },
                  { label: "বিভাগ", value: selectedPlayer.category, icon: Trophy },
                  { label: "খেলার ভূমিকা", value: selectedPlayer.role, icon: UserRound },
                  { label: "Registration ID", value: selectedPlayer.id, icon: Hash },
                  { label: "Jersey Name", value: selectedPlayer.jerseyName || "দেওয়া হয়নি", icon: UserRound },
                  { label: "Jersey Number", value: selectedPlayer.jerseyNumber || "দেওয়া হয়নি", icon: Hash },
                  { label: "Jersey Size", value: selectedPlayer.jerseySize || "দেওয়া হয়নি", icon: CreditCard },
                  { label: "Payment Status", value: (selectedPlayer.paymentStatus || "DUE") === "PAID" ? "PAID" : "DUE", icon: CreditCard },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="flex items-center gap-2 text-xs text-gray-500"><item.icon size={15} />{item.label}</div>
                    <p className="mt-2 break-words font-semibold text-[#092D21]">{item.value || "তথ্য নেই"}</p>
                  </div>
                ))}
              </div>
              <div className="mt-5 rounded-xl border border-green-100 bg-green-50/50 p-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#18583E]"><MapPin size={17} /> সম্পূর্ণ ঠিকানা</div>
                <p className="mt-2 text-sm leading-7 text-gray-700">{selectedPlayer.address || "তথ্য নেই"}</p>
              </div>
              <div className="mt-5 text-xs leading-6 text-gray-500">
                <p>আবেদন জমা: {formatDate(selectedPlayer.createdAt)}</p>
                {selectedPlayer.approvedAt && <p>অনুমোদনের তারিখ: {formatDate(selectedPlayer.approvedAt)}</p>}
                {selectedPlayer.rejectedAt && <p>বাতিলের তারিখ: {formatDate(selectedPlayer.rejectedAt)}</p>}
                {selectedPlayer.rejectionReason && <p className="mt-2 text-red-600">বাতিলের কারণ: {selectedPlayer.rejectionReason}</p>}
              </div>
              {selectedPlayer.status === "PENDING" && (
                <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <button type="button" disabled={Boolean(actionLoading)} onClick={() => handleApprove(selectedPlayer)} className="flex items-center justify-center gap-2 rounded-xl bg-[#18583E] px-4 py-3.5 font-bold text-white transition hover:bg-[#092D21] disabled:opacity-50"><CheckCircle2 size={18} /> Approve Application</button>
                  <button type="button" disabled={Boolean(actionLoading)} onClick={() => { setRejectPlayer(selectedPlayer); setRejectReason(""); }} className="flex items-center justify-center gap-2 rounded-xl bg-red-50 px-4 py-3.5 font-bold text-red-700 transition hover:bg-red-100 disabled:opacity-50"><XCircle size={18} /> Reject Application</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedOwner && (
        <div className="fixed inset-0 z-[105] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelectedOwner(null); }}>
          <div className="my-auto w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-[#092D21] px-5 py-5 text-white">
              <div><h3 className="text-lg font-bold">Team Owner Details</h3><p className="mt-1 text-xs text-green-200">টিম মালিকের নিবন্ধন তথ্য</p></div>
              <button type="button" onClick={() => setSelectedOwner(null)} className="grid h-9 w-9 place-items-center rounded-lg bg-white/10 hover:bg-white/20"><X size={20} /></button>
            </div>
            <div className="max-h-[75vh] overflow-y-auto p-5 sm:p-7">
              <div className="flex flex-col items-center gap-4 border-b border-gray-100 pb-6 sm:flex-row sm:items-start">
                {selectedOwner.photo ? (
                  <img src={selectedOwner.photo} alt={selectedOwner.ownerName || "Owner"} className="h-28 w-28 rounded-2xl border border-gray-200 object-cover" />
                ) : (
                  <div className="grid h-28 w-28 place-items-center rounded-2xl bg-gray-100 text-gray-400"><ImageIcon size={34} /></div>
                )}
                <div className="text-center sm:text-left">
                  <h2 className="text-2xl font-black text-[#092D21]">{selectedOwner.teamName || "টিমের নাম নেই"}</h2>
                  <p className="mt-1 font-semibold text-gray-600">{selectedOwner.ownerName || "মালিকের নাম নেই"}</p>
                  <p className="mt-2 font-mono text-xs text-[#18583E]">{selectedOwner.id}</p>
                  <div className="mt-3"><OwnerPaymentBadge status={selectedOwner.paymentStatus || "DUE"} /></div>
                </div>
              </div>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[
                  { label: "মোবাইল নম্বর", value: selectedOwner.phone, icon: Phone },
                  { label: "Email / Facebook ID", value: selectedOwner.email, icon: Mail },
                  { label: "Team Sponsor", value: selectedOwner.sponsor, icon: Handshake },
                  { label: "Registration Date", value: formatDate(selectedOwner.createdAt), icon: CalendarDays },
                ].map((item) => (
                  <div key={item.label} className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                    <div className="flex items-center gap-2 text-xs text-gray-500"><item.icon size={15} />{item.label}</div>
                    <p className="mt-2 break-words font-semibold text-[#092D21]">{item.value || "তথ্য দেওয়া হয়নি"}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 rounded-xl border border-green-100 bg-green-50/50 p-4">
                <p className="text-sm font-semibold text-[#18583E]">টিমের উদ্দেশ্য / মন্তব্য / স্লোগান</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-gray-700">{selectedOwner.notes || "কোনো মন্তব্য দেওয়া হয়নি"}</p>
              </div>
              <div className="mt-5">
                <label className="mb-2 block text-sm font-bold text-[#092D21]">Registration Fee Status পরিবর্তন</label>
                <select
                  value={selectedOwner.paymentStatus || "DUE"}
                  disabled={Boolean(actionLoading)}
                  onChange={(e) => handleOwnerPaymentChange(selectedOwner, e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold outline-none focus:border-[#18583E]"
                >
                  <option value="PAID">সম্পূর্ণ Paid</option>
                  <option value="PARTIAL">আংশিক Paid</option>
                  <option value="DUE">বাকি / Due</option>
                </select>
              </div>
            </div>
          </div>
        </div>
      )}


{/* TEAM OWNER DELETE CONFIRMATION */}

{deleteOwner && (

  <div className="fixed inset-0 z-[125] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">

    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">

      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600">
        <Trash2 size={27} />
      </div>

      <h3 className="mt-4 text-center text-xl font-black text-[#092D21]">
        টিম মালিক মুছে ফেলবে?
      </h3>

      <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4">

        <p className="font-bold text-[#092D21]">
          {deleteOwner.teamName}
        </p>

        <p className="mt-1 text-sm text-gray-600">
          মালিক: {deleteOwner.ownerName}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          Owner ID: {deleteOwner.id}
        </p>

      </div>

      <p className="mt-4 text-center text-sm leading-6 text-gray-600">
        এই Team Owner-এর সম্পূর্ণ Registration তথ্য স্থায়ীভাবে মুছে যাবে।
        এই কাজ ফিরিয়ে নেওয়া যাবে না।
      </p>

      {ownerError && (

        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {ownerError}
        </div>

      )}

      <div className="mt-6 flex gap-3">

        <button
          type="button"
          disabled={Boolean(actionLoading)}
          onClick={() => {
            setDeleteOwner(null);
            setOwnerError("");
          }}
          className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
        >
          বাতিল
        </button>

        <button
          type="button"
          disabled={Boolean(actionLoading)}
          onClick={handleDeleteOwner}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-50"
        >

          {actionLoading === `OWNER_DELETE_${deleteOwner.id}` ? (
            <LoaderCircle size={18} className="animate-spin" />
          ) : (
            <Trash2 size={18} />
          )}

          Delete Owner

        </button>

      </div>

    </div>

  </div>

)}


      {deletePlayer && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600"><Trash2 size={26} /></div>
            <h3 className="mt-4 text-center text-xl font-black text-[#092D21]">খেলোয়াড়ের আবেদন মুছে ফেলবে?</h3>
            <p className="mt-3 text-center text-sm leading-6 text-gray-600"><strong>{deletePlayer.name}</strong> ({deletePlayer.id})-এর সব registration তথ্য স্থায়ীভাবে মুছে যাবে। এই কাজ ফিরিয়ে নেওয়া যাবে না।</p>
            <div className="mt-6 flex gap-3">
              <button type="button" disabled={Boolean(actionLoading)} onClick={() => setDeletePlayer(null)} className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50">Cancel</button>
              <button type="button" disabled={Boolean(actionLoading)} onClick={handleDeletePlayer} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-50">{actionLoading === deletePlayer.id ? <LoaderCircle size={18} className="animate-spin" /> : <Trash2 size={18} />} Delete Player</button>
            </div>
          </div>
        </div>
      )}

      {showDeleteAll && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form onSubmit={handleDeleteAll} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-red-50 text-red-600"><AlertCircle size={28} /></div>
            <h3 className="mt-4 text-center text-xl font-black text-red-700">সব আবেদন মুছে ফেলবে?</h3>
            <p className="mt-3 text-center text-sm leading-6 text-gray-600">মোট <strong>{rows.length}</strong> টি player application স্থায়ীভাবে delete হবে। এই কাজ ফিরিয়ে নেওয়া যাবে না। Team Owner-এর ডেটা এই অপশনে মুছবে না।</p>
            <label className="mt-5 block text-sm font-semibold text-gray-700">নিশ্চিত করতে <span className="font-mono text-red-700">DELETE ALL</span> লিখো
              <input autoComplete="off" value={deleteAllConfirmation} onChange={(e) => setDeleteAllConfirmation(e.target.value)} placeholder="DELETE ALL" className="mt-2 w-full rounded-xl border border-red-200 bg-gray-50 px-4 py-3 font-mono outline-none focus:border-red-500 focus:ring-4 focus:ring-red-50" />
            </label>
            <div className="mt-6 flex gap-3">
              <button type="button" disabled={Boolean(actionLoading)} onClick={() => { setShowDeleteAll(false); setDeleteAllConfirmation(""); }} className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50">Cancel</button>
              <button type="submit" disabled={deleteAllConfirmation !== "DELETE ALL" || Boolean(actionLoading)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-40">{actionLoading === "DELETE_ALL" ? <LoaderCircle size={18} className="animate-spin" /> : <Trash2 size={18} />} Delete Players</button>
            </div>
          </form>
        </div>
      )}

      {rejectPlayer && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <form onSubmit={handleReject} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-[#092D21]">আবেদন বাতিল</h3>
              <button type="button" onClick={() => setRejectPlayer(null)} className="text-gray-400 hover:text-gray-700"><X size={21} /></button>
            </div>
            <p className="mt-3 text-sm leading-6 text-gray-500">{rejectPlayer.name} এর আবেদন বাতিল করতে চাও?</p>
            <label className="mt-5 block text-sm font-semibold text-gray-700">বাতিলের কারণ (ঐচ্ছিক)
              <textarea rows={3} maxLength={300} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="বাতিলের কারণ লিখুন..." className="mt-2 w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-3 outline-none focus:border-red-400 focus:ring-4 focus:ring-red-50" />
            </label>
            <div className="mt-5 flex gap-3">
              <button type="button" onClick={() => setRejectPlayer(null)} className="flex-1 rounded-xl border border-gray-200 px-4 py-3 font-semibold text-gray-600 hover:bg-gray-50">ফিরে যাও</button>
              <button type="submit" disabled={Boolean(actionLoading)} className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 font-bold text-white hover:bg-red-700 disabled:opacity-50">{actionLoading ? <LoaderCircle size={18} className="animate-spin" /> : <XCircle size={18} />} বাতিল করো</button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
