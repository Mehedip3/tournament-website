
import React, { useState, useRef } from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  UserRound,
  Camera,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Wallet,
  ShieldCheck,
  LoaderCircle,
  MapPin,
  ImagePlus,
  Phone,
} from "lucide-react";

import PhotoCrop from "./PhotoCrop";

import {
  initialForm,
  categories,
  roles,
  photoSettings,
} from "../utils/constants";

import { registerPlayer } from "../utils/api";

import config from "../utils/tournamentConfig";


/* =====================================
   SHARED STYLES
===================================== */

const inputClass =
  "mt-2 block min-h-13 w-full min-w-0 rounded-xl border-2 border-[#D6E4D8] bg-[#F8FBF8] px-4 py-3 text-base text-gray-800 outline-none transition-all duration-300 placeholder:text-gray-400 hover:border-[#83B397] hover:bg-white focus:border-[#18583E] focus:bg-white focus:ring-4 focus:ring-[#18583E]/10 focus:shadow-sm";

const labelClass =
  "block min-w-0 text-sm font-semibold text-[#092D21]";


/* =====================================
   REUSABLE INPUT COMPONENT
===================================== */

function Field({
  label,
  required = true,
  ...props
}) {
  return (
    <label className={labelClass}>

      {label}

      {required && (
        <span className="ml-1 text-red-500">*</span>
      )}

      <input
        {...props}
        required={required}
        className={inputClass}
      />

    </label>
  );
}


/* =====================================
   REGISTRATION COMPONENT
===================================== */

export default function RegistrationForm({
  onBack,
  onSuccess,
}) {

  const reduceMotion = useReducedMotion();

  const [form, setForm] = useState({
    ...initialForm,
  });

  const [cropImage, setCropImage] = useState("");
  const [readingPhoto, setReadingPhoto] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const photoInput = useRef(null);
  const errorRef = useRef(null);
  const submittingRef = useRef(false);

  const registration = config.registration || {};

  const today = new Date();

  const localToday = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");


  /* =====================================
     ERROR MESSAGE
  ===================================== */

  function showError(message) {

    setError(message);

    requestAnimationFrame(() => {

      errorRef.current?.scrollIntoView({
        behavior: reduceMotion ? "instant" : "smooth",
        block: "center",
      });

    });

  }


  /* =====================================
     UPDATE FORM
  ===================================== */

  function updateField(key, value) {

    setForm((current) => ({
      ...current,
      [key]: value,
    }));

  }


  /* =====================================
     PHOTO SELECTION
  ===================================== */

  function selectPhoto(e) {

    const file = e.target.files?.[0];

    e.target.value = "";

    if (!file) return;

    setError("");

    if (!photoSettings.allowedTypes.includes(file.type)) {

      showError(
        "JPG, PNG অথবা WebP ছবি নির্বাচন করো।"
      );

      return;

    }

    if (file.size > photoSettings.maxSize) {

      showError(
        "ছবির সাইজ সর্বোচ্চ ১২ এমবি হতে পারবে।"
      );

      return;

    }

    const reader = new FileReader();

    setReadingPhoto(true);

    reader.onload = () => {

      setCropImage(String(reader.result));

      setReadingPhoto(false);

    };

    reader.onerror = () => {

      setReadingPhoto(false);

      showError("ছবিটি পড়া যাচ্ছে না।");

    };

    reader.onabort = () => {

      setReadingPhoto(false);

    };

    reader.readAsDataURL(file);

  }


  /* =====================================
     PHOTO CROP COMPLETE
  ===================================== */

  function completeCrop(image) {

    updateField("photo", image);

    setCropImage("");

    setError("");

  }


  /* =====================================
     REGISTRATION SUBMISSION
  ===================================== */

  async function submit(e) {

    e.preventDefault();

    if (
      loading ||
      readingPhoto ||
      cropImage ||
      submittingRef.current
    ) return;

    setError("");


    /* Registration Status */

    if (registration.isOpen === false) {

      showError("বর্তমানে নিবন্ধন বন্ধ রয়েছে।");

      return;

    }


    /* Required Fields */

    if (
      !form.name.trim() ||
      !form.father.trim() ||
      !form.address.trim()
    ) {

      showError("সকল প্রয়োজনীয় তথ্য পূরণ করো।");

      return;

    }


    /* Phone Validation */

    if (!/^01[3-9][0-9]{8}$/.test(form.phone.trim())) {

      showError(
        "সঠিক ১১ সংখ্যার মোবাইল নম্বর দাও।"
      );

      return;

    }


    /* Date Validation */

    if (!form.dob || form.dob > localToday) {

      showError("সঠিক জন্মতারিখ নির্বাচন করো।");

      return;

    }


    /* Photo Validation */

    if (!form.photo) {

      showError("খেলোয়াড়ের একটি ছবি আপলোড করো।");

      return;

    }


    /* Submit to Backend */

    submittingRef.current = true;

    setLoading(true);

    try {

      const payload = {

        ...form,

        name: form.name.trim(),

        father: form.father.trim(),

        address: form.address.trim(),

        phone: form.phone.trim(),

      };

      const result = await registerPlayer(payload);

      if (!result?.id) {

        throw new Error(
          "রেজিস্ট্রেশন আইডি পাওয়া যায়নি।"
        );

      }

      onSuccess({

        ...payload,

        ...result,

        status: result.status || "PENDING",

      });

    } catch (err) {

      showError(
        err.message || "আবেদন জমা দেওয়া যায়নি।"
      );

    } finally {

      submittingRef.current = false;

      setLoading(false);

    }

  }


  /* =====================================
     REGISTRATION PAGE
  ===================================== */

  return (

    <section className="relative isolate min-h-dvh overflow-hidden bg-linear-to-br from-[#F5F8F4] via-[#EAF3E9] to-[#F8FBF8] px-4 py-8 sm:px-6 sm:py-12 lg:px-10">


      {/* Background Decoration */}

      <div className="pointer-events-none absolute -left-32 top-20 -z-10 h-80 w-80 rounded-full bg-green-300/20 blur-3xl" />

      <div className="pointer-events-none absolute -right-32 bottom-20 -z-10 h-80 w-80 rounded-full bg-amber-300/20 blur-3xl" />


      {/* Main Container */}

      <div className="mx-auto w-full max-w-6xl">


        {/* =====================================
            BACK BUTTON
        ===================================== */}

        <motion.button

          type="button"

          whileHover={
            reduceMotion ? undefined : { x: -4 }
          }

          whileTap={
            reduceMotion ? undefined : { scale: 0.97 }
          }

          onClick={onBack}

          disabled={loading}

          className="mb-6 inline-flex items-center gap-2 rounded-xl border border-green-200 bg-white px-4 py-3 text-sm font-semibold text-[#18583E] shadow-sm transition-all duration-300 hover:border-green-400 hover:bg-green-50 hover:shadow-md disabled:opacity-50"

        >

          <ArrowLeft size={18} />

          হোমে ফিরে যাও

        </motion.button>


        {/* =====================================
            PAGE HEADING
        ===================================== */}

        <motion.div

          initial={
            reduceMotion
              ? false
              : { opacity: 0, y: 15 }
          }

          animate={{
            opacity: 1,
            y: 0,
          }}

          transition={{
            duration: 0.5,
          }}

          className="mb-8 sm:mb-10"

        >

          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-200 bg-[#E8F2DF] px-4 py-2 text-xs font-bold tracking-wide text-[#18583E]">

            <UserRound size={16} />

            PLAYER REGISTRATION

          </div>


          <h1 className="text-3xl font-black leading-tight text-[#092D21] sm:text-4xl lg:text-5xl">

            খেলোয়াড় নিবন্ধন

          </h1>


          <p className="mt-4 max-w-3xl text-sm leading-7 text-gray-600 sm:text-base">

            সকল প্রয়োজনীয় তথ্য সঠিকভাবে পূরণ করো।
            নাম, পিতার নাম ও ঠিকানা বাংলা অথবা ইংরেজিতে
            লেখা যাবে।

          </p>

        </motion.div>


        {/* =====================================
            FULL WIDTH REGISTRATION FORM
        ===================================== */}

        <motion.div

          initial={
            reduceMotion
              ? false
              : {
                  opacity: 0,
                  y: 30,
                  scale: 0.985,
                }
          }

          animate={{

            opacity: 1,

            y: 0,

            scale: 1,

          }}

          transition={{

            duration: 0.55,

            ease: "easeOut",

          }}

          className="w-full min-w-0"

        >


          <form

            onSubmit={submit}

            className="w-full overflow-hidden rounded-2xl border-2 border-[#C8DFCD] bg-white shadow-xl shadow-green-950/5 transition-all duration-300 hover:border-[#83B397] hover:shadow-2xl hover:shadow-green-950/10 sm:rounded-3xl"

          >


            {/* =====================================
                FORM HEADER
            ===================================== */}

            <div className="relative overflow-hidden bg-linear-to-r from-[#092D21] to-[#18583E] px-5 py-6 text-white sm:px-8 sm:py-7">

              <div className="pointer-events-none absolute -right-10 -top-16 h-40 w-40 rounded-full bg-amber-300/15 blur-2xl" />

              <div className="relative flex items-center gap-4">

                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/10 text-amber-300">

                  <UserRound size={25} />

                </div>

                <div>

                  <h2 className="text-lg font-bold sm:text-xl">

                    ব্যক্তিগত তথ্য

                  </h2>

                  <p className="mt-1 text-xs text-white/60">

                    Player Information

                  </p>

                </div>

              </div>

            </div>


            {/* =====================================
                FORM BODY
            ===================================== */}

            <fieldset

              disabled={
                loading ||
                registration.isOpen === false
              }

              className="min-w-0 space-y-8 p-4 sm:p-7 lg:p-9"

            >


              {/* Personal Information */}

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">


                {/* Player Name */}

                <Field

                  label="খেলোয়াড়ের পূর্ণ নাম"

                  type="text"

                  autoComplete="name"

                  placeholder="বাংলা অথবা English"

                  value={form.name}

                  onChange={(e) =>
                    updateField("name", e.target.value)
                  }

                />


                {/* Father's Name */}

                <Field

                  label="পিতার নাম"

                  type="text"

                  placeholder="বাংলা অথবা English"

                  value={form.father}

                  onChange={(e) =>
                    updateField("father", e.target.value)
                  }

                />


                {/* Date of Birth */}

                <Field

                  label="জন্মতারিখ"

                  type="date"

                  max={localToday}

                  value={form.dob}

                  onChange={(e) =>
                    updateField("dob", e.target.value)
                  }

                />


                {/* Phone Number */}

                <Field

                  label="মোবাইল নম্বর"

                  type="tel"

                  inputMode="numeric"

                  autoComplete="tel"

                  pattern="01[3-9][0-9]{8}"

                  maxLength={11}

                  placeholder="01XXXXXXXXX"

                  value={form.phone}

                  onChange={(e) =>
                    updateField(
                      "phone",
                      e.target.value.replace(/\D/g, "")
                    )
                  }

                />


                {/* Player Category */}

                <label className={labelClass}>

                  বয়সভিত্তিক বিভাগ

                  <select

                    className={inputClass}

                    value={form.category}

                    onChange={(e) =>
                      updateField(
                        "category",
                        e.target.value
                      )
                    }

                  >

                    {categories.map((category) => (

                      <option

                        key={category.value}

                        value={category.value}

                      >

                        {category.label}

                      </option>

                    ))}

                  </select>

                </label>


                {/* Player Role */}

                <label className={labelClass}>

                  খেলার ভূমিকা

                  <select

                    className={inputClass}

                    value={form.role}

                    onChange={(e) =>
                      updateField("role", e.target.value)
                    }

                  >

                    {roles.map((role) => (

                      <option

                        key={role.value}

                        value={role.value}

                      >

                        {role.label}

                      </option>

                    ))}

                  </select>

                </label>

              </div>


              {/* =====================================
                  ADDRESS
              ===================================== */}

              <label className={labelClass}>

                <span className="flex items-center gap-2">

                  <MapPin

                    size={17}

                    className="text-[#18583E]"

                  />

                  সম্পূর্ণ ঠিকানা

                  <span className="text-red-500">

                    *

                  </span>

                </span>


                <textarea

                  required

                  rows={3}

                  autoComplete="street-address"

                  placeholder="গ্রাম, এলাকা, উপজেলা, জেলা"

                  value={form.address}

                  onChange={(e) =>
                    updateField(
                      "address",
                      e.target.value
                    )
                  }

                  className={`${inputClass} resize-y`}

                />

              </label>


              {/* =====================================
                  PHOTO UPLOAD
              ===================================== */}

              <div className="border-t border-green-100 pt-7">


                <h3 className="mb-4 flex items-center gap-2 text-base font-bold text-[#092D21] sm:text-lg">

                  <Camera

                    size={21}

                    className="text-[#18583E]"

                  />

                  খেলোয়াড়ের ছবি

                  <span className="text-red-500">*</span>

                </h3>


                {/* Hidden File Input */}

                <input

                  ref={photoInput}

                  type="file"

                  accept="image/jpeg,image/png,image/webp"

                  onChange={selectPhoto}

                  className="hidden"

                />


                {/* Upload Card */}

                <div className="flex flex-col items-center gap-5 rounded-2xl border-2 border-dashed border-[#A9CCB2] bg-[#F4FAF3] p-5 text-center transition-all duration-300 hover:border-[#18583E] hover:bg-[#EDF7EB] sm:flex-row sm:p-7 sm:text-left">


                  {/* Photo Preview */}

                  {form.photo ? (

                    <motion.img

                      initial={
                        reduceMotion
                          ? false
                          : {
                              scale: 0.8,
                              opacity: 0,
                            }
                      }

                      animate={{
                        scale: 1,
                        opacity: 1,
                      }}

                      src={form.photo}

                      alt="খেলোয়াড়ের ছবি"

                      className="h-28 w-28 shrink-0 rounded-2xl border-4 border-white object-cover shadow-lg sm:h-32 sm:w-32"

                    />

                  ) : (

                    <div className="grid h-28 w-28 shrink-0 place-items-center rounded-2xl border border-green-200 bg-[#E8F2DF] text-[#18583E] sm:h-32 sm:w-32">

                      <ImagePlus

                        size={38}

                        strokeWidth={1.5}

                      />

                    </div>

                  )}


                  {/* Upload Instructions */}

                  <div className="min-w-0 flex-1">

                    {form.photo ? (

                      <p className="flex items-center justify-center gap-2 text-sm font-bold text-green-700 sm:justify-start">

                        <CheckCircle2 size={18} />

                        ছবি প্রস্তুত

                      </p>

                    ) : (

                      <p className="font-bold text-[#092D21]">

                        একটি পরিষ্কার ছবি আপলোড করো

                      </p>

                    )}


                    <p className="mt-2 text-xs leading-6 text-gray-500">

                      JPG, PNG অথবা WebP

                      <br />

                      সর্বোচ্চ ১২ এমবি · Square Crop

                    </p>


                    <motion.button

                      type="button"

                      disabled={readingPhoto}

                      whileTap={
                        reduceMotion
                          ? undefined
                          : { scale: 0.96 }
                      }

                      onClick={() =>
                        photoInput.current?.click()
                      }

                      className="mt-4 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#18583E] px-5 py-3 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:bg-[#092D21] hover:shadow-lg disabled:opacity-50"

                    >

                      {readingPhoto ? (

                        <LoaderCircle

                          size={17}

                          className="animate-spin"

                        />

                      ) : (

                        <Camera size={17} />

                      )}

                      {readingPhoto
                        ? "ছবি লোড হচ্ছে..."
                        : form.photo
                        ? "ছবি পরিবর্তন করো"
                        : "ছবি নির্বাচন করো"}

                    </motion.button>

                  </div>

                </div>

              </div>


              {/* =====================================
                  PAYMENT INSTRUCTIONS
              ===================================== */}

              <div className="rounded-2xl border-2 border-amber-200 bg-linear-to-br from-amber-50 to-[#FFFDF5] p-5 transition-all duration-300 hover:border-amber-400 hover:shadow-md sm:p-7">


                {/* Payment Header */}

                <div className="flex items-center gap-3">

                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-700">

                    <Wallet size={23} />

                  </div>


                  <h3 className="font-bold text-amber-950 sm:text-lg">

                    পেমেন্ট সংক্রান্ত নির্দেশনা

                  </h3>

                </div>


                <p className="mt-4 text-sm leading-7 text-amber-900/80">

                  রেজিস্ট্রেশন সম্পন্ন করার পর নির্ধারিত
                  নম্বরে নিবন্ধন ফি পাঠাতে হবে।
                  অ্যাডমিন পেমেন্ট যাচাই করে আবেদন
                  অনুমোদন দেবেন।

                </p>


                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">


                  {/* Registration Fee */}

                  <div className="rounded-xl border border-amber-200 bg-white p-5 transition-all duration-300 hover:border-amber-400 hover:shadow-sm">

                    <p className="text-xs text-gray-500">

                      রেজিস্ট্রেশন ফি

                    </p>


                    <strong className="mt-2 block text-lg text-[#092D21]">

                      {registration.fee != null
                        ? `৳ ${registration.fee}`
                        : "পরে জানানো হবে"}

                    </strong>

                  </div>


                  {/* Payment Number */}

                  <div className="rounded-xl border border-amber-200 bg-white p-5 transition-all duration-300 hover:border-amber-400 hover:shadow-sm">

                    <p className="flex items-center gap-1.5 text-xs text-gray-500">

                      <Phone size={13} />

                      পেমেন্ট নম্বর

                    </p>


                    <strong className="mt-2 block break-all text-lg text-[#092D21]">

                      {registration.paymentNumber ||
                        "পরে জানানো হবে"}

                    </strong>

                  </div>

                </div>


                {/* Payment Warning */}

                {(registration.fee == null ||
                  !registration.paymentNumber) && (

                  <p className="mt-4 text-xs font-semibold leading-6 text-amber-800">

                    ফি ও নম্বর প্রকাশ না হওয়া পর্যন্ত
                    টাকা পাঠাবে না।

                  </p>

                )}

              </div>


              {/* =====================================
                  ERROR MESSAGE
              ===================================== */}

              <AnimatePresence>

                {error && (

                  <motion.div

                    ref={errorRef}

                    role="alert"

                    initial={
                      reduceMotion
                        ? false
                        : {
                            opacity: 0,
                            y: -8,
                          }
                    }

                    animate={{
                      opacity: 1,
                      y: 0,
                    }}

                    exit={{
                      opacity: 0,
                    }}

                    className="flex scroll-mt-28 items-start gap-3 rounded-xl border-2 border-red-200 bg-red-50 p-4 text-sm text-red-700"

                  >

                    <AlertCircle

                      size={20}

                      className="shrink-0"

                    />

                    <span>{error}</span>

                  </motion.div>

                )}

              </AnimatePresence>


              {/* =====================================
                  SUBMIT BUTTON
              ===================================== */}

              <motion.button

                type="submit"

                whileHover={
                  reduceMotion ||
                  loading ||
                  readingPhoto ||
                  Boolean(cropImage) ||
                  registration.isOpen === false
                    ? undefined
                    : {
                        scale: 1.01,
                        y: -2,
                      }
                }

                whileTap={
                  reduceMotion
                    ? undefined
                    : { scale: 0.98 }
                }

                disabled={
                  loading ||
                  readingPhoto ||
                  Boolean(cropImage) ||
                  registration.isOpen === false
                }

                className="group relative flex min-h-14 w-full items-center justify-center gap-3 overflow-hidden rounded-xl bg-linear-to-r from-[#18583E] to-[#092D21] px-6 py-4 font-bold text-white shadow-lg transition-all duration-300 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"

              >


                {/* Button Shine Effect */}

                <div className="pointer-events-none absolute inset-y-0 -left-full w-1/2 skew-x-12 bg-white/10 transition-all duration-700 group-hover:left-[150%]" />


                {loading ? (

                  <>

                    <LoaderCircle

                      size={21}

                      className="animate-spin"

                    />

                    আবেদন জমা হচ্ছে...

                  </>

                ) : registration.isOpen === false ? (

                  "নিবন্ধন বন্ধ রয়েছে"

                ) : (

                  <>

                    আবেদন জমা দাও

                    <ArrowRight

                      size={20}

                      className="transition-transform duration-300 group-hover:translate-x-1"

                    />

                  </>

                )}

              </motion.button>


              {/* Security Information */}

              <p className="flex items-center justify-center gap-2 text-center text-xs leading-6 text-gray-500">

                <ShieldCheck

                  size={17}

                  className="shrink-0 text-[#18583E]"

                />

                আবেদন অ্যাডমিন কর্তৃক যাচাই করা হবে।

              </p>

            </fieldset>


            {/* Registration Closed Notice */}

            {registration.isOpen === false && (

              <p className="border-t border-amber-200 bg-amber-50 p-4 text-center text-sm text-amber-800">

                বর্তমানে নতুন খেলোয়াড় নিবন্ধন বন্ধ রয়েছে।

              </p>

            )}

          </form>

        </motion.div>

      </div>


      {/* =====================================
          PHOTO CROP MODAL
      ===================================== */}

      {cropImage && (

        <PhotoCrop

          image={cropImage}

          onCancel={() => setCropImage("")}

          onComplete={completeCrop}

        />

      )}

    </section>

  );

}
