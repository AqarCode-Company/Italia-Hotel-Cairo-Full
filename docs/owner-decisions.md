# Owner decisions and open questions

Updated 2026-12-01 from owner-provided information. Confirmed facts are recorded with `status: "owner"`; unresolved details remain drafts.

## Recorded owner statements

- Cancellation, initial wording: “للالغاء الحجز قبل الوصول ب 48 ساعه الحجز غير مسترد”.
- Cancellation, clarification: “الحجز لو اتلغى قبل الوصول بـ48 ساعة يُسترد، غير كده لا”. Applied as refundable when cancelled at least 48 hours before arrival; later cancellations are non-refundable.
- The supplied Facebook URL is temporary and is stored in one `FACEBOOK_URL` constant. Replace it with the official clean page URL when provided; do not add it to JSON-LD `sameAs` meanwhile.
- English transliterations for team names are provisional and need owner confirmation. Team display is disabled in live mode until permission to publish names is confirmed.

## Listing data checked on 2026-12-28

Read directly from each listing and applied to `reviews.ts`: Google 4.2 (53), Booking.com 7.2 (202), Trip.com 7.2 (20), Expedia 9.4 (3). Agoda and TripAdvisor were not re-read.

Listings disagree, so nothing changed for these; the owner should confirm them and correct the listings:

- Check-out: Booking.com says 13:00; Trip.com, Expedia and the owner say 12:00.
- Parking: free on Booking.com, paid on Expedia.
- Breakfast: described as included or available on Booking.com, paid on Expedia.
- Check-in: from 14:00 on Booking.com and Trip.com; Expedia says 12:00 to 14:00, with a late fee.
- Google shows the website as `italiahotelcaito.com`; confirm the spelling and domain.
- The site shows a Booking.com Traveller Review Award 2026. Confirm it with the certificate.

## Open questions

- Cancellation: Is the refund full? When and how is it delivered? What is the no-show rule?
- Is an advance payment required, and what is its amount?
- Rates: Are they per night or per stay? Do they include tax, service, or breakfast? Which rate applies to `superior-room`? How are the five rooms distributed among types?
- Arrival: late arrival and early check-in rules.
- Children, extra beds, and maximum occupancy.
- Parking availability and terms.
- Identification required for Egyptian and foreign guests.
- Legal name, commercial registration, tourism license, and tax number.
- Dedicated privacy email.
- Breakfast end time and price; airport transfer price.
- Owner permission to publish staff names and confirmation of English spelling.
- For “online” payment, is there a payment link or actual Paymop integration? The website does not accept payments.
- Is `0103 090 9222` still an active contact phone number after the WhatsApp number changed?
- Final official Facebook page URL.

## Assumptions not represented as confirmed facts

- “Per night” is an unconfirmed display assumption for the owner-provided rate table; it is isolated in the `rooms.rates.unit` translation key for easy revision.
- It is unknown whether the rates include tax, service, or breakfast. No such inclusion is claimed.
- Rates are not mapped to room types. There are four listed room types, three rate categories, and no confirmed allocation of the five rooms.
- Refund timing/method, no-show charges, deposit amount, date changes, and force majeure remain draft.
