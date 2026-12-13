import React, { useState, useEffect } from "react";

import { createRoot } from "react-dom/client";

import {
  Trophy,
  ShieldCheck,
  UserRound,
  CheckCircle2,
  Clock,
  ArrowRight,
  Camera,
  Search,
  Shirt,
  Lock,
  LogOut,
} from "lucide-react";

import "./style.css";

const API = "/api";

const initial = {
  name: "",

  dob: "",

  category: "Senior",

  role: "Batsman",

  father: "",

  address: "",

  phone: "",

  photo: "",
};

const categoryBN = {
  Junior: "জুনিয়র",

  Senior: "সিনিয়র",

  Open: "ওপেন",
};

const roleBN = {
  Batsman: "ব্যাটসম্যান",

  Bowler: "বোলার",

  "All-rounder": "অলরাউন্ডার",

  Wicketkeeper: "উইকেটকিপার",
};

function ApplicationPreview({ player, onBack }) {
  if (!player) return null;

  const confirmed = player.status === "CONFIRMED";

  const printApplication = () => {
    window.print();
  };

  return (
    <main className="container application-page">
      <div className="application-actions">
        <button type="button" onClick={onBack}>
          ← ফিরে যাও
        </button>

        <button type="button" className="primary" onClick={printApplication}>
          প্রিন্ট করুন
        </button>

        <button type="button" className="primary" onClick={printApplication}>
          PDF সংরক্ষণ করুন
        </button>
      </div>

      <article className="application-paper" id="print-application">
        <div className="application-header">
          <h1>HPL SEASON 2</h1>

          <h2>খেলোয়াড় নিবন্ধন আবেদনপত্র</h2>

          <p>ক্রিকেট টুর্নামেন্ট ২০২৬</p>
        </div>

        <div className="application-id">
          <strong>রেজিস্ট্রেশন আইডি:</strong> {player.id || "—"}
        </div>

        <div className="application-body">
          <div className="application-details">
            <div>
              <strong>খেলোয়াড়ের নাম:</strong>

              <span>{player.name || "—"}</span>
            </div>

            <div>
              <strong>পিতার নাম:</strong>

              <span>{player.father || "—"}</span>
            </div>

            <div>
              <strong>জন্মতারিখ:</strong>

              <span>{player.dob || "—"}</span>
            </div>

            <div>
              <strong>বিভাগ:</strong>

              <span>
                {categoryBN[player.category] || player.category || "—"}
              </span>
            </div>

            <div>
              <strong>খেলার ভূমিকা:</strong>

              <span>{roleBN[player.role] || player.role || "—"}</span>
            </div>

            <div>
              <strong>মোবাইল নম্বর:</strong>

              <span>{player.phone || "—"}</span>
            </div>

            <div>
              <strong>ঠিকানা:</strong>

              <span>{player.address || "—"}</span>
            </div>
          </div>

          <div className="application-photo">
            {player.photo ? (
              <img src={player.photo} alt="খেলোয়াড়ের ছবি" />
            ) : (
              <span>ছবি পাওয়া যায়নি</span>
            )}

            <small>খেলোয়াড়ের ছবি</small>
          </div>
        </div>

        <section className="application-payment">
          <h3>আবেদনের অবস্থা</h3>

          <p>
            {confirmed ? "পেমেন্ট নিশ্চিত হয়েছে" : "পেমেন্ট যাচাইয়ের অপেক্ষায়"}
          </p>

          {confirmed && (
            <>
              <p>
                <strong>জার্সি নম্বর:</strong>{" "}
                {player.jerseyNumber || "এখনো জমা দেওয়া হয়নি"}
              </p>

              <p>
                <strong>জার্সির সাইজ:</strong>{" "}
                {player.jerseySize || "এখনো জমা দেওয়া হয়নি"}
              </p>
            </>
          )}
        </section>

        <div className="application-footer">
          <p>এটি HPL Season 2-এর অনলাইন নিবন্ধন আবেদনপত্র।</p>

          <p>পেমেন্ট যাচাই ও অনুমোদন অ্যাডমিন কর্তৃক সম্পন্ন হবে।</p>
        </div>
      </article>
    </main>
  );
}

function App() {
  const [page, setPage] = useState("home"),
    [form, setForm] = useState(initial),
    [loading, setLoading] = useState(false),
    [result, setResult] = useState(null),
    [lookup, setLookup] = useState(""),
    [lookupPhone, setLookupPhone] = useState(""),
    [record, setRecord] = useState(null),
    [password, setPassword] = useState(""),
    [admin, setAdmin] = useState(false),
    [rows, setRows] = useState([]),
    [jersey, setJersey] = useState({ number: "", size: "M" }),
    [notice, setNotice] = useState(""),
    [cropSrc, setCropSrc] = useState(""),
    [cropZoom, setCropZoom] = useState(1),
    [cropX, setCropX] = useState(50),
    [cropY, setCropY] = useState(50);

  const show = (v) => {
    setNotice(v);

    setTimeout(() => setNotice(""), 5000);
  };

  async function request(path, opts = {}) {
    const needsAdmin = path === "/admin" || path === "/approve";
    const r = await fetch(API + path, {
      ...opts,
      headers: {
        "Content-Type": "application/json",
        ...(needsAdmin && password ? { "x-admin-password": password } : {}),
        ...(opts.headers || {}),
      },
    });
    let d;
    try {
      d = await r.json();
    } catch {
      throw Error("সার্ভার সঠিক উত্তর দেয়নি। Netlify API চালু আছে কি না দেখো।");
    }
    if (!r.ok) throw Error(d.error || "Request failed");
    return d;
  }

  async function submit(e) {
    e.preventDefault();

    setLoading(true);

    try {
      const d = await request("/register", {
        method: "POST",

        body: JSON.stringify(form),
      });

      setResult(d);
      setLookup(d.id);
      setLookupPhone(form.phone);
      setPage("preview");
    } catch (e) {
      show(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function search() {
    try {
      if (!lookup.trim() || !lookupPhone.trim()) {
        show("রেজিস্ট্রেশন আইডি ও নিবন্ধিত মোবাইল নম্বর দাও");
        return;
      }
      const d = await request(
        "/status?id=" +
          encodeURIComponent(lookup.trim()) +
          "&phone=" +
          encodeURIComponent(lookupPhone.trim()),
      );
      setRecord(d);
      setJersey({ number: d.jerseyNumber ?? "", size: d.jerseySize || "M" });
    } catch (e) {
      setRecord(null);
      show(e.message);
    }
  }

  async function saveJersey(e) {
    e.preventDefault();

    try {
      await request("/jersey", {
        method: "POST",

        body: JSON.stringify({ id: record.id, phone: record.phone, ...jersey }),
      });

      show("জার্সির তথ্য জমা হয়েছে");

      search();
    } catch (e) {
      show(e.message);
    }
  }

  async function loadAdmin() {
    try {
      const d = await request("/admin");

      setRows(d.rows);

      setAdmin(true);
    } catch (e) {
      show(e.message);
    }
  }

  async function approve(id) {
    if (!window.confirm("নিজের অ্যাকাউন্টে টাকা পেয়েছেন নিশ্চিত?")) return;

    try {
      await request("/approve", {
        method: "POST",

        body: JSON.stringify({ id }),
      });

      await loadAdmin();

      show("পেমেন্ট নিশ্চিত হয়েছে");
    } catch (e) {
      show(e.message);
    }
  }

  async function selectPhoto(e) {
    const f = e.target.files?.[0];

    if (!f) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
      show("JPG, PNG বা WebP ছবি নির্বাচন করো");

      return;
    }

    if (f.size > 12 * 1024 * 1024) {
      show("ছবি সর্বোচ্চ ১২ এমবি হতে পারবে");

      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setCropSrc(reader.result);

      setCropZoom(1);

      setCropX(50);

      setCropY(50);
    };

    reader.readAsDataURL(f);

    e.target.value = "";
  }

  async function applyCrop() {
    try {
      const img = new Image();

      img.src = cropSrc;

      await img.decode();

      const canvas = document.createElement("canvas");

      canvas.width = 640;

      canvas.height = 640;

      const ctx = canvas.getContext("2d");

      const side = Math.min(img.width, img.height) / Number(cropZoom);

      const x = ((img.width - side) * Number(cropX)) / 100;

      const y = ((img.height - side) * Number(cropY)) / 100;

      ctx.drawImage(img, x, y, side, side, 0, 0, 640, 640);

      const data = canvas.toDataURL("image/jpeg", 0.8);

      setForm((f) => ({ ...f, photo: data }));

      setCropSrc("");

      show("ছবি সফলভাবে ক্রপ হয়েছে");
    } catch (e) {
      show("ছবিটি প্রক্রিয়া করা যায়নি। আরেকটি ছবি নির্বাচন করো।");
    }
  }

  const input = (label, key, type = "text", extra = {}) => (
    <label>
      {label}

      <input
        required
        value={form[key]}
        type={type}
        onChange={(e) => setForm({ ...form, [key]: e.target.value })}
        {...extra}
      />
    </label>
  );

  return (
    <>
      <header>
        <div className="brand">
          <div className="crest">
            <Trophy size={26} />
          </div>

          <div>
            <b>
              HPL <span>SEASON 2</span>
            </b>

            <small>ক্রিকেট টুর্নামেন্ট</small>
          </div>
        </div>

        <nav>
          <button onClick={() => setPage("home")}>হোম</button>

          <button
            onClick={() => {
              setPage("status");

              setRecord(null);
            }}
          >
            আবেদনের অবস্থা
          </button>

          <button className="navadmin" onClick={() => setPage("admin")}>
            অ্যাডমিন
          </button>
        </nav>
      </header>

      {notice && <div className="toast">{notice}</div>}

      {page === "home" && (
        <>
          <section className="hero">
            <div className="heroInner">
              <div className="eyebrow">🏏 নতুন তারকাদের ক্রিকেট আসর</div>

              <h1>
                HPL <em>SEASON 2</em>
                <br />
                খেলা হবে জমজমাট!
              </h1>

              <p>
                মাঠে নামার সময় এখনই। HPL Season 2 ক্রিকেট টুর্নামেন্টে অনলাইন
                রেজিস্ট্রেশন শুরু।
              </p>

              <div className="heroActions">
                <button className="primary" onClick={() => setPage("register")}>
                  রেজিস্ট্রেশন করো <ArrowRight size={18} />
                </button>

                <button className="outline" onClick={() => setPage("status")}>
                  আবেদন দেখো
                </button>
              </div>

              <div className="facts">
                <div>
                  <strong>02</strong>

                  <small>SEASON</small>
                </div>

                <div>
                  <strong>04</strong>

                  <small>PLAYER ROLES</small>
                </div>

                <div>
                  <strong>100%</strong>

                  <small>ONLINE REGISTRATION</small>
                </div>
              </div>
            </div>

            <div className="ball">🏏</div>
          </section>

          <section className="how">
            <div className="eyebrow dark">মাঠে নামার প্রস্তুতি</div>

            <h2>রেজিস্ট্রেশন প্রক্রিয়া</h2>

            <div className="steps">
              {[
                ["01", "অনলাইনে আবেদন", "ফর্ম পূরণ করে ছবি আপলোড করো"],

                [
                  "02",

                  "নির্ধারিত নম্বরে টাকা পাঠাও",

                  "প্রদর্শিত ব্যক্তিগত নম্বরে টাকা পাঠাও",
                ],

                [
                  "03",

                  "অ্যাডমিন যাচাই",

                  "অ্যাডমিন টাকা যাচাই করে অনুমোদন দেবেন",
                ],

                ["04", "জার্সির তথ্য", "অনুমোদনের পর জার্সি নম্বর ও সাইজ দাও"],
              ].map(([n, t, d]) => (
                <article key={n}>
                  <strong>{n}</strong>

                  <h3>{t}</h3>

                  <p>{d}</p>
                </article>
              ))}
            </div>
          </section>
        </>
      )}

      {page === "register" && (
        <main className="container">
          <div className="eyebrow dark">টুর্নামেন্টে অংশ নাও</div>

          <h2>খেলোয়াড় নিবন্ধন</h2>

          <p className="muted">
            ফর্মটি বাংলায়। নাম, পিতার নাম ও ঠিকানা বাংলা অথবা ইংরেজি—যেকোনো
            ভাষায় লিখতে পারো।
          </p>

          <form className="panel" onSubmit={submit}>
            <div className="formgrid">
              {input("খেলোয়াড়ের পূর্ণ নাম *", "name", "text", {
                placeholder: "যেমন: মোহাম্মদ রাহিম / Mohammad Rahim",
              })}

              {input("জন্মতারিখ *", "dob", "date")}

              <label>
                বয়সভিত্তিক বিভাগ
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  <option value="Junior">জুনিয়র</option>

                  <option value="Senior">সিনিয়র</option>

                  <option value="Open">ওপেন</option>
                </select>
              </label>

              <label>
                খেলার ভূমিকা
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {["Batsman", "Bowler", "All-rounder", "Wicketkeeper"].map(
                    (x) => (
                      <option key={x} value={x}>
                        {
                          {
                            Batsman: "ব্যাটসম্যান",

                            Bowler: "বোলার",

                            "All-rounder": "অলরাউন্ডার",

                            Wicketkeeper: "উইকেটকিপার",
                          }[x]
                        }
                      </option>
                    ),
                  )}
                </select>
              </label>

              {input("পিতার নাম *", "father", "text", {
                placeholder: "বাংলা অথবা English",
              })}

              {input("মোবাইল নম্বর *", "phone", "tel", {
                pattern: "01[3-9][0-9]{8}",

                placeholder: "01XXXXXXXXX",
              })}
            </div>

            {input("সম্পূর্ণ ঠিকানা *", "address", "text", {
              placeholder: "বাংলা অথবা English",
            })}

            <label className="upload">
              <Camera size={22} /> খেলোয়াড়ের ছবি *{" "}
              <small>
                JPG, PNG বা WebP • যেকোনো দৈর্ঘ্য-প্রস্থের ছবি • সর্বোচ্চ ১২
                এমবি • ছবি বেছে নিয়ে ক্রপ করো
              </small>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                required={!form.photo}
                onChange={selectPhoto}
              />
              {form.photo && (
                <div className="photoPreview">
                  <img
                    className="preview"
                    src={form.photo}
                    alt="নির্বাচিত খেলোয়াড়ের ছবি"
                  />

                  <span>
                    ছবি প্রস্তুত। চাইলে আবার নতুন ছবি নির্বাচন করে ক্রপ করতে
                    পারো।
                  </span>
                </div>
              )}
            </label>

            {cropSrc && (
              <div
                className="cropOverlay"
                role="dialog"
                aria-modal="true"
                aria-label="ছবি ক্রপ করো"
              >
                <div className="cropDialog">
                  <h3>ছবি ক্রপ করো</h3>

                  <p className="muted">
                    ছবির আকার যাই হোক, নিচে মুখ/শরীর ঠিকমতো বসিয়ে ১:১ প্রোফাইল
                    ছবি বানাও।
                  </p>

                  <div
                    className="cropFrame"
                    style={{
                      backgroundImage: `url(${cropSrc})`,

                      backgroundSize: `${cropZoom * 100}% auto`,

                      backgroundPosition: `${cropX}% ${cropY}%`,
                    }}
                  >
                    <img
                      src={cropSrc}
                      alt="ক্রপ প্রিভিউ"
                      style={{
                        transform: `scale(${cropZoom})`,

                        objectPosition: `${cropX}% ${cropY}%`,
                      }}
                    />
                  </div>

                  <label>
                    জুম: {cropZoom.toFixed(1)}×{" "}
                    <input
                      type="range"
                      min="1"
                      max="3"
                      step="0.1"
                      value={cropZoom}
                      onChange={(e) => setCropZoom(Number(e.target.value))}
                    />
                  </label>

                  <label>
                    বাম-ডানে সরাও
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={cropX}
                      onChange={(e) => setCropX(Number(e.target.value))}
                    />
                  </label>

                  <label>
                    উপরে-নিচে সরাও
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={cropY}
                      onChange={(e) => setCropY(Number(e.target.value))}
                    />
                  </label>

                  <div className="cropActions">
                    <button type="button" onClick={() => setCropSrc("")}>
                      বাতিল
                    </button>

                    <button
                      type="button"
                      className="primary"
                      onClick={applyCrop}
                    >
                      ক্রপ করে ছবি রাখো
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="payment">
              <h3>পেমেন্ট সংক্রান্ত নির্দেশনা</h3>

              <p>
                রেজিস্ট্রেশনের পরে প্রদর্শিত Admin-এর Personal Number-এ
                নির্ধারিত ফি পাঠাও। কোনো অনলাইন Payment Gateway নেই। টাকা যাচাই
                করে Admin অনুমোদন দেবেন।
              </p>

              <strong>
                পেমেন্ট নম্বর: <span>পরে জানানো হবে</span>
              </strong>

              <small>নম্বর ও ফি প্রকাশ না হওয়া পর্যন্ত টাকা পাঠাবে না।</small>
            </div>

            <button className="primary wide" disabled={loading}>
              {loading ? "জমা হচ্ছে..." : "আবেদন জমা দাও"}{" "}
              <ArrowRight size={17} />
            </button>
          </form>
        </main>
      )}

      {page === "preview" && (
        <ApplicationPreview
          player={{
            ...form,

            ...result,

            id: result?.id,

            status: result?.status || "PENDING",
          }}
          onBack={() => {
            setLookup(result?.id || "");

            setRecord(null);

            setPage("status");
          }}
        />
      )}

      {page === "status" && (
        <main className="container narrow">
          <div className="eyebrow dark">খেলোয়াড়ের পোর্টাল</div>

          <h2>আবেদনের অবস্থা দেখো</h2>

          <div className="panel">
            <label>
              রেজিস্ট্রেশন আইডি
              <input
                value={lookup}
                onChange={(e) => setLookup(e.target.value)}
                placeholder="HPL2-..."
              />
            </label>

            <label>
              নিবন্ধিত মোবাইল নম্বর
              <input
                type="tel"
                value={lookupPhone}
                onChange={(e) => setLookupPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                maxLength={11}
              />
            </label>
            <button className="primary wide" onClick={search}>
              <Search size={18} /> আবেদন খুঁজুন
            </button>

            {record && (
              <div className="statuscard">
                <div className="row">
                  <h3>{record.name}</h3>

                  <span
                    className={
                      "pill " + (record.status === "CONFIRMED" ? "ok" : "")
                    }
                  >
                    {record.status}
                  </span>
                </div>

                <p>
                  {record.category} · {record.role}
                </p>

                <p>
                  রেজিস্ট্রেশন আইডি: <b>{record.id}</b>
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setResult(record);
                    setPage("preview");
                  }}
                >
                  আবেদনপত্র দেখুন / প্রিন্ট করুন
                </button>
                {record.status === "CONFIRMED" ? (
                  <form onSubmit={saveJersey}>
                    <h3>
                      <Shirt size={20} /> জার্সির তথ্য
                    </h3>

                    <p className="muted">
                      পেমেন্ট কনফার্ম হয়েছে। জার্সি তথ্য দাও।
                    </p>

                    <label>
                      জার্সি নম্বর
                      <input
                        required
                        type="number"
                        min="0"
                        max="999"
                        value={jersey.number}
                        onChange={(e) =>
                          setJersey({ ...jersey, number: e.target.value })
                        }
                      />
                    </label>

                    <label>
                      জার্সির সাইজ
                      <select
                        value={jersey.size}
                        onChange={(e) =>
                          setJersey({ ...jersey, size: e.target.value })
                        }
                      >
                        {["XS", "S", "M", "L", "XL", "XXL", "3XL"].map((s) => (
                          <option>{s}</option>
                        ))}
                      </select>
                    </label>

                    <label>
                      নিবন্ধিত মোবাইল নম্বর (যাচাই)
                      <input
                        required
                        type="tel"
                        value={record.phone || ""}
                        readOnly
                      />
                    </label>

                    <button className="primary wide">
                      জার্সির তথ্য সংরক্ষণ করো
                    </button>
                  </form>
                ) : (
                  <div className="pending">
                    <Clock size={20} /> পেমেন্ট যাচাই বাকি। অ্যাডমিন অনুমোদন
                    দিলে জার্সির ফর্ম দেখা যাবে।
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      )}

      {page === "admin" && (
        <main className="container">
          <div className="eyebrow dark">নিরাপদ প্রবেশ</div>

          <h2>অ্যাডমিন ড্যাশবোর্ড</h2>

          {!admin ? (
            <div className="panel narrow">
              <Lock />

              <label>
                অ্যাডমিন পাসওয়ার্ড
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </label>

              <button className="primary wide" onClick={loadAdmin}>
                লগইন
              </button>
            </div>
          ) : (
            <>
              <div className="adminbar">
                <b>
                  মোট: {rows.length} | অপেক্ষমাণ:{" "}
                  {rows.filter((r) => r.status === "PENDING").length} | নিশ্চিত:{" "}
                  {rows.filter((r) => r.status === "CONFIRMED").length}
                </b>

                <button
                  onClick={() => {
                    setAdmin(false);

                    setPassword("");
                  }}
                >
                  <LogOut size={16} /> লগআউট
                </button>
              </div>

              <div className="tablewrap">
                <table>
                  <thead>
                    <tr>
                      {[
                        "খেলোয়াড়",

                        "ফোন",

                        "বিভাগ / ভূমিকা",

                        "পেমেন্ট",

                        "জার্সি",

                        "পদক্ষেপ",
                      ].map((x) => (
                        <th>{x}</th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.id}>
                        <td>
                          <b>{r.name}</b>

                          <small>{r.id}</small>
                        </td>

                        <td>{r.phone}</td>

                        <td>
                          {r.category} / {r.role}
                        </td>

                        <td>
                          <span
                            className={
                              "pill " + (r.status === "CONFIRMED" ? "ok" : "")
                            }
                          >
                            {r.status}
                          </span>
                        </td>

                        <td>
                          {r.jerseyNumber || "—"} / {r.jerseySize || "—"}
                        </td>

                        <td>
                          {r.status === "PENDING" ? (
                            <button
                              className="approve"
                              onClick={() => approve(r.id)}
                            >
                              পেমেন্ট নিশ্চিত করুন
                            </button>
                          ) : (
                            "✓"
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      )}

      <footer>
        HPL SEASON 2 <span>·</span> গর্বের সঙ্গে খেলো · © 2026
      </footer>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
