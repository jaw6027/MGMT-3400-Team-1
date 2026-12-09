import { activities } from "../src/catalog.js";

const listingIds = new Set(activities.map(({ id }) => id));

function normalizeTestimonial(row, source) {
  if (!row || typeof row !== "object" || Array.isArray(row)) {
    throw new Error("Each testimonial must be an object");
  }
  const { id, listingId, quote, displayName } = row;
  if (typeof id !== "string" || !/^[a-z0-9][a-z0-9_-]{0,79}$/.test(id)) {
    throw new Error("Each testimonial needs a stable lowercase ID");
  }
  if (listingId !== null && !listingIds.has(listingId)) {
    throw new Error(`Unknown catalog listing for testimonial ${id}`);
  }
  if (typeof quote !== "string" || !quote.trim() || quote.trim().length > 1000 ||
      typeof displayName !== "string" || !displayName.trim() || displayName.trim().length > 80) {
    throw new Error(`Testimonial ${id} needs a quote and a public display name`);
  }
  if (source === "approved-customer" && row.approved !== true) {
    throw new Error(`Testimonial ${id} needs approval for publication`);
  }
  return { id, listingId, quote: quote.trim(), displayName: displayName.trim() };
}

export function importTestimonials(db, rows, source) {
  if (!["approved-customer", "fictional-demo"].includes(source)) {
    throw new Error("Unknown testimonial source");
  }
  if (!Array.isArray(rows) || rows.length === 0 || rows.length > 1000) {
    throw new Error("Expected an array of 1 to 1,000 testimonials");
  }
  const testimonials = rows.map(row => normalizeTestimonial(row, source));
  const insert = db.prepare(`
    INSERT INTO testimonials (id, listing_id, quote, display_name, source)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING
  `);
  const find = db.prepare("SELECT listing_id, quote, display_name, source FROM testimonials WHERE id = ?");
  db.exec("SAVEPOINT import_testimonials");
  try {
    let count = 0;
    for (const { id, listingId, quote, displayName } of testimonials) {
      const result = insert.run(id, listingId, quote, displayName, source);
      if (result.changes === 0) {
        const existing = find.get(id);
        if (existing.listing_id !== listingId || existing.quote !== quote ||
            existing.display_name !== displayName || existing.source !== source) {
          throw new Error(`Testimonial ${id} already exists with different details`);
        }
      }
      count += result.changes;
    }
    db.exec("RELEASE import_testimonials");
    return count;
  } catch (error) {
    db.exec("ROLLBACK TO import_testimonials; RELEASE import_testimonials");
    throw error;
  }
}

export function getPublishedTestimonials(db) {
  return db.prepare(`
    SELECT id, listing_id AS listingId, quote, display_name AS displayName
    FROM testimonials WHERE source = 'approved-customer' ORDER BY id
  `).all().filter(({ listingId }) => listingId === null || listingIds.has(listingId));
}
