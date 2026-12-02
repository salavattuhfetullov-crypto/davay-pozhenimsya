"use strict";

const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".site-nav");
const booking = document.querySelector("#booking");
const lookDialog = document.querySelector("#look-dialog");
const bookingStatus = document.querySelector(".booking-status");
const copyButton = document.querySelector("[data-copy]");
const filterButtons = document.querySelectorAll("[data-filter]");
const looks = document.querySelectorAll(".look");

const descriptions = {
  wedding: "От гладкого атласа и мягких драпировок до объёмных юбок со шлейфом. Сравните силуэты на примерке и посмотрите, какой вам нравится в движении.",
  evening: "На торжество, выпускной или свадьбу в качестве гостьи. Подумайте, какой цвет и длина подойдут к событию, и расскажите Галине, что хотите примерить.",
  details: "Фата меняет силуэт, а гребень и серьги помогают собрать образ. Сравните несколько деталей вместе с платьем, чтобы оценить их в сочетании."
};

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

document.addEventListener("click", (event) => {
  if (!event.target.closest(".header-inner")) closeMenu();
});

let observer;
if ("IntersectionObserver" in window) {
  observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("in-view");
      observer.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
}

for (const item of document.querySelectorAll(".reveal")) {
  if (observer) observer.observe(item);
  else item.classList.add("in-view");
}

for (const button of filterButtons) {
  button.addEventListener("click", () => {
    for (const option of filterButtons) option.setAttribute("aria-pressed", String(option === button));
    for (const look of looks) {
      const show = button.dataset.filter === "all" || button.dataset.filter === look.dataset.category;
      look.hidden = !show;
      if (show) look.classList.add("in-view");
    }
  });
}

if (typeof booking.showModal === "function") {
  let bookingOpener;
  for (const link of document.querySelectorAll("[data-book]")) {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      bookingOpener = link;
      bookingStatus.textContent = "";
      booking.showModal();
    });
  }

  booking.addEventListener("close", () => {
    bookingOpener?.focus();
  });

  for (const trigger of document.querySelectorAll("[data-look]")) {
    trigger.addEventListener("click", () => {
      const sourcePhoto = trigger.querySelector("img");
      const photo = lookDialog.querySelector(".look-dialog-photo");
      photo.src = sourcePhoto.currentSrc || sourcePhoto.src;
      photo.alt = sourcePhoto.alt;
      lookDialog.querySelector("#look-heading").textContent = trigger.querySelector(".look-title").textContent;
      lookDialog.querySelector(".look-dialog-description").textContent = descriptions[trigger.dataset.look];
      lookDialog.showModal();
    });
  }

  for (const dialog of document.querySelectorAll(".dialog")) {
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
        dialog.close();
      }
    });
  }

  if (navigator.clipboard) {
    copyButton.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText("+7 (906) 217-78-77");
        bookingStatus.textContent = "Номер скопирован.";
      } catch {
        bookingStatus.textContent = "Выделите номер выше, чтобы скопировать его.";
      }
    });
  } else {
    copyButton.hidden = true;
  }
} else {
  for (const trigger of document.querySelectorAll("[data-look]")) trigger.disabled = true;
}

document.documentElement.classList.replace("no-js", "js");
