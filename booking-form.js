import { collection, doc, setDoc } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
import { auth, db } from "./firebase-config.js";
import { redirectToLogin } from "./auth-redirect.js";

const PACKAGE_TIERS = ["basic", "standard", "premium"];
const CHILD_MULTIPLIER = 0.5;
const TAX_RATE = 0.05;
const LATEST_BOOKING_KEY = "odyviaLatestBooking";
const BOOKING_INTENT_KEY = "odyviaBookingIntent";

const PAYMENT_METHODS = {
  upi: { label: "UPI", loading: "Verifying UPI payment..." },
  card: { label: "Card", loading: "Authorising card payment..." },
  netbanking: { label: "Net Banking", loading: "Redirecting to bank gateway..." },
  wallet: { label: "Wallet", loading: "Confirming wallet payment..." },
};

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
  paymentMethod: "upi",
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
    initPaymentMethods();
    initInputFormatting();
    initLiveSummary();
    initForm();
    prefillLeadTraveler(user);
    renderTravelerCards();
    updateCheckoutSummary();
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
  setText("summaryDestination", trip.name);
}

function prefillLeadTraveler(user) {
  const leadName = document.getElementById("leadName");
  const leadEmail = document.getElementById("leadEmail");

  if (leadName && !leadName.value) {
    leadName.value = user.displayName || deriveNameFromEmail(user.email) || "";
  }

  if (leadEmail && !leadEmail.value) {
    leadEmail.value = user.email || "";
  }

  initFloatingFields();
}

function initFloatingFields() {
  document.querySelectorAll(".floating-field input, .floating-field textarea, .floating-field select").forEach((field) => {
    const wrapper = field.closest(".floating-field");
    if (!wrapper) return;

    if (!field.dataset.floatListenerBound) {
      const sync = () => wrapper.classList.toggle("is-filled", Boolean(field.value));
      field.addEventListener("input", sync);
      field.addEventListener("change", sync);
      field.dataset.floatListenerBound = "true";
    }

    wrapper.classList.toggle("is-filled", Boolean(field.value));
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
    updateCheckoutSummary();
  });

  updateCounterText();
}

function initPaymentMethods() {
  const paymentMethodGrid = document.getElementById("paymentMethodGrid");
  if (!paymentMethodGrid) return;

  paymentMethodGrid.addEventListener("change", (event) => {
    const input = event.target.closest('input[name="paymentMethod"]');
    if (!input) return;

    state.paymentMethod = input.value in PAYMENT_METHODS ? input.value : "upi";
    syncPaymentMethodUi();
    updateCheckoutSummary();
  });

  syncPaymentMethodUi();
}

function syncPaymentMethodUi() {
  document.querySelectorAll(".payment-method-card").forEach((card) => {
    const input = card.querySelector('input[name="paymentMethod"]');
    const isActive = Boolean(input && input.value === state.paymentMethod);
    card.classList.toggle("is-active", isActive);
  });

  document.querySelectorAll(".payment-panel").forEach((panel) => {
    const isActive = panel.dataset.methodPanel === state.paymentMethod;
    panel.classList.toggle("is-active", isActive);
    panel.hidden = !isActive;
  });
}

function initInputFormatting() {
  const cardNumber = document.getElementById("cardNumber");
  const cardExpiry = document.getElementById("cardExpiry");
  const cardCvv = document.getElementById("cardCvv");
  const walletPhone = document.getElementById("walletPhone");
  const leadPhone = document.getElementById("leadPhone");
  const upiId = document.getElementById("upiId");

  if (cardNumber) {
    cardNumber.addEventListener("input", () => {
      const digits = cardNumber.value.replace(/\D/g, "").slice(0, 19);
      cardNumber.value = digits.replace(/(.{4})/g, "$1 ").trim();
    });
  }

  if (cardExpiry) {
    cardExpiry.addEventListener("input", () => {
      const digits = cardExpiry.value.replace(/\D/g, "").slice(0, 4);
      if (digits.length <= 2) {
        cardExpiry.value = digits;
        return;
      }

      cardExpiry.value = `${digits.slice(0, 2)}/${digits.slice(2)}`;
    });
  }

  if (cardCvv) {
    cardCvv.addEventListener("input", () => {
      cardCvv.value = cardCvv.value.replace(/\D/g, "").slice(0, 4);
    });
  }

  [walletPhone, leadPhone].forEach((field) => {
    if (!field) return;
    field.addEventListener("input", () => {
      field.value = field.value.replace(/[^\d+\-\s]/g, "").slice(0, 15);
    });
  });

  if (upiId) {
    upiId.addEventListener("input", () => {
      upiId.value = upiId.value.replace(/\s+/g, "").toLowerCase();
    });
  }
}

function initLiveSummary() {
  const travelDate = document.getElementById("travelDate");
  const bookingForm = document.getElementById("bookingForm");

  if (travelDate) {
    travelDate.addEventListener("change", updateCheckoutSummary);
  }

  if (!bookingForm) return;

  bookingForm.addEventListener("input", (event) => {
    const target = event.target;
    if (!(target instanceof HTMLElement)) return;

    if (target.id === "travelDate" || target.id === "leadName" || target.id === "leadEmail" || target.id === "leadPhone") {
      updateCheckoutSummary();
    }
  });

  bookingForm.addEventListener("change", updateCheckoutSummary);
}

function updateCounterText() {
  setText("adultCount", String(state.adults));
  setText("childCount", String(state.children));
}

function renderTravelerCards() {
  const travelerList = document.getElementById("travelerList");
  if (!travelerList) return;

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

  initFloatingFields();
}

function updateCheckoutSummary() {
  const pricing = getPricingBreakdown();
  const trip = getCurrentTrip();
  const travelDate = document.getElementById("travelDate")?.value || "";
  const totalTravelers = state.adults + state.children;
  const paymentMethod = PAYMENT_METHODS[state.paymentMethod]?.label || "UPI";

  setText("summaryDestination", trip.name);
  setText("summaryTravelDate", travelDate ? formatDate(travelDate) : "Select a date");
  setText("summaryPaymentMethod", paymentMethod);
  setText("summaryAdults", `${state.adults} x ${formatPrice(pricing.adultUnit)}`);
  setText("summaryChildren", `${state.children} x ${formatPrice(pricing.childUnit)}`);
  setText("summarySubtotal", formatPrice(pricing.subtotal));
  setText("summaryTaxes", formatPrice(pricing.taxes));
  setText("summaryTotal", formatPrice(pricing.total));
  setText(
    "summaryBookingState",
    `${totalTravelers} traveler${totalTravelers === 1 ? "" : "s"} will be booked under ${paymentMethod}. This demo checkout saves the booking instantly after a successful fake payment.`
  );
}

function initForm() {
  const form = document.getElementById("bookingForm");
  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearErrors();

    if (!validateForm()) return;

    const button = document.getElementById("confirmBookingBtn");
    const note = document.getElementById("formNote");
    const label = button?.querySelector(".btn-label");

    if (button) {
      button.classList.add("is-loading");
      button.disabled = true;
    }

    if (note) {
      note.textContent = "";
      note.classList.remove("is-error");
    }

    if (label) {
      label.textContent = PAYMENT_METHODS[state.paymentMethod]?.loading || "Processing payment...";
    }

    try {
      await simulateMockPayment(note);

      const bookingRef = doc(collection(db, "bookings"));
      const booking = buildBookingRecord(bookingRef.id);
      await setDoc(bookingRef, booking);

      localStorage.setItem(
        LATEST_BOOKING_KEY,
        JSON.stringify({
          ref: bookingRef.id,
          bookingId: booking.bookingId,
          savedAt: booking.createdAt,
        })
      );
      localStorage.removeItem(BOOKING_INTENT_KEY);

      window.location.replace(`booking-confirmation.html?ref=${encodeURIComponent(bookingRef.id)}`);
    } catch (error) {
      console.error("Failed to complete booking:", error);

      if (note) {
        note.textContent = "We could not complete your booking right now. Please check your details and try again.";
        note.classList.add("is-error");
      }
    } finally {
      if (button) {
        button.classList.remove("is-loading");
        button.disabled = false;
      }

      if (label) {
        label.textContent = "Complete Mock Payment";
      }
    }
  });
}

async function simulateMockPayment(note) {
  if (note) {
    note.textContent = `${PAYMENT_METHODS[state.paymentMethod]?.label || "Payment"} selected. Processing your demo payment...`;
  }

  await wait(1400);

  if (note) {
    note.textContent = "Payment successful. Generating your booking confirmation...";
  }

  await wait(900);
}

function buildBookingRecord(documentId) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("unauthenticated");
  }

  const trip = getCurrentTrip();
  const selectedPackage = getSelectedPackage();
  const pricing = getPricingBreakdown();
  const travelers = collectTravelerDetails();
  const payment = buildPaymentPayload(pricing.total);
  const leadName = document.getElementById("leadName").value.trim();
  const leadEmail = document.getElementById("leadEmail").value.trim();
  const leadPhone = document.getElementById("leadPhone").value.trim();
  const travelDate = document.getElementById("travelDate").value;
  const pickupCity = document.getElementById("pickupCity").value.trim();
  const specialRequests = document.getElementById("specialRequests").value.trim();
  const createdAt = new Date().toISOString();
  const bookingId = generateBookingId();

  return {
    id: documentId,
    bookingId,
    userId: user.uid,
    userName: user.displayName || deriveNameFromEmail(user.email) || "Traveler",
    userEmail: user.email || leadEmail,
    destination: trip.name,
    destinationKey: state.destinationKey,
    image: trip.image,
    selectedPackage: state.packageKey,
    packageType: state.packageKey,
    packageLabel: `${selectedPackage.label} - ${selectedPackage.title}`,
    packageName: selectedPackage.title,
    tripDuration: trip.duration,
    travelerCount: state.adults + state.children,
    travelers: state.adults + state.children,
    totalTravelers: state.adults + state.children,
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
    paymentMethod: payment.methodLabel,
    paymentMethodKey: payment.methodKey,
    paymentStatus: payment.status,
    transactionId: payment.transactionId,
    payment,
    status: "Confirmed",
    bookingTimestamp: createdAt,
    createdAt,
    confirmedAt: payment.paidAt,
  };
}

function buildPaymentPayload(amount) {
  const methodKey = state.paymentMethod;
  const methodLabel = PAYMENT_METHODS[methodKey]?.label || "UPI";
  const paidAt = new Date().toISOString();
  const transactionId = generateTransactionId();
  const payload = {
    methodKey,
    methodLabel,
    status: "Paid",
    amount,
    paidAt,
    transactionId,
  };

  if (methodKey === "upi") {
    payload.upiId = document.getElementById("upiId").value.trim().toLowerCase();
    payload.maskedUpiId = maskUpiId(payload.upiId);
  }

  if (methodKey === "card") {
    const digits = document.getElementById("cardNumber").value.replace(/\D/g, "");
    payload.cardHolderName = document.getElementById("cardHolderName").value.trim();
    payload.cardLast4 = digits.slice(-4);
    payload.maskedCard = maskCardNumber(digits);
  }

  if (methodKey === "netbanking") {
    payload.bankName = document.getElementById("bankName").value;
  }

  if (methodKey === "wallet") {
    payload.walletProvider = document.getElementById("walletProvider").value;
    payload.walletPhone = document.getElementById("walletPhone").value.trim();
    payload.maskedWalletPhone = maskPhoneNumber(payload.walletPhone);
  }

  return payload;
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

  valid = validatePaymentDetails() && valid;
  return valid;
}

function validatePaymentDetails() {
  if (state.paymentMethod === "upi") {
    return validatePattern("upiId", /^[a-z0-9._-]{2,}@[a-z]{2,}$/i, "Enter a valid UPI ID.");
  }

  if (state.paymentMethod === "card") {
    const cardDigits = document.getElementById("cardNumber").value.replace(/\D/g, "");
    let valid = true;

    valid = validateRequired("cardHolderName", "Enter the name on your card.") && valid;

    if (cardDigits.length < 13 || cardDigits.length > 19) {
      setFieldError(document.getElementById("cardNumber"), "Enter a valid card number.");
      valid = false;
    }

    if (!validateCardExpiry("cardExpiry")) {
      valid = false;
    }

    if (!/^\d{3,4}$/.test(document.getElementById("cardCvv").value.trim())) {
      setFieldError(document.getElementById("cardCvv"), "Enter a valid CVV.");
      valid = false;
    }

    return valid;
  }

  if (state.paymentMethod === "netbanking") {
    return validateSelect("bankName", "Please select your bank.");
  }

  if (state.paymentMethod === "wallet") {
    const providerOk = validateSelect("walletProvider", "Please select a wallet.");
    const phoneOk = validatePhone("walletPhone", "Please enter a valid wallet mobile number.");
    return providerOk && phoneOk;
  }

  return true;
}

function validateRequired(id, message) {
  const field = document.getElementById(id);
  if (field && field.value.trim()) return true;
  setFieldError(field, message);
  return false;
}

function validateEmail(id, message) {
  const field = document.getElementById(id);
  if (field && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())) return true;
  setFieldError(field, message);
  return false;
}

function validatePhone(id, message) {
  const field = document.getElementById(id);
  if (field && /^[0-9+\-\s]{10,15}$/.test(field.value.trim())) return true;
  setFieldError(field, message);
  return false;
}

function validatePattern(id, pattern, message) {
  const field = document.getElementById(id);
  if (field && pattern.test(field.value.trim())) return true;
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
  if (field && field.value) return true;
  setFieldError(field, message);
  return false;
}

function validateCardExpiry(id) {
  const field = document.getElementById(id);
  const value = field.value.trim();
  const match = value.match(/^(\d{2})\/(\d{2})$/);

  if (!match) {
    setFieldError(field, "Enter expiry in MM/YY format.");
    return false;
  }

  const month = Number(match[1]);
  const year = Number(`20${match[2]}`);
  if (month < 1 || month > 12) {
    setFieldError(field, "Enter a valid expiry month.");
    return false;
  }

  const now = new Date();
  const expiry = new Date(year, month, 0, 23, 59, 59, 999);
  if (expiry < now) {
    setFieldError(field, "This card appears to be expired.");
    return false;
  }

  return true;
}

function setFieldError(field, message) {
  if (!field) return;

  const wrapper = field.closest(".floating-field");
  const error = document.getElementById(`${field.id}Error`);
  if (wrapper) {
    wrapper.classList.add("has-error");
  }
  if (error) {
    error.textContent = message;
  }
}

function clearErrors() {
  document.querySelectorAll(".floating-field").forEach((field) => field.classList.remove("has-error"));
  document.querySelectorAll(".field-error").forEach((error) => {
    error.textContent = "";
  });
}

function setMinimumDate() {
  const dateField = document.getElementById("travelDate");
  if (!dateField) return;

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
  const element = document.getElementById(id);
  if (element) {
    element.textContent = value;
  }
}

function formatPrice(value) {
  return `Rs. ${Math.round(Number(value) || 0).toLocaleString("en-IN")}`;
}

function formatDate(value) {
  if (!value) return "Select a date";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function normalizeKey(value) {
  return String(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function generateBookingId() {
  const now = new Date();
  const dateToken = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");
  const randomToken = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `ODV-${dateToken}-${randomToken}`;
}

function generateTransactionId() {
  return `PAY${Date.now()}${Math.floor(Math.random() * 900 + 100)}`;
}

function maskUpiId(value) {
  const [name = "", handle = ""] = String(value).split("@");
  if (!name || !handle) return value;

  const visible = name.slice(0, 2);
  const hidden = "*".repeat(Math.max(name.length - 2, 1));
  return `${visible}${hidden}@${handle}`;
}

function maskCardNumber(value) {
  const digits = String(value).replace(/\D/g, "");
  if (!digits) return "";
  const last4 = digits.slice(-4);
  return `**** **** **** ${last4}`;
}

function maskPhoneNumber(value) {
  const digits = String(value).replace(/\D/g, "");
  if (digits.length < 4) return value;
  return `${"*".repeat(Math.max(digits.length - 4, 1))}${digits.slice(-4)}`;
}

function deriveNameFromEmail(email) {
  if (!email) return "";
  return email
    .split("@")[0]
    .replace(/[._-]+/g, " ")
    .trim()
    .split(" ")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function wait(ms) {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}
