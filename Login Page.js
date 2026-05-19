function togglePassword() {
  const password = document.getElementById("password");
  const eyeOpen = document.getElementById("eye-open");
  const eyeClose = document.getElementById("eye-close");

  if (password.type === "password") {
    password.type = "text";
    eyeOpen.style.display = "none";
    eyeClose.style.display = "block";
  } else {
    password.type = "password";
    eyeOpen.style.display = "block";
    eyeClose.style.display = "none";
  }
}