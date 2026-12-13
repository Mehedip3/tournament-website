
import React, { useState, useEffect } from "react";
import { motion, useReducedMotion } from "motion/react";
import {
  X,
  Crop,
  ZoomIn,
  MoveHorizontal,
  MoveVertical,
  RotateCcw,
  Check,
  LoaderCircle,
} from "lucide-react";

import { photoSettings } from "../utils/constants";

export default function PhotoCrop({
  image,
  onCancel,
  onComplete,
}) {
  const reduceMotion = useReducedMotion();

  const [zoom, setZoom] = useState(1);
  const [positionX, setPositionX] = useState(50);
  const [positionY, setPositionY] = useState(50);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");
  const [dimensions, setDimensions] = useState(null);

  useEffect(() => {
    setDimensions(null);
    setError("");

    const img = new Image();

    img.onload = () => {
      setDimensions({
        width: img.naturalWidth,
        height: img.naturalHeight,
      });
    };

    img.onerror = () => {
      setError("ছবিটি লোড করা যায়নি।");
    };

    img.src = image;

    return () => {
      img.onload = null;
      img.onerror = null;
    };
  }, [image]);

  useEffect(() => {
    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    function handleKey(e) {
      if (e.key === "Escape" && !processing) {
        onCancel();
      }
    }

    window.addEventListener("keydown", handleKey);

    return () => {
      window.removeEventListener("keydown", handleKey);
    };
  }, [processing, onCancel]);

  function resetCrop() {
    setZoom(1);
    setPositionX(50);
    setPositionY(50);
  }

  async function applyCrop() {
    if (processing) return;

    setProcessing(true);
    setError("");

    try {
      const img = new Image();

      img.src = image;

      await img.decode();

      const canvas = document.createElement("canvas");

      canvas.width = photoSettings.width;
      canvas.height = photoSettings.height;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        throw new Error("Canvas unavailable");
      }

      const side =
        Math.min(img.naturalWidth, img.naturalHeight) / zoom;

      const x =
        ((img.naturalWidth - side) * positionX) / 100;

      const y =
        ((img.naturalHeight - side) * positionY) / 100;

      ctx.fillStyle = "#ffffff";

      ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
      );

      ctx.drawImage(
        img,
        x,
        y,
        side,
        side,
        0,
        0,
        canvas.width,
        canvas.height
      );

      const result = canvas.toDataURL(
        "image/jpeg",
        photoSettings.quality
      );

      onComplete(result);

    } catch {
      setError("ছবিটি ক্রপ করা যায়নি। আবার চেষ্টা করো।");
    } finally {
      setProcessing(false);
    }
  }

  const side = dimensions
    ? Math.min(dimensions.width, dimensions.height) / zoom
    : 1;

  const sliders = [
    {
      label: "জুম",
      icon: ZoomIn,
      min: 1,
      max: 3,
      step: 0.1,
      value: zoom,
      display: `${zoom.toFixed(1)}×`,
      change: setZoom,
    },
    {
      label: "বাম-ডানে সরাও",
      icon: MoveHorizontal,
      min: 0,
      max: 100,
      step: 1,
      value: positionX,
      display: `${positionX}%`,
      change: setPositionX,
    },
    {
      label: "উপরে-নিচে সরাও",
      icon: MoveVertical,
      min: 0,
      max: 100,
      step: 1,
      value: positionY,
      display: `${positionY}%`,
      change: setPositionY,
    },
  ];

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#041C14]/80 p-3 backdrop-blur-md sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="crop-title"
    >
      <motion.div
        initial={
          reduceMotion
            ? false
            : { scale: 0.94, y: 25, opacity: 0 }
        }
        animate={{
          scale: 1,
          y: 0,
          opacity: 1,
        }}
        transition={{ duration: 0.3 }}
        className="max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-3xl border border-green-200 bg-white shadow-2xl"
      >

        {/* Modal Header */}

        <div className="flex items-center justify-between border-b border-green-100 bg-[#F0F6EE] p-5 sm:p-6">

          <div className="flex items-center gap-3">

            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#18583E] text-white">
              <Crop size={24} />
            </div>

            <div>
              <h2
                id="crop-title"
                className="text-xl font-bold text-[#092D21]"
              >
                ছবি ক্রপ করো
              </h2>

              <p className="mt-1 text-xs text-gray-500">
                Profile Photo · 1:1 Ratio
              </p>
            </div>

          </div>

          <button
            type="button"
            autoFocus
            onClick={onCancel}
            disabled={processing}
            aria-label="Close crop dialog"
            className="rounded-xl p-2 text-gray-500 transition hover:bg-red-50 hover:text-red-600"
          >
            <X size={23} />
          </button>

        </div>

        <div className="p-5 sm:p-7">

          {/* Crop Area */}

          <div
            className="relative mx-auto aspect-square w-full max-w-[300px] overflow-hidden rounded-2xl border-4 border-[#18583E] bg-gray-100 shadow-lg"
            style={
              dimensions
                ? {
                    backgroundImage: `url("${image}")`,
                    backgroundSize: `${
                      (dimensions.width / side) * 100
                    }% ${
                      (dimensions.height / side) * 100
                    }%`,
                    backgroundPosition: `${positionX}% ${positionY}%`,
                    backgroundRepeat: "no-repeat",
                  }
                : undefined
            }
          >

            <div className="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3">

              {Array.from({ length: 9 }).map((_, index) => (
                <div
                  key={index}
                  className="border border-white/35"
                />
              ))}

            </div>

          </div>

          <p className="mt-3 text-center text-xs text-gray-500">
            Final image: {photoSettings.width} × {photoSettings.height} px
          </p>

          {/* Crop Controls */}

          <div className="mt-7 space-y-5">

            {sliders.map((slider) => {
              const Icon = slider.icon;

              return (
                <label
                  key={slider.label}
                  className="block rounded-xl border border-green-100 bg-[#F8FBF8] p-4 transition hover:border-green-400"
                >

                  <div className="mb-3 flex items-center justify-between gap-3">

                    <span className="flex items-center gap-2 text-sm font-semibold text-[#092D21]">

                      <Icon
                        size={18}
                        className="text-[#18583E]"
                      />

                      {slider.label}

                    </span>

                    <span className="rounded-md bg-green-100 px-2 py-1 text-xs font-bold text-green-800">
                      {slider.display}
                    </span>

                  </div>

                  <input
                    type="range"
                    min={slider.min}
                    max={slider.max}
                    step={slider.step}
                    value={slider.value}
                    disabled={processing}
                    onChange={(e) =>
                      slider.change(Number(e.target.value))
                    }
                    className="w-full cursor-pointer accent-[#18583E]"
                  />

                </label>
              );
            })}

          </div>

          <button
            type="button"
            onClick={resetCrop}
            disabled={processing}
            className="mt-4 flex items-center gap-2 text-sm font-semibold text-[#18583E] transition hover:text-amber-600"
          >
            <RotateCcw size={16} />
            Reset Crop
          </button>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          {/* Action Buttons */}

          <div className="mt-6 grid grid-cols-2 gap-3">

            <button
              type="button"
              onClick={onCancel}
              disabled={processing}
              className="rounded-xl border-2 border-gray-200 px-3 py-3.5 text-sm font-bold text-gray-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600"
            >
              বাতিল
            </button>

            <motion.button
              type="button"
              whileTap={
                reduceMotion ? undefined : { scale: 0.97 }
              }
              onClick={applyCrop}
              disabled={processing || !dimensions}
              className="flex items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#18583E] to-[#092D21] px-3 py-3.5 text-sm font-bold text-white shadow-lg transition hover:shadow-xl disabled:opacity-50"
            >

              {processing ? (
                <LoaderCircle
                  size={18}
                  className="animate-spin"
                />
              ) : (
                <Check size={18} />
              )}

              {processing
                ? "প্রসেস হচ্ছে..."
                : "ছবি সংরক্ষণ"}

            </motion.button>

          </div>

        </div>

      </motion.div>

    </motion.div>
  );
}
