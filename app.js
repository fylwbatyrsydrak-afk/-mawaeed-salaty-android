const prayers = [
  {name:"صلاة باكر", time:"06:00", displayTime:"6 ص"},
  {name:"صلاة الساعة الثالثة", time:"09:00", displayTime:"9 ص"},
  {name:"صلاة الساعة السادسة", time:"12:00", displayTime:"12 م"},
  {name:"صلاة الساعة التاسعة", time:"15:00", displayTime:"3 م"},
  {name:"صلاة الغروب", time:"17:00", displayTime:"5 م"},
  {name:"صلاة النوم", time:"18:00", displayTime:"6 م"},
  {name:"نصف الليل - الخدمة الأولى", time:"21:00", displayTime:"9 م"},
  {name:"نصف الليل - الخدمة الثانية", time:"00:00", displayTime:"12 ص"},
  {name:"نصف الليل - الخدمة الثالثة", time:"03:00", displayTime:"3 ص"}
];

const list = document.getElementById("prayerList");

prayers.forEach((prayer, index) => {
  const row = document.createElement("div");
  row.className = "prayer";
  row.innerHTML = `
    <span>${prayer.name}</span>
    <span class="prayer-time">${prayer.displayTime}</span>
    <label>
      <input type="checkbox" checked data-index="${index}">
      <span>تنبيه</span>
    </label>
  `;
  list.appendChild(row);
});

function updateNextPrayer() {
  const now = new Date();
  let next = null;
  let nextDate = null;

  prayers.forEach(p => {
    const [h,m] = p.time.split(":").map(Number);
    const date = new Date();
    date.setHours(h,m,0,0);

    if (date <= now) date.setDate(date.getDate()+1);

    if (!nextDate || date < nextDate) {
      next = p;
      nextDate = date;
    }
  });

  document.getElementById("nextName").textContent = next.name;
  document.getElementById("nextTime").textContent = next.displayTime;

  const seconds = Math.max(0, Math.floor((nextDate-now)/1000));
  const hours = Math.floor(seconds/3600);
  const minutes = Math.floor((seconds%3600)/60);

  document.getElementById("countdown").textContent =
    `متبقي ${hours} ساعة و ${minutes} دقيقة`;
}

updateNextPrayer();
setInterval(updateNextPrayer, 1000);


const notificationButton = document.getElementById("enableNotifications");
const notificationStatus = document.getElementById("notificationStatus");

function updateNotificationUI() {
  if (!("Notification" in window)) {
    notificationStatus.textContent = "المتصفح لا يدعم الإشعارات";
    notificationButton.disabled = true;
    return;
  }

  if (Notification.permission === "granted") {
    notificationStatus.textContent = "الإشعارات مفعّلة بالفعل ✓";
    notificationButton.textContent = "الإشعارات مفعّلة ✓";
    notificationButton.disabled = true;
  } else if (Notification.permission === "denied") {
    notificationStatus.textContent =
      "الإشعارات محظورة. اسمح بها من إعدادات الموقع في المتصفح.";
    notificationButton.textContent = "الإشعارات محظورة";
    notificationButton.disabled = true;
  } else {
    notificationStatus.textContent = "الإشعارات غير مفعلة";
    notificationButton.textContent = "تفعيل الإشعارات 🔔";
    notificationButton.disabled = false;
  }
}

updateNotificationUI();

notificationButton.addEventListener("click", async () => {
  if (!("Notification" in window)) {
    alert("المتصفح لا يدعم الإشعارات");
    return;
  }

  const permission = await Notification.requestPermission();

  updateNotificationUI();

  if (permission === "granted") {
    try {
      const registration = await navigator.serviceWorker.ready;
      await registration.showNotification("مواعيد صلاتي ✝", {
        body: "تم تفعيل صلاحية الإشعارات. الرب يبارك يومك."
      });
    } catch (error) {
      console.error("Notification error:", error);
    }
  }
});


if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js")
    .then(() => console.log("Service Worker Ready"))
    .catch(err => console.error(err));
}


// Prayer notifications while the page is open
const lastPrayerNotification = {};

function checkPrayerNotifications() {
  if (!("Notification" in window) ||
      Notification.permission !== "granted") return;

  const now = new Date();
  const currentTime =
    String(now.getHours()).padStart(2, "0") + ":" +
    String(now.getMinutes()).padStart(2, "0");

  prayers.forEach((prayer, index) => {
    const checkbox = document.querySelector(
      'input[type="checkbox"][data-index="' + index + '"]'
    );

    if (!checkbox || !checkbox.checked) return;
    if (prayer.time !== currentTime) return;

    const today = now.toDateString();
    if (lastPrayerNotification[index] === today) return;

    lastPrayerNotification[index] = today;

    navigator.serviceWorker.ready.then(registration => {
      registration.showNotification("حان موعد " + prayer.name + " ✝", {
        body: "حافظ على وقت صلاتك. الرب يبارك يومك.",
        icon: "./assets/icon-192.png",
        tag: "prayer-" + index + "-" + today
      });
    }).catch(error => console.error(error));
  });
}

setInterval(checkPrayerNotifications, 10000);
checkPrayerNotifications();
