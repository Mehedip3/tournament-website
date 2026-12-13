
import config from "./tournamentConfig";

export const initialForm = {
  name: "",
  dob: "",
  category: "Senior",
  role: "Batsman",
  father: "",
  address: "",
  phone: "",
  photo: "",
};

export const categories = config.categories;

export const roles = config.roles;

export const categoryBN = Object.fromEntries(
  categories.map((item) => [
    item.value,
    item.label,
  ])
);

export const roleBN = Object.fromEntries(
  roles.map((item) => [
    item.value,
    item.label,
  ])
);

export const jerseySizes = [
  "XS",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "3XL",
];

export const playerStatus = {
  PENDING: "PENDING",
  CONFIRMED: "CONFIRMED",
  REJECTED: "REJECTED",
};

export const statusBN = {
  PENDING: "অপেক্ষমাণ",
  CONFIRMED: "অনুমোদিত",
  REJECTED: "বাতিল",
};

export const photoSettings = {
  allowedTypes: [
    "image/jpeg",
    "image/png",
    "image/webp",
  ],

  maxSize: 12 * 1024 * 1024,

  width: 640,
  height: 640,
  quality: 0.8,
};

export const initialJersey = {
  number: "",
  size: "M",
};
