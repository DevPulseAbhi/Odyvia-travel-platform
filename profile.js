import { getDocs, collection, deleteDoc, doc, query, where } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
import { auth, db } from "./firebase-config.js";

const STORAGE_KEYS = {
  currentUser: "odyviaCurrentUser",
};

document.addEventListener("DOMContentLoaded", () => {
  initProfile();
});

function initProfile() {
  bindLogout();
  bindBookingActions();

  onAuthStateChanged(auth, async (user) => {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.currentUser);
      renderGuestState();
      return;
    }

    const profileUser = {
      name: user.displayName || deriveNameFromEmail(user.email) || "Traveler",
      email: user.email || "No email available",
      uid: user.uid,
      memberSince: user.metadata?.creationTime ? new Date(user.metadata.creationTime).getFullYear() : 2026,
    };

    localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(profileUser));
    renderUserState(profileUser);

    try {
      const bookings = await loadUserBookings(user.uid);
      renderTrips(bookings);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
      renderTrips([]);
    }
  });
}

async function loadUserBookings(uid) {
  const bookingsQuery = query(collection(db, "bookings"), where("userId", "==", uid));
  const snapshot = await getDocs(bookingsQuery);

  return snapshot.docs.map((entry) => ({
    id: entry.id,
    ...entry.data(),
  }));
}

function bindBookingActions() {
  const tripGrid = document.getElementById("tripGrid");
  if (!tripGrid) return;

  tripGrid.addEventListener("click", async (event) => {
    const button = event.target.closest(".cancel-booking-btn");
    if (!button) return;

    const tripCard = button.closest(".trip-card");
    const bookingId = tripCard?.dataset.bookingId;
    if (!tripCard || !bookingId) return;

    button.disabled = true;
    button.textContent = "Cancelling...";

    try {
      await deleteDoc(doc(db, "bookings", bookingId));
      tripCard.remove();
      syncEmptyState();
    } catch (error) {
      console.error("Failed to cancel booking:", error);
      button.disabled = false;
      button.textContent = "Cancel Booking";
    }
  });
}

function syncEmptyState() {
  const tripGrid = document.getElementById("tripGrid");
  const emptyState = document.getElementById("emptyState");
  if (!tripGrid || !emptyState) return;

  const remainingTrips = tripGrid.querySelectorAll(".trip-card").length;
  emptyState.classList.toggle("is-visible", remainingTrips === 0);
}

function bindLogout() {
  const logoutButton = document.getElementById("logoutButton");
  if (!logoutButton) return;

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Logging out...";

    try {
      await signOut(auth);
      localStorage.removeItem(STORAGE_KEYS.currentUser);
      renderGuestState();
      window.location.replace("login.html");
    } catch (error) {
      console.error("Failed to log out:", error);
      logoutButton.disabled = false;
      logoutButton.textContent = "Logout";
    }
  });
}

function renderGuestState() {
  setText("profileName", "Guest User");
  setText("profileEmail", "Login to manage your bookings and profile.");
  setText("memberSince", "Member since 2026");
  setText("profileAvatar", "G");
  toggleActions(true);
  renderTrips([]);
}

function renderUserState(user) {
  setText("profileName", user.name);
  setText("profileEmail", user.email);
  setText("memberSince", `Member since ${user.memberSince || 2026}`);
  setText("profileAvatar", user.name.charAt(0).toUpperCase());
  toggleActions(false);

  const logoutButton = document.getElementById("logoutButton");
  if (logoutButton) {
    logoutButton.disabled = false;
    logoutButton.textContent = "Logout";
  }
}

function toggleActions(isGuest) {
  const guestActions = document.getElementById("guestActions");
  const memberActions = document.getElementById("memberActions");

  if (guestActions) {
    guestActions.style.display = isGuest ? "flex" : "none";
  }

  if (memberActions) {
    memberActions.hidden = isGuest;
    memberActions.style.display = isGuest ? "none" : "flex";
  }
}

function renderTrips(bookings) {
  const tripGrid = document.getElementById("tripGrid");
  const emptyState = document.getElementById("emptyState");

  if (!bookings.length) {
    tripGrid.innerHTML = "";
    emptyState.classList.add("is-visible");
    return;
  }

  emptyState.classList.remove("is-visible");
  tripGrid.innerHTML = bookings
    .sort((a, b) => new Date(b.bookingTimestamp || b.createdAt || 0) - new Date(a.bookingTimestamp || a.createdAt || 0))
    .map((booking) => {
      const status = normalizeStatus(booking.status || "Pending");
      const image = booking.image || "Places/Rishikesh/Rishikesh-1.jpg";
      const travelers = booking.travelerCount || booking.travelers || booking.totalTravelers || 1;

      return `
        <article class="trip-card" data-booking-id="${escapeHtml(booking.id || "")}">
          <div class="trip-image" style="background-image: url('${escapeHtml(image)}');"></div>
          <div class="trip-body">
            <div class="trip-top">
              <div>
                <h3>${escapeHtml(booking.destination || "Trip Booking")}</h3>
                <p class="trip-package">${escapeHtml(booking.packageLabel || booking.selectedPackage || booking.packageType || "Package")}</p>
              </div>
              <span class="status-badge status-${status.toLowerCase()}">${escapeHtml(status)}</span>
            </div>
            <div class="trip-meta">
              <div class="trip-meta-item">
                <span>Travel Date</span>
                <strong>${escapeHtml(formatDate(booking.travelDate))}</strong>
              </div>
              <div class="trip-meta-item">
                <span>Travelers</span>
                <strong>${escapeHtml(String(travelers))}</strong>
              </div>
            </div>
            <div class="trip-actions">
              <button type="button" class="profile-btn secondary cancel-booking-btn">Cancel Booking</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function normalizeStatus(status) {
  const normalized = String(status).toLowerCase();
  if (normalized === "confirmed") return "Confirmed";
  if (normalized === "cancelled") return "Cancelled";
  return "Pending";
}

function formatDate(value) {
  if (!value) return "To be confirmed";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function deriveNameFromEmail(email) {
  if (!email) return "";
  const name = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });
}
