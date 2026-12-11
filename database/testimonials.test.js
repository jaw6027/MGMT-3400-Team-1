import assert from "node:assert/strict";
import { test } from "node:test";
import { openDatabase } from "./manage.js";
import { getPublishedTestimonials, importTestimonials } from "./testimonials.js";
import { testimonialSection } from "../src/testimonials-ui.js";
import demoTestimonials from "../src/demo-testimonials.json" with { type: "json" };

test("completed demo records never enter the approved website export", (context) => {
  const db = openDatabase(":memory:");
  context.after(() => db.close());
  assert.equal(importTestimonials(db, demoTestimonials, "fictional-demo"), 4);
  assert.equal(importTestimonials(db, demoTestimonials, "fictional-demo"), 0);
  assert.deepEqual(getPublishedTestimonials(db), []);

  const { id, listingId, quote, displayName } = demoTestimonials[2];
  const approvedReview = { id: id + "-approved", listingId, quote, displayName: "Anonymous" };
  assert.throws(() => importTestimonials(db, [approvedReview], "approved-customer"), /approval/);
  assert.equal(importTestimonials(db, [{ ...approvedReview, approved: true }], "approved-customer"), 1);
  assert.deepEqual(getPublishedTestimonials(db).map(row => ({ ...row })), [approvedReview]);
  assert.equal(db.prepare("SELECT display_name FROM testimonials WHERE id = ?").get(id).display_name, displayName);
});

test("rejects unfamiliar listings and rolls back a conflicting batch", (context) => {
  const db = openDatabase(":memory:");
  context.after(() => db.close());
  const approved = { id: "review-1", listingId: null, quote: "Helpful filters", displayName: "Anonymous", approved: true };
  assert.throws(() => importTestimonials(db, [{ ...approved, listingId: "invalid-listing" }], "approved-customer"), /Unknown catalog listing/);
  assert.throws(() => importTestimonials(db, [approved, { ...approved, quote: "Different quote" }], "approved-customer"), /different details/);
  assert.deepEqual(getPublishedTestimonials(db), []);
});

test("website presents labeled app and event examples on their own subjects", () => {
  const escape = String;
  const app = testimonialSection({ escape });
  const event = testimonialSection({ listingId: "bakersfield-river-walk", escape });
  const unratedEvent = testimonialSection({ listingId: "bakersfield-art", escape });
  assert.match(app, /Alpas app reviews/);
  assert.match(app, /Fictional demo testimonials/);
  assert.ok(app.includes(demoTestimonials[0].quote));
  assert.ok(!app.includes(demoTestimonials[2].quote));
  assert.match(event, /Event reviews/);
  assert.match(event, /Fictional demo testimonials/);
  assert.ok(event.includes(demoTestimonials[2].quote));
  assert.ok(!event.includes(demoTestimonials[3].quote));
  assert.match(unratedEvent, /No published reviews for this event yet/);
});
