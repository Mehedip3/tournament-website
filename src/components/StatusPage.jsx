// import React, { useMemo, useState } from "react";
// import {
//   Search,
//   KeyRound,
//   ShieldCheck,
//   User,
//   Phone,
//   CalendarDays,
//   ClipboardList,
//   CheckCircle2,
//   Clock,
//   XCircle,
//   ArrowRight,
//   Copy,
//   RefreshCw,
//   Shirt,
//   AlertCircle,
//   ArrowLeft,
//   Printer,
//   FileDown,
//   MapPin,
// } from "lucide-react";

// const initialStatusForm = { id: "", phone: "" };
// const initialRecoveryForm = { name: "", dob: "", phone: "" };
// const initialJerseyForm = { jerseyName: "", number: "", size: "" };

// const toEnglishDigits = (value = "") =>
//   String(value).replace(/[০-৯]/g, (digit) =>
//     String("০১২৩৪৫৬৭৮৯".indexOf(digit))
//   );

// const normalizePhone = (value = "") =>
//   toEnglishDigits(value).replace(/\D/g, "").slice(0, 11);

// const normalizeId = (value = "") =>
//   toEnglishDigits(value)
//     .normalize("NFKC")
//     .replace(/[\u200B-\u200D\uFEFF]/g, "")
//     .replace(/[\u2010-\u2015\u2212]/g, "-")
//     .replace(/\s/g, "")
//     .trim()
//     .toUpperCase();

// const validPhone = (phone) => /^01[3-9]\d{8}$/.test(phone);

// const statusConfig = {
//   PENDING: {
//     label: "আবেদন অপেক্ষমাণ",
//     description: "অ্যাডমিন তোমার আবেদন যাচাই করছেন।",
//     color: "text-amber-700",
//     background: "bg-amber-50",
//     border: "border-amber-200",
//     icon: Clock,
//   },
//   CONFIRMED: {
//     label: "আবেদন অনুমোদিত",
//     description: "তোমার আবেদন অনুমোদিত হয়েছে। এখন Jersey Information জমা দিতে পারবে।",
//     color: "text-green-700",
//     background: "bg-green-50",
//     border: "border-green-200",
//     icon: CheckCircle2,
//   },
//   REJECTED: {
//     label: "আবেদন বাতিল",
//     description: "তোমার আবেদনটি অনুমোদিত হয়নি।",
//     color: "text-red-700",
//     background: "bg-red-50",
//     border: "border-red-200",
//     icon: XCircle,
//   },
// };

// const jerseySizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

// async function readApiResponse(response) {
//   const text = await response.text();
//   let data = {};
//   try {
//     data = text ? JSON.parse(text) : {};
//   } catch {
//     throw new Error("সার্ভার থেকে সঠিক response পাওয়া যায়নি।");
//   }
//   if (!response.ok) {
//     throw new Error(data.error || data.message || `Server Error (${response.status})`);
//   }
//   return data;
// }

// function Detail({ label, value }) {
//   return (
//     <div className="min-w-0">
//       <p className="text-xs uppercase tracking-wide text-gray-400">{label}</p>
//       <p className="mt-1 break-words font-bold text-[#18583E]">{value || "—"}</p>
//     </div>
//   );
// }

// export default function StatusPage({ onBack }) {
//   const [activeTab, setActiveTab] = useState("status");
//   const [statusForm, setStatusForm] = useState(initialStatusForm);
//   const [recoveryForm, setRecoveryForm] = useState(initialRecoveryForm);
//   const [jerseyForm, setJerseyForm] = useState(initialJerseyForm);
//   const [showJerseyPage, setShowJerseyPage] = useState(false);
//   const [player, setPlayer] = useState(null);
//   const [recoveredId, setRecoveredId] = useState("");
//   const [loading, setLoading] = useState(false);
//   const [jerseyLoading, setJerseyLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const clearMessages = () => {
//     setError("");
//     setSuccess("");
//   };

//   const resetResults = () => {
//     setPlayer(null);
//     setRecoveredId("");
//     setJerseyForm(initialJerseyForm);
//     setShowJerseyPage(false);
//     clearMessages();
//   };

//   const changeTab = (tab) => {
//     setActiveTab(tab);
//     resetResults();
//   };

//   const jerseyDone = Boolean(
//     player?.jerseySubmitted ||
//     (player?.jerseyName && player?.jerseyNumber && player?.jerseySize)
//   );

//   const currentStatus = useMemo(() => {
//     const key = String(player?.status || "").toUpperCase();
//     return statusConfig[key] || null;
//   }, [player]);

//   // Check application using the actual Registration ID and registered phone.
//   const checkStatus = async (event) => {
//     event.preventDefault();
//     resetResults();

//     const id = normalizeId(statusForm.id);
//     const phone = normalizePhone(statusForm.phone);

//     if (!id || id.length > 80) {
//       setError("সঠিক Registration ID দাও।");
//       return;
//     }
//     if (!validPhone(phone)) {
//       setError("সঠিক ১১ সংখ্যার মোবাইল নম্বর দাও।");
//       return;
//     }

//     setLoading(true);
//     try {
//       const params = new URLSearchParams({ id, phone });
//       const response = await fetch(`/api/status?${params.toString()}`, {
//         method: "GET",
//         headers: { Accept: "application/json" },
//         cache: "no-store",
//       });
//       const data = await readApiResponse(response);
//       const foundPlayer = data.player || data;
//       if (!foundPlayer?.id) throw new Error("এই তথ্য দিয়ে কোনো আবেদন পাওয়া যায়নি।");
//       setPlayer(foundPlayer);
//       setShowJerseyPage(false);
//       setJerseyForm({
//         jerseyName: foundPlayer.jerseyName || "",
//         number: foundPlayer.jerseyNumber || "",
//         size: foundPlayer.jerseySize || "",
//       });
//       setSuccess("তোমার আবেদন সফলভাবে পাওয়া গেছে।");
//     } catch (err) {
//       console.error("Status Check Error:", err);
//       setError(err.message || "সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const recoverId = async (event) => {
//     event.preventDefault();
//     resetResults();

//     const name = recoveryForm.name.trim().replace(/\s+/g, " ");
//     const dob = recoveryForm.dob;
//     const phone = normalizePhone(recoveryForm.phone);

//     if (!name || !dob || !validPhone(phone)) {
//       setError("সঠিক নাম, জন্মতারিখ ও ১১ সংখ্যার মোবাইল নম্বর দিতে হবে।");
//       return;
//     }

//     setLoading(true);
//     try {
//       const response = await fetch("/api/recover", {
//         method: "POST",
//         headers: { "Content-Type": "application/json", Accept: "application/json" },
//         body: JSON.stringify({ name, dob, phone }),
//         cache: "no-store",
//       });
//       const data = await readApiResponse(response);
//       const id = data.id || data.registrationId;
//       if (!id) throw new Error("সঠিক Registration ID পাওয়া যায়নি।");
//       setRecoveredId(id);
//       setSuccess("তোমার Registration ID পাওয়া গেছে।");
//     } catch (err) {
//       console.error("ID Recovery Error:", err);
//       setError(err.message || "সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const copyId = async (id) => {
//     try {
//       await navigator.clipboard.writeText(id);
//       setSuccess("Registration ID কপি হয়েছে।");
//       setError("");
//     } catch {
//       setError("কপি করা যায়নি। ID নিজে সংরক্ষণ করো।");
//     }
//   };

//   const useRecoveredId = () => {
//     setStatusForm({ id: recoveredId, phone: normalizePhone(recoveryForm.phone) });
//     setActiveTab("status");
//     setRecoveredId("");
//     setPlayer(null);
//     clearMessages();
//   };

//   const submitJersey = async (event) => {
//     event.preventDefault();
//     clearMessages();

//     if (!player?.id || !validPhone(normalizePhone(player.phone))) {
//       setError("খেলোয়াড়ের তথ্য যাচাই করা যাচ্ছে না। আবার Status Check করো।");
//       return;
//     }

//     const jerseyName = jerseyForm.jerseyName.trim().replace(/\s+/g, " ");
//     const number = toEnglishDigits(jerseyForm.number).trim();
//     const size = jerseyForm.size.toUpperCase();

//     if (!jerseyName || jerseyName.length > 25) {
//       setError("Jersey Name ১ থেকে ২৫ অক্ষরের মধ্যে দাও।");
//       return;
//     }
//     if (!/^\d{1,3}$/.test(number)) {
//       setError("সঠিক ১ থেকে ৩ সংখ্যার Jersey Number দাও।");
//       return;
//     }
//     if (!jerseySizes.includes(size)) {
//       setError("Jersey Size নির্বাচন করো।");
//       return;
//     }

//     setJerseyLoading(true);
//     try {
//       const response = await fetch("/api/jersey", {
//         method: "POST",
//         headers: { "Content-Type": "application/json", Accept: "application/json" },
//         body: JSON.stringify({
//           id: player.id,
//           phone: normalizePhone(player.phone),
//           jerseyName,
//           number,
//           size,
//         }),
//         cache: "no-store",
//       });
//       const data = await readApiResponse(response);
//       const updatedPlayer = data.player || {
//         ...player,
//         jerseyName,
//         jerseyNumber: number,
//         jerseySize: size,
//         jerseySubmitted: true,
//       };
//       setPlayer(updatedPlayer);
//       setJerseyForm({ jerseyName, number, size });
//       setSuccess("Jersey Information সফলভাবে জমা হয়েছে। এখন সম্পূর্ণ Registration Form Print বা PDF করতে পারবে।");
//     } catch (err) {
//       console.error("Jersey Submission Error:", err);
//       setError(err.message || "Jersey Information জমা দেওয়া যায়নি।");
//     } finally {
//       setJerseyLoading(false);
//     }
//   };

//   const printForm = () => window.print();

//   return (
//     <section className="min-h-screen bg-[#F4F8F3] px-4 py-8 sm:px-6 sm:py-12">
//       <style>{`
//         #registration-print-root { position: fixed; left: -10000px; top: 0; width: 190mm; background: #fff; color: #111; }
//         @page { size: A4; margin: 12mm; }
//         @media print {
//           body * { visibility: hidden !important; }
//           #registration-print-root, #registration-print-root * { visibility: visible !important; }
//           #registration-print-root { position: absolute !important; left: 0 !important; top: 0 !important; width: 100% !important; }
//           html, body { background: #fff !important; margin: 0 !important; padding: 0 !important; }
//           .print-no-break { break-inside: avoid; }
//         }
//       `}</style>

//       <div className="mx-auto max-w-4xl">
//         <div className="mb-8 text-center">
//           <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#E8F2DF] text-[#18583E]"><ClipboardList size={32} /></div>
//           <h1 className="text-3xl font-black text-[#092D21] sm:text-4xl">আবেদনের অবস্থা</h1>
//           <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-500">তোমার Registration ID দিয়ে আবেদন যাচাই করো অথবা হারিয়ে যাওয়া ID খুঁজে বের করো।</p>
//         </div>

//         <div className="overflow-hidden rounded-3xl border border-[#B9DCC5] bg-white shadow-xl shadow-green-900/5">
//           <div className="bg-gradient-to-r from-[#092D21] to-[#18583E] p-6 text-white sm:p-8">
//             <div className="flex items-center gap-3">
//               <ShieldCheck size={30} className="text-amber-400" />
//               <div><h2 className="text-xl font-bold">Player Information Portal</h2><p className="mt-1 text-xs text-white/70">Secure Registration Verification</p></div>
//             </div>
//           </div>

//           <div className="p-5 sm:p-8">
//             <div className="mb-7 grid grid-cols-2 gap-3">
//               <button type="button" onClick={() => changeTab("status")} className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all sm:text-base ${activeTab === "status" ? "border-[#18583E] bg-[#18583E] text-white shadow-lg" : "border-gray-200 bg-white text-gray-600 hover:border-green-300"}`}><Search size={19} />Status Check</button>
//               <button type="button" onClick={() => changeTab("recover")} className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all sm:text-base ${activeTab === "recover" ? "border-[#18583E] bg-[#18583E] text-white shadow-lg" : "border-gray-200 bg-white text-gray-600 hover:border-green-300"}`}><KeyRound size={19} />Recover ID</button>
//             </div>

//             {error && <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700"><AlertCircle size={20} className="mt-0.5 shrink-0" /><span>{error}</span></div>}
//             {success && <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-700"><CheckCircle2 size={20} className="mt-0.5 shrink-0" /><span>{success}</span></div>}

//             {activeTab === "status" && !player && (
//               <form onSubmit={checkStatus} className="space-y-6">
//                 <div><h3 className="text-xl font-bold text-[#092D21]">আবেদনের অবস্থা যাচাই করো</h3><p className="mt-2 text-sm text-gray-500">তোমার Registration ID এবং Registration-এর সময় দেওয়া মোবাইল নম্বর দাও।</p></div>
//                 <div className="grid gap-5 sm:grid-cols-2">
//                   <div><label className="mb-2 block text-sm font-bold text-[#092D21]">Registration ID *</label><div className="relative"><ClipboardList size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" /><input required value={statusForm.id} onChange={(e) => setStatusForm((old) => ({ ...old, id: e.target.value }))} placeholder="TOURNAMENT-001" className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-4 text-sm outline-none focus:border-[#18583E] focus:bg-white" /></div></div>
//                   <div><label className="mb-2 block text-sm font-bold text-[#092D21]">মোবাইল নম্বর *</label><div className="relative"><Phone size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" /><input required type="tel" inputMode="numeric" maxLength={11} value={statusForm.phone} onChange={(e) => setStatusForm((old) => ({ ...old, phone: normalizePhone(e.target.value) }))} placeholder="01XXXXXXXXX" className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-4 text-sm outline-none focus:border-[#18583E] focus:bg-white" /></div></div>
//                 </div>
//                 <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21] disabled:opacity-60">{loading ? <RefreshCw size={20} className="animate-spin" /> : <Search size={20} />}{loading ? "তথ্য যাচাই করা হচ্ছে..." : "আবেদনের অবস্থা যাচাই করো"}{!loading && <ArrowRight size={19} />}</button>
//                 <div className="text-center"><button type="button" onClick={() => changeTab("recover")} className="text-sm font-bold text-[#18583E] underline underline-offset-4">Registration ID ভুলে গেছো?</button></div>
//               </form>
//             )}

//             {activeTab === "recover" && !recoveredId && (
//               <form onSubmit={recoverId} className="space-y-6">
//                 <div><h3 className="text-xl font-bold text-[#092D21]">Registration ID Recovery</h3><p className="mt-2 text-sm leading-7 text-gray-500">Registration-এর সময় দেওয়া নাম, জন্মতারিখ ও মোবাইল নম্বর দিয়ে হারানো ID খুঁজে বের করো।</p></div>
//                 <div className="space-y-5">
//                   <div><label className="mb-2 block text-sm font-bold text-[#092D21]">খেলোয়াড়ের পূর্ণ নাম *</label><div className="relative"><User size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" /><input required value={recoveryForm.name} onChange={(e) => setRecoveryForm((old) => ({ ...old, name: e.target.value }))} placeholder="Registration-এর সময় দেওয়া নাম" className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-4 text-sm outline-none focus:border-[#18583E] focus:bg-white" /></div></div>
//                   <div className="grid gap-5 sm:grid-cols-2">
//                     <div><label className="mb-2 block text-sm font-bold text-[#092D21]">জন্মতারিখ *</label><div className="relative"><CalendarDays size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" /><input required type="date" value={recoveryForm.dob} onChange={(e) => setRecoveryForm((old) => ({ ...old, dob: e.target.value }))} className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-3 text-sm focus:border-[#18583E] focus:bg-white" /></div></div>
//                     <div><label className="mb-2 block text-sm font-bold text-[#092D21]">মোবাইল নম্বর *</label><div className="relative"><Phone size={19} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" /><input required type="tel" inputMode="numeric" maxLength={11} value={recoveryForm.phone} onChange={(e) => setRecoveryForm((old) => ({ ...old, phone: normalizePhone(e.target.value) }))} placeholder="01XXXXXXXXX" className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-3 text-sm focus:border-[#18583E] focus:bg-white" /></div></div>
//                   </div>
//                 </div>
//                 <button type="submit" disabled={loading} className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21] disabled:opacity-60">{loading ? <RefreshCw size={20} className="animate-spin" /> : <KeyRound size={20} />}{loading ? "তথ্য যাচাই করা হচ্ছে..." : "আমার Registration ID খুঁজে দাও"}{!loading && <ArrowRight size={19} />}</button>
//               </form>
//             )}

//             {recoveredId && (
//               <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center sm:p-8">
//                 <CheckCircle2 size={52} className="mx-auto mb-4 text-green-600" /><h3 className="text-xl font-bold text-[#092D21]">Registration ID পাওয়া গেছে!</h3><p className="mt-2 text-sm text-gray-500">তোমার পুরোনো Registration ID নিচে দেওয়া হলো।</p>
//                 <div className="my-6 rounded-xl border-2 border-dashed border-green-300 bg-white p-5"><p className="mb-3 text-xs font-semibold text-gray-500">YOUR REGISTRATION ID</p><h2 className="break-all text-2xl font-black tracking-wider text-[#18583E]">{recoveredId}</h2></div>
//                 <button type="button" onClick={() => copyId(recoveredId)} className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white"><Copy size={19} />Registration ID কপি করো</button>
//                 <button type="button" onClick={useRecoveredId} className="mt-4 text-sm font-bold text-[#18583E] underline underline-offset-4">এখন আবেদনের অবস্থা দেখো</button>
//               </div>
//             )}

//             {player && (
//               <div className="space-y-6">
//                 <div className="flex items-center justify-between gap-3"><h3 className="text-xl font-bold text-[#092D21]">Player Information</h3><button type="button" onClick={() => { setPlayer(null); clearMessages(); }} className="text-sm font-semibold text-[#18583E]">আবার যাচাই করো</button></div>

//                 {currentStatus && <div className={`flex items-start gap-4 rounded-2xl border p-5 ${currentStatus.background} ${currentStatus.border}`}><currentStatus.icon size={30} className={currentStatus.color} /><div><h4 className={`font-bold ${currentStatus.color}`}>{currentStatus.label}</h4><p className="mt-1 text-sm text-gray-600">{currentStatus.description}</p>{String(player.status).toUpperCase() === "REJECTED" && player.rejectionReason && <p className="mt-2 text-sm text-red-700">কারণ: {player.rejectionReason}</p>}</div></div>}

//                 <div className="rounded-2xl border border-gray-200 bg-white p-5">
//                   <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
//                     {player.photo && <img src={player.photo} alt="Player" className="h-28 w-28 rounded-2xl border-4 border-green-100 object-cover shadow-md" />}
//                     <div className="text-center sm:text-left"><p className="text-xs text-gray-400">PLAYER NAME</p><h3 className="mt-1 text-xl font-black text-[#092D21]">{player.name}</h3><p className="mt-2 break-all text-sm text-gray-500">Registration ID: {player.id}</p><p className="mt-1 text-sm text-gray-500">{player.phone}</p></div>
//                   </div>
//                   <div className="mt-6 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5">
//                     <Detail label="Category" value={player.category} /><Detail label="Playing Role" value={player.role} /><Detail label="Date of Birth" value={player.dob} /><Detail label="Father's Name" value={player.father} /><Detail label="Address" value={player.address} /><Detail label="Application Date" value={player.createdAt ? new Date(player.createdAt).toLocaleDateString("en-GB") : "—"} />
//                   </div>
//                 </div>

//                 {String(player.status).toUpperCase() === "CONFIRMED" && !jerseyDone && !showJerseyPage && (
//                   <div className="rounded-2xl border border-green-200 bg-[#F5FAF3] p-6 text-center">
//                     <Shirt size={34} className="mx-auto mb-3 text-[#18583E]" />
//                     <h4 className="text-lg font-bold text-[#092D21]">পরবর্তী ধাপ: Jersey Information</h4>
//                     <p className="mt-2 text-sm leading-6 text-gray-500">তোমার Registration অনুমোদিত হয়েছে। এখন Jersey Name, Number ও Size জমা দাও।</p>
//                     <button type="button" onClick={() => { clearMessages(); setShowJerseyPage(true); }} className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21]">Jersey Form পূরণ করো <ArrowRight size={18} /></button>
//                   </div>
//                 )}

//                 {String(player.status).toUpperCase() === "CONFIRMED" && !jerseyDone && showJerseyPage && (
//                   <div className="space-y-5 rounded-2xl border border-green-200 bg-[#F5FAF3] p-5">
//                     <div className="flex items-center justify-between gap-3">
//                       <div className="flex items-center gap-3"><Shirt size={25} className="text-[#18583E]" /><div><h4 className="font-bold text-[#092D21]">Complete Jersey Information</h4><p className="mt-1 text-xs text-gray-500">Registration-এর আগের তথ্য ঠিক আছে কিনা দেখে Jersey তথ্য দাও।</p></div></div>
//                       <button type="button" onClick={() => setShowJerseyPage(false)} className="shrink-0 text-sm font-semibold text-[#18583E]">Back</button>
//                     </div>
//                     <div className="rounded-xl border border-green-100 bg-white p-4">
//                       <p className="text-xs text-gray-400">PLAYER</p>
//                       <p className="mt-1 font-bold text-[#092D21]">{player.name}</p>
//                       <p className="mt-1 text-sm text-gray-500">{player.id} · {player.category || "—"} · {player.role || "—"}</p>
//                     </div>
//                     <form onSubmit={submitJersey} className="space-y-5">
//                       <div><label className="mb-2 block text-sm font-bold text-[#092D21]">Jersey Name *</label><input required maxLength={25} value={jerseyForm.jerseyName} onChange={(e) => setJerseyForm((old) => ({ ...old, jerseyName: e.target.value }))} placeholder="যে নাম Jersey-তে থাকবে" className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#18583E]" /></div>
//                       <div className="grid gap-4 sm:grid-cols-2">
//                         <div><label className="mb-2 block text-sm font-bold text-[#092D21]">Jersey Number *</label><input required inputMode="numeric" maxLength={3} value={jerseyForm.number} onChange={(e) => setJerseyForm((old) => ({ ...old, number: toEnglishDigits(e.target.value).replace(/\D/g, "").slice(0, 3) }))} placeholder="যেমন 10" className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#18583E]" /></div>
//                         <div><label className="mb-2 block text-sm font-bold text-[#092D21]">Jersey Size *</label><select required value={jerseyForm.size} onChange={(e) => setJerseyForm((old) => ({ ...old, size: e.target.value }))} className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#18583E]"><option value="">Size নির্বাচন করো</option>{jerseySizes.map((size) => <option key={size} value={size}>{size}</option>)}</select></div>
//                       </div>
//                       <button type="submit" disabled={jerseyLoading} className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21] disabled:opacity-60">{jerseyLoading ? <RefreshCw size={20} className="animate-spin" /> : <Shirt size={20} />}{jerseyLoading ? "তথ্য জমা হচ্ছে..." : "Submit Jersey Information"}<ArrowRight size={18} /></button>
//                     </form>
//                   </div>
//                 )}

//                 {String(player.status).toUpperCase() === "CONFIRMED" && jerseyDone && (
//                   <div className="space-y-4 rounded-2xl border border-green-200 bg-[#F5FAF3] p-5">
//                     <div className="flex items-center gap-3"><CheckCircle2 className="text-green-700" size={24} /><div><h4 className="font-bold text-[#092D21]">Jersey Information Submitted</h4><p className="text-xs text-gray-500">তোমার Jersey তথ্য সংরক্ষণ করা হয়েছে।</p></div></div>
//                     <div className="grid grid-cols-3 gap-3"><Detail label="Jersey Name" value={player.jerseyName} /><Detail label="Jersey Number" value={player.jerseyNumber} /><Detail label="Jersey Size" value={player.jerseySize} /></div>
//                     <div className="grid gap-3 sm:grid-cols-2">
//                       <button type="button" onClick={printForm} className="flex items-center justify-center gap-2 rounded-xl bg-[#18583E] px-4 py-3.5 font-bold text-white hover:bg-[#092D21]"><FileDown size={19} />Download PDF</button>
//                       <button type="button" onClick={printForm} className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#18583E] bg-white px-4 py-3.5 font-bold text-[#18583E] hover:bg-green-50"><Printer size={19} />Print A4</button>
//                     </div>
//                     <p className="text-center text-xs text-gray-500">Download PDF চাপলে Print window খুলবে। Destination থেকে “Save as PDF” নির্বাচন করো।</p>
//                   </div>
//                 )}

//                 {String(player.status).toUpperCase() !== "CONFIRMED" && <div className="rounded-2xl border border-green-200 bg-[#F5FAF3] p-5"><div className="mb-3 flex items-center gap-3"><Shirt size={24} className="text-[#18583E]" /><h4 className="font-bold text-[#092D21]">Jersey Information</h4></div><p className="text-sm leading-7 text-gray-500">Admin তোমার আবেদন অনুমোদন করলে Jersey Information জমা দেওয়ার Form এখানে দেখাবে।</p></div>}
//               </div>
//             )}
//           </div>
//         </div>

//         <div className="mt-7 text-center"><button type="button" onClick={onBack} className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-6 py-3 text-sm font-bold text-[#18583E] transition hover:bg-green-50"><ArrowLeft size={18} />হোমে ফিরে যাও</button></div>
//         <div className="mt-7 flex items-start justify-center gap-2 text-center text-xs leading-6 text-gray-400"><ShieldCheck size={17} className="mt-1 shrink-0 text-[#18583E]" />তোমার Registration Information নিরাপদে যাচাই করা হবে।</div>
//       </div>

//       {/* A4 registration form: shown only in browser print dialog */}
//       {player && jerseyDone && (
//         <div id="registration-print-root">
//           <div style={{ borderBottom: "3px solid #18583E", paddingBottom: "10px", marginBottom: "18px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//             <div>
//               <h1 style={{ margin: 0, color: "#092D21", fontSize: "23px", fontWeight: 800 }}>{"TOURNAMENT REGISTRATION"}</h1><p style={{ margin: "5px 0 0", color: "#555", fontSize: "12px" }}>Player Registration & Jersey Information</p></div>
//             <div style={{ color: "#18583E", fontWeight: 700, fontSize: "13px" }}>OFFICIAL PLAYER FORM</div>
//           </div>
//           <h2 style={{ textAlign: "center", fontSize: "19px", margin: "0 0 16px", color: "#092D21" }}>PLAYER REGISTRATION FORM</h2>
//           <div className="print-no-break" style={{ display: "flex", gap: "18px", border: "1px solid #bbb", padding: "14px", borderRadius: "8px", marginBottom: "14px" }}>
//             {player.photo && <img src={player.photo} alt="Player" style={{ width: "105px", height: "115px", objectFit: "cover", border: "1px solid #aaa", borderRadius: "5px" }} />}
//             <div style={{ flex: 1 }}><p style={{ margin: "0 0 7px", fontSize: "11px", color: "#666" }}>REGISTRATION ID</p><h3 style={{ margin: "0 0 12px", fontSize: "18px", color: "#092D21" }}>{player.id}</h3><p style={{ margin: "0 0 5px", fontSize: "11px", color: "#666" }}>PLAYER NAME</p><strong style={{ fontSize: "17px" }}>{player.name}</strong><p style={{ margin: "8px 0 0", fontSize: "12px" }}>Mobile: {player.phone || "—"}</p></div>
//           </div>
//           <h3 style={{ background: "#eaf3ed", padding: "8px 10px", color: "#18583E", fontSize: "13px", margin: "0 0 8px" }}>PLAYER DETAILS</h3>
//           <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", marginBottom: "16px" }}><tbody>
//             {[["Father's Name", player.father], ["Date of Birth", player.dob], ["Category", player.category], ["Playing Role", player.role], ["Address", player.address]].map(([label, value]) => <tr key={label}><td style={{ width: "34%", border: "1px solid #ccc", padding: "9px", fontWeight: 700 }}>{label}</td><td style={{ border: "1px solid #ccc", padding: "9px" }}>{value || "—"}</td></tr>)}
//           </tbody></table>
//           <h3 style={{ background: "#eaf3ed", padding: "8px 10px", color: "#18583E", fontSize: "13px", margin: "0 0 8px" }}>JERSEY INFORMATION</h3>
//           <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "12px", marginBottom: "22px" }}><tbody><tr><td style={{ border: "1px solid #ccc", padding: "11px", width: "34%", fontWeight: 700 }}>Jersey Name</td><td style={{ border: "1px solid #ccc", padding: "11px" }}>{player.jerseyName}</td></tr><tr><td style={{ border: "1px solid #ccc", padding: "11px", fontWeight: 700 }}>Jersey Number</td><td style={{ border: "1px solid #ccc", padding: "11px" }}>{player.jerseyNumber}</td></tr><tr><td style={{ border: "1px solid #ccc", padding: "11px", fontWeight: 700 }}>Jersey Size</td><td style={{ border: "1px solid #ccc", padding: "11px" }}>{player.jerseySize}</td></tr></tbody></table>
//           <div style={{ display: "flex", justifyContent: "space-between", marginTop: "45px", fontSize: "11px" }}><div style={{ width: "42%", borderTop: "1px solid #333", paddingTop: "7px", textAlign: "center" }}>Player Signature</div><div style={{ width: "42%", borderTop: "1px solid #333", paddingTop: "7px", textAlign: "center" }}>Tournament Authority</div></div>
//           <p style={{ marginTop: "25px", borderTop: "1px solid #ddd", paddingTop: "8px", textAlign: "center", color: "#777", fontSize: "9px" }}>Generated from Tournament Registration System</p>
//         </div>
//       )}
//     </section>
//   );
// }




import React, { useMemo, useState } from "react";
import {
  Search,
  KeyRound,
  ShieldCheck,
  User,
  Phone,
  CalendarDays,
  ClipboardList,
  CheckCircle2,
  Clock,
  XCircle,
  ArrowRight,
  Copy,
  RefreshCw,
  Shirt,
  AlertCircle,
  ArrowLeft,
  Printer,
  FileDown,
  MapPin,
} from "lucide-react";

const initialStatusForm = { id: "", phone: "" };
const initialRecoveryForm = { name: "", dob: "", phone: "" };
const initialJerseyForm = { jerseyName: "", number: "", size: "" };

const toEnglishDigits = (value = "") =>
  String(value).replace(/[০-৯]/g, (digit) =>
    String("০১২৩৪৫৬৭৮৯".indexOf(digit))
  );

const normalizePhone = (value = "") =>
  toEnglishDigits(value).replace(/\D/g, "").slice(0, 11);

const normalizeId = (value = "") =>
  toEnglishDigits(value)
    .normalize("NFKC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/\s/g, "")
    .trim()
    .toUpperCase();

const validPhone = (phone) => /^01[3-9]\d{8}$/.test(phone);

const statusConfig = {
  PENDING: {
    label: "আবেদন অপেক্ষমাণ",
    description: "অ্যাডমিন তোমার আবেদন যাচাই করছেন।",
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-200",
    icon: Clock,
  },
  CONFIRMED: {
    label: "আবেদন অনুমোদিত",
    description:
      "তোমার আবেদন অনুমোদিত হয়েছে। এখন Jersey Information জমা দিতে পারবে।",
    color: "text-green-700",
    background: "bg-green-50",
    border: "border-green-200",
    icon: CheckCircle2,
  },
  REJECTED: {
    label: "আবেদন বাতিল",
    description: "তোমার আবেদনটি অনুমোদিত হয়নি।",
    color: "text-red-700",
    background: "bg-red-50",
    border: "border-red-200",
    icon: XCircle,
  },
};

const jerseySizes = ["XS", "S", "M", "L", "XL", "XXL", "3XL"];

async function readApiResponse(response) {
  const text = await response.text();
  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("সার্ভার থেকে সঠিক response পাওয়া যায়নি।");
  }

  if (!response.ok) {
    throw new Error(
      data.error || data.message || `Server Error (${response.status})`
    );
  }

  return data;
}

function Detail({ label, value }) {
  return (
    <div className="min-w-0">
      <p className="text-xs uppercase tracking-wide text-gray-400">
        {label}
      </p>
      <p className="mt-1 break-words font-bold text-[#18583E]">
        {value || "—"}
      </p>
    </div>
  );
}

export default function StatusPage({ onBack }) {
  const [activeTab, setActiveTab] = useState("status");
  const [statusForm, setStatusForm] = useState(initialStatusForm);
  const [recoveryForm, setRecoveryForm] = useState(initialRecoveryForm);
  const [jerseyForm, setJerseyForm] = useState(initialJerseyForm);
  const [showJerseyPage, setShowJerseyPage] = useState(false);
  const [player, setPlayer] = useState(null);
  const [recoveredId, setRecoveredId] = useState("");
  const [loading, setLoading] = useState(false);
  const [jerseyLoading, setJerseyLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const clearMessages = () => {
    setError("");
    setSuccess("");
  };

  const resetResults = () => {
    setPlayer(null);
    setRecoveredId("");
    setJerseyForm(initialJerseyForm);
    setShowJerseyPage(false);
    clearMessages();
  };

  const changeTab = (tab) => {
    setActiveTab(tab);
    resetResults();
  };

  const jerseyDone = Boolean(
    player?.jerseySubmitted ||
      (player?.jerseyName &&
        player?.jerseyNumber &&
        player?.jerseySize)
  );

  const currentStatus = useMemo(() => {
    const key = String(player?.status || "").toUpperCase();
    return statusConfig[key] || null;
  }, [player]);

  // Check application using the actual Registration ID and registered phone.
  const checkStatus = async (event) => {
    event.preventDefault();
    resetResults();

    const id = normalizeId(statusForm.id);
    const phone = normalizePhone(statusForm.phone);

    if (!id || id.length > 80) {
      setError("সঠিক Registration ID দাও।");
      return;
    }

    if (!validPhone(phone)) {
      setError("সঠিক ১১ সংখ্যার মোবাইল নম্বর দাও।");
      return;
    }

    setLoading(true);

    try {
      const params = new URLSearchParams({ id, phone });

      const response = await fetch(
        `/api/status?${params.toString()}`,
        {
          method: "GET",
          headers: { Accept: "application/json" },
          cache: "no-store",
        }
      );

      const data = await readApiResponse(response);
      const foundPlayer = data.player || data;

      if (!foundPlayer?.id) {
        throw new Error("এই তথ্য দিয়ে কোনো আবেদন পাওয়া যায়নি।");
      }

      setPlayer(foundPlayer);
      setShowJerseyPage(false);

      setJerseyForm({
        jerseyName: foundPlayer.jerseyName || "",
        number: foundPlayer.jerseyNumber || "",
        size: foundPlayer.jerseySize || "",
      });

      setSuccess("তোমার আবেদন সফলভাবে পাওয়া গেছে।");
    } catch (err) {
      console.error("Status Check Error:", err);
      setError(
        err.message || "সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।"
      );
    } finally {
      setLoading(false);
    }
  };

  const recoverId = async (event) => {
    event.preventDefault();
    resetResults();

    const name = recoveryForm.name.trim().replace(/\s+/g, " ");
    const dob = recoveryForm.dob;
    const phone = normalizePhone(recoveryForm.phone);

    if (!name || !dob || !validPhone(phone)) {
      setError(
        "সঠিক নাম, জন্মতারিখ ও ১১ সংখ্যার মোবাইল নম্বর দিতে হবে।"
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/recover", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ name, dob, phone }),
        cache: "no-store",
      });

      const data = await readApiResponse(response);
      const id = data.id || data.registrationId;

      if (!id) {
        throw new Error("সঠিক Registration ID পাওয়া যায়নি।");
      }

      setRecoveredId(id);
      setSuccess("তোমার Registration ID পাওয়া গেছে।");
    } catch (err) {
      console.error("ID Recovery Error:", err);
      setError(
        err.message || "সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।"
      );
    } finally {
      setLoading(false);
    }
  };

  const copyId = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
      setSuccess("Registration ID কপি হয়েছে।");
      setError("");
    } catch {
      setError("কপি করা যায়নি। ID নিজে সংরক্ষণ করো।");
    }
  };

  const useRecoveredId = () => {
    setStatusForm({
      id: recoveredId,
      phone: normalizePhone(recoveryForm.phone),
    });

    setActiveTab("status");
    setRecoveredId("");
    setPlayer(null);
    clearMessages();
  };

  const submitJersey = async (event) => {
    event.preventDefault();
    clearMessages();

    if (
      !player?.id ||
      !validPhone(normalizePhone(player.phone))
    ) {
      setError(
        "খেলোয়াড়ের তথ্য যাচাই করা যাচ্ছে না। আবার Status Check করো।"
      );
      return;
    }

    const jerseyName = jerseyForm.jerseyName
      .trim()
      .replace(/\s+/g, " ");

    const number = toEnglishDigits(jerseyForm.number).trim();
    const size = jerseyForm.size.toUpperCase();

    if (!jerseyName || jerseyName.length > 25) {
      setError("Jersey Name ১ থেকে ২৫ অক্ষরের মধ্যে দাও।");
      return;
    }

    if (!/^\d{1,3}$/.test(number)) {
      setError("সঠিক ১ থেকে ৩ সংখ্যার Jersey Number দাও।");
      return;
    }

    if (!jerseySizes.includes(size)) {
      setError("Jersey Size নির্বাচন করো।");
      return;
    }

    setJerseyLoading(true);

    try {
      const response = await fetch("/api/jersey", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({
          id: player.id,
          phone: normalizePhone(player.phone),
          jerseyName,
          number,
          size,
        }),
        cache: "no-store",
      });

      const data = await readApiResponse(response);

      const updatedPlayer = data.player || {
        ...player,
        jerseyName,
        jerseyNumber: number,
        jerseySize: size,
        jerseySubmitted: true,
      };

      setPlayer(updatedPlayer);
      setJerseyForm({ jerseyName, number, size });

      setSuccess(
        "Jersey Information সফলভাবে জমা হয়েছে। এখন সম্পূর্ণ Registration Form Print বা PDF করতে পারবে।"
      );
    } catch (err) {
      console.error("Jersey Submission Error:", err);
      setError(
        err.message || "Jersey Information জমা দেওয়া যায়নি।"
      );
    } finally {
      setJerseyLoading(false);
    }
  };

  const printForm = () => window.print();

  return (
    <section className="min-h-screen bg-[#F4F8F3] px-4 py-8 sm:px-6 sm:py-12">
      <style>{`
        #registration-print-root {
          position: fixed;
          left: -10000px;
          top: 0;
          width: 190mm;
          background: #fff;
          color: #111;
        }

        @page {
          size: A4;
          margin: 12mm;
        }

        @media print {
          body * {
            visibility: hidden !important;
          }

          #registration-print-root,
          #registration-print-root * {
            visibility: visible !important;
          }

          #registration-print-root {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
          }

          html,
          body {
            background: #fff !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          .print-no-break {
            break-inside: avoid;
          }
        }
      `}</style>

      <div className="mx-auto max-w-4xl">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-[#E8F2DF] text-[#18583E]">
            <ClipboardList size={32} />
          </div>

          <h1 className="text-3xl font-black text-[#092D21] sm:text-4xl">
            আবেদনের অবস্থা
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-500">
            তোমার Registration ID দিয়ে আবেদন যাচাই করো অথবা হারিয়ে
            যাওয়া ID খুঁজে বের করো।
          </p>
        </div>

        <div className="overflow-hidden rounded-3xl border border-[#B9DCC5] bg-white shadow-xl shadow-green-900/5">
          <div className="bg-gradient-to-r from-[#092D21] to-[#18583E] p-6 text-white sm:p-8">
            <div className="flex items-center gap-3">
              <ShieldCheck size={30} className="text-amber-400" />

              <div>
                <h2 className="text-xl font-bold">
                  Player Information Portal
                </h2>
                <p className="mt-1 text-xs text-white/70">
                  Secure Registration Verification
                </p>
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-8">
            <div className="mb-7 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => changeTab("status")}
                className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all sm:text-base ${
                  activeTab === "status"
                    ? "border-[#18583E] bg-[#18583E] text-white shadow-lg"
                    : "border-gray-200 bg-white text-gray-600 hover:border-green-300"
                }`}
              >
                <Search size={19} />
                Status Check
              </button>

              <button
                type="button"
                onClick={() => changeTab("recover")}
                className={`flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 px-3 py-3 text-sm font-bold transition-all sm:text-base ${
                  activeTab === "recover"
                    ? "border-[#18583E] bg-[#18583E] text-white shadow-lg"
                    : "border-gray-200 bg-white text-gray-600 hover:border-green-300"
                }`}
              >
                <KeyRound size={19} />
                Recover ID
              </button>
            </div>

            {error && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-6 text-red-700">
                <AlertCircle size={20} className="mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {success && (
              <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-700">
                <CheckCircle2 size={20} className="mt-0.5 shrink-0" />
                <span>{success}</span>
              </div>
            )}

            {activeTab === "status" && !player && (
              <form onSubmit={checkStatus} className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-[#092D21]">
                    আবেদনের অবস্থা যাচাই করো
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">
                    তোমার Registration ID এবং Registration-এর সময়
                    দেওয়া মোবাইল নম্বর দাও।
                  </p>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#092D21]">
                      Registration ID *
                    </label>
                    <div className="relative">
                      <ClipboardList
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        required
                        value={statusForm.id}
                        onChange={(e) =>
                          setStatusForm((old) => ({
                            ...old,
                            id: e.target.value,
                          }))
                        }
                        placeholder="TOURNAMENT-001"
                        className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-4 text-sm outline-none focus:border-[#18583E] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#092D21]">
                      মোবাইল নম্বর *
                    </label>
                    <div className="relative">
                      <Phone
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        required
                        type="tel"
                        inputMode="numeric"
                        maxLength={11}
                        value={statusForm.phone}
                        onChange={(e) =>
                          setStatusForm((old) => ({
                            ...old,
                            phone: normalizePhone(e.target.value),
                          }))
                        }
                        placeholder="01XXXXXXXXX"
                        className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-4 text-sm outline-none focus:border-[#18583E] focus:bg-white"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21] disabled:opacity-60"
                >
                  {loading ? (
                    <RefreshCw size={20} className="animate-spin" />
                  ) : (
                    <Search size={20} />
                  )}

                  {loading
                    ? "তথ্য যাচাই করা হচ্ছে..."
                    : "আবেদনের অবস্থা যাচাই করো"}

                  {!loading && <ArrowRight size={19} />}
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => changeTab("recover")}
                    className="text-sm font-bold text-[#18583E] underline underline-offset-4"
                  >
                    Registration ID ভুলে গেছো?
                  </button>
                </div>
              </form>
            )}

            {activeTab === "recover" && !recoveredId && (
              <form onSubmit={recoverId} className="space-y-6">
                <div>
                  <h3 className="text-xl font-bold text-[#092D21]">
                    Registration ID Recovery
                  </h3>
                  <p className="mt-2 text-sm leading-7 text-gray-500">
                    Registration-এর সময় দেওয়া নাম, জন্মতারিখ ও মোবাইল
                    নম্বর দিয়ে হারানো ID খুঁজে বের করো।
                  </p>
                </div>

                <div className="space-y-5">
                  <div>
                    <label className="mb-2 block text-sm font-bold text-[#092D21]">
                      খেলোয়াড়ের পূর্ণ নাম *
                    </label>
                    <div className="relative">
                      <User
                        size={19}
                        className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        required
                        value={recoveryForm.name}
                        onChange={(e) =>
                          setRecoveryForm((old) => ({
                            ...old,
                            name: e.target.value,
                          }))
                        }
                        placeholder="Registration-এর সময় দেওয়া নাম"
                        className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-4 text-sm outline-none focus:border-[#18583E] focus:bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#092D21]">
                        জন্মতারিখ *
                      </label>
                      <div className="relative">
                        <CalendarDays
                          size={19}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          required
                          type="date"
                          value={recoveryForm.dob}
                          onChange={(e) =>
                            setRecoveryForm((old) => ({
                              ...old,
                              dob: e.target.value,
                            }))
                          }
                          className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-3 text-sm focus:border-[#18583E] focus:bg-white"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-bold text-[#092D21]">
                        মোবাইল নম্বর *
                      </label>
                      <div className="relative">
                        <Phone
                          size={19}
                          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                        />
                        <input
                          required
                          type="tel"
                          inputMode="numeric"
                          maxLength={11}
                          value={recoveryForm.phone}
                          onChange={(e) =>
                            setRecoveryForm((old) => ({
                              ...old,
                              phone: normalizePhone(e.target.value),
                            }))
                          }
                          placeholder="01XXXXXXXXX"
                          className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 py-4 pl-12 pr-3 text-sm focus:border-[#18583E] focus:bg-white"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21] disabled:opacity-60"
                >
                  {loading ? (
                    <RefreshCw size={20} className="animate-spin" />
                  ) : (
                    <KeyRound size={20} />
                  )}

                  {loading
                    ? "তথ্য যাচাই করা হচ্ছে..."
                    : "আমার Registration ID খুঁজে দাও"}

                  {!loading && <ArrowRight size={19} />}
                </button>
              </form>
            )}

            {recoveredId && (
              <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center sm:p-8">
                <CheckCircle2
                  size={52}
                  className="mx-auto mb-4 text-green-600"
                />

                <h3 className="text-xl font-bold text-[#092D21]">
                  Registration ID পাওয়া গেছে!
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  তোমার পুরোনো Registration ID নিচে দেওয়া হলো।
                </p>

                <div className="my-6 rounded-xl border-2 border-dashed border-green-300 bg-white p-5">
                  <p className="mb-3 text-xs font-semibold text-gray-500">
                    YOUR REGISTRATION ID
                  </p>
                  <h2 className="break-all text-2xl font-black tracking-wider text-[#18583E]">
                    {recoveredId}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => copyId(recoveredId)}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white"
                >
                  <Copy size={19} />
                  Registration ID কপি করো
                </button>

                <button
                  type="button"
                  onClick={useRecoveredId}
                  className="mt-4 text-sm font-bold text-[#18583E] underline underline-offset-4"
                >
                  এখন আবেদনের অবস্থা দেখো
                </button>
              </div>
            )}

            {player && (
              <div className="space-y-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-xl font-bold text-[#092D21]">
                    Player Information
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setPlayer(null);
                      clearMessages();
                    }}
                    className="text-sm font-semibold text-[#18583E]"
                  >
                    আবার যাচাই করো
                  </button>
                </div>

                {currentStatus && (
                  <div
                    className={`flex items-start gap-4 rounded-2xl border p-5 ${currentStatus.background} ${currentStatus.border}`}
                  >
                    <currentStatus.icon
                      size={30}
                      className={currentStatus.color}
                    />

                    <div>
                      <h4 className={`font-bold ${currentStatus.color}`}>
                        {currentStatus.label}
                      </h4>

                      <p className="mt-1 text-sm text-gray-600">
                        {currentStatus.description}
                      </p>

                      {String(player.status).toUpperCase() === "REJECTED" &&
                        player.rejectionReason && (
                          <p className="mt-2 text-sm text-red-700">
                            কারণ: {player.rejectionReason}
                          </p>
                        )}
                    </div>
                  </div>
                )}

                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                  <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
                    {player.photo && (
                      <img
                        src={player.photo}
                        alt="Player"
                        className="h-28 w-28 rounded-2xl border-4 border-green-100 object-cover shadow-md"
                      />
                    )}

                    <div className="text-center sm:text-left">
                      <p className="text-xs text-gray-400">PLAYER NAME</p>

                      <h3 className="mt-1 text-xl font-black text-[#092D21]">
                        {player.name}
                      </h3>

                      <p className="mt-2 break-all text-sm text-gray-500">
                        Registration ID: {player.id}
                      </p>

                      <p className="mt-1 text-sm text-gray-500">
                        {player.phone}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid grid-cols-2 gap-4 border-t border-gray-100 pt-5">
                    <Detail label="Category" value={player.category} />
                    <Detail label="Playing Role" value={player.role} />
                    <Detail label="Date of Birth" value={player.dob} />
                    <Detail label="Father's Name" value={player.father} />
                    <Detail label="Address" value={player.address} />
                    <Detail
                      label="Application Date"
                      value={
                        player.createdAt
                          ? new Date(player.createdAt).toLocaleDateString(
                              "en-GB"
                            )
                          : "—"
                      }
                    />
                  </div>
                </div>

                {String(player.status).toUpperCase() === "CONFIRMED" &&
                  !jerseyDone &&
                  !showJerseyPage && (
                    <div className="rounded-2xl border border-green-200 bg-[#F5FAF3] p-6 text-center">
                      <Shirt
                        size={34}
                        className="mx-auto mb-3 text-[#18583E]"
                      />

                      <h4 className="text-lg font-bold text-[#092D21]">
                        পরবর্তী ধাপ: Jersey Information
                      </h4>

                      <p className="mt-2 text-sm leading-6 text-gray-500">
                        তোমার Registration অনুমোদিত হয়েছে। এখন Jersey Name,
                        Number ও Size জমা দাও।
                      </p>

                      <button
                        type="button"
                        onClick={() => {
                          clearMessages();
                          setShowJerseyPage(true);
                        }}
                        className="mt-5 flex w-full items-center justify-center gap-3 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21]"
                      >
                        Jersey Form পূরণ করো
                        <ArrowRight size={18} />
                      </button>
                    </div>
                  )}

                {String(player.status).toUpperCase() === "CONFIRMED" &&
                  !jerseyDone &&
                  showJerseyPage && (
                    <div className="space-y-5 rounded-2xl border border-green-200 bg-[#F5FAF3] p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <Shirt
                            size={25}
                            className="text-[#18583E]"
                          />
                          <div>
                            <h4 className="font-bold text-[#092D21]">
                              Complete Jersey Information
                            </h4>
                            <p className="mt-1 text-xs text-gray-500">
                              Registration-এর আগের তথ্য ঠিক আছে কিনা দেখে
                              Jersey তথ্য দাও।
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => setShowJerseyPage(false)}
                          className="shrink-0 text-sm font-semibold text-[#18583E]"
                        >
                          Back
                        </button>
                      </div>

                      <div className="rounded-xl border border-green-100 bg-white p-4">
                        <p className="text-xs text-gray-400">PLAYER</p>

                        <p className="mt-1 font-bold text-[#092D21]">
                          {player.name}
                        </p>

                        <p className="mt-1 text-sm text-gray-500">
                          {player.id} · {player.category || "—"} ·{" "}
                          {player.role || "—"}
                        </p>
                      </div>

                      <form onSubmit={submitJersey} className="space-y-5">
                        <div>
                          <label className="mb-2 block text-sm font-bold text-[#092D21]">
                            Jersey Name *
                          </label>

                          <input
                            required
                            maxLength={25}
                            value={jerseyForm.jerseyName}
                            onChange={(e) =>
                              setJerseyForm((old) => ({
                                ...old,
                                jerseyName: e.target.value,
                              }))
                            }
                            placeholder="যে নাম Jersey-তে থাকবে"
                            className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#18583E]"
                          />
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2">
                          <div>
                            <label className="mb-2 block text-sm font-bold text-[#092D21]">
                              Jersey Number *
                            </label>

                            <input
                              required
                              inputMode="numeric"
                              maxLength={3}
                              value={jerseyForm.number}
                              onChange={(e) =>
                                setJerseyForm((old) => ({
                                  ...old,
                                  number: toEnglishDigits(e.target.value)
                                    .replace(/\D/g, "")
                                    .slice(0, 3),
                                }))
                              }
                              placeholder="যেমন 10"
                              className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#18583E]"
                            />
                          </div>

                          <div>
                            <label className="mb-2 block text-sm font-bold text-[#092D21]">
                              Jersey Size *
                            </label>

                            <select
                              required
                              value={jerseyForm.size}
                              onChange={(e) =>
                                setJerseyForm((old) => ({
                                  ...old,
                                  size: e.target.value,
                                }))
                              }
                              className="w-full rounded-xl border-2 border-gray-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-[#18583E]"
                            >
                              <option value="">Size নির্বাচন করো</option>
                              {jerseySizes.map((size) => (
                                <option key={size} value={size}>
                                  {size}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <button
                          type="submit"
                          disabled={jerseyLoading}
                          className="flex w-full items-center justify-center gap-3 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21] disabled:opacity-60"
                        >
                          {jerseyLoading ? (
                            <RefreshCw
                              size={20}
                              className="animate-spin"
                            />
                          ) : (
                            <Shirt size={20} />
                          )}

                          {jerseyLoading
                            ? "তথ্য জমা হচ্ছে..."
                            : "Submit Jersey Information"}

                          <ArrowRight size={18} />
                        </button>
                      </form>
                    </div>
                  )}

                {String(player.status).toUpperCase() === "CONFIRMED" &&
                  jerseyDone && (
                    <div className="space-y-4 rounded-2xl border border-green-200 bg-[#F5FAF3] p-5">
                      <div className="flex items-center gap-3">
                        <CheckCircle2
                          className="text-green-700"
                          size={24}
                        />

                        <div>
                          <h4 className="font-bold text-[#092D21]">
                            Jersey Information Submitted
                          </h4>
                          <p className="text-xs text-gray-500">
                            তোমার Jersey তথ্য সংরক্ষণ করা হয়েছে।
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-3">
                        <Detail
                          label="Jersey Name"
                          value={player.jerseyName}
                        />
                        <Detail
                          label="Jersey Number"
                          value={player.jerseyNumber}
                        />
                        <Detail
                          label="Jersey Size"
                          value={player.jerseySize}
                        />
                      </div>

                      <div className="grid gap-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={printForm}
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#18583E] px-4 py-3.5 font-bold text-white hover:bg-[#092D21]"
                        >
                          <FileDown size={19} />
                          Download PDF
                        </button>

                        <button
                          type="button"
                          onClick={printForm}
                          className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#18583E] bg-white px-4 py-3.5 font-bold text-[#18583E] hover:bg-green-50"
                        >
                          <Printer size={19} />
                          Print A4
                        </button>
                      </div>

                      <p className="text-center text-xs text-gray-500">
                        Download PDF চাপলে Print window খুলবে। Destination
                        থেকে “Save as PDF” নির্বাচন করো।
                      </p>
                    </div>
                  )}

                {String(player.status).toUpperCase() !== "CONFIRMED" && (
                  <div className="rounded-2xl border border-green-200 bg-[#F5FAF3] p-5">
                    <div className="mb-3 flex items-center gap-3">
                      <Shirt
                        size={24}
                        className="text-[#18583E]"
                      />
                      <h4 className="font-bold text-[#092D21]">
                        Jersey Information
                      </h4>
                    </div>

                    <p className="text-sm leading-7 text-gray-500">
                      Admin তোমার আবেদন অনুমোদন করলে Jersey Information
                      জমা দেওয়ার Form এখানে দেখাবে।
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-7 text-center">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-6 py-3 text-sm font-bold text-[#18583E] transition hover:bg-green-50"
          >
            <ArrowLeft size={18} />
            হোমে ফিরে যাও
          </button>
        </div>

        <div className="mt-7 flex items-start justify-center gap-2 text-center text-xs leading-6 text-gray-400">
          <ShieldCheck
            size={17}
            className="mt-1 shrink-0 text-[#18583E]"
          />
          তোমার Registration Information নিরাপদে যাচাই করা হবে।
        </div>
      </div>

      {/* A4 registration form: shown only in browser print dialog */}
      {player && jerseyDone && (
        <div id="registration-print-root">
          {/* Updated PPL Season-12 print header */}
          <div
            style={{
              borderBottom: "3px solid #18583E",
              paddingBottom: "10px",
              marginBottom: "18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "12px",
            }}
          >
            <div>
              <h1
                style={{
                  margin: 0,
                  fontSize: "23px",
                  fontWeight: 800,
                }}
              >
                <span style={{ color: "#D62828" }}>
                  PPL SEASON-12{" "}
                </span>
                <span style={{ color: "#092D21" }}>
                  REGISTRATION
                </span>
              </h1>

              <p
                style={{
                  margin: "5px 0 0",
                  color: "#555",
                  fontSize: "12px",
                }}
              >
                Player Registration & Jersey Information
              </p>
            </div>

            <div
              style={{
                color: "#18583E",
                fontWeight: 700,
                fontSize: "13px",
                textAlign: "right",
                flexShrink: 0,
              }}
            >
              OFFICIAL PLAYER FORM
            </div>
          </div>

          <div
            className="print-no-break"
            style={{
              display: "flex",
              gap: "18px",
              border: "1px solid #bbb",
              padding: "14px",
              borderRadius: "8px",
              marginBottom: "14px",
            }}
          >
            {player.photo && (
              <img
                src={player.photo}
                alt="Player"
                style={{
                  width: "105px",
                  height: "115px",
                  objectFit: "cover",
                  border: "1px solid #aaa",
                  borderRadius: "5px",
                }}
              />
            )}

            <div style={{ flex: 1 }}>
              <p
                style={{
                  margin: "0 0 7px",
                  fontSize: "11px",
                  color: "#666",
                }}
              >
                REGISTRATION ID
              </p>

              <h3
                style={{
                  margin: "0 0 12px",
                  fontSize: "18px",
                  color: "#092D21",
                }}
              >
                {player.id}
              </h3>

              <p
                style={{
                  margin: "0 0 5px",
                  fontSize: "11px",
                  color: "#666",
                }}
              >
                PLAYER NAME
              </p>

              <strong style={{ fontSize: "17px" }}>
                {player.name}
              </strong>

              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: "12px",
                }}
              >
                Mobile: {player.phone || "—"}
              </p>
            </div>
          </div>

          <h3
            style={{
              background: "#eaf3ed",
              padding: "8px 10px",
              color: "#18583E",
              fontSize: "13px",
              margin: "0 0 8px",
            }}
          >
            PLAYER DETAILS
          </h3>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "12px",
              marginBottom: "16px",
            }}
          >
            <tbody>
              {[
                ["Father's Name", player.father],
                ["Date of Birth", player.dob],
                ["Category", player.category],
                ["Playing Role", player.role],
                ["Address", player.address],
              ].map(([label, value]) => (
                <tr key={label}>
                  <td
                    style={{
                      width: "34%",
                      border: "1px solid #ccc",
                      padding: "9px",
                      fontWeight: 700,
                    }}
                  >
                    {label}
                  </td>

                  <td
                    style={{
                      border: "1px solid #ccc",
                      padding: "9px",
                    }}
                  >
                    {value || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3
            style={{
              background: "#eaf3ed",
              padding: "8px 10px",
              color: "#18583E",
              fontSize: "13px",
              margin: "0 0 8px",
            }}
          >
            JERSEY INFORMATION
          </h3>

          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              fontSize: "12px",
              marginBottom: "22px",
            }}
          >
            <tbody>
              <tr>
                <td
                  style={{
                    border: "1px solid #ccc",
                    padding: "11px",
                    width: "34%",
                    fontWeight: 700,
                  }}
                >
                  Jersey Name
                </td>
                <td
                  style={{
                    border: "1px solid #ccc",
                    padding: "11px",
                  }}
                >
                  {player.jerseyName}
                </td>
              </tr>

              <tr>
                <td
                  style={{
                    border: "1px solid #ccc",
                    padding: "11px",
                    fontWeight: 700,
                  }}
                >
                  Jersey Number
                </td>
                <td
                  style={{
                    border: "1px solid #ccc",
                    padding: "11px",
                  }}
                >
                  {player.jerseyNumber}
                </td>
              </tr>

              <tr>
                <td
                  style={{
                    border: "1px solid #ccc",
                    padding: "11px",
                    fontWeight: 700,
                  }}
                >
                  Jersey Size
                </td>
                <td
                  style={{
                    border: "1px solid #ccc",
                    padding: "11px",
                  }}
                >
                  {player.jerseySize}
                </td>
              </tr>
            </tbody>
          </table>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginTop: "45px",
              fontSize: "11px",
            }}
          >
            <div
              style={{
                width: "42%",
                borderTop: "1px solid #333",
                paddingTop: "7px",
                textAlign: "center",
              }}
            >
              Player Signature
            </div>

            <div
              style={{
                width: "42%",
                borderTop: "1px solid #333",
                paddingTop: "7px",
                textAlign: "center",
              }}
            >
              Tournament Authority
            </div>
          </div>

          <p
            style={{
              marginTop: "25px",
              borderTop: "1px solid #ddd",
              paddingTop: "8px",
              textAlign: "center",
              color: "#777",
              fontSize: "9px",
            }}
          >
            Generated from Tournament Registration System
          </p>
        </div>
      )}
    </section>
  );
}
