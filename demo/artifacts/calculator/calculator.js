"use strict";

const bill = document.querySelector("#bill");
const tip = document.querySelector("#tip");
const total = document.querySelector("#total");
const keys = document.querySelectorAll(".keys button");
const less = document.querySelector("#less");
const more = document.querySelector("#more");
const error = document.querySelector("#error");
const split = document.querySelector("#split");
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dollars = cents => currency.format(cents / 100);
const initialPeople = 2;
let people = initialPeople;

function renderSplit(cents) {
  const perPerson = Math.floor(cents / people);
  const extra = cents % people;
  const label = document.createElement("span");
  const price = document.createElement("strong");
  if (extra === 0) {
    label.textContent = people === 1 ? "One person" : "Per person";
    price.textContent = dollars(perPerson);
  } else {
    // Distribute the extra pennies, so every share adds back up to the receipt.
    label.textContent = extra + " × " + dollars(perPerson + 1);
    price.textContent = (people - extra) + " × " + dollars(perPerson);
  }
  split.classList.toggle("uneven", extra > 0);
  split.replaceChildren(label, price);
}

function render() {
  const validBill = bill.validity.valid;
  const validTip = tip.validity.valid;
  const valid = validBill && validTip;
  const rate = tip.valueAsNumber;
  const cents = Math.round(100 * bill.valueAsNumber);
  const tipCents = Math.round(cents * Math.round(100 * rate) / 10000);
  const zeros = document.querySelector("#zeros");
  const decimalPlaces = bill.value.split(".")[1]?.length ?? 0;
  zeros.textContent = decimalPlaces === 1 ? "0" : ".00";
  zeros.hidden = !validBill || decimalPlaces >= 2 || /e/i.test(bill.value);
  bill.parentElement.classList.toggle("long", cents >= 1000000);
  for (const key of keys) key.setAttribute("aria-pressed", validTip && rate === parseInt(key.textContent, 10));
  less.disabled = people <= 1;
  more.disabled = people >= 20;
  document.querySelector("#guests").value = people + (people === 1 ? " person" : " people");

  error.hidden = valid;
  error.textContent = !validBill ? "Enter a bill from $0 to $99,999.99, in dollars and cents."
    : !validTip ? "Enter a tip from 0 to 100% with up to two decimals." : "";
  document.querySelector("#subtotal").textContent = validBill ? dollars(cents) : "—";
  document.querySelector("#rate").textContent = validTip ? "(" + rate + "%)" : "";
  document.querySelector("#gratuity").textContent = valid ? dollars(tipCents) : "—";
  const result = valid ? dollars(cents + tipCents) : "—";
  total.closest(".amount").classList.toggle("long", result.length > 8);
  total.value = result;
  split.hidden = !valid;
  if (valid) renderSplit(cents + tipCents);
}

for (const key of keys) key.onclick = () => {
  tip.value = parseInt(key.textContent, 10);
  render();
};
less.onclick = () => { people--; render(); };
more.onclick = () => { people++; render(); };
bill.oninput = tip.oninput = render;
bill.onblur = () => {
  if (bill.validity.valid) bill.value = bill.valueAsNumber;
  render();
};
document.querySelector("#clear-bill").onclick = () => {
  document.querySelector("#calculator").reset();
  people = initialPeople;
  render();
};
render();
