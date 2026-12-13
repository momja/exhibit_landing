"use strict";

const titles = JSON.parse(localStorage.getItem("books"));
const shelf = [
  { title: titles[0], author: "Rick Rubin", pages: 432, page: 0, cover: "creative" },
  { title: titles[1], author: "Rebecca Solnit", pages: 224, page: 96, cover: "field" },
  { title: titles[2], author: "John Berger", pages: 176, page: 176, cover: "seeing" }
];
const books = document.querySelector("#books");
const preview = document.body.classList.contains("widget");
let current = 1;

function makeBook(book, index) {
  const bookEl = document.createElement(preview ? "div" : "button");
  bookEl.className = "book " + book.cover;
  const jacket = document.createElement("span");
  jacket.className = "jacket";
  const name = document.createElement("span");
  name.className = "book-title";
  name.textContent = book.title;
  const byline = document.createElement("span");
  byline.className = "book-author";
  byline.textContent = book.author;
  if (book.cover === "custom") {
    name.style.fontSize = book.title.length > 32 ? "9cqw" : "13cqw";
    if (book.author.length > 22) byline.style.fontSize = "6cqw";
  }
  jacket.append(name, byline);
  bookEl.append(jacket);
  if (!preview) {
    bookEl.setAttribute("aria-label", book.title + " by " + book.author);
    bookEl.dataset.index = index;
  }
  books.append(bookEl);
}

function arrangeBooks() {
  const count = shelf.length;
  [...books.children].forEach((el, index) => {
    const position = (index - current + count) % count;
    el.dataset.slot = position === 0 ? "front" : position === 1 ? "right" : position === count - 1 ? "left" : "back";
    el.inert = el.dataset.slot === "back";
    if (!preview) el.disabled = position === 0;
  });
}

shelf.forEach(makeBook);
if (preview) {
  arrangeBooks();
  document.querySelector("#book-count").textContent = shelf.length + " books on the shelf";
} else {
  const page = document.querySelector("#page");
  const finish = document.querySelector("#finish");
  const dialog = document.querySelector("dialog");
  const form = document.querySelector("form");

  function updateProgress() {
    const book = shelf[current];
    const read = book.page === book.pages;
    const percent = Math.round(100 * book.page / book.pages);
    page.value = book.page;
    page.style.setProperty("--filled", (100 * book.page / book.pages) + "%");
    const count = book.page + " of " + book.pages + " pages";
    page.setAttribute("aria-valuetext", count);
    document.querySelector("#page-count").textContent = count;
    document.querySelector("#percent").textContent = (read ? 100 : Math.min(percent, 99)) + "%";
    document.querySelector("#read-count").textContent = shelf.filter(b => b.page === b.pages).length + " of " + shelf.length + " read";
    finish.querySelector("span").textContent = read ? "Mark unread" : "Mark read";
    finish.classList.toggle("read", read);
  }

  function selectBook(index) {
    current = (index + shelf.length) % shelf.length;
    const selected = shelf[current];
    document.querySelector("#title").textContent = selected.title;
    document.querySelector("#author").textContent = selected.author;
    page.max = selected.pages;
    arrangeBooks();
    updateProgress();
  }

  books.onclick = event => {
    const book = event.target.closest("button");
    if (book) selectBook(Number(book.dataset.index));
  };
  document.querySelector("#prev").onclick = () => selectBook(current - 1);
  document.querySelector("#next").onclick = () => selectBook(current + 1);
  document.addEventListener("keydown", event => {
    if (dialog.open || event.target === page || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === "ArrowRight") selectBook(current + 1);
    if (event.key === "ArrowLeft") selectBook(current - 1);
  });

  let touch;
  books.addEventListener("touchstart", event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  books.addEventListener("touchend", event => {
    if (!touch) return;
    const point = event.changedTouches[0];
    const dx = point.clientX - touch.clientX;
    if (Math.abs(dx) > Math.max(40, Math.abs(point.clientY - touch.clientY))) {
      selectBook(current - Math.sign(dx));
    }
    touch = null;
  }, { passive: true });

  page.oninput = () => {
    const book = shelf[current];
    book.page = Number(page.value);
    if (book.page < book.pages) book.bookmark = book.page;
    updateProgress();
  };
  finish.onclick = () => {
    const book = shelf[current];
    if (book.page === book.pages) book.page = book.bookmark ?? 0;
    else {
      book.bookmark = book.page;
      book.page = book.pages;
    }
    updateProgress();
  };

  document.querySelector("#add").onclick = () => dialog.showModal();
  document.querySelector("#cancel").onclick = () => dialog.close();
  // The sandbox disallows submissions, so handle the default button before submit.
  form.querySelector("[type=submit]").onclick = event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    const book = {
      title: values.get("title").trim(), author: values.get("author").trim(),
      pages: Number(values.get("pages")), page: 0, cover: "custom"
    };
    shelf.push(book);
    makeBook(book, shelf.length - 1);
    selectBook(shelf.length - 1);
    dialog.close();
    form.reset();
  };
  selectBook(current);
}
