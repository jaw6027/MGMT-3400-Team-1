export const EVIDENCE_KEY = "alpas-customer-evidence";
export const evidenceSegments = { "young-adults": "Young adults", travelers: "Travelers", "business-payers": "Business payers / advertisers" };
export const sourceTypes = { pending: "Pending — not evidence yet", "real-interview": "Team-reported real interview", "published-price": "Published price reference — not an interview", "fictional-demo": "Fictional / demo — not real evidence" };
export const pricePurposes = { "not-assessed": "Not assessed / pending", "activity-budget": "Activity/event spending budget", "alpas-wtp": "Willingness to pay Alpas for discovery", "advertiser-wtp": "Advertiser/promotional willingness to pay Alpas", "venue-price": "Published venue admission price", "promotion-rate": "Published promotion rate — not willingness to pay" };

export function allowedPricePurposes(segment, sourceType) {
  if (sourceType === "pending") return ["not-assessed"];
  if (sourceType === "published-price") return ["not-assessed", segment === "business-payers" ? "promotion-rate" : "venue-price"];
  return ["not-assessed", ...(segment === "business-payers" ? ["advertiser-wtp"] : ["activity-budget", "alpas-wtp"])];
}
function text(value, label, required = false) {
  if (value == null && !required) return "";
  if (typeof value !== "string" || value.length > 1500 || (required && !value.trim())) throw new Error(`${label} must contain ${required ? "1–1,500" : "at most 1,500"} characters.`);
  return value.trim();
}
export function validateEvidence(input) {
  if (!input || typeof input !== "object" || !Object.hasOwn(evidenceSegments, input.segment)) throw new Error("Choose a customer segment.");
  if (!Object.hasOwn(sourceTypes, input.sourceType)) throw new Error("Choose an evidence source type.");
  const pending = input.sourceType === "pending";
  const checked = ["real-interview", "published-price"].includes(input.sourceType);
  if (checked && input.sourceChecked !== true) throw new Error("Confirm you checked the original non-fictional source. This is your attestation, not independent verification.");
  const source = text(input.source, "Source/reference", !pending);
  const finding = text(input.finding, "Finding", !pending);
  const sourceDate = text(input.sourceDate, "Source date", !pending);
  if (sourceDate && (!/^\d{4}-\d{2}-\d{2}$/.test(sourceDate) || !Number.isFinite(Date.parse(sourceDate)) || new Date(sourceDate).toISOString().slice(0, 10) !== sourceDate)) throw new Error("Enter a valid source date.");
  if (!allowedPricePurposes(input.segment, input.sourceType).includes(input.pricePurpose)) throw new Error("Choose a pricing purpose appropriate to this segment and source. Activity budgets and published prices are not Alpas willingness to pay.");
  const priceDetails = text(input.priceDetails, "Pricing details", input.pricePurpose !== "not-assessed");
  if (input.pricePurpose === "not-assessed" && priceDetails) throw new Error("Choose the pricing purpose before entering pricing details.");
  if (pending && finding) throw new Error("Pending records cannot claim completed findings. Record the question and next step instead.");
  return { segment: input.segment, sourceType: input.sourceType, sourceChecked: checked,
    source, sourceDate, finding, pricePurpose: input.pricePurpose, priceDetails,
    question: text(input.question, "Unanswered question", true), nextStep: text(input.nextStep, "Decision / next step", true) };
}
export function readEvidence(storage) {
  const rows = JSON.parse(storage.getItem(EVIDENCE_KEY) ?? "[]");
  if (!Array.isArray(rows) || rows.length > 1000) throw new Error("Invalid evidence storage.");
  return rows.map(validateEvidence);
}
export function addEvidence(storage, input) {
  const row = validateEvidence(input);
  const rows = readEvidence(storage);
  if (rows.length >= 1000) throw new Error("This local tracker supports 1,000 records. Export your records before starting a new trial browser.");
  storage.setItem(EVIDENCE_KEY, JSON.stringify([...rows, row]));
  return row;
}
export function summarizeEvidence(rows) {
  const valid = rows.map(validateEvidence);
  return Object.keys(evidenceSegments).map(segment => {
    const records = valid.filter(row => row.segment === segment);
    const interviews = records.filter(row => row.sourceType === "real-interview");
    return { segment, interviews: interviews.length,
      publishedPrices: records.filter(row => row.sourceType === "published-price").length,
      fictional: records.filter(row => row.sourceType === "fictional-demo").length,
      pending: records.filter(row => row.sourceType === "pending").length,
      activityBudgets: interviews.filter(row => row.pricePurpose === "activity-budget").length,
      alpasWtp: interviews.filter(row => row.pricePurpose === "alpas-wtp").length,
      advertiserWtp: interviews.filter(row => row.pricePurpose === "advertiser-wtp").length };
  });
}
