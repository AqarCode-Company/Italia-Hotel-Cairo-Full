# Owner decisions and open questions

Updated 2026-12-28 from owner-provided information. Confirmed facts are recorded with `status: "owner"`; unresolved details remain drafts and are not shown on the site.

## Recorded owner statements

- Cancellation, initial wording: “للالغاء الحجز قبل الوصول ب 48 ساعه الحجز غير مسترد”.
- Cancellation, clarification: “الحجز لو اتلغى قبل الوصول بـ48 ساعة يُسترد، غير كده لا”. Applied as refundable when cancelled at least 48 hours before arrival; later cancellations are non-refundable.
- The supplied Facebook URL is temporary and is stored in one `FACEBOOK_URL` constant, without its tracking parameters. Replace it with the official clean page URL when provided; do not add it to JSON-LD `sameAs` meanwhile.
- Check-out, confirmed 2026-12-28: “الخروج 12 الظهر”. The site already says 12:00. Booking.com, Agoda and Skyscanner say 13:00 and need correcting.
- Children, stated 2026-12-28: “الأطفال ممنوع”. Published in the FAQ and hotel policies. Trip.com agrees; Booking.com, Agoda and Expedia welcome children and need correcting.
- Parking, 2026-12-28: the hotel has no documentation for it, so every mention was removed from the site. Do not add it back from the listings; Booking.com and Agoda say free, Expedia says paid.
- Breakfast, stated 2026-12-28: “الفطار داخل في السعر”. Published in the FAQ, policies and amenities. Expedia and Trip.com list it as paid and need correcting.
- Draft marks, requested 2026-12-28: “نشيل حتت مسودة أو تجريبي… تكون معلومات كمؤكدة”. The demo mode, its banner and its “to be set by the hotel” fields were removed. The policy pages now show confirmed items only and search engines may index them. The hotel has not approved the legal wording itself; the open questions below still apply.
- Photos, stated 2026-12-28 when asked to confirm the usage rights: “الصور في حقوق نشر ايوه”. Recorded as confirmed for the hotel and city photos. The logo and each guest's permission for the guest photos were not part of the question.
- English transliterations for team names are provisional and need owner confirmation. The team is hidden (`showTeam` in `data/policies.ts`) until permission to publish names is confirmed.

## Listing data checked on 2026-12-28

Read directly: Booking.com, Agoda, Trip.com, Expedia, Hotels.com, Skyscanner, trivago, Google (profile and reviews) and Facebook. TripAdvisor and Almosafer could not be read. Expedia and Hotels.com share one listing, so they count as one source.

Applied to the site:

| Fact                                                                 | Value                                                                                       | Source                                          |
| -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Ratings                                                              | Google 4.2 (53), Booking.com 7.2 (202), Agoda 7.4 (225), Trip.com 7.2 (20), Expedia 9.4 (3) | Each listing                                    |
| Triple sleeps                                                        | 3                                                                                           | Booking.com, Expedia                            |
| Balcony double sleeps                                                | 2                                                                                           | Booking.com, Expedia                            |
| Kettle in every room                                                 | Yes                                                                                         | Booking.com, Skyscanner                         |
| Private bathroom                                                     | Yes                                                                                         | Skyscanner, Hotels.com                          |
| Daily housekeeping                                                   | Yes                                                                                         | Agoda, Hotels.com, Trip.com                     |
| Tours and tickets                                                    | Yes                                                                                         | Agoda, Trip.com; a Google review mentions tours |
| Metro, museum, Tahrir                                                | 190 m, 620 m, 0.8 km, 0.9 km in a straight line                                             | Agoda, trivago                                  |
| Walking times                                                        | 6 minutes to Nasser metro; within 15 minutes to Tahrir and the museum                       | Hotels.com                                      |
| Zamalek                                                              | 1.5 km                                                                                      | Agoda                                           |
| Airport                                                              | 17 km (16.8)                                                                                | Agoda; Skyscanner says 16 km, Trip.com 17.9 km  |
| Talaat Harb Square, Abou Tarek, Ramses, Khan el-Khalili, Cairo Tower | 680 m, 330 m, 1.7 km, 2.7 km, 2.7 km                                                        | Trip.com only                                   |

Removed or hidden until confirmed:

- Triple size: Expedia says 18 m², Trip.com 16 m².
- TripAdvisor score: the site had 4 from 8 reviews; Skyscanner, which republishes TripAdvisor reviews, shows 2.9 from 8.
- Traveller Review Award 2026: the hotel's Booking.com gallery holds the certificate image, with 8.8 out of 10. The listing itself now shows 7.2, so it stays off the site until the owner asks for it.
- The three review quotes were paraphrased, and two came from TripAdvisor. They are replaced with the guests' own words from Trip.com and Google; translations are marked.

Listings disagree, so nothing changed for these. The owner should confirm them and correct the listings:

- Check-in: from 14:00 on Booking.com, Agoda and Trip.com; Expedia says 12:00 to 14:00, with a late fee.
- Breakfast hours: Trip.com gives both 08:00–10:30 and 07:00–11:00.
- Star class: 3 on Expedia and trivago, 2 on Trip.com.
- Postal code: 11757 on the booking sites, 11552 on Google.
- Rooms: 5 from the owner and a guest review; Trip.com also says 8.
- Two-bed room: Trip.com lists 12 m² with two single beds. No other source, so it is not published.

Needs the owner's action:

- The website link on the Google profile, `italiahotelcaito.com`, forwards to `hospidya.com`, a third-party page that sends bookings to Booking.com. Replace it with the hotel's own site.
- Several one-star Google reviews say the listing photos do not match the building or rooms. This makes the photo questions in `content-and-verification.md` more urgent.
- Agoda and Booking.com list facilities that are not credible for this hotel (tennis, diving, a hot tub, a 37 m² double). Ask for their removal.

## Open questions

- Cancellation: Is the refund full? When and how is it delivered? What is the no-show rule?
- Is an advance payment required, and what is its amount?
- Rates: Are they per night or per stay? Do they include tax or service?
- Arrival: late arrival and early check-in rules.
- Up to what age is a guest a child? Extra beds and maximum occupancy.
- Identification required for Egyptian and foreign guests.
- Legal name, commercial registration, tourism license, and tax number.
- Dedicated privacy email.
- Breakfast end time; airport transfer price.
- Owner permission to publish staff names and confirmation of English spelling.
- For “online” payment, is there a payment link or actual Paymob integration? The website does not accept payments.
- Is `0103 090 9222` still an active contact phone number after the WhatsApp number changed? Trip.com and the Facebook page still show it.
- Final official Facebook page URL.

## Assumptions not represented as confirmed facts

- “Per night” is an unconfirmed display assumption for the owner-provided rate table; it is isolated in the `rooms.rates.unit` translation key for easy revision.
- It is unknown whether the rates include tax or service. No such inclusion is claimed.
- The five rooms are two singles, two doubles and one triple, each on the rate of its category. Which physical double is number 1, and the room names, are not confirmed.
- Refund timing/method, no-show charges, deposit amount, date changes, and force majeure remain draft and hidden.
