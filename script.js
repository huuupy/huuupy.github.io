const revealItems = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("visible"));
}

const filterButtons = document.querySelectorAll(".filter-btn");
const projectCards = document.querySelectorAll(".project-card[data-category]");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selectedFilter = button.dataset.filter;

    filterButtons.forEach((filterButton) => {
      const isActive = filterButton === button;
      filterButton.classList.toggle("active", isActive);
      filterButton.setAttribute("aria-pressed", String(isActive));
    });

    projectCards.forEach((card) => {
      const matchesFilter = selectedFilter === "all" || card.dataset.category === selectedFilter;
      card.hidden = !matchesFilter;
    });
  });
});

const hostValue = document.getElementById("hostVal");
const protocolValue = document.getElementById("protoVal");
const connectionStatus = document.getElementById("connectionStatus");
const probeButton = document.getElementById("pingTestBtn");
const terminalOutput = document.getElementById("terminalOutput");
const httpsCheckButton = document.getElementById("httpsCheckBtn");

hostValue.textContent = window.location.hostname || "Local preview";
protocolValue.textContent = window.location.protocol.replace(":", "").toUpperCase();
connectionStatus.textContent = window.location.protocol === "https:" ? "READY · HTTPS" : "LOCAL PREVIEW";

probeButton.addEventListener("click", async () => {
  probeButton.disabled = true;
  connectionStatus.textContent = "MEASURING…";
  connectionStatus.className = "pending";

  const startTime = performance.now();

  try {
    const response = await fetch(window.location.href, {
      method: "HEAD",
      cache: "no-store",
      credentials: "same-origin"
    });

    const responseTime = (performance.now() - startTime).toFixed(1);
    connectionStatus.textContent = response.ok
      ? `RESPONSE OK · ${response.status}`
      : `HTTP ${response.status}`;
    connectionStatus.className = response.ok ? "ok" : "error";

    const result = document.createElement("div");
    result.textContent = `> Last measurement: ${responseTime} ms (browser request/response time)`;
    terminalOutput.append(result);
  } catch {
    connectionStatus.textContent = "REQUEST FAILED";
    connectionStatus.className = "error";
    const result = document.createElement("div");
    result.textContent = "> The browser could not complete a same-origin request.";
    terminalOutput.append(result);
  } finally {
    probeButton.disabled = false;
  }
});

httpsCheckButton.addEventListener("click", async () => {
  httpsCheckButton.disabled = true;
  const originalLabel = "Check HTTPS Connection";
  httpsCheckButton.firstChild.textContent = "Checking connection… ";

  try {
    const response = await fetch(window.location.href, {
      method: "HEAD",
      cache: "no-store",
      credentials: "same-origin"
    });

    if (window.location.protocol === "https:" && response.ok) {
      httpsCheckButton.firstChild.textContent = "HTTPS connection verified ";
      connectionStatus.textContent = `HTTPS READY · HTTP ${response.status}`;
      connectionStatus.className = "ok";
    } else {
      httpsCheckButton.firstChild.textContent = "Connection check failed ";
      connectionStatus.textContent = `CHECK FAILED · HTTP ${response.status}`;
      connectionStatus.className = "error";
    }
  } catch {
    httpsCheckButton.firstChild.textContent = "Connection check failed ";
    connectionStatus.textContent = "REQUEST FAILED";
    connectionStatus.className = "error";
  } finally {
    window.setTimeout(() => {
      httpsCheckButton.firstChild.textContent = `${originalLabel} `;
      httpsCheckButton.disabled = false;
    }, 2200);
  }
});
