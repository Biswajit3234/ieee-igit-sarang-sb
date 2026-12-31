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

// --- Load Events from data/events.json ---
async function loadEvents() {
  const container = document.getElementById("events-grid");
  if (!container) return;

  try {
    const res = await fetch("data/events.json");
    if (!res.ok) throw new Error(`Failed to load events (${res.status})`);
    const data = await res.json();
    const events = Array.isArray(data.items) ? data.items : [];
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    container.replaceChildren();

    if (events.length === 0) {
      const empty = document.createElement("p");
      empty.className = "text-slate-500 text-sm";
      empty.textContent = "No events to display yet.";
      container.appendChild(empty);
      return;
    }

    events
      .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
      .forEach((ev) => {
        const card = document.createElement("article");
        card.className = "reveal rounded-3xl border border-slate-100 bg-white p-8 shadow-sm";

        const dateEl = document.createElement("p");
        const isUpcoming = ev.date && ev.date >= today;
        dateEl.className = `text-xs font-bold tracking-widest ${isUpcoming ? "text-blue-700" : "text-slate-400"} uppercase`;
        dateEl.textContent = ev.date_label || ev.date || "";

        const titleEl = document.createElement("h3");
        titleEl.className = "mt-4 text-2xl font-bold";
        titleEl.textContent = ev.title || "";

        const descEl = document.createElement("p");
        descEl.className = "mt-3 text-slate-600 text-sm leading-relaxed";
        descEl.textContent = ev.description || "";

        card.append(dateEl, titleEl, descEl);
        container.appendChild(card);
        observer.observe(card);
      });
  } catch (error) {
    console.error("Error loading events:", error);
    const msg = document.createElement("p");
    msg.className = "text-slate-500 text-sm";
    msg.textContent = "Unable to load events right now.";
    container.replaceChildren(msg);
  }
}

// --- Load Photos from data/photos.json ---
async function loadPhotos() {
  const container = document.getElementById("photos-grid");
  if (!container) return;

  try {
    const res = await fetch("data/photos.json");
    if (!res.ok) throw new Error(`Failed to load photos (${res.status})`);
    const data = await res.json();
    const photos = Array.isArray(data.items) ? data.items : [];

    container.replaceChildren();

    if (photos.length === 0) {
      const empty = document.createElement("p");
      empty.className = "text-slate-500 text-sm";
      empty.textContent = "No photos to display yet.";
      container.appendChild(empty);
      return;
    }

    photos.forEach((photo) => {
      if (!photo.image) return;
      const img = document.createElement("img");
      img.src = photo.image;
      img.alt = photo.caption || "IEEE IGIT Sarang event photo";
      img.className = "reveal aspect-[4/3] w-full rounded-3xl object-cover";
      container.appendChild(img);
      observer.observe(img);
    });
  } catch (error) {
    console.error("Error loading photos:", error);
    const msg = document.createElement("p");
    msg.className = "text-slate-500 text-sm";
    msg.textContent = "Unable to load event photos right now.";
    container.replaceChildren(msg);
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
