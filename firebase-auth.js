import { initializeApp } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-app.js";
import { getAnalytics } from "https://www.gstatic.com/firebasejs/12.13.0/firebase-analytics.js";
import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from "https://www.gstatic.com/firebasejs/12.13.0/firebase-auth.js";
import { consumePostLoginRoute } from "./auth-redirect.js";

const firebaseConfig = {
  apiKey: "AIzaSyDgPLrImmrMxQqeQVvbfGlLdAPOtiN3p1A",
  authDomain: "odyvia-80ad3.firebaseapp.com",
  projectId: "odyvia-80ad3",
  storageBucket: "odyvia-80ad3.firebasestorage.app",
  messagingSenderId: "718485641116",
  appId: "1:718485641116:web:a3a1a64394e92d338cda59",
  measurementId: "G-ZT2EWSYEHE",
};

const STORAGE_KEY = "odyviaCurrentUser";
const app = initializeApp(firebaseConfig);
let authRedirectHandled = false;
let authActionInProgress = false;

try {
  getAnalytics(app);
} catch (error) {
  // Analytics can be unavailable in some local/static environments.
}

const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

document.addEventListener("DOMContentLoaded", () => {
  const form = document.querySelector("form");
  if (!form) return;

  const pageType = detectPageType(form);
  wireSocialButtons(form);
  onAuthStateChanged(auth, (user) => {
    if (!user) return;

    cacheCurrentUser(user);
    if ((pageType === "login" || pageType === "signup" || pageType === "forgot") && !authRedirectHandled && !authActionInProgress) {
      redirectAuthenticatedUser(form);
    }
  });

  if (pageType === "login") {
    initLogin(form);
    return;
  }

  if (pageType === "signup") {
    initSignup(form);
    return;
  }

  if (pageType === "forgot") {
    initForgotPassword(form);
  }
});

function detectPageType(form) {
  if (form.querySelector(".social-login")) return "login";
  if (form.querySelector(".hint")) return "signup";
  if (form.querySelector(".back-login")) return "forgot";
  return "unknown";
}

function initLogin(form) {
  const emailInput = form.querySelector('input[type="email"]');
  const passwordInput = form.querySelector('input[type="password"]');
  const submitButton = form.querySelector(".btn");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFormState(form);

    let isValid = true;
    if (!isValidEmail(emailInput.value)) {
      showFieldError(emailInput, "Enter a valid email address.");
      isValid = false;
    }

    if (passwordInput.value.trim().length < 6) {
      showFieldError(passwordInput, "Password must be at least 6 characters.");
      isValid = false;
    }

    if (!isValid) return;

    authActionInProgress = true;
    setLoading(submitButton, true, "Logging in...");

    try {
      const credential = await signInWithEmailAndPassword(auth, emailInput.value.trim(), passwordInput.value);
      cacheCurrentUser(credential.user);
      redirectAuthenticatedUser(form, "Login successful.");
    } catch (error) {
      showFormNote(form, mapAuthError(error, "login"), true);
    } finally {
      if (!authRedirectHandled) {
        authActionInProgress = false;
      }
      setLoading(submitButton, false, "Login");
    }
  });
}

function initSignup(form) {
  const inputs = form.querySelectorAll("input");
  const nameInput = inputs[0];
  const emailInput = form.querySelector('input[type="email"]');
  const passwordInput = inputs[2];
  const confirmInput = inputs[3];
  const submitButton = form.querySelector(".btn");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFormState(form);

    let isValid = true;

    if (nameInput.value.trim().length < 2) {
      showFieldError(nameInput, "Enter your full name.");
      isValid = false;
    }

    if (!isValidEmail(emailInput.value)) {
      showFieldError(emailInput, "Enter a valid email address.");
      isValid = false;
    }

    if (passwordInput.value.length < 6) {
      showFieldError(passwordInput, "Password must be at least 6 characters.");
      isValid = false;
    }

    if (confirmInput.value !== passwordInput.value) {
      showFieldError(confirmInput, "Passwords do not match.");
      isValid = false;
    }

    if (!isValid) return;

    authActionInProgress = true;
    setLoading(submitButton, true, "Creating account...");

    try {
      const credential = await createUserWithEmailAndPassword(auth, emailInput.value.trim(), passwordInput.value);
      await updateProfile(credential.user, { displayName: nameInput.value.trim() });
      cacheCurrentUser({
        ...credential.user,
        displayName: nameInput.value.trim(),
      });
      redirectAuthenticatedUser(form, "Account created successfully.");
    } catch (error) {
      showFormNote(form, mapAuthError(error, "signup"), true);
    } finally {
      if (!authRedirectHandled) {
        authActionInProgress = false;
      }
      setLoading(submitButton, false, "Create Account");
    }
  });
}

function initForgotPassword(form) {
  const emailInput = form.querySelector('input[type="email"]');
  const submitButton = form.querySelector(".btn");

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearFormState(form);

    if (!isValidEmail(emailInput.value)) {
      showFieldError(emailInput, "Enter a valid email address.");
      return;
    }

    setLoading(submitButton, true, "Sending link...");

    try {
      await sendPasswordResetEmail(auth, emailInput.value.trim());
      showFormNote(form, "Password reset link has been sent successfully. Please check your Spam folder if you do not find the email.");
      form.reset();
    } catch (error) {
      showFormNote(form, mapAuthError(error, "forgot"), true);
    } finally {
      setLoading(submitButton, false, "Send Reset Link");
    }
  });
}

function wireSocialButtons(form) {
  const googleButton = form.querySelector(".google");
  const appleButton = form.querySelector(".apple");

  if (googleButton) {
    googleButton.type = "button";
    googleButton.addEventListener("click", async () => {
      clearFormState(form);
      authActionInProgress = true;
      setLoading(googleButton, true, "Connecting...");

      try {
        const credential = await signInWithPopup(auth, googleProvider);
        cacheCurrentUser(credential.user);
        redirectAuthenticatedUser(form, "Google sign-in successful.");
      } catch (error) {
        showFormNote(form, mapAuthError(error, "google"), true);
      } finally {
        if (!authRedirectHandled) {
          authActionInProgress = false;
        }
        setLoading(googleButton, false, '<img src="Logo/google.png"> Continue with Google', true);
      }
    });
  }

  if (appleButton) {
    appleButton.type = "button";
    appleButton.addEventListener("click", () => {
      clearFormState(form);
      showFormNote(form, "Apple Sign-In is coming soon and currently under development. Please use Email or Google Sign-In for now.", true);
    });
  }
}

function redirectAuthenticatedUser(form, message = "You are already logged in.") {
  if (authRedirectHandled) return;

  authRedirectHandled = true;
  authActionInProgress = false;
  showFormNote(form, `${message} Redirecting...`);
  window.location.replace(consumePostLoginRoute("profile.html"));
}

function cacheCurrentUser(user) {
  const source = user || auth.currentUser;
  if (!source) return;

  const email = source.email || "";
  const displayName = source.displayName || deriveNameFromEmail(email) || "Traveler";
  const memberSince = source.metadata?.creationTime ? new Date(source.metadata.creationTime).getFullYear() : 2026;

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({
      uid: source.uid,
      name: displayName,
      email,
      memberSince,
    })
  );
}

function setLoading(button, isLoading, label, isHtml = false) {
  if (!button) return;
  if (!button.dataset.defaultLabel) {
    button.dataset.defaultLabel = button.innerHTML;
  }

  button.disabled = isLoading;
  button.setAttribute("aria-busy", String(isLoading));

  if (isLoading) {
    button.textContent = label;
    return;
  }

  if (isHtml) {
    button.innerHTML = label;
    return;
  }

  button.textContent = label || button.dataset.defaultLabel;
}

function clearFormState(form) {
  form.querySelectorAll(".odyvia-field-error").forEach((item) => item.remove());
  form.querySelectorAll(".input-box.has-error").forEach((box) => box.classList.remove("has-error"));
  form.querySelectorAll(".odyvia-form-note").forEach((note) => note.remove());
}

function showFieldError(input, message) {
  const wrapper = input.closest(".input-box");
  if (!wrapper) return;

  wrapper.classList.add("has-error");
  const error = document.createElement("small");
  error.className = "odyvia-field-error";
  error.textContent = message;
  wrapper.appendChild(error);
}

function showFormNote(form, message, isError = false) {
  form.querySelectorAll(".odyvia-form-note").forEach((note) => note.remove());

  const note = document.createElement("div");
  note.className = "odyvia-form-note";
  note.textContent = message;

  if (isError) {
    note.style.background = "rgba(255, 138, 138, 0.16)";
    note.style.color = "#ffd4d4";
  }

  form.appendChild(note);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim());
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

function mapAuthError(error, flow) {
  const code = error?.code || "";

  switch (code) {
    case "auth/email-already-in-use":
      return "This email is already registered. Try logging in instead.";
    case "auth/invalid-email":
      return "That email address looks invalid.";
    case "auth/user-not-found":
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "Incorrect email or password.";
    case "auth/weak-password":
      return "Password should be at least 6 characters.";
    case "auth/popup-closed-by-user":
      return "Google sign-in was closed before completing.";
    case "auth/cancelled-popup-request":
      return "Google sign-in is already in progress.";
    case "auth/account-exists-with-different-credential":
      return "An account already exists with this email using a different sign-in method.";
    case "auth/too-many-requests":
      return "Too many attempts right now. Please wait a moment and try again.";
    default:
      if (flow === "forgot") {
        return "We could not send the reset email right now. Please try again.";
      }
      return "Something went wrong. Please try again.";
  }
}
