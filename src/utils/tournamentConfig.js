
const tournamentConfig = {

  /* Website Information */

  websiteName: "Tournament Registration",

  title: "TOURNAMENT",

  subtitle: "REGISTRATION",

  sportNameBN: "ক্রিকেট টুর্নামেন্ট",

  headline: "খেলা হবে জমজমাট!",

  tagline: "গর্বের সঙ্গে খেলো",

  eyebrow: "নতুন তারকাদের ক্রিকেট আসর",

  description:
    "মাঠে নামার সময় এখনই। ক্রিকেট টুর্নামেন্টে অনলাইন রেজিস্ট্রেশন শুরু।",


  /* Registration Settings */

  registration: {
    isOpen: true,
    fee: null,
    paymentNumber: "",
  },


  /* Website Theme */

  theme: {
    primary: "#092D21",
    secondary: "#18583E",
    accent: "#E5B83F",
    background: "#F5F8F4",
    lightGreen: "#E8F2DF",
    border: "#C8DFCD",
    hoverBorder: "#83B397",
  },


  /* Hero Images */

  heroImages: [
    "/hero/stadium-1.jfif",
    "/hero/ground-2.jfif",
    "/hero/ball-3.jfif",
    "/hero/wickets-4.jfif",
  ],

  sliderInterval: 5500,


  /* Player Categories */

  categories: [
    {
      value: "Junior",
      label: "জুনিয়র",
    },
    {
      value: "Senior",
      label: "সিনিয়র",
    },
    {
      value: "Open",
      label: "ওপেন",
    },
  ],


  /* Player Roles */

  roles: [
    {
      value: "Batsman",
      label: "ব্যাটসম্যান",
    },
    {
      value: "Bowler",
      label: "বোলার",
    },
    {
      value: "All-rounder",
      label: "অলরাউন্ডার",
    },
    {
      value: "Wicketkeeper",
      label: "উইকেটকিপার",
    },
  ],

};

export default tournamentConfig;
