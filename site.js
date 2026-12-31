const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) entry.target.classList.add("visible");
  });
}, { threshold: 0.15 });
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

document.querySelectorAll(".hero-title-line").forEach((line) => {
  const text = line.textContent.trim();
  let charIndex = 0;
  line.innerHTML = text.split(" ").map((word) =>
    `<span class="word">${word.split("").map((character) =>
      `<span class="char" style="--char-index:${charIndex++}">${character}</span>`
    ).join("")}</span>`
  ).join(" ");
});

// --- NEW: Load Events from data/events.json ---
async function loadEvents() {
  const container = document.getElementById("events-grid");
  if (!container) return;

  try {
    const res = await fetch("data/events.json");
    if (!res.ok) throw new Error(`Failed to load events (${res.status})`);
    const events = await res.json();

    container.innerHTML = events.map((ev) => `
      <article class="reveal rounded-3xl border border-slate-100 bg-white p-8 shadow-sm">
        <p class="text-xs font-bold tracking-widest ${ev.upcoming ? "text-blue-700" : "text-slate-400"} uppercase">
          ${ev.date}
        </p>
        <h3 class="mt-4 text-2xl font-bold">${ev.title}</h3>
        <p class="mt-3 text-slate-600 text-sm leading-relaxed">${ev.description}</p>
      </article>
    `).join("");

    container.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  } catch (error) {
    console.error("Error loading events:", error);
  }
}

// --- NEW: Load Photos from data/photos.json ---
async function loadPhotos() {
  const container = document.getElementById("photos-grid");
  if (!container) return;

  try {
    const res = await fetch("data/photos.json");
    if (!res.ok) throw new Error(`Failed to load photos (${res.status})`);
    const photos = await res.json();

    container.innerHTML = photos.map((photo) => `
      <img
        src="${photo.src}"
        alt="${photo.alt || "IEEE IGIT Sarang event photo"}"
        class="reveal aspect-[4/3] w-full rounded-3xl object-cover"
      />
    `).join("");

    container.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
  } catch (error) {
    console.error("Error loading photos:", error);
  }
}

loadEvents();
loadPhotos();

const SHEET_ENDPOINT =
  "https://script.google.com/macros/s/AKfycbycwU3B7_lK0T9VYurRWJYu8oI67_Sh0tRnAbFQ1he87wjhSob9At1deaFFMODjnmmFrA/exec";

document.getElementById("request-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = document.getElementById("form-status");
  const submitButton = form.querySelector('button[type="submit"]');
  const formData = new URLSearchParams(new FormData(form));
  formData.append("requestType", formData.get("request-type"));
  formData.append("fullName", formData.get("name"));
  formData.append("timestamp", new Date().toISOString());

  submitButton.disabled = true;
  status.textContent = "Sending request...";

  try {
    const response = await fetch(SHEET_ENDPOINT, {
      method: "POST",
      body: formData,
      redirect: "follow",
      mode: "no-cors"
    });

    if (response.type === "opaque") {
      status.textContent =
        "Request sent to the sheet endpoint. Check the sheet to confirm it was added.";
      form.reset();
      return;
    }

    if (!response.ok) {
      throw new Error(`Submission failed with status ${response.status}.`);
    }

    const responseText = await response.text();
    if (responseText) {
      try {
        const result = JSON.parse(responseText);
        if (result.success === false || result.status === "error") {
          throw new Error(result.message || "The sheet rejected the request.");
        }
      } catch (error) {
        if (error instanceof SyntaxError) {
          // Apps Script may return plain text instead of JSON.
        } else {
          throw error;
        }
      }
    }

    status.textContent = "Request submitted successfully.";
    form.reset();
  } catch (error) {
    console.error("Sheet submission failed:", error);
    status.textContent =
      "Unable to submit the request. Please try again or contact us directly.";
  } finally {
    submitButton.disabled = false;
  }
});
