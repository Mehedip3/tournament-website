import React, { useMemo, useState } from "react";
import {
  ShieldCheck,
  Users,
  Wallet,
  CheckCircle2,
  Clock3,
  AlertCircle,
  RefreshCw,
  LogOut,
  ArrowLeft,
  Search,
  Save,
  LockKeyhole,
} from "lucide-react";

const money = (value) =>
  `৳${new Intl.NumberFormat("en-BD", {
    maximumFractionDigits: 0,
  }).format(Number(value) || 0)}`;

const dateLabel = (value) => {
  if (!value) return "তারিখ নেই";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "তারিখ নেই";
  return date.toLocaleDateString("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const getPaymentStatus = (owner) => {
  const total = Number(owner.totalFee) || 0;
  const paid = Number(owner.paidAmount) || 0;
  if (!total) return "PENDING";
  if (paid >= total) return "FULL_PAID";
  if (paid > 0) return "PARTIAL";
  return "DUE";
};

const statusLabel = {
  FULL_PAID: "সম্পূর্ণ পরিশোধিত",
  PAID: "সম্পূর্ণ পরিশোধিত",
  PARTIAL: "আংশিক পরিশোধিত",
  DUE: "বকেয়া",
  PENDING: "ফি নির্ধারণ হয়নি",
};

const statusClass = {
  FULL_PAID: "bg-green-50 text-green-700 border-green-200",
  PAID: "bg-green-50 text-green-700 border-green-200",
  PARTIAL: "bg-amber-50 text-amber-700 border-amber-200",
  DUE: "bg-red-50 text-red-700 border-red-200",
  PENDING: "bg-gray-100 text-gray-600 border-gray-200",
};

export default function OwnerAdminDashboard({ onBack }) {
  const [password, setPassword] = useState("");
  const [authenticated, setAuthenticated] = useState(false);
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState({
    total: 0,
    paid: 0,
    partial: 0,
    due: 0,
    totalFee: 0,
    paidAmount: 0,
    dueAmount: 0,
  });
  const [drafts, setDrafts] = useState({});
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [savingId, setSavingId] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const apiRequest = async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      cache: "no-store",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-admin-password": password.trim(),
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok || data.ok === false) {
      throw new Error(data.error || "অনুরোধ সম্পন্ন করা যায়নি।");
    }
    return data;
  };

  const loadOwners = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiRequest("/api/owner-admin");
      const ownerRows = Array.isArray(data.rows) ? data.rows : [];
      setRows(ownerRows);
      setSummary(
        data.summary || {
          total: ownerRows.length,
          paid: 0,
          partial: 0,
          due: ownerRows.length,
          totalFee: 0,
          paidAmount: 0,
          dueAmount: 0,
        }
      );
      setAuthenticated(true);
    } catch (err) {
      setAuthenticated(false);
      setError(err.message || "Owner records লোড করা যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setError("");
    if (!password.trim()) {
      setError("অ্যাডমিন পাসওয়ার্ড দাও।");
      return;
    }
    await loadOwners();
  };

  const handleLogout = () => {
    setPassword("");
    setRows([]);
    setDrafts({});
    setSummary({
      total: 0,
      paid: 0,
      partial: 0,
      due: 0,
      totalFee: 0,
      paidAmount: 0,
      dueAmount: 0,
    });
    setAuthenticated(false);
    setSearch("");
    setError("");
    setNotice("");
  };

  const draftFor = (owner) =>
    drafts[owner.id] || {
      totalFee: String(Number(owner.totalFee) || 0),
      paidAmount: String(Number(owner.paidAmount) || 0),
    };

  const updateDraft = (owner, key, value) => {
    setDrafts((current) => ({
      ...current,
      [owner.id]: {
        ...draftFor(owner),
        [key]: value,
      },
    }));
  };

  const savePayment = async (owner) => {
    const draft = draftFor(owner);
    const totalFee = Number(draft.totalFee);
    const paidAmount = Number(draft.paidAmount);

    if (
      !Number.isSafeInteger(totalFee) ||
      !Number.isSafeInteger(paidAmount) ||
      totalFee < 0 ||
      paidAmount < 0 ||
      paidAmount > totalFee
    ) {
      setError(
        "মোট ফি ও জমার পরিমাণ পূর্ণ সংখ্যা হতে হবে। জমার পরিমাণ মোট ফির বেশি হতে পারবে না।"
      );
      return;
    }

    setSavingId(owner.id);
    setError("");
    setNotice("");

    try {
      const data = await apiRequest("/api/owner-payment", {
        method: "POST",
        body: JSON.stringify({
          id: owner.id,
          totalFee,
          paidAmount,
        }),
      });

      setNotice(`${owner.teamName} টিমের Payment Information আপডেট হয়েছে।`);
      setDrafts((current) => {
        const next = { ...current };
        delete next[owner.id];
        return next;
      });
      await loadOwners();
    } catch (err) {
      setError(err.message || "Payment update করা যায়নি।");
    } finally {
      setSavingId("");
    }
  };

  const filteredRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return rows;

    return rows.filter((owner) =>
      [
        owner.id,
        owner.teamName,
        owner.ownerName,
        owner.phone,
        owner.email,
        owner.sponsor,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    );
  }, [rows, search]);

  if (!authenticated) {
    return (
      <section className="flex min-h-[75vh] items-center justify-center bg-[#F3F7F2] px-4 py-12">
        <div className="w-full max-w-md overflow-hidden rounded-3xl border border-green-100 bg-white shadow-xl">
          <div className="bg-gradient-to-br from-[#092D21] to-[#18583E] px-7 py-9 text-center">
            <div className="mx-auto grid h-16 w-16 place-items-center rounded-2xl border border-white/20 bg-white/10 text-amber-300">
              <LockKeyhole size={32} />
            </div>
            <h1 className="mt-5 text-2xl font-black text-white">
              Owner Payment Admin
            </h1>
            <p className="mt-2 text-sm text-green-100">
              Team Owner Fee Management
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5 p-7">
            <label className="block text-sm font-bold text-[#092D21]">
              অ্যাডমিন পাসওয়ার্ড
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError("");
                }}
                placeholder="Enter admin password"
                className="mt-2 w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3.5 outline-none transition focus:border-[#18583E] focus:bg-white focus:ring-4 focus:ring-green-100"
                required
              />
            </label>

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
              {loading ? (
                <RefreshCw size={18} className="animate-spin" />
              ) : (
                <ShieldCheck size={19} />
              )}
              {loading ? "যাচাই হচ্ছে..." : "Login to Owner Admin"}
            </button>

            <button
              type="button"
              onClick={onBack}
              className="flex w-full items-center justify-center gap-2 py-2 text-sm font-semibold text-gray-500 hover:text-[#18583E]"
            >
              <ArrowLeft size={17} />
              হোমে ফিরে যাও
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#F3F7F2] px-4 py-7 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#E6F1DF] text-[#18583E]">
              <Wallet size={25} />
            </div>
            <div>
              <h1 className="text-xl font-black text-[#092D21] sm:text-2xl">
                Team Owner Payments
              </h1>
              <p className="text-xs text-gray-500">
                Registration Fee Management
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={loadOwners}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-[#18583E] hover:bg-green-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl bg-[#092D21] px-4 py-3 text-sm font-semibold text-white hover:bg-[#18583E]"
            >
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} className="shrink-0" />
            {error}
          </div>
        )}
        {notice && (
          <div className="mb-5 flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={18} className="shrink-0" />
            {notice}
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-gray-500">
              <span className="text-sm font-semibold">মোট টিম মালিক</span>
              <Users size={20} />
            </div>
            <p className="mt-3 text-3xl font-black text-[#092D21]">
              {summary.total || 0}
            </p>
          </div>
          <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between text-gray-500">
              <span className="text-sm font-semibold">মোট নিবন্ধন ফি</span>
              <Wallet size={20} />
            </div>
            <p className="mt-3 text-2xl font-black text-[#092D21]">
              {money(summary.totalFee)}
            </p>
          </div>
          <div className="rounded-2xl border border-green-100 bg-green-50 p-5 shadow-sm">
            <div className="flex items-center justify-between text-green-700">
              <span className="text-sm font-semibold">মোট জমা</span>
              <CheckCircle2 size={20} />
            </div>
            <p className="mt-3 text-2xl font-black text-green-800">
              {money(summary.paidAmount)}
            </p>
          </div>
          <div className="rounded-2xl border border-red-100 bg-red-50 p-5 shadow-sm">
            <div className="flex items-center justify-between text-red-700">
              <span className="text-sm font-semibold">মোট বকেয়া</span>
              <Clock3 size={20} />
            </div>
            <p className="mt-3 text-2xl font-black text-red-800">
              {money(summary.dueAmount)}
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div>
            <h2 className="font-black text-[#092D21]">Owner Applications</h2>
            <p className="mt-1 text-xs text-gray-500">
              মোট {rows.length} টি আবেদন
            </p>
          </div>
          <label className="relative w-full sm:max-w-sm">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="টিম, মালিক, ID বা ফোন দিয়ে খুঁজুন"
              className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none focus:border-[#18583E] focus:bg-white"
            />
          </label>
        </div>

        <div className="space-y-4">
          {filteredRows.map((owner) => {
            const draft = draftFor(owner);
            const totalFee = Number(draft.totalFee) || 0;
            const paidAmount = Number(draft.paidAmount) || 0;
            const dueAmount = Math.max(0, totalFee - paidAmount);
            const paymentStatus = getPaymentStatus(owner);

            return (
              <article
                key={owner.id}
                className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
              >
                <div className="flex flex-col gap-4 p-5 lg:flex-row lg:items-start lg:justify-between">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-lg font-black text-[#092D21]">
                        {owner.teamName || "নাম দেওয়া হয়নি"}
                      </h3>
                      <span
                        className={`rounded-full border px-3 py-1 text-[11px] font-bold ${statusClass[paymentStatus]}`}
                      >
                        {statusLabel[paymentStatus]}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-gray-600">
                      {owner.ownerName || "—"}
                    </p>
                    <div className="mt-3 grid gap-x-5 gap-y-1 text-xs text-gray-500 sm:grid-cols-2">
                      <p>Owner ID: {owner.id}</p>
                      <p>মোবাইল: {owner.phone || "—"}</p>
                      <p>ইমেইল / ফেসবুক: {owner.email || "—"}</p>
                      <p>স্পন্সর: {owner.sponsor || "—"}</p>
                      <p>আবেদনের তারিখ: {dateLabel(owner.createdAt)}</p>
                      <p>
                        শেষ পেমেন্ট আপডেট: {dateLabel(owner.paymentUpdatedAt)}
                      </p>
                    </div>
                    {owner.notes && (
                      <p className="mt-3 rounded-lg bg-gray-50 p-3 text-xs leading-6 text-gray-500">
                        {owner.notes}
                      </p>
                    )}
                  </div>

                  <div className="w-full rounded-xl border border-gray-100 bg-gray-50 p-4 lg:max-w-[440px]">
                    <h4 className="mb-3 text-sm font-black text-[#092D21]">
                      Payment Amount Update
                    </h4>

                    <div className="grid grid-cols-2 gap-3">
                      <label className="text-xs font-semibold text-gray-600">
                        মোট ফি (৳)
                        <input
                          type="number"
                          min="0"
                          step="1"
                          inputMode="numeric"
                          value={draft.totalFee}
                          onChange={(event) =>
                            updateDraft(owner, "totalFee", event.target.value)
                          }
                          className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-bold text-[#092D21] outline-none focus:border-[#18583E]"
                        />
                      </label>
                      <label className="text-xs font-semibold text-gray-600">
                        জমা হয়েছে (৳)
                        <input
                          type="number"
                          min="0"
                          step="1"
                          inputMode="numeric"
                          value={draft.paidAmount}
                          onChange={(event) =>
                            updateDraft(owner, "paidAmount", event.target.value)
                          }
                          className="mt-1.5 w-full rounded-lg border border-gray-200 bg-white px-3 py-2.5 text-sm font-bold text-[#092D21] outline-none focus:border-[#18583E]"
                        />
                      </label>
                    </div>

                    <div className="mt-3 flex items-center justify-between rounded-lg bg-white px-3 py-2.5">
                      <span className="text-xs font-semibold text-gray-500">
                        বাকি রয়েছে
                      </span>
                      <strong className="text-sm font-black text-red-700">
                        {money(dueAmount)}
                      </strong>
                    </div>

                    {paidAmount > totalFee && (
                      <p className="mt-2 text-xs font-semibold text-red-600">
                        জমার পরিমাণ মোট ফির বেশি হতে পারবে না।
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => savePayment(owner)}
                      disabled={savingId === owner.id || paidAmount > totalFee}
                      className="mt-3 flex w-full items-center justify-center gap-2 rounded-lg bg-[#18583E] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#092D21] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {savingId === owner.id ? (
                        <RefreshCw size={16} className="animate-spin" />
                      ) : (
                        <Save size={16} />
                      )}
                      {savingId === owner.id ? "আপডেট হচ্ছে..." : "Save Payment"}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {filteredRows.length === 0 && (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-10 text-center">
              <Users size={34} className="mx-auto text-gray-300" />
              <p className="mt-3 font-bold text-gray-600">
                কোনো টিম মালিকের আবেদন পাওয়া যায়নি।
              </p>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onBack}
          className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-[#18583E]"
        >
          <ArrowLeft size={16} />
          হোমে ফিরে যাও
        </button>
      </div>
    </section>
  );
}
