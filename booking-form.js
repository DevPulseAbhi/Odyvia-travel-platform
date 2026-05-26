import { addDoc, collection } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
import { auth, db } from "./firebase-config.js";
import { redirectToLogin } from "./auth-redirect.js";

const PACKAGE_TIERS = ["basic", "standard", "premium"];
const CHILD_MULTIPLIER = 0.5;
const TAX_RATE = 0.05;

const tripCatalog = {
  lakshadweep: {
    name: "Lakshadweep Escape",
    duration: "4 Days / 3 Nights",
    image: "Places/Lakshadweep/Lakshadweep-1.jpg",
    packages: {
      basic: { label: "Basic Package", title: "Lagoon Lite", adultPrice: 18999 },
      standard: { label: "Standard Package", title: "Coral Comfort", adultPrice: 25999 },
      premium: { label: "Premium Package", title: "Island Luxe", adultPrice: 36999 },
    },
  },
  manali: {
    name: "Manali Mountain Retreat",
    duration: "5 Days / 4 Nights",
    image: "Places/Manali/Manali-1.jpg",
    packages: {
      basic: { label: "Basic Package", title: "Pine Trail", adultPrice: 14999 },
      standard: { label: "Standard Package", title: "Snowline Escape", adultPrice: 21999 },
      premium: { label: "Premium Package", title: "Himalayan Luxe", adultPrice: 32999 },
    },
  },
  goa: {
    name: "Goa Beach Break",
    duration: "4 Days / 3 Nights",
    image: "Places/Goa/Goa-1.jpeg",
    packages: {
      basic: { label: "Basic Package", title: "Beach Basic", adultPrice: 12999 },
      standard: { label: "Standard Package", title: "Coastal Classic", adultPrice: 19999 },
      premium: { label: "Premium Package", title: "Villa Vibe", adultPrice: 30999 },
    },
  },
  bali: {
    name: "Bali Island Journey",
    duration: "6 Days / 5 Nights",
    image: "Places/Bali/Bali-1.jpg",
    packages: {
      basic: { label: "Basic Package", title: "Ubud Starter", adultPrice: 42999 },
      standard: { label: "Standard Package", title: "Island Signature", adultPrice: 55999 },
      premium: { label: "Premium Package", title: "Bali Luxe", adultPrice: 72999 },
    },
  },
  paris: {
    name: "Paris City Romance",
    duration: "5 Days / 4 Nights",
    image: "Places/Paris/Paris-1.jpg",
    packages: {
      basic: { label: "Basic Package", title: "Paris Essentials", adultPrice: 79999 },
      standard: { label: "Standard Package", title: "Museum and River", adultPrice: 94999 },
      premium: { label: "Premium Package", title: "Paris Luxe", adultPrice: 118999 },
    },
  },
  maldives: {
    name: "Maldives Water Villa Escape",
    duration: "5 Days / 4 Nights",
    image: "Places/Maldives/Maldives-1.jpg",
    packages: {
      basic: { label: "Basic Package", title: "Lagoon Stay", adultPrice: 64999 },
      standard: { label: "Standard Package", title: "Water Villa Bliss", adultPrice: 82999 },
      premium: { label: "Premium Package", title: "Honeymoon Luxe", adultPrice: 108999 },
    },
  },
  ladakh: {
    name: "Ladakh High Pass Adventure",
    duration: "6 Days / 5 Nights",
    image: "Places/Ladakh/Ladakh-1.jpg",
    packages: {
      basic: { label: "Basic Package", title: "Leh Explorer", adultPrice: 24999 },
      standard: { label: "Standard Package", title: "Passes and Lakes", adultPrice: 34999 },
      premium: { label: "Premium Package", title: "Ladakh Expedition", adultPrice: 48999 },
    },
  },
  rishikesh: {
    name: "Haridwar and Rishikesh Adventure Retreat",
    duration: "4 Days / 3 Nights",
    image: "Places/Rishikesh/Rishikesh-1.jpg",
    packages: {
      basic: { label: "Basic Package", title: "Basic", adultPrice: 12999 },
      standard: { label: "Standard Package", title: "Standard", adultPrice: 18999 },
      premium: { label: "Premium Package", title: "Premium", adultPrice: 27999 },
    },
  },
};

const state = {
  destinationKey: "rishikesh",
  packageKey: "premium",
  adults: 1,
  children: 0,
};

document.addEventListener("DOMContentLoaded", () => {
  protectAndInitBookingForm();
});

function protectAndInitBookingForm() {
  let hasInitialized = false;
  const unsubscribe = onAuthStateChanged(auth, (user) => {
    if (!user) {
      unsubscribe();
      redirectToLogin();
      return;
    }

    if (hasInitialized) return;
    hasInitialized = true;
    unsubscribe();

    hydrateSelection();
    setMinimumDate();
    initFloatingFields();
    initCounters();
    initForm();
    renderTravelerCards();
    updatePriceSummary();
  });
}

function hydrateSelection() {
  const params = new URLSearchParams(window.location.search);
  const destinationKey = normalizeKey(params.get("destination") || "rishikesh");
  const packageKey = normalizeKey(params.get("package") || "premium");

  state.destinationKey = tripCatalog[destinationKey] ? destinationKey : "rishikesh";
  state.packageKey = PACKAGE_TIERS.includes(packageKey) ? packageKey : "premium";

  const trip = getCurrentTrip();
  const selectedPackage = getSelectedPackage();

  document.title = `Odyvia | ${selectedPackage.label}`;
  setText("packageBadge", selectedPackage.label);
  setText("selectedDestination", trip.name);
  setText("selectedDuration", trip.duration);
  setText("adultBasePrice", formatPrice(selectedPackage.adultPrice));
  setText("summaryPackage", `${selectedPackage.label} - ${selectedPackage.title}`);
}

function initFloatingFields() {
  document.querySelectorAll(".floating-field input, .floating-field textarea").forEach((field) => {
    const wrapper = field.closest(".floating-field");
    const sync = () => wrapper.classList.toggle("is-filled", Boolean(field.value));
    field.addEventListener("input", sync);
    sync();
  });
}

function initCounters() {
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".counter-btn");
    if (!button) return;

    const counter = button.dataset.counter;
    const action = button.dataset.action;
    const nextValue = state[counter] + (action === "increase" ? 1 : -1);

    if (counter === "adults") {
      state.adults = Math.max(1, nextValue);
    }

    if (counter === "children") {
      state.children = Math.max(0, nextValue);
    }

    updateCounterText();
    renderTravelerCards();
    updatePriceSummary();
  });

  updateCounterText();
}

function updateCounterText() {
  setText("adultCount", String(state.adults));
  setText("childCount", String(state.children));
}

function renderTravelerCards() {
  const travelerList = document.getElementById("travelerList");
  const totalTravelers = state.adults + state.children;

  travelerList.innerHTML = Array.from({ length: totalTravelers }, (_, index) => {
    const travelerNumber = index + 1;
    const isChild = index >= state.adults;
    const travelerType = isChild ? "Child traveler" : "Adult traveler";
    const ageHint = isChild ? "Age below 12" : "Age 12 and above";

    return `
      <article class="traveler-card">
        <div class="traveler-card-header">
          <h3>Traveler ${travelerNumber}</h3>
          <p>${travelerType} - ${ageHint}</p>
        </div>
        <div class="field-grid two-column">
          <div class="floating-field">
            <input id="travelerName${travelerNumber}" name="travelerName${travelerNumber}" type="text" placeholder=" " required>
            <label for="travelerName${travelerNumber}">Full Name</label>
            <p class="field-error" id="travelerName${travelerNumber}Error"></p>
          </div>
          <div class="floating-field">
            <input id="travelerAge${travelerNumber}" name="travelerAge${travelerNumber}" type="number" min="1" max="99" placeholder=" " required data-traveler-age="${isChild ? "child" : "adult"}">
            <label for="travelerAge${travelerNumber}">Age</label>
            <p class="field-error" id="travelerAge${travelerNumber}Error"></p>
          </div>
        </div>
        <div class="field-grid">
          <div class="floating-field">
            <select id="travelerGender${travelerNumber}" name="travelerGender${travelerNumber}" required>
              <option value="">Select gender</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
            <label for="travelerGender${travelerNumber}">Gender</label>
            <p class="field-error" id="travelerGender${travelerNumber}Error"></p>
          </div>
        </div>
      </article>
    `;
  }).join("");

  document.querySelectorAll(".traveler-card select").forEach((select) => {
    select.classList.add("traveler-select");
    const wrapper = select.closest(".floating-field");
    const sync = () => wrapper.classList.toggle("is-filled", Boolean(select.value));
    select.addEventListener("change", sync);
    sync();
  });

  initFloatingFields();
}

function updatePriceSummary() {
  const pricing = getPricingBreakdown();

  setText("summaryAdults", `${state.adults} x ${formatPrice(pricing.adultUnit)}`);
  setText("summaryChildren", `${state.children} x ${formatPrice(pricing.childUnit)}`);
  setText("summarySubtotal", formatPrice(pricing.subtotal));
  setText("summaryTaxes", formatPrice(pricing.taxes));
  setText("summaryTotal", formatPrice(pricing.total));
}

function initForm() {
  const form = document.getElementById("bookingForm");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();

    if (!validateForm()) return;

    const button = document.getElementById("confirmBookingBtn");
    const note = document.getElementById("formNote");
    const label = button.querySelector(".btn-label");

    button.classList.add("is-loading");
    button.disabled = true;
    note.textContent = "";
    if (label) label.textContent = "Saving Booking...";

    try {
      const booking = buildBookingRecord();
      await addDoc(collection(db, "bookings"), booking);
      form.reset();
      state.adults = 1;
      state.children = 0;
      updateCounterText();
      renderTravelerCards();
      initFloatingFields();
      updatePriceSummary();
      setMinimumDate();
      note.textContent = "Booking captured successfully. You can review it anytime from your profile.";
    } catch (error) {
      console.error("Failed to save booking:", error);
      note.textContent = "We could not save your booking right now. Please try again.";
    } finally {
      button.classList.remove("is-loading");
      button.disabled = false;
      if (label) label.textContent = "Confirm Booking";
    }
  });
}

function buildBookingRecord() {
  const user = auth.currentUser;
  if (!user) {
    console.error("Cannot save booking: no authenticated user.");
    throw new Error("unauthenticated");
  }

  const trip = getCurrentTrip();
  const selectedPackage = getSelectedPackage();
  const pricing = getPricingBreakdown();
  const travelers = collectTravelerDetails();
  const leadName = document.getElementById("leadName").value.trim();
  const leadEmail = document.getElementById("leadEmail").value.trim();
  const leadPhone = document.getElementById("leadPhone").value.trim();
  const travelDate = document.getElementById("travelDate").value;
  const pickupCity = document.getElementById("pickupCity").value.trim();
  const specialRequests = document.getElementById("specialRequests").value.trim();
  const bookingTimestamp = new Date().toISOString();

  return {
    userId: user.uid,
    destination: trip.name,
    destinationKey: state.destinationKey,
    image: trip.image,
    selectedPackage: state.packageKey,
    packageType: state.packageKey,
    packageLabel: `${selectedPackage.label} - ${selectedPackage.title}`,
    travelerCount: state.adults + state.children,
    travelers: state.adults + state.children,
    travelerDetails: travelers,
    leadTraveler: {
      fullName: leadName,
      email: leadEmail,
      phone: leadPhone,
    },
    travelDate,
    pickupCity,
    specialRequests,
    priceBreakdown: {
      adultCount: state.adults,
      childCount: state.children,
      adultUnitPrice: pricing.adultUnit,
      childUnitPrice: pricing.childUnit,
      subtotal: pricing.subtotal,
      taxes: pricing.taxes,
      total: pricing.total,
    },
    totalPrice: pricing.total,
    status: "Pending",
    bookingTimestamp,
    createdAt: bookingTimestamp,
  };
}

function collectTravelerDetails() {
  return Array.from(document.querySelectorAll(".traveler-card")).map((card, index) => {
    const travelerNumber = index + 1;
    return {
      fullName: document.getElementById(`travelerName${travelerNumber}`).value.trim(),
      age: Number(document.getElementById(`travelerAge${travelerNumber}`).value),
      gender: document.getElementById(`travelerGender${travelerNumber}`).value,
      type: travelerNumber > state.adults ? "child" : "adult",
    };
  });
}

function getPricingBreakdown() {
  const selectedPackage = getSelectedPackage();
  const adultUnit = selectedPackage.adultPrice;
  const childUnit = Math.round(adultUnit * CHILD_MULTIPLIER);
  const adultTotal = state.adults * adultUnit;
  const childTotal = state.children * childUnit;
  const subtotal = adultTotal + childTotal;
  const taxes = Math.round(subtotal * TAX_RATE);
  const total = subtotal + taxes;

  return { adultUnit, childUnit, subtotal, taxes, total };
}

function validateForm() {
  let valid = true;

  valid = validateRequired("leadName", "Please enter the lead traveler's full name.") && valid;
  valid = validateEmail("leadEmail", "Please enter a valid email address.") && valid;
  valid = validatePhone("leadPhone", "Please enter a valid phone number.") && valid;
  valid = validateRequired("travelDate", "Please choose a travel date.") && valid;

  document.querySelectorAll(".traveler-card").forEach((card, index) => {
    const travelerNumber = index + 1;
    const nameId = `travelerName${travelerNumber}`;
    const ageId = `travelerAge${travelerNumber}`;
    const genderId = `travelerGender${travelerNumber}`;
    const ageField = document.getElementById(ageId);
    const ageType = ageField.dataset.travelerAge;

    valid = validateRequired(nameId, `Enter full name for Traveler ${travelerNumber}.`) && valid;
    valid = validateAge(ageId, ageType, `Enter a valid age for Traveler ${travelerNumber}.`) && valid;
    valid = validateSelect(genderId, `Select gender for Traveler ${travelerNumber}.`) && valid;
  });

  return valid;
}

function validateRequired(id, message) {
  const field = document.getElementById(id);
  if (field.value.trim()) return true;
  setFieldError(field, message);
  return false;
}

function validateEmail(id, message) {
  const field = document.getElementById(id);
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) return true;
  setFieldError(field, message);
  return false;
}

function validatePhone(id, message) {
  const field = document.getElementById(id);
  if (/^[0-9+\-\s]{10,15}$/.test(field.value.trim())) return true;
  setFieldError(field, message);
  return false;
}

function validateAge(id, travelerType, message) {
  const field = document.getElementById(id);
  const age = Number(field.value);

  if (!Number.isFinite(age) || age <= 0 || age > 99) {
    setFieldError(field, message);
    return false;
  }

  if (travelerType === "child" && age >= 12) {
    setFieldError(field, "Child traveler must be below 12 years.");
    return false;
  }

  if (travelerType === "adult" && age < 12) {
    setFieldError(field, "Adult traveler must be 12 or older.");
    return false;
  }

  return true;
}

function validateSelect(id, message) {
  const field = document.getElementById(id);
  if (field.value) return true;
  setFieldError(field, message);
  return false;
}

function setFieldError(field, message) {
  const wrapper = field.closest(".floating-field");
  const error = document.getElementById(`${field.id}Error`);
  wrapper.classList.add("has-error");
  error.textContent = message;
}

function clearErrors() {
  document.querySelectorAll(".floating-field").forEach((field) => field.classList.remove("has-error"));
  document.querySelectorAll(".field-error").forEach((error) => {
    error.textContent = "";
  });
}

function setMinimumDate() {
  const dateField = document.getElementById("travelDate");
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  dateField.min = `${yyyy}-${mm}-${dd}`;
}

function getCurrentTrip() {
  return tripCatalog[state.destinationKey];
}

function getSelectedPackage() {
  return getCurrentTrip().packages[state.packageKey];
}

function setText(id, value) {
  document.getElementById(id).textContent = value;
}

function formatPrice(value) {
  return `Rs. ${Math.round(value).toLocaleString("en-IN")}`;
}

function normalizeKey(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
}
