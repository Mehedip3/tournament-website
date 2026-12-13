
// import React, {
//   useState,
//   useEffect,
//   useCallback,
// } from "react";

// import {
//   motion,
//   AnimatePresence,
//   useReducedMotion,
// } from "motion/react";

// import {
//   CheckCircle2,
//   ArrowRight,
//   ArrowLeft,
// } from "lucide-react";


// /* Components */

// import Header from "./components/Header";
// import HeroSection from "./components/HeroSection";
// import HowSection from "./components/HowSection";
// import Footer from "./components/Footer";

// import RegistrationForm from "./components/RegistrationForm";
// import CricketAnimation from "./components/CricketAnimation";
// import AdminDashboard from "./components/AdminDashboard";
// import StatusPage from "./components/StatusPage";


// /* Configuration */

// import config from "./utils/tournamentConfig";


// export default function App() {

//   const reduceMotion = useReducedMotion();

//   const [page, setPage] = useState("home");

//   const [showIntro, setShowIntro] = useState(false);

//   const [registeredPlayer, setRegisteredPlayer] =
//     useState(null);


//   /* ===============================
//      PAGE NAVIGATION
//   ================================ */

//   const navigate = useCallback(
//     (target) => {

//       if (target === "register") {

//         if (page === "register") return;

//         if (reduceMotion) {

//           setPage("register");

//         } else {

//           setShowIntro(true);

//         }

//         return;
//       }

//       setShowIntro(false);
//       setPage(target);

//     },
//     [page, reduceMotion]
//   );


//   /* ===============================
//      ANIMATION COMPLETE
//   ================================ */

//   const finishIntro = useCallback(() => {

//     setShowIntro(false);

//   }, []);


//   /* Open Form After Overlay Exit */

//   const openRegistration = useCallback(() => {

//     setPage("register");

//   }, []);


//   /* ===============================
//      DOCUMENT TITLE & SCROLL
//   ================================ */

//   useEffect(() => {

//     document.title = config.websiteName;

//     window.scrollTo({
//       top: 0,
//       behavior: "instant",
//     });

//   }, [page]);


//   /* ===============================
//      REGISTRATION SUCCESS
//   ================================ */

//   function registrationSuccess(player) {

//     setRegisteredPlayer(player);

//     setPage("preview");

//   }


//   return (

//     <div className="flex min-h-screen flex-col bg-[#F5F8F4]">


//       {/* FULLSCREEN CRICKET INTRO */}

//       <AnimatePresence
//         onExitComplete={openRegistration}
//       >

//         {showIntro && (

//           <CricketAnimation
//             key="registration-intro"
//             onComplete={finishIntro}
//           />

//         )}

//       </AnimatePresence>


//       {/* HEADER */}

//       <Header
//         page={page}
//         setPage={navigate}
//       />


//       {/* MAIN CONTENT */}

//       <main className="min-w-0 flex-1">


//         {/* HOME PAGE */}

//         {page === "home" && (

//           <>

//             <HeroSection
//               onRegister={() => navigate("register")}
//               onStatus={() => navigate("status")}
//             />

//             <HowSection />

//           </>

//         )}


//         {/* REGISTRATION PAGE */}

//         {page === "register" && !showIntro && (

//           <RegistrationForm
//             onBack={() => navigate("home")}
//             onSuccess={registrationSuccess}
//           />

//         )}


//         {/* APPLICATION SUCCESS */}

//         {page === "preview" && registeredPlayer && (

//           <section className="px-4 py-12 sm:px-6 sm:py-20">

//             <motion.div

//               initial={
//                 reduceMotion
//                   ? false
//                   : {
//                       opacity: 0,
//                       scale: 0.95,
//                       y: 20,
//                     }
//               }

//               animate={{
//                 opacity: 1,
//                 scale: 1,
//                 y: 0,
//               }}

//               transition={{ duration: 0.5 }}

//               className="mx-auto max-w-xl overflow-hidden rounded-3xl border-2 border-green-200 bg-white text-center shadow-xl"

//             >

//               {/* Success Header */}

//               <div className="bg-linear-to-br from-[#092D21] to-[#18583E] p-8 text-white sm:p-10">

//                 <motion.div

//                   initial={
//                     reduceMotion
//                       ? false
//                       : { scale: 0 }
//                   }

//                   animate={{ scale: 1 }}

//                   transition={{
//                     duration: 0.4,
//                   }}

//                   className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full border border-white/20 bg-white/10 text-amber-400"

//                 >

//                   <CheckCircle2
//                     size={44}
//                     strokeWidth={1.8}
//                   />

//                 </motion.div>


//                 <h2 className="text-2xl font-black sm:text-3xl">

//                   নিবন্ধন সফল হয়েছে!

//                 </h2>


//                 <p className="mt-3 text-sm text-white/70">

//                   তোমার আবেদন সফলভাবে জমা হয়েছে।

//                 </p>

//               </div>


//               {/* Player Information */}

//               <div className="p-6 sm:p-8">

//                 {registeredPlayer.photo && (

//                   <img

//                     src={registeredPlayer.photo}

//                     alt="খেলোয়াড়ের ছবি"

//                     className="mx-auto mb-5 h-24 w-24 rounded-2xl border-4 border-green-100 object-cover shadow-md"

//                   />

//                 )}


//                 <p className="text-sm text-gray-500">

//                   খেলোয়াড়ের নাম

//                 </p>


//                 <h3 className="mt-2 text-xl font-bold text-[#092D21]">

//                   {registeredPlayer.name}

//                 </h3>


//                 <div className="mt-6 rounded-2xl border-2 border-dashed border-[#A9CCB2] bg-[#F4FAF3] p-5">

//                   <p className="text-xs font-semibold text-[#18583E]">

//                     রেজিস্ট্রেশন আইডি

//                   </p>


//                   <strong className="mt-3 block break-all text-2xl font-black tracking-wider text-[#092D21]">

//                     {registeredPlayer.id}

//                   </strong>

//                 </div>


//                 <p className="mt-5 text-sm leading-7 text-gray-500">

//                   রেজিস্ট্রেশন আইডি সংরক্ষণ করো।
//                   পরবর্তীতে এটি দিয়ে আবেদনের অবস্থা
//                   যাচাই করতে পারবে।

//                 </p>


//                 <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">

//                   <button

//                     type="button"

//                     onClick={() => navigate("home")}

//                     className="flex items-center justify-center gap-2 rounded-xl border-2 border-green-200 px-4 py-3.5 text-sm font-bold text-[#18583E] transition hover:bg-green-50"

//                   >

//                     <ArrowLeft size={17} />

//                     হোমে ফিরে যাও

//                   </button>


//                   <button

//                     type="button"

//                     onClick={() => navigate("status")}

//                     className="flex items-center justify-center gap-2 rounded-xl bg-[#18583E] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#092D21]"

//                   >

//                     আবেদন দেখো

//                     <ArrowRight size={17} />

//                   </button>

//                 </div>

//               </div>

//             </motion.div>

//           </section>

//         )}


//         {/* APPLICATION STATUS PAGE */}

//         {page === "status" && (

//           <StatusPage

//             onBack={() => navigate("home")}

//           />

//         )}


//         {/* ADMIN DASHBOARD */}

//         {page === "admin" && (

//           <AdminDashboard

//             onBack={() => navigate("home")}

//           />

//         )}


//       </main>


//       {/* FOOTER */}

//       <Footer setPage={navigate} />


//     </div>

//   );

// }


// new app jsx 



import React, {
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  motion,
  AnimatePresence,
  useReducedMotion,
} from "motion/react";

import {
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";


/* Components */

import Header from "./components/Header";
import HeroSection from "./components/HeroSection";
import HowSection from "./components/HowSection";
import Footer from "./components/Footer";

import RegistrationForm from "./components/RegistrationForm";
import CricketAnimation from "./components/CricketAnimation";
import AdminDashboard from "./components/AdminDashboard";
import StatusPage from "./components/StatusPage";


/* Configuration */

import config from "./utils/tournamentConfig";


/* ===============================
   RESTORE THE CURRENT PAGE AFTER REFRESH
   sessionStorage survives page refreshes in the same tab.
================================ */

const PAGE_STORAGE_KEY = "ppl_tournament_current_page";
const PLAYER_STORAGE_KEY = "ppl_tournament_registered_player";
const VALID_PAGES = ["home", "register", "preview", "status", "admin"];

function readSavedNavigation() {
  try {
    const savedPage = window.sessionStorage.getItem(PAGE_STORAGE_KEY);
    const savedPlayerText = window.sessionStorage.getItem(PLAYER_STORAGE_KEY);
    const savedPlayer = savedPlayerText ? JSON.parse(savedPlayerText) : null;

    const page = VALID_PAGES.includes(savedPage) ? savedPage : "home";

    // The success page needs its player details to render. If unavailable,
    // safely return to Home instead of showing an empty page.
    if (page === "preview" && !savedPlayer) {
      return { page: "home", registeredPlayer: null };
    }

    return { page, registeredPlayer: savedPlayer };
  } catch {
    return { page: "home", registeredPlayer: null };
  }
}


export default function App() {

  const reduceMotion = useReducedMotion();

  const [initialNavigation] = useState(() => readSavedNavigation());

  const [page, setPage] = useState(initialNavigation.page);

  const [showIntro, setShowIntro] = useState(false);

  const [registeredPlayer, setRegisteredPlayer] =
    useState(initialNavigation.registeredPlayer);


  /* ===============================
     PAGE NAVIGATION
  ================================ */

  const navigate = useCallback(
    (target) => {

      if (target === "register") {

        if (page === "register") return;

        if (reduceMotion) {

          setPage("register");

        } else {

          // If the browser is refreshed during the intro animation, reopen
          // the Registration page instead of returning to Home.
          try {
            window.sessionStorage.setItem(PAGE_STORAGE_KEY, "register");
          } catch {
            // Ignore unavailable browser storage.
          }

          setShowIntro(true);

        }

        return;
      }

      setShowIntro(false);
      setPage(target);

    },
    [page, reduceMotion]
  );


  /* ===============================
     ANIMATION COMPLETE
  ================================ */

  const finishIntro = useCallback(() => {

    setShowIntro(false);

  }, []);


  /* Open Form After Overlay Exit */

  const openRegistration = useCallback(() => {

    setPage("register");

  }, []);


  /* ===============================
     SAVE CURRENT PAGE FOR REFRESH
  ================================ */

  useEffect(() => {
    try {
      window.sessionStorage.setItem(PAGE_STORAGE_KEY, page);

      if (page === "preview" && registeredPlayer) {
        window.sessionStorage.setItem(
          PLAYER_STORAGE_KEY,
          JSON.stringify(registeredPlayer)
        );
      } else {
        // Keep player details only while the success/preview page is active.
        window.sessionStorage.removeItem(PLAYER_STORAGE_KEY);
      }
    } catch (error) {
      // The app should still work if browser storage is unavailable.
      console.warn("Could not save the current page:", error);
    }
  }, [page, registeredPlayer]);


  /* ===============================
     DOCUMENT TITLE & SCROLL
  ================================ */

  useEffect(() => {

    document.title = config.websiteName;

    window.scrollTo({
      top: 0,
      behavior: "instant",
    });

  }, [page]);


  /* ===============================
     REGISTRATION SUCCESS
  ================================ */

  function registrationSuccess(player) {

    setRegisteredPlayer(player);

    setPage("preview");

  }


  return (

    <div className="flex min-h-screen flex-col bg-[#F5F8F4]">


      {/* FULLSCREEN CRICKET INTRO */}

      <AnimatePresence
        onExitComplete={openRegistration}
      >

        {showIntro && (

          <CricketAnimation
            key="registration-intro"
            onComplete={finishIntro}
          />

        )}

      </AnimatePresence>


      {/* HEADER */}

      <Header
        page={page}
        setPage={navigate}
      />


      {/* MAIN CONTENT */}

      <main className="min-w-0 flex-1">


        {/* HOME PAGE */}

        {page === "home" && (

          <>

            <HeroSection
              onRegister={() => navigate("register")}
              onStatus={() => navigate("status")}
            />

            <HowSection />

          </>

        )}


        {/* REGISTRATION PAGE */}

        {page === "register" && !showIntro && (

          <RegistrationForm
            onBack={() => navigate("home")}
            onSuccess={registrationSuccess}
          />

        )}


        {/* APPLICATION SUCCESS */}

        {page === "preview" && registeredPlayer && (

          <section className="px-4 py-12 sm:px-6 sm:py-20">

            <motion.div

              initial={
                reduceMotion
                  ? false
                  : {
                      opacity: 0,
                      scale: 0.95,
                      y: 20,
                    }
              }

              animate={{
                opacity: 1,
                scale: 1,
                y: 0,
              }}

              transition={{ duration: 0.5 }}

              className="mx-auto max-w-xl overflow-hidden rounded-3xl border-2 border-green-200 bg-white text-center shadow-xl"

            >

              {/* Success Header */}

              <div className="bg-linear-to-br from-[#092D21] to-[#18583E] p-8 text-white sm:p-10">

                <motion.div

                  initial={
                    reduceMotion
                      ? false
                      : { scale: 0 }
                  }

                  animate={{ scale: 1 }}

                  transition={{
                    duration: 0.4,
                  }}

                  className="mx-auto mb-5 grid h-20 w-20 place-items-center rounded-full border border-white/20 bg-white/10 text-amber-400"

                >

                  <CheckCircle2
                    size={44}
                    strokeWidth={1.8}
                  />

                </motion.div>


                <h2 className="text-2xl font-black sm:text-3xl">

                  নিবন্ধন সফল হয়েছে!

                </h2>


                <p className="mt-3 text-sm text-white/70">

                  তোমার আবেদন সফলভাবে জমা হয়েছে।

                </p>

              </div>


              {/* Player Information */}

              <div className="p-6 sm:p-8">

                {registeredPlayer.photo && (

                  <img

                    src={registeredPlayer.photo}

                    alt="খেলোয়াড়ের ছবি"

                    className="mx-auto mb-5 h-24 w-24 rounded-2xl border-4 border-green-100 object-cover shadow-md"

                  />

                )}


                <p className="text-sm text-gray-500">

                  খেলোয়াড়ের নাম

                </p>


                <h3 className="mt-2 text-xl font-bold text-[#092D21]">

                  {registeredPlayer.name}

                </h3>


                <div className="mt-6 rounded-2xl border-2 border-dashed border-[#A9CCB2] bg-[#F4FAF3] p-5">

                  <p className="text-xs font-semibold text-[#18583E]">

                    রেজিস্ট্রেশন আইডি

                  </p>


                  <strong className="mt-3 block break-all text-2xl font-black tracking-wider text-[#092D21]">

                    {registeredPlayer.id}

                  </strong>

                </div>


                <p className="mt-5 text-sm leading-7 text-gray-500">

                  রেজিস্ট্রেশন আইডি সংরক্ষণ করো।
                  পরবর্তীতে এটি দিয়ে আবেদনের অবস্থা
                  যাচাই করতে পারবে।

                </p>


                <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-2">

                  <button

                    type="button"

                    onClick={() => navigate("home")}

                    className="flex items-center justify-center gap-2 rounded-xl border-2 border-green-200 px-4 py-3.5 text-sm font-bold text-[#18583E] transition hover:bg-green-50"

                  >

                    <ArrowLeft size={17} />

                    হোমে ফিরে যাও

                  </button>


                  <button

                    type="button"

                    onClick={() => navigate("status")}

                    className="flex items-center justify-center gap-2 rounded-xl bg-[#18583E] px-4 py-3.5 text-sm font-bold text-white transition hover:bg-[#092D21]"

                  >

                    আবেদন দেখো

                    <ArrowRight size={17} />

                  </button>

                </div>

              </div>

            </motion.div>

          </section>

        )}


        {/* APPLICATION STATUS PAGE */}

        {page === "status" && (

          <StatusPage

            onBack={() => navigate("home")}

          />

        )}


        {/* ADMIN DASHBOARD */}

        {page === "admin" && (

          <AdminDashboard

            onBack={() => navigate("home")}

          />

        )}


      </main>


      {/* FOOTER */}

      <Footer setPage={navigate} />


    </div>

  );

}
