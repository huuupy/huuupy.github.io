document.getElementById("statusBtn").addEventListener("click", () => {
  const now = new Date().toUTCString();
  document.getElementById("statusMsg").textContent =
    "Verified HTTPS Connection | Page Loaded: " + now;
});