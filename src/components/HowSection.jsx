
import React from "react";
import {
  ClipboardList,
  Wallet,
  ShieldCheck,
  Shirt,
} from "lucide-react";

const steps = [
  {
    number: "01",
    icon: ClipboardList,
    title: "অনলাইনে আবেদন",
    description: "ফর্ম পূরণ করে খেলোয়াড়ের ছবি আপলোড করো।",
  },
  {
    number: "02",
    icon: Wallet,
    title: "পেমেন্ট সম্পন্ন করো",
    description: "প্রদর্শিত নম্বরে নির্ধারিত রেজিস্ট্রেশন ফি পাঠাও।",
  },
  {
    number: "03",
    icon: ShieldCheck,
    title: "অ্যাডমিন যাচাই",
    description: "অ্যাডমিন পেমেন্ট যাচাই করে আবেদন অনুমোদন দেবেন।",
  },
  {
    number: "04",
    icon: Shirt,
    title: "জার্সির তথ্য",
    description: "অনুমোদনের পর জার্সি নম্বর ও সাইজ জমা দাও।",
  },
];

export default function HowSection() {
  return (
    <section className="bg-[#F5F8F4] px-4 py-14 sm:px-6 sm:py-20 lg:px-10">

      <div className="mx-auto max-w-7xl">

        {/* Section Heading */}
        <div className="mb-10 text-center">

          <p className="mb-3 text-xs font-bold tracking-widest text-[#B58B20]">
            মাঠে নামার প্রস্তুতি
          </p>

          <h2 className="text-3xl font-black text-[#092D21] sm:text-4xl">
            রেজিস্ট্রেশন প্রক্রিয়া
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-500 sm:text-base">
            কয়েকটি সহজ ধাপে তোমার নিবন্ধন সম্পন্ন করো।
          </p>

        </div>

        {/* Registration Steps */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">

          {steps.map((step) => {
            const Icon = step.icon;

            return (
              <article
                key={step.number}
                className="relative overflow-hidden rounded-2xl border border-green-950/10 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >

                <span
                  aria-hidden="true"
                  className="absolute right-4 top-2 text-6xl font-black text-green-950/5"
                >
                  {step.number}
                </span>

                <div className="mb-6 grid h-14 w-14 place-items-center rounded-2xl bg-[#E8F2DF] text-[#18583E]">

                  <Icon size={26} strokeWidth={1.8} />

                </div>

                <span className="text-xs font-bold tracking-widest text-[#B58B20]">
                  STEP {step.number}
                </span>

                <h3 className="mt-3 text-xl font-bold text-[#092D21]">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-gray-500">
                  {step.description}
                </p>

              </article>
            );
          })}

        </div>

      </div>

    </section>
  );
}
