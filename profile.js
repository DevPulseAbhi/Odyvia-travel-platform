import { collection, doc, getDocs, query, updateDoc, where } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
import { auth, db } from "./firebase-config.js";
import { redirectToLogin } from "./auth-redirect.js";

const STORAGE_KEYS = {
  currentUser: "odyviaCurrentUser",
};

let isLoggingOut = false;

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

      if (isLoggingOut) {
        window.location.replace("login.html");
        return;
      }

      redirectToLogin("profile.html");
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
      renderBookingStats(bookings);
    } catch (error) {
      console.error("Failed to fetch bookings:", error);
      renderTrips([]);
      renderBookingStats([]);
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
    const toggleButton = event.target.closest(".view-toggle-btn");
    if (toggleButton) {
      const tripCard = toggleButton.closest(".trip-card");
      const details = tripCard?.querySelector(".trip-details");
      if (!tripCard || !details) return;

      const willExpand = !tripCard.classList.contains("is-expanded");
      tripCard.classList.toggle("is-expanded", willExpand);
      toggleButton.textContent = willExpand ? "View Less" : "View More";
      toggleButton.setAttribute("aria-expanded", String(willExpand));
      details.setAttribute("aria-hidden", String(!willExpand));
      return;
    }

    const button = event.target.closest(".cancel-booking-btn");
    if (!button) return;

    const tripCard = button.closest(".trip-card");
    const bookingId = tripCard?.dataset.bookingId;
    const statusBadge = tripCard?.querySelector(".status-badge");
    if (!tripCard || !bookingId) return;

    button.disabled = true;
    button.textContent = "Cancelling...";

    try {
      await updateDoc(doc(db, "bookings", bookingId), {
        status: "Cancelled",
        cancelledAt: new Date().toISOString(),
      });

      tripCard.dataset.status = "Cancelled";
      if (statusBadge) {
        statusBadge.textContent = "Cancelled";
        statusBadge.className = "status-badge status-cancelled";
      }
      button.textContent = "Cancelled";
      button.disabled = true;
      button.setAttribute("aria-disabled", "true");

      const bookings = Array.from(document.querySelectorAll(".trip-card")).map((card) => ({
        status: card.dataset.status || "Pending",
        travelDate: card.dataset.travelDate || "",
      }));
      renderBookingStatsFromCards(bookings);
    } catch (error) {
      console.error("Failed to cancel booking:", error);
      button.disabled = false;
      button.textContent = "Cancel Booking";
    }
  });
}

function bindLogout() {
  const logoutButton = document.getElementById("logoutButton");
  if (!logoutButton) return;

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    logoutButton.textContent = "Logging out...";
    isLoggingOut = true;

    try {
      await signOut(auth);
      localStorage.removeItem(STORAGE_KEYS.currentUser);
      renderGuestState();
      window.location.replace("login.html");
    } catch (error) {
      console.error("Failed to log out:", error);
      isLoggingOut = false;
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
  renderBookingStats([]);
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
      const bookingReference = booking.bookingId || booking.id || "Reference pending";
      const paymentMethod = booking.paymentMethod || booking.payment?.methodLabel || "Payment pending";
      const paymentStatus = booking.paymentStatus || booking.payment?.status || "Pending";
      const canCancel = status !== "Cancelled";

      return `
        <article class="trip-card" data-booking-id="${escapeHtml(booking.id || "")}" data-status="${escapeHtml(status)}" data-travel-date="${escapeHtml(booking.travelDate || "")}">
          <div class="trip-image" style="background-image: url('${escapeHtml(image)}');"></div>
          <div class="trip-body">
            <div class="trip-top">
              <div>
                <p class="trip-reference">${escapeHtml(bookingReference)}</p>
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
                <span>Travellers</span>
                <strong>${escapeHtml(String(travelers))}</strong>
              </div>
              <div class="trip-meta-item">
                <span>Payment</span>
                <strong>${escapeHtml(`${paymentMethod} - ${paymentStatus}`)}</strong>
              </div>
            </div>
            <div class="trip-details" aria-hidden="true">
              ${renderBookingDetails(booking)}
            </div>
            <div class="trip-actions">
              <a href="booking-confirmation.html?ref=${encodeURIComponent(booking.id || "")}" class="profile-btn secondary confirmation-link">Confirmation</a>
              <button type="button" class="profile-btn secondary view-toggle-btn" aria-expanded="false">View More</button>
              <button type="button" class="profile-btn secondary cancel-booking-btn" ${canCancel ? "" : 'disabled aria-disabled="true"'}>${canCancel ? "Cancel Booking" : "Cancelled"}</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

function renderBookingDetails(booking) {
  const details = [];
  const pickupCity = booking.pickupCity || "Not provided";
  const specialRequests = booking.specialRequests || "Not provided";
  const leadTraveler = booking.leadTraveler || {};
  const travelerDetails = Array.isArray(booking.travelerDetails) ? booking.travelerDetails : [];
  const pricing = booking.priceBreakdown || {};
  const payment = booking.payment || {};

  details.push(renderDetailRow("Booking ID", booking.bookingId || booking.id || "Not available"));
  details.push(renderDetailRow("Package name", booking.packageLabel || booking.selectedPackage || booking.packageType || "Package"));
  details.push(renderDetailRow("Travel date", formatDate(booking.travelDate)));
  details.push(renderDetailRow("Pickup city", pickupCity));
  details.push(renderDetailRow("Special requests", specialRequests));

  if (leadTraveler.fullName || leadTraveler.email || leadTraveler.phone) {
    details.push(`
      <div class="trip-detail-block">
        <h4>Lead Traveler</h4>
        <div class="trip-detail-list">
          ${renderDetailRow("Name", leadTraveler.fullName || "Not provided")}
          ${renderDetailRow("Email", leadTraveler.email || "Not provided")}
          ${renderDetailRow("Phone", leadTraveler.phone || "Not provided")}
        </div>
      </div>
    `);
  }

  if (travelerDetails.length) {
    details.push(`
      <div class="trip-detail-block">
        <h4>Traveler Details</h4>
        <div class="traveler-detail-grid">
          ${travelerDetails
            .map(
              (traveler, index) => `
                <div class="traveler-detail-card">
                  <h5>Traveler ${index + 1}</h5>
                  <div class="trip-detail-list">
                    ${renderDetailRow("Name", traveler.fullName || "Not provided")}
                    ${renderDetailRow("Age", traveler.age ? String(traveler.age) : "Not provided")}
                    ${renderDetailRow("Gender", traveler.gender || "Not provided")}
                    ${renderDetailRow("Type", traveler.type ? capitalizeWord(traveler.type) : "Not provided")}
                  </div>
                </div>
              `
            )
            .join("")}
        </div>
      </div>
    `);
  }

  if (Object.keys(pricing).length) {
    details.push(`
      <div class="trip-detail-block">
        <h4>Pricing</h4>
        <div class="trip-detail-list">
          ${renderDetailRow("Adult count", pricing.adultCount ? String(pricing.adultCount) : "0")}
          ${renderDetailRow("Child count", pricing.childCount ? String(pricing.childCount) : "0")}
          ${renderDetailRow("Adult fare", pricing.adultUnitPrice ? formatPrice(pricing.adultUnitPrice) : "Not provided")}
          ${renderDetailRow("Child fare", pricing.childUnitPrice ? formatPrice(pricing.childUnitPrice) : "Not provided")}
          ${renderDetailRow("Subtotal", pricing.subtotal ? formatPrice(pricing.subtotal) : "Not provided")}
          ${renderDetailRow("Taxes", pricing.taxes ? formatPrice(pricing.taxes) : "Not provided")}
          ${renderDetailRow("Total", booking.totalPrice ? formatPrice(booking.totalPrice) : pricing.total ? formatPrice(pricing.total) : "Not provided")}
        </div>
      </div>
    `);
  }

  if (booking.paymentMethod || Object.keys(payment).length) {
    details.push(`
      <div class="trip-detail-block">
        <h4>Payment</h4>
        <div class="trip-detail-list">
          ${renderDetailRow("Method", booking.paymentMethod || payment.methodLabel || "Not provided")}
          ${renderDetailRow("Status", booking.paymentStatus || payment.status || "Pending")}
          ${renderDetailRow("Transaction ID", booking.transactionId || payment.transactionId || "Not provided")}
          ${renderDetailRow("Payment detail", resolvePaymentDetail(payment))}
          ${renderDetailRow("Paid on", formatDateTime(booking.confirmedAt || payment.paidAt))}
        </div>
      </div>
    `);
  }

  if (booking.bookingTimestamp || booking.createdAt) {
    details.push(renderDetailRow("Booked on", formatDateTime(booking.bookingTimestamp || booking.createdAt)));
  }

  return `<div class="trip-detail-stack">${details.join("")}</div>`;
}

function renderBookingStats(bookings) {
  const stats = document.getElementById("bookingStats");
  if (!stats) return;

  if (!bookings.length) {
    stats.hidden = true;
    setText("statTotalBookings", "0");
    setText("statConfirmedBookings", "0");
    setText("statUpcomingDate", "No trip yet");
    return;
  }

  stats.hidden = false;
  setText("statTotalBookings", String(bookings.length));
  setText("statConfirmedBookings", String(bookings.filter((booking) => normalizeStatus(booking.status) === "Confirmed").length));
  setText("statUpcomingDate", resolveUpcomingTrip(bookings));
}

function renderBookingStatsFromCards(bookings) {
  const stats = document.getElementById("bookingStats");
  if (!stats) return;

  const normalizedBookings = bookings.map((booking) => ({
    status: booking.status,
    travelDate: booking.travelDate,
  }));

  stats.hidden = normalizedBookings.length === 0;
  setText("statTotalBookings", String(normalizedBookings.length));
  setText("statConfirmedBookings", String(normalizedBookings.filter((booking) => normalizeStatus(booking.status) === "Confirmed").length));
  setText("statUpcomingDate", resolveUpcomingTrip(normalizedBookings));
}

function resolveUpcomingTrip(bookings) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = bookings
    .map((booking) => new Date(booking.travelDate))
    .filter((date) => !Number.isNaN(date.getTime()) && date >= today)
    .sort((a, b) => a - b)[0];

  return upcoming ? formatDate(upcoming.toISOString()) : "No trip yet";
}

function renderDetailRow(label, value) {
  return `
    <div class="trip-detail-item">
      <span>${escapeHtml(label)}</span>
      <strong>${escapeHtml(value)}</strong>
    </div>
  `;
}

function resolvePaymentDetail(payment) {
  if (payment.maskedUpiId) return payment.maskedUpiId;
  if (payment.maskedCard) return payment.maskedCard;
  if (payment.bankName) return payment.bankName;
  if (payment.walletProvider && payment.maskedWalletPhone) return `${payment.walletProvider} (${payment.maskedWalletPhone})`;
  if (payment.walletProvider) return payment.walletProvider;
  return "Not provided";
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

function formatDateTime(value) {
  if (!value) return "Not available";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatPrice(value) {
  return `Rs. ${Math.round(Number(value) || 0).toLocaleString("en-IN")}`;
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

function capitalizeWord(value) {
  return String(value).charAt(0).toUpperCase() + String(value).slice(1);
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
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
