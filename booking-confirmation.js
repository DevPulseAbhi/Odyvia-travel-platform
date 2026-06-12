import { doc, getDoc } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
import { auth, db } from "./firebase-config.js";
import { redirectToLogin } from "./auth-redirect.js";

const LATEST_BOOKING_KEY = "odyviaLatestBooking";

document.addEventListener("DOMContentLoaded", () => {
  protectAndLoadConfirmation();
});

function protectAndLoadConfirmation() {
  let hasInitialized = false;
  const unsubscribe = onAuthStateChanged(auth, async (user) => {
    if (!user) {
      unsubscribe();
      redirectToLogin();
      return;
    }

    if (hasInitialized) return;
    hasInitialized = true;
    unsubscribe();

    try {
      const bookingRef = resolveBookingRef();
      if (!bookingRef) {
        renderEmptyState();
        return;
      }

      const snapshot = await getDoc(doc(db, "bookings", bookingRef));
      if (!snapshot.exists()) {
        renderEmptyState();
        return;
      }

      const booking = {
        id: snapshot.id,
        ...snapshot.data(),
      };

      if (booking.userId !== user.uid) {
        renderEmptyState();
        return;
      }

      renderConfirmation(booking);
    } catch (error) {
      console.error("Failed to load booking confirmation:", error);
      renderEmptyState();
    }
  });
}

function resolveBookingRef() {
  const params = new URLSearchParams(window.location.search);
  const fromQuery = params.get("ref");
  if (fromQuery) return fromQuery;

  try {
    const stored = JSON.parse(localStorage.getItem(LATEST_BOOKING_KEY) || "null");
    return stored?.ref || "";
  } catch (error) {
    return "";
  }
}

function renderConfirmation(booking) {
  toggleVisibility("confirmationCard", true);
  toggleVisibility("confirmationEmpty", false);

  document.title = `Odyvia | ${booking.bookingId || "Booking Confirmed"}`;
  setText("confirmationBookingId", booking.bookingId || booking.id || "Confirmed");
  setText("confirmationLeadText", `Your ${booking.packageLabel || "trip"} for ${booking.destination || "your destination"} has been confirmed.`);
  setText("confirmationDestination", booking.destination || "Trip Destination");
  setText("confirmationPackage", booking.packageLabel || booking.packageType || "Package");
  setText("confirmationDuration", booking.tripDuration || "To be confirmed");
  setText("confirmationTravelDate", formatDate(booking.travelDate));
  setText("confirmationTravelers", String(booking.travelerCount || booking.travelers || booking.totalTravelers || 1));
  setText("confirmationPickup", booking.pickupCity || "Not provided");
  setText("confirmationPaymentMethod", booking.paymentMethod || booking.payment?.methodLabel || "Payment");
  setText("confirmationPaymentStatus", booking.paymentStatus || booking.payment?.status || "Paid");
  setText("confirmationTransactionId", booking.transactionId || booking.payment?.transactionId || "Not available");
  setText("confirmationAmount", formatPrice(booking.totalPrice || booking.payment?.amount || booking.priceBreakdown?.total || 0));
  setText("confirmationPaidOn", formatDateTime(booking.confirmedAt || booking.payment?.paidAt || booking.bookingTimestamp));
  setText("confirmationPaymentDetail", resolvePaymentDetail(booking.payment || {}, booking.paymentMethod));
  setText("confirmationLeadName", booking.leadTraveler?.fullName || "Traveler");
  setText("confirmationLeadEmail", booking.leadTraveler?.email || booking.userEmail || "Not provided");
  setText("confirmationLeadPhone", booking.leadTraveler?.phone || "Not provided");
  setText("confirmationRequests", booking.specialRequests || "Not provided");
}

function renderEmptyState() {
  toggleVisibility("confirmationCard", false);
  toggleVisibility("confirmationEmpty", true);
}

function resolvePaymentDetail(payment, fallback) {
  if (payment.maskedUpiId) return payment.maskedUpiId;
  if (payment.maskedCard) return payment.maskedCard;
  if (payment.bankName) return payment.bankName;
  if (payment.walletProvider && payment.maskedWalletPhone) return `${payment.walletProvider} (${payment.maskedWalletPhone})`;
  if (payment.walletProvider) return payment.walletProvider;
  return fallback || "Secure demo checkout";
}

function toggleVisibility(id, isVisible) {
  const element = document.getElementById(id);
  if (!element) return;
  element.hidden = !isVisible;
}

function setText(id, value) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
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
