/* ===============================
   NOTIFICATION PERMISSION
   =============================== */
   if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
  }
  
  function sendPrayerNotification(prayerName) {
    if (!("Notification" in window)) return;
  
    if (Notification.permission === "granted") {
      new Notification("Prayer Time", {
        body: `It's time to pray ${prayerName}`,
        silent: false
      });
    }
  }
  
  /* ===============================
     LOCATION / CONFIG
     =============================== */
  const lat = 43.6150;
  const lon = -116.2023;
  const method = 2; // ISNA
  
  const prayers = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
  
  /* ===============================
     HIJRI DATE
     =============================== */
  async function loadHijri() {
    try {
      const today = new Date();
      const res = await fetch(
        `https://api.aladhan.com/v1/gToH?date=${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`
      );
      const data = await res.json();
  
      if (data?.data?.hijri) {
        const { day, month, year } = data.data.hijri;
        document.getElementById("hijri-date").textContent =
          `${day} - ${month.en}, ${year}`;
      }
    } catch {
      document.getElementById("hijri-date").textContent =
        "Hijri date unavailable";
    }
  }
  
  /* ===============================
     PRAYER TIMES
     =============================== */
  async function loadPrayers() {
    const today = new Date();
    const dateStr = `${today.getDate()}-${today.getMonth() + 1}-${today.getFullYear()}`;
  
    const res = await fetch(
      `https://api.aladhan.com/v1/timings/${today.toISOString().split("T")[0]}?latitude=${lat}&longitude=${lon}&method=${method}`
    );
    const data = await res.json();
    const times = data.data.timings;
  
    const container = document.getElementById("prayer-times");
    container.innerHTML = "";
  
    prayers.forEach(prayer => {
      const key = `prayer-${prayer}-${dateStr}`;
      const done = localStorage.getItem(key) === "true";
  
      const div = document.createElement("div");
      div.className = `prayer ${done ? "completed" : ""}`;
  
      div.innerHTML = `
        <span class="star">${done ? "✦︎" : "✧"}</span>
        <span class="prayer-name">${prayer}</span>
        <span class="divider">⊱ ۫ ׅ ⊹</span>
        <span class="prayer-time">${times[prayer]}</span>
      `;
  
      div.addEventListener("click", () => {
        const current = localStorage.getItem(key) === "true";
        localStorage.setItem(key, !current);
        div.classList.toggle("completed");
        div.querySelector(".star").textContent = !current ? "✦︎" : "✧";
      });
  
      container.appendChild(div);
  
      scheduleNotification(prayer, times[prayer]);
    });
  }
  
  /* ===============================
     NOTIFICATION SCHEDULER
     =============================== */
  function scheduleNotification(prayer, timeStr) {
    if (!("Notification" in window)) return;
    if (Notification.permission !== "granted") return;
  
    const [hour, minute] = timeStr.split(":").map(Number);
  
    const now = new Date();
    const target = new Date();
    target.setHours(hour, minute, 0, 0);
  
    // Prevent past-time notifications
    if (target <= now) return;
  
    const delay = target - now;
  
    setTimeout(() => {
      sendPrayerNotification(prayer);
    }, delay);
  }
  
  /* ===============================
     DAILY RESET
     =============================== */
  function resetDailyTracker() {
    const now = new Date();
    const midnight = new Date();
    midnight.setHours(24, 0, 0, 0);
  
    setTimeout(() => {
      localStorage.clear();
      loadPrayers();
      resetDailyTracker();
    }, midnight - now);
  }
  
  /* ===============================
     INIT
     =============================== */
  loadHijri();
  loadPrayers();
  resetDailyTracker();