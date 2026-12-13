
import React, { useState, useEffect } from "react";

import {
  motion,
  useReducedMotion,
} from "motion/react";

import {
  Trophy,
  ArrowRight,
} from "lucide-react";


/* =================================
   FIRE PARTICLES
================================= */

const particles = Array.from(
  { length: 65 },
  (_, i) => ({
    id: i,

    angle: (i * Math.PI * 2) / 65,

    distance: 80 + (i % 10) * 25,

    size: 2 + (i % 5),

    color: [
      "#FF4500",
      "#FF8800",
      "#FFD700",
      "#FFF3B0",
      "#FFFFFF",
    ][i % 5],
  })
);


/* =================================
   MAIN COMPONENT
================================= */

export default function CricketAnimation({
  onComplete,
}) {

  const reduceMotion = useReducedMotion();

  const [impact, setImpact] = useState(false);


  /* Animation Timeline */

  useEffect(() => {

    if (reduceMotion) {
      onComplete?.();
      return;
    }

    const impactTimer = setTimeout(() => {

      setImpact(true);

    }, 1150);


    const finishTimer = setTimeout(() => {

      onComplete?.();

    }, 2800);


    return () => {

      clearTimeout(impactTimer);

      clearTimeout(finishTimer);

    };

  }, [reduceMotion, onComplete]);


  /* Prevent Background Scrolling */

  useEffect(() => {

    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    return () => {

      document.body.style.overflow = previous;

    };

  }, []);


  return (

    <motion.div

      initial={{ opacity: 0 }}

      animate={{ opacity: 1 }}

      exit={{
        opacity: 0,
        scale: 1.05,
      }}

      transition={{
        duration: 0.4,
      }}

      className="fixed inset-0 z-[999] isolate flex min-h-dvh items-center justify-center overflow-hidden bg-[#020604] text-white"

    >


      {/* =================================
          CINEMATIC BACKGROUND
      ================================= */}

      <motion.div

        initial={{ scale: 1.15 }}

        animate={{ scale: 1 }}

        transition={{
          duration: 2.8,
        }}

        className="absolute inset-0 -z-30 bg-cover bg-center"

        style={{
          backgroundImage:
            'url("/hero/ball-3.jpg")',
        }}

      />


      <div className="absolute inset-0 -z-20 bg-black/80" />

      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black via-transparent to-black/70" />


      {/* Stadium Lighting */}

      <div className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-emerald-400/10 blur-[100px]" />

      <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-orange-500/10 blur-[100px]" />


      {/* Skip Animation */}

      <button

        type="button"

        onClick={onComplete}

        className="absolute right-4 top-5 z-50 flex items-center gap-2 rounded-full border border-white/25 bg-black/40 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-md transition hover:border-amber-400 hover:text-amber-400 sm:right-8 sm:top-8"

      >

        Skip Animation

        <ArrowRight size={15} />

      </button>


      {/* =================================
          MAIN CONTENT
      ================================= */}

      <div className="relative flex w-full max-w-5xl flex-col items-center px-4 text-center">


        {/* Top Branding */}

        <motion.div

          initial={{
            opacity: 0,
            y: -20,
          }}

          animate={{
            opacity: 1,
            y: 0,
          }}

          transition={{
            duration: 0.5,
          }}

          className="flex items-center gap-3 text-amber-400"

        >

          <Trophy size={20} />

          <span className="text-xs font-bold tracking-[2px] sm:text-sm sm:tracking-[4px]">

            TOURNAMENT REGISTRATION

          </span>

        </motion.div>


        {/* =================================
            BAT AND BALL ANIMATION
        ================================= */}

        <motion.div

          animate={
            impact
              ? {
                  x: [0, -5, 6, -3, 0],
                }
              : { x: 0 }
          }

          transition={{
            duration: 0.25,
          }}

          className="relative mx-auto my-5 aspect-[16/10] max-h-[48dvh] w-full max-w-[720px]"

        >


          {/* Ground Glow */}

          <div className="absolute bottom-[8%] left-1/2 h-[12%] w-[65%] -translate-x-1/2 rounded-full bg-black/80 blur-xl" />


          {/* =================================
              REALISTIC CRICKET BAT
          ================================= */}

          <motion.img

            src="/animation/cricket-bat.png"

            alt="Cricket bat"

            draggable={false}

            initial={{
              rotate: -65,
              x: -50,
              opacity: 0,
            }}

            animate={{
              rotate: [
                -65,
                -65,
                35,
                70,
                45,
              ],

              x: [
                -50,
                -50,
                0,
                35,
                20,
              ],

              opacity: [
                0,
                1,
                1,
                1,
                0.9,
              ],
            }}

            transition={{
              duration: 1.8,

              times: [
                0,
                0.50,
                0.64,
                0.82,
                1,
              ],

              ease: "easeInOut",
            }}

            style={{
              transformOrigin: "50% 15%",
            }}

            className="pointer-events-none absolute left-[25%] top-[4%] z-20 h-[85%] w-[25%] select-none object-contain drop-shadow-2xl"

          />


          {/* =================================
              FIREBALL
          ================================= */}

          <motion.div

            initial={{
              left: "110%",
              top: "55%",
              scale: 0.7,
              opacity: 0,
            }}

            animate={{

              left: [
                "110%",
                "80%",
                "46%",
                "78%",
                "125%",
              ],

              top: [
                "55%",
                "58%",
                "60%",
                "20%",
                "-25%",
              ],

              scale: [
                0.7,
                0.9,
                1,
                1.5,
                3,
              ],

              opacity: [
                0,
                1,
                1,
                1,
                0,
              ],

            }}

            transition={{

              duration: 2,

              times: [
                0,
                0.25,
                0.575,
                0.80,
                1,
              ],

              ease: "linear",

            }}

            className="pointer-events-none absolute z-30 h-[18%] w-[12%] -translate-x-1/2 -translate-y-1/2"

          >


            {/* Outer Fire Glow */}

            <div className="absolute inset-[-45%] rounded-full bg-orange-600/60 blur-xl" />

            <div className="absolute inset-[-20%] rounded-full bg-yellow-400/60 blur-md" />


            {/* Fire Trail */}

            <motion.div

              animate={{
                rotate: impact ? 135 : 0,
              }}

              transition={{
                duration: 0.1,
              }}

              className="absolute inset-0"

            >

              <motion.div

                animate={{
                  opacity: [0.6, 1, 0.7],

                  scaleY: [0.8, 1.2, 0.9],
                }}

                transition={{
                  duration: 0.15,
                  repeat: Infinity,
                }}

                className="absolute left-[45%] top-1/2 h-[90%] w-[280%] -translate-y-1/2 rounded-r-full bg-linear-to-r from-yellow-100 via-orange-500 to-transparent blur-md"

              />


              <div className="absolute left-[40%] top-1/2 h-[35%] w-[220%] -translate-y-1/2 rounded-r-full bg-linear-to-r from-white via-amber-300 to-transparent blur-sm" />

            </motion.div>


            {/* Realistic Leather Ball */}

            <motion.img

              src="/animation/cricket-ball.png"

              alt="Red leather cricket ball"

              draggable={false}

              animate={{
                rotate: [0, -180, -360, -720],
              }}

              transition={{
                duration: 2,
                ease: "linear",
              }}

              className="relative z-10 h-full w-full select-none object-contain drop-shadow-[0_0_15px_rgba(255,100,0,0.8)]"

            />

          </motion.div>


          {/* =================================
              BAT-BALL IMPACT FLASH
          ================================= */}

          {impact && (

            <>

              <motion.div

                initial={{
                  scale: 0,
                  opacity: 0,
                }}

                animate={{
                  scale: [0, 2.5, 5],

                  opacity: [0, 1, 0],
                }}

                transition={{
                  duration: 0.55,
                }}

                className="pointer-events-none absolute left-[46%] top-[60%] z-40 h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full bg-yellow-100 blur-lg sm:h-24 sm:w-24"

              />


              {/* Impact Shockwave */}

              <motion.div

                initial={{
                  scale: 0,
                  opacity: 1,
                }}

                animate={{
                  scale: 6,
                  opacity: 0,
                }}

                transition={{
                  duration: 0.65,
                  ease: "easeOut",
                }}

                className="pointer-events-none absolute left-[46%] top-[60%] z-30 h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-amber-400"

              />


              {/* Fire Particles */}

              {particles.map((particle) => (

                <motion.span

                  key={particle.id}

                  initial={{
                    x: 0,
                    y: 0,
                    opacity: 1,
                    scale: 1,
                  }}

                  animate={{

                    x:
                      Math.cos(particle.angle) *
                      particle.distance,

                    y:
                      Math.sin(particle.angle) *
                      particle.distance,

                    opacity: 0,

                    scale: 0,

                  }}

                  transition={{

                    duration:
                      0.6 + (particle.id % 5) * 0.1,

                    ease: "easeOut",

                  }}

                  style={{

                    width: particle.size,

                    height: particle.size,

                    backgroundColor: particle.color,

                    boxShadow:
                      `0 0 12px ${particle.color}`,

                  }}

                  className="pointer-events-none absolute left-[46%] top-[60%] z-40 rounded-full"

                />

              ))}

            </>

          )}

        </motion.div>


        {/* =================================
            ANIMATED HEADLINE
        ================================= */}

        <motion.h1

          key={impact ? "hit" : "ready"}

          initial={{
            opacity: 0,
            scale: 0.9,
          }}

          animate={{
            opacity: 1,
            scale: 1,
          }}

          transition={{
            duration: 0.35,
          }}

          className="text-4xl font-black tracking-tight text-amber-400 sm:text-6xl lg:text-7xl"

        >

          {impact
            ? "LET'S PLAY!"
            : "READY TO PLAY?"}

        </motion.h1>


        <motion.p

          initial={{ opacity: 0 }}

          animate={{ opacity: 1 }}

          className="mt-3 text-base font-medium text-white/85 sm:text-xl"

        >

          {impact
            ? "খেলা হবে জমজমাট!"
            : "মাঠে নামার সময় এখনই!"}

        </motion.p>


        {/* =================================
            LOADING PROGRESS
        ================================= */}

        <div className="mt-8 w-48 overflow-hidden rounded-full bg-white/15 sm:w-64">

          <motion.div

            initial={{
              width: "0%",
            }}

            animate={{
              width: "100%",
            }}

            transition={{
              duration: 2.8,
              ease: "linear",
            }}

            className="h-1.5 rounded-full bg-linear-to-r from-orange-600 via-amber-400 to-yellow-100"

          />

        </div>


        <p className="mt-3 text-[10px] tracking-[2px] text-white/50">

          PREPARING REGISTRATION

        </p>

      </div>

    </motion.div>

  );

}
