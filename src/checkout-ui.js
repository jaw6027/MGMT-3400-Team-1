import { admissionSources, createDemoReceipt, maxDemoQuantity, readDemoReceipts } from "./checkout.js";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents) => usd.format(cents / 100);
const date = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });
const localTime = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" });

export function priceEvidence(item, escape) {
  const admission = admissionSources[item.id];
  const evidence = admission
    ? `<p><strong>${money(admission.unitCents)} adult general admission</strong> · Listed by the venue and checked <time datetime="${admission.checkedOn}">${date.format(new Date(admission.checkedOn))}</time>.</p>
       <a href="${escape(admission.url)}" target="_blank" rel="noopener noreferrer">View venue pricing <span class="sr-only">(opens in a new tab)</span></a>`
    : `<p>${item.price === null ? "Check the venue for current pricing." : "The amount on this listing is a planning estimate."} No published price has been confirmed here.</p>
       <a href="${escape(item.url)}" target="_blank" rel="noopener noreferrer">Check with the venue <span class="sr-only">(opens in a new tab)</span></a>`;
  return `<section class="checkout-section" aria-labelledby="price-evidence-title">
    <h3 id="price-evidence-title">Pricing evidence</h3>${evidence}
    ${admission ? `<form id="demo-checkout" data-listing-id="${escape(item.id)}">
      <h4>Demo checkout</h4>
      <p>Try checkout in Alpas. No charge or reservation will be made.</p>
      <label for="demo-quantity">Adult admissions</label>
      <select id="demo-quantity" name="quantity">${Array.from({ length: maxDemoQuantity }, (_, index) => `<option>${index + 1}</option>`).join("")}</select>
      <output for="demo-quantity">${money(admission.unitCents)}</output>
      <button type="submit" class="primary">Complete demo checkout</button>
      <p role="status" id="demo-checkout-status"></p>
    </form>` : ""}
  </section>`;
}

function receiptDetails(receipt, escape) {
  return `<p><strong>${escape(admissionSources[receipt.listingId].venue)}</strong></p>
    <p>${receipt.quantity} adult ${receipt.quantity === 1 ? "admission" : "admissions"} · ${money(receipt.totalCents)} simulated · ${localTime.format(new Date(receipt.completedAt))}</p>
    <p class="receipt-reference">Receipt ${escape(receipt.id)}</p>`;
}

export function setupDemoCheckout(openDialog, escape) {
  const content = document.querySelector("#dialog-content");
  document.querySelector("#receipts-nav").addEventListener("click", () => {
    let receipts;
    try {
      receipts = readDemoReceipts(window.localStorage);
    } catch {
      openDialog('<div class="about-body"><h2 id="dialog-title">Demo receipts</h2><p>Browser storage is unavailable.</p></div>');
      return;
    }
    openDialog(`<div class="about-body"><h2 id="dialog-title">Demo receipts</h2>
      <p>Completed demo checkouts in this browser. Each receipt is a simulation and the amount charged is $0.00.</p>
      ${receipts.length ? `<p><strong>${receipts.length} completed</strong></p>
        <ol class="receipt-list">${receipts.map(receipt => `<li>${receiptDetails(receipt, escape)}</li>`).join("")}</ol>`
        : "<p>No completed demo checkouts yet. Try one on the Bakersfield Museum of Art or CALM Zoo listing.</p>"}
      </div>`);
  });
  content.addEventListener("change", (event) => {
    if (event.target.id !== "demo-quantity") return;
    const form = event.target.form;
    const unitCents = admissionSources[form.dataset.listingId].unitCents;
    form.querySelector("output").value = money(unitCents * Number(event.target.value));
  });
  content.addEventListener("submit", (event) => {
    const form = event.target;
    if (form.id !== "demo-checkout") return;
    event.preventDefault();
    const status = form.querySelector("#demo-checkout-status");
    try {
      const quantity = Number(new FormData(form).get("quantity"));
      const receipt = createDemoReceipt(form.dataset.listingId, quantity, window.localStorage);
      const confirmation = document.createElement("div");
      confirmation.className = "demo-confirmation";
      confirmation.tabIndex = -1;
      confirmation.innerHTML = `<h4>Demo checkout completed</h4>${receiptDetails(receipt, escape)}<p>Amount charged: $0.00. Find this receipt under Demo receipts.</p>`;
      form.replaceWith(confirmation);
      confirmation.focus();
    } catch {
      status.textContent = "The demo receipt could not be saved. Check that browser storage is enabled and try again.";
    }
  });
}
