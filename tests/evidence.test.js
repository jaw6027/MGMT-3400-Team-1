import test from "node:test";
import assert from "node:assert/strict";
import { EVIDENCE_KEY, evidenceSegments, addEvidence, readEvidence, validateEvidence, summarizeEvidence } from "../src/evidence.js";
const base = { segment: "young-adults", sourceType: "real-interview", sourceChecked: true, source: "Automated-test fixture / NOT actual research", sourceDate: "2026-12-01", finding: "Test-only finding", pricePurpose: "activity-budget", priceDetails: "Test-only activity budget", question: "Test-only unanswered question", nextStep: "Test-only follow-up" };
const memory = () => {
  const data = new Map([["alpas-plans", '["chicago-park"]']]);
  return { data, getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};

test("empty storage honestly leaves all three distinct segments and payment evidence at zero", () => {
  assert.deepEqual(readEvidence(memory()), []);
  const summaries = summarizeEvidence([]);
  assert.deepEqual(summaries.map(row => row.segment), Object.keys(evidenceSegments));
  for (const row of summaries) for (const key of Object.keys(row).filter(key => key !== "segment")) assert.equal(row[key], 0);
});
test("fictional interviews and pricing never count as real interviews or willingness to pay", () => {
  const rows = Object.keys(evidenceSegments).map(segment => ({ ...base, segment, sourceType: "fictional-demo", pricePurpose: segment === "business-payers" ? "advertiser-wtp" : "alpas-wtp", real: true, validated: true }));
  for (const summary of summarizeEvidence(rows)) {
    assert.equal(summary.fictional, 1);
    assert.equal(summary.interviews, 0);
    assert.equal(summary.alpasWtp, 0);
    assert.equal(summary.advertiserWtp, 0);
  }
  assert.ok(!Object.hasOwn(validateEvidence(rows[0]), "real"));
  assert.ok(!Object.hasOwn(validateEvidence(rows[0]), "validated"));
});
test("activity budgets never imply visitor or advertiser willingness to pay", () => {
  const [young, travelers, business] = summarizeEvidence([base, { ...base, segment: "travelers" }]);
  assert.equal(young.activityBudgets, 1);
  assert.equal(travelers.activityBudgets, 1);
  assert.equal(young.alpasWtp, 0);
  assert.equal(travelers.alpasWtp, 0);
  assert.equal(business.interviews, 0);
  assert.throws(() => validateEvidence({ ...base, pricePurpose: "advertiser-wtp" }));
  assert.throws(() => validateEvidence({ ...base, segment: "business-payers" }));
  assert.throws(() => validateEvidence({ ...base, segment: "business-payers", pricePurpose: "alpas-wtp" }));
});
test("advertiser willingness to pay stays separate from visitor budgets and discovery fees", () => {
  const rows = [{ ...base, pricePurpose: "alpas-wtp" }, { ...base, segment: "business-payers", pricePurpose: "advertiser-wtp" }];
  const [young, travelers, business] = summarizeEvidence(rows);
  assert.equal(young.alpasWtp, 1);
  assert.equal(young.advertiserWtp, 0);
  assert.equal(travelers.interviews, 0);
  assert.equal(business.advertiserWtp, 1);
  assert.equal(business.activityBudgets, 0);
  assert.equal(business.alpasWtp, 0);
});
test("published prices count as references, never interviews or willingness to pay", () => {
  const row = { ...base, sourceType: "published-price", pricePurpose: "venue-price" };
  const summary = summarizeEvidence([row])[0];
  assert.equal(summary.publishedPrices, 1);
  assert.equal(summary.interviews, 0);
  assert.equal(summary.alpasWtp, 0);
  assert.throws(() => validateEvidence({ ...row, pricePurpose: "alpas-wtp" }));
  const business = { ...row, segment: "business-payers", pricePurpose: "promotion-rate" };
  assert.equal(summarizeEvidence([business])[2].advertiserWtp, 0);
});
test("evidence roundtrip retains segment, source, finding, question, next step and pricing purpose", () => {
  const storage = memory();
  addEvidence(storage, base);
  assert.deepEqual(readEvidence(storage), [base]);
  assert.equal(storage.getItem("alpas-plans"), '["chicago-park"]');
  for (const key of ["source", "sourceDate", "finding", "question", "nextStep", "priceDetails"]) assert.throws(() => validateEvidence({ ...base, [key]: "" }));
  for (const segment of ["students", "Young adults", "__proto__"]) assert.throws(() => validateEvidence({ ...base, segment }));
  assert.throws(() => validateEvidence({ ...base, sourceDate: "2026-02-30" }));
  assert.throws(() => validateEvidence({ ...base, sourceChecked: false }));
});
test("pending questions cannot claim findings or financial evidence", () => {
  const pending = { ...base, sourceType: "pending", source: "", sourceDate: "", finding: "", pricePurpose: "not-assessed", priceDetails: "" };
  const summary = summarizeEvidence([pending])[0];
  assert.equal(summary.pending, 1);
  assert.equal(summary.interviews, 0);
  assert.throws(() => validateEvidence({ ...pending, finding: "Claimed finding" }));
  assert.throws(() => validateEvidence({ ...pending, pricePurpose: "alpas-wtp" }));
  assert.throws(() => validateEvidence({ ...pending, priceDetails: "$20" }));
});
test("damaged storage and write failures preserve existing data rather than silently replacing it", () => {
  const storage = memory();
  for (const raw of ["broken", "{}", '[{"segment":"unknown"}]']) {
    storage.data.set(EVIDENCE_KEY, raw);
    assert.throws(() => addEvidence(storage, base));
    assert.equal(storage.getItem(EVIDENCE_KEY), raw);
  }
  storage.data.set(EVIDENCE_KEY, JSON.stringify(Array(1000).fill(base)));
  assert.throws(() => addEvidence(storage, base), /1,000/);
  assert.throws(() => addEvidence({ getItem: () => null, setItem: () => { throw Error("full"); } }, base), /full/);
});
