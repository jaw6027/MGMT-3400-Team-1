export const admissionSources = Object.freeze({
  "bakersfield-art": {
    venue: "Bakersfield Museum of Art",
    unitCents: 1200,
    url: "https://www.bmoa.org/hours-admission/",
    checkedOn: "2026-12-08",
  },
  "bakersfield-calm": {
    venue: "CALM Zoo",
    unitCents: 1200,
    url: "https://calmzoo.org/",
    checkedOn: "2026-12-08",
  },
});

export const maxDemoQuantity = 8;
const receiptPrefix = "alpas-demo-receipt:";
const getAdmission = (id) => Object.hasOwn(admissionSources, id) ? admissionSources[id] : undefined;
const validQuantity = (quantity) => Number.isInteger(quantity) && quantity >= 1 && quantity <= maxDemoQuantity;

export function createDemoReceipt(listingId, quantity, storage) {
  const admission = getAdmission(listingId);
  if (!admission || !validQuantity(quantity)) {
    throw new Error("Choose an eligible event and between 1 and 8 admissions.");
  }
  const receipt = {
    id: crypto.randomUUID(),
    listingId,
    completedAt: new Date().toISOString(),
    quantity,
    totalCents: admission.unitCents * quantity,
    kind: "simulation",
  };
  storage.setItem(receiptPrefix + receipt.id, JSON.stringify(receipt));
  return receipt;
}

export function readDemoReceipts(storage) {
  const receipts = [];
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (!key?.startsWith(receiptPrefix)) continue;
    try {
      const value = storage.getItem(key);
      if (!value) continue;
      const record = JSON.parse(value);
      if (record?.kind === "simulation" && typeof record.id === "string" &&
          key === receiptPrefix + record.id && getAdmission(record.listingId) &&
          validQuantity(record.quantity) && Number.isSafeInteger(record.totalCents) && record.totalCents > 0 &&
          typeof record.completedAt === "string" && Number.isFinite(Date.parse(record.completedAt))) {
        receipts.push(record);
      }
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
  }
  return receipts.sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
}
