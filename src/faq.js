const questions = [
  ["What can I do with Alpas?",
    "Find ideas for things to do in a city or on a nearby trip. Choose a city, then narrow the results by activity, budget, or time. Open a listing to see details and visit the venue’s website."],
  ["How do I check the date and price?",
    "Open a listing and look for Pricing evidence. It shows the venue’s published price when we have a source for it, or tells you when the price is an estimate. Check the official venue link for current hours, availability, and any fees."],
  ["How do I save something for later?",
    "Tap the heart on a listing or choose Save to my plans in its details. Open My plans to see what you saved. Plans stay in the browser where you saved them."],
  ["Can I pay for an event in Alpas?",
    "You can try a demo checkout on the Bakersfield Museum of Art and CALM Zoo listings. It simulates buying tickets, charges $0.00, and does not reserve admission. Use the official venue link to book."],
  ["Where can I find my demo receipt?",
    "Choose Demo receipts in the footer. You’ll see the completed demo checkouts from this browser. Each receipt shows the event, ticket quantity, simulated total, and the time you completed the demo."],
  ["How can I tell which reviews are real?",
    "Look for the Fictional demo testimonials label on sample reviews. Customer reviews can appear once the reviewer approves their quote and public display name."],
  ["Can I add my own event?",
    "Choose Add an event and fill in the details. Your submission stays Pending and hidden from Explore until approved in Team Review. Listings and review history stay in this browser only."]
];

export function faqSection() {
  return `<section id="faq" aria-labelledby="faq-title">
    <h2 id="faq-title">Frequently asked questions</h2>
    ${questions.map(([question, answer]) => `<details>
      <summary>${question}</summary>
      <p>${answer}</p>
    </details>`).join("")}
  </section>`;
}
