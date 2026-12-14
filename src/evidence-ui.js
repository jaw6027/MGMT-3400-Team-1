import { evidenceSegments, sourceTypes, pricePurposes, allowedPricePurposes, addEvidence, readEvidence, summarizeEvidence } from "./evidence.js";
import { admissionSources } from "./checkout.js";

export function setupEvidence({ openDialog, escape }) {
  const content = document.querySelector("#dialog-content");
  const options = values => Object.entries(values).map(([key, label]) => `<option value="${key}">${escape(label)}</option>`).join("");
  const describe = (label, value) => `<dt>${label}</dt><dd>${escape(value || "Pending / not supplied")}</dd>`;
  function markup() {
    let rows = [], unavailable = false;
    try { rows = readEvidence(localStorage); } catch { unavailable = true; }
    return `<div class="organizer-body evidence-body"><div class="eyebrow">CUSTOMER RESEARCH</div><h2 id="dialog-title">Customer evidence tracker</h2>
      <p>Local research notebook. No real interviews are seeded. Counts describe team-entered records, not verified people, sales, or validated demand. Fictional records never enter interview or willingness-to-pay counts.</p>
      <p>Keep private contact details and raw interview transcripts elsewhere. Use anonymous interview IDs and references to approved private research notes. Nothing is sent to a server or shared automatically.</p>
      ${unavailable ? '<p role="alert">Saved evidence could not be read. Data was left unchanged; recording and export are disabled.</p>' : ''}
      <div class="evidence-segments">${summarizeEvidence(rows).map(summary => {
        const records = rows.filter(row => row.segment === summary.segment);
        return `<section class="evidence-segment" data-segment="${summary.segment}" aria-label="${escape(evidenceSegments[summary.segment])}"><h3>${escape(evidenceSegments[summary.segment])}</h3>
          <p>${summary.interviews} team-reported real interview records · ${summary.publishedPrices} published price references · ${summary.fictional} fictional/demo records · ${summary.pending} pending records</p>
          <p>Interview records about activity budgets: ${summary.activityBudgets} · Alpas discovery willingness to pay: ${summary.alpasWtp} · Advertiser willingness to pay: ${summary.advertiserWtp}. These are stated responses, not validated purchases.</p>
          ${summary.interviews === 0 ? '<p class="evidence-pending">Real interview evidence pending. No interview-backed willingness to pay established here.</p>' : ''}
          ${records.map(row => `<article class="evidence-record"><h4>${escape(sourceTypes[row.sourceType])}</h4><dl>
            ${describe("Source/reference", row.source)}${describe("Source date", row.sourceDate)}${describe("Finding", row.finding)}${describe("Pricing purpose", pricePurposes[row.pricePurpose])}${describe("Pricing evidence / terms", row.priceDetails)}${describe("Unanswered question", row.question)}${describe("Decision / next step", row.nextStep)}
          </dl></article>`).join("")}</section>`;
      }).join("")}</div>
      <details class="evidence-references"><summary>Existing venue-price references</summary><p>Recorded by the team; not reverified by this tracker. Admission prices show what venues charge, not what customers will pay Alpas. These are not counted as interviews or assigned automatically to a customer segment.</p><ul>${Object.values(admissionSources).map(source => `<li>${escape(source.venue)} — $${(source.unitCents / 100).toFixed(2)} adult general admission; checked ${escape(source.checkedOn)}. <a href="${escape(source.url)}" target="_blank" rel="noopener noreferrer">Original price source</a></li>`).join("")}</ul></details>
      <h3>Record evidence or a pending research question</h3>
      <form id="evidence-form" class="organizer-form">
        <label>Customer segment<select name="segment">${options(evidenceSegments)}</select></label>
        <label>Source type<select name="sourceType">${options(sourceTypes)}</select></label>
        <label class="wide">Source/reference<input name="source" maxlength="1500" placeholder="Anonymous interview ID + private note reference, or published source URL"></label>
        <label>Source date<input name="sourceDate" type="date"></label>
        <label>Pricing purpose<select name="pricePurpose">${options({ "not-assessed": pricePurposes["not-assessed"] })}</select></label>
        <label class="wide">Finding<textarea name="finding" rows="2" maxlength="1500"></textarea></label>
        <label class="wide">Pricing evidence / terms<textarea name="priceDetails" rows="2" maxlength="1500" placeholder="Only if directly supported: amount, currency, per-event/month/year terms, and source detail. Leave blank if not assessed."></textarea></label>
        <label class="wide">Unanswered question<textarea name="question" required rows="2" maxlength="1500"></textarea></label>
        <label class="wide">Decision / next step<textarea name="nextStep" required rows="2" maxlength="1500"></textarea></label>
        <label class="wide evidence-attestation"><input type="checkbox" name="sourceChecked"> I checked the original non-fictional source; this is not a fictional testimonial, simulated receipt, or calculator assumption.</label>
        <p class="wide field-hint">Required for real interviews and published prices. Attestation is self-reported. Never relabel invented evidence as real. Use one record per finding/pricing purpose; counts are records, not unique interviewees.</p>
        <p class="form-error wide" id="evidence-error" role="alert" hidden></p>
        <div class="form-actions wide"><button class="primary" type="submit"${unavailable ? ' disabled' : ''}>Save evidence record</button></div>
      </form><button class="text-button" id="export-evidence" type="button"${unavailable ? ' disabled' : ''}>Export evidence JSON</button><p id="evidence-status" role="status"></p></div>`;
  }
  document.querySelector("#evidence-nav").addEventListener("click", () => openDialog(markup()));
  content.addEventListener("change", event => {
    const form = event.target.closest("#evidence-form");
    if (!form || !["segment", "sourceType"].includes(event.target.name)) return;
    const select = form.elements.pricePurpose;
    const previous = select.value;
    const allowed = allowedPricePurposes(form.elements.segment.value, form.elements.sourceType.value);
    select.innerHTML = options(Object.fromEntries(allowed.map(key => [key, pricePurposes[key]])));
    select.value = allowed.includes(previous) ? previous : "not-assessed";
    // A changed classification requires a new explicit check of the source.
    form.elements.sourceChecked.checked = false;
  });
  content.addEventListener("submit", event => {
    if (event.target.id !== "evidence-form") return;
    event.preventDefault();
    const form = event.target;
    try {
      addEvidence(localStorage, { ...Object.fromEntries(new FormData(form)), sourceChecked: form.elements.sourceChecked.checked });
    } catch (error) {
      const notice = form.querySelector("#evidence-error");
      notice.textContent = `Could not save evidence: ${error.name === "QuotaExceededError" || error.name === "SecurityError" ? "Browser storage is unavailable." : error.message} Your entries are still here.`;
      notice.hidden = false;
      return;
    }
    content.innerHTML = markup();
    const status = content.querySelector("#evidence-status");
    status.textContent = "Evidence record saved in this browser only.";
    status.tabIndex = -1;
    status.focus();
  });
  content.addEventListener("click", event => {
    if (!event.target.closest("#export-evidence")) return;
    try {
      const rows = readEvidence(localStorage);
      const url = URL.createObjectURL(new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" }));
      const link = document.createElement("a");
      link.href = url; link.download = "alpas-customer-evidence.json"; link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      content.querySelector("#evidence-status").textContent = "Exported local records with their source labels. Store privately; exports may contain research notes.";
    } catch {
      content.querySelector("#evidence-status").textContent = "Could not export evidence. Existing records were left unchanged.";
    }
  });
}
