
import React, { useState } from "react";
import {
    ArrowLeft,
    Camera,
    Trophy,
    UserRound,
    Phone,
    Mail,
    Handshake,
    CheckCircle2,
    LoaderCircle,
} from "lucide-react";

export default function OwnerRegistrationForm({ onBack }) {

    const [form, setForm] = useState({
        teamName: "",
        ownerName: "",
        phone: "",
        contact: "",
        sponsor: "",
        notes: "",
    });

    const [photo, setPhoto] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState(false);
    const [successId, setSuccessId] = useState("");

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const handlePhoto = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setError("সঠিক ছবি নির্বাচন করো।");
            return;
        }

        if (file.size > 8 * 1024 * 1024) {
            setError("ছবির সাইজ ৮ MB-এর মধ্যে হতে হবে।");
            return;
        }

        const reader = new FileReader();

        reader.onload = () => {
            const img = new Image();

            img.onload = () => {
                const maxSize = 640;

                const scale = Math.min(
                    maxSize / img.width,
                    maxSize / img.height,
                    1
                );

                const canvas = document.createElement("canvas");

                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);

                const ctx = canvas.getContext("2d");

                ctx.drawImage(
                    img,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                let compressed = canvas.toDataURL("image/jpeg", 0.82);

                if (compressed.length > 1150000) {
                    compressed = canvas.toDataURL("image/jpeg", 0.60);
                }

                if (compressed.length > 1200000) {
                    setError("ছবিটি আরও ছোট করে আপলোড করো।");
                    return;
                }

                setPhoto(compressed);
                setError("");
            };

            img.onerror = () => setError("ছবি খোলা যাচ্ছে না।");

            img.src = reader.result;
        };

        reader.onerror = () => setError("ছবি পড়া যায়নি।");

        reader.readAsDataURL(file);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");

        const phone = form.phone
            .replace(/[০-৯]/g, (d) =>
                String("০১২৩৪৫৬৭৮৯".indexOf(d))
            )
            .replace(/\D/g, "");

        if (
            !form.teamName.trim() ||
            !form.ownerName.trim()
        ) {
            setError("টিমের নাম ও মালিকের নাম দিতে হবে।");
            return;
        }

        if (!/^01[3-9]\d{8}$/.test(phone)) {
            setError("সঠিক মোবাইল নম্বর দিতে হবে।");
            return;
        }

        if (!photo) {
            setError("মালিকের ছবি আপলোড করো।");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch("/api/owner-register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    teamName: form.teamName.trim(),
                    ownerName: form.ownerName.trim(),
                    phone,
                    contact: form.contact.trim(),
                    sponsor: form.sponsor.trim(),
                    notes: form.notes.trim(),
                    photo,
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "আবেদন জমা দেওয়া যায়নি।"
                );
            }

            setSuccessId(data.id || data.owner?.id || "");
            setSuccess(true);

        } catch (err) {
            setError(
                err.message || "সার্ভারের সঙ্গে যোগাযোগ করা যায়নি।"
            );
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <section className="min-h-screen px-4 py-16">
                <div className="mx-auto max-w-xl rounded-3xl bg-white p-8 text-center shadow-xl">
                    <CheckCircle2
                        size={65}
                        className="mx-auto text-green-600"
                    />

                    <h2 className="mt-5 text-2xl font-black text-[#092D21]">
                        আবেদন সফলভাবে জমা হয়েছে!
                    </h2>

                    <p className="mt-3 text-gray-500">
                        তোমার টিম মালিকের নিবন্ধন আবেদন
                        অ্যাডমিন যাচাই করবেন।
                    </p>

                    {successId && (
                        <div className="mt-4 rounded-xl bg-green-50 p-4">
                            <p className="text-sm text-gray-600">
                                তোমার Registration ID
                            </p>

                            <p className="mt-1 text-xl font-black text-green-800">
                                {successId}
                            </p>
                        </div>
                    )}

                    <button
                        onClick={onBack}
                        className="mt-7 rounded-xl bg-[#18583E] px-8 py-3 font-bold text-white"
                    >
                        হোমে ফিরে যাও
                    </button>
                </div>
            </section>
        );
    }

    const inputClass =
        "w-full rounded-xl border border-gray-300 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-[#18583E] focus:ring-2 focus:ring-green-100";

    return (
        <section className="relative min-h-screen overflow-hidden bg-[#092D21]">

            {/* Cricket Background */}

            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{
                    backgroundImage: "url('/hero/stadium-1.jfif')",
                }}
            />

            <div className="absolute inset-0 bg-[#061D17]/80" />

            <div className="relative mx-auto max-w-5xl px-4 py-10 sm:px-6">

                {/* Header Banner */}

                <div className="mb-7 rounded-2xl border border-white/20 bg-[#103D35]/90 px-5 py-9 text-center text-white shadow-2xl sm:py-12">

                    <Trophy
                        size={45}
                        className="mx-auto mb-4 text-amber-400"
                    />

                    <p className="text-sm font-bold tracking-[0.2em] text-amber-300">
                        PPL SEASON - 12
                    </p>

                    <h1 className="mt-3 text-3xl font-black sm:text-5xl">
                        টিম মালিক নিবন্ধন ফর্ম
                    </h1>

                    <p className="mt-3 text-sm text-white/75 sm:text-base">
                        TEAM OWNER REGISTRATION FORM
                    </p>

                </div>

                {/* Main Form */}

                <form
                    onSubmit={handleSubmit}
                    className="overflow-hidden rounded-2xl border border-white/30 bg-white shadow-2xl"
                >

                    {/* Section Title */}

                    <div className="bg-[#E9F0F0] px-5 py-4 sm:px-8">
                        <h2 className="text-lg font-black text-[#092D21] sm:text-xl">
                            <UserRound className="mr-2 inline text-[#18583E]" />
                            টিম ও মালিকের তথ্য
                        </h2>
                    </div>

                    <div className="grid gap-6 p-5 sm:grid-cols-[1fr_150px] sm:p-8">

                        <div className="space-y-5">

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    টিমের নাম *
                                </label>
                                <input
                                    name="teamName"
                                    value={form.teamName}
                                    onChange={handleChange}
                                    placeholder="তোমার টিমের নাম লিখো"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    মালিকের পূর্ণ নাম *
                                </label>
                                <input
                                    name="ownerName"
                                    value={form.ownerName}
                                    onChange={handleChange}
                                    placeholder="মালিকের নাম"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    মোবাইল নম্বর *
                                </label>
                                <input
                                    name="phone"
                                    type="tel"
                                    value={form.phone}
                                    onChange={handleChange}
                                    placeholder="01XXXXXXXXX"
                                    className={inputClass}
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    ইমেইল / ফেসবুক আইডি
                                </label>
                                <input
                                    name="contact"
                                    value={form.contact}
                                    onChange={handleChange}
                                    placeholder="ইমেইল অথবা ফেসবুক আইডি"
                                    className={inputClass}
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    টিম স্পন্সর (ঐচ্ছিক)
                                </label>
                                <input
                                    name="sponsor"
                                    value={form.sponsor}
                                    onChange={handleChange}
                                    placeholder="স্পন্সরের নাম"
                                    className={inputClass}
                                />
                            </div>

                        </div>

                        {/* Owner Photo */}

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                মালিকের ছবি
                            </label>

                            <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-gray-300 bg-gray-50 p-3 transition hover:border-green-600">

                                {photo ? (
                                    <img
                                        src={photo}
                                        alt="মালিকের ছবি"
                                        className="h-36 w-full rounded-lg object-cover"
                                    />
                                ) : (
                                    <>
                                        <Camera size={35} className="text-gray-400" />
                                        <span className="mt-3 text-xs text-gray-500">
                                            ছবি আপলোড করো
                                        </span>
                                    </>
                                )}

                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhoto}
                                    className="hidden"
                                />

                            </label>
                        </div>

                    </div>

                    {/* Registration Details */}

                    <div className="bg-[#E9F0F0] px-5 py-4 sm:px-8">
                        <h2 className="text-lg font-black text-[#092D21]">
                            <Handshake className="mr-2 inline text-[#18583E]" />
                            নিবন্ধন ও অঙ্গীকার
                        </h2>
                    </div>

                    <div className="p-5 sm:p-8">

                        <label className="mb-2 block text-sm font-semibold">
                            টিমের উদ্দেশ্য / মন্তব্য / স্লোগান
                        </label>

                        <textarea
                            name="notes"
                            value={form.notes}
                            onChange={handleChange}
                            rows={4}
                            placeholder="তোমার টিম সম্পর্কে কিছু লিখো..."
                            className={inputClass + " resize-y"}
                        />

                        {/* Payment Notice */}

                        <div className="mt-6 rounded-xl border border-amber-300 bg-amber-50 p-5">

                            <h3 className="font-bold text-amber-900">
                                নিবন্ধন ফি সংক্রান্ত নির্দেশনা
                            </h3>

                            <p className="mt-2 text-sm leading-7 text-amber-800">
                                আবেদন জমা দেওয়ার পর অ্যাডমিন
                                নিবন্ধন ফি যাচাই করবেন। পেমেন্টের
                                অবস্থা অ্যাডমিন প্যানেলে আপডেট হবে।
                            </p>

                        </div>

                        {/* Error */}

                        {error && (
                            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                                {error}
                            </div>
                        )}

                        {/* Submit */}

                        <button
                            type="submit"
                            disabled={loading}
                            className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#18583E] px-5 py-4 font-bold text-white shadow-lg transition hover:bg-[#092D21] disabled:cursor-not-allowed disabled:opacity-60"
                        >

                            {loading ? (
                                <>
                                    <LoaderCircle className="animate-spin" size={20} />
                                    আবেদন জমা হচ্ছে...
                                </>
                            ) : (
                                <>
                                    আবেদন জমা দাও
                                    <CheckCircle2 size={19} />
                                </>
                            )}

                        </button>

                        <button
                            type="button"
                            onClick={onBack}
                            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-gray-300 px-5 py-3 font-semibold text-gray-600 hover:bg-gray-50"
                        >
                            <ArrowLeft size={18} />
                            ফিরে যাও
                        </button>

                    </div>

                </form>

                <p className="mt-6 text-center text-xs text-white/60">
                    PPL Season - 12 | Team Owner Registration
                </p>

            </div>
        </section>
    );
}
