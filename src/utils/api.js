
const API = "/api";

export async function request(
  path,
  options = {},
  adminPassword = ""
) {
  try {
    const response = await fetch(`${API}${path}`, {
      ...options,

      headers: {
        "Content-Type": "application/json",

        ...(adminPassword
          ? { "x-admin-password": String(adminPassword).trim() }
          : {}),

        ...(options.headers || {}),
      },
    });

    let data;

    try {
      data = await response.json();
    } catch {
      throw new Error(
        "সার্ভার সঠিক উত্তর দেয়নি। Netlify API চালু আছে কি না দেখো।"
      );
    }

    if (!response.ok) {
      throw new Error(
        data.error || "Request failed"
      );
    }

    return data;

  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "সার্ভারের সঙ্গে সংযোগ করা যাচ্ছে না।"
      );
    }

    throw error;
  }
}

// Player Registration
export function registerPlayer(formData) {
  return request("/register", {
    method: "POST",
    body: JSON.stringify(formData),
  });
}

// Application Status
export function getApplicationStatus(id, phone) {
  const params = new URLSearchParams({
    id: id.trim(),
    phone: phone.trim(),
  });

  return request(`/status?${params.toString()}`);
}

// Save Jersey Information
export function saveJerseyInfo(data) {
  return request("/jersey", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

// Admin Login & Player List
export function getAdminPlayers(password) {
  return request("/admin", {}, password);
}

// Approve Player
export function approvePlayer(id, password) {
  return request(
    "/approve",
    {
      method: "POST",
      body: JSON.stringify({ id }),
    },
    password
  );
}

// Reject Player
export function rejectPlayer(id, password) {
  return request(
    "/reject",
    {
      method: "POST",
      body: JSON.stringify({ id }),
    },
    password
  );
}
