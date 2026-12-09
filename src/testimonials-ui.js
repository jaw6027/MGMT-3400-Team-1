import demoTestimonials from "./demo-testimonials.json" with { type: "json" };
import publishedTestimonials from "./published-testimonials.json" with { type: "json" };

export function testimonialSection({ listingId = null, escape }) {
  const isAppReview = listingId === null;
  const approved = publishedTestimonials.filter(review => review.listingId === listingId);
  const examples = demoTestimonials.filter(review => review.listingId === listingId);
  const usingExamples = approved.length === 0 && examples.length > 0;
  const reviews = usingExamples ? examples : approved;
  const title = isAppReview ? "Alpas app reviews" : "Event reviews";
  const titleId = isAppReview ? "app-reviews-title" : "event-reviews-title";
  const heading = isAppReview ? "h2" : "h3";
  const notice = usingExamples
    ? '<p class="testimonial-notice">Fictional demo testimonials</p>'
    : "";
  const content = reviews.length
    ? `<div class="testimonial-grid">${reviews.map(review => `<figure class="testimonial-card">
        <blockquote><p>${escape(review.quote)}</p></blockquote>
        <figcaption>${escape(review.displayName)}</figcaption>
      </figure>`).join("")}</div>`
    : `<p class="testimonial-empty">${isAppReview ? "No published app reviews yet." : "No published reviews for this event yet."}</p>`;

  return `<section id="${isAppReview ? "app-reviews" : "event-reviews"}" class="testimonials" aria-labelledby="${titleId}">
    <${heading} id="${titleId}">${title}</${heading}>
    ${notice}${content}
  </section>`;
}
