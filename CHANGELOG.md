# Changelog

Notable changes to the website, the dashboard and the database, newest first. Merged pull requests hold the full detail.

## 1.0.0 - 2026-12-28

The first numbered version.

### Added

- Wi-Fi card on a guest's account page, shown only during a confirmed stay, and a dashboard page where an admin enters the network. Needs the migration `20261228000100_guest_wifi.sql`.
- Automatic labels on pull requests and on issues opened from a form.
- Supabase MCP server settings in `.mcp.json`; each developer signs in with their own account.
- Guides for design and spacing, images, and operations; a web app README, a support page, a code of conduct and a feature request form.
- Each room shows its own photos, 5 to 8 per room: swipe through them on the card, or open them full screen on the room page.
- A full-screen photo view: the photo spans the phone's width with no empty bars, with swipe and thumbnails.

### Changed

- The account page has four tabs that open at once, the next stay first, clearer booking states, and a readable copy of the guest's data instead of a JSON file. The website's server moves next to the database in Dublin with the next deployment.
- Amenities are a grid of tiles, and sections are separated by the curved edge instead of lines.
- The guest gallery has three more photos and changes one side every five seconds, with a pause button.
- Room cards on the home page show the room's features on hover.
- One room card on the rooms page and room pages, with guests, beds, features and price. A room page has a photo grid, a booking card, stay rules and a switch between rooms of the same type.
- One spacing scale for every section and page, including the gap above the footer. See [Design](docs/design.md).

### Fixed

- Every page named the home page as its original address for search engines, and room pages also named the rooms list. Each now names only itself.
- Staff invitations open a dashboard page where the new person sets a password. Before, the link opened the hotel website and the account could never sign in.
- The Wi-Fi QR code visible in a guest photo is covered.
- Guest photos now tell the browser their real width.
- A booking started from a room type page is saved again. The database refused it, so it reached WhatsApp only.
- One look on every page: buttons, cards, headings and footer cards follow the rules in `docs/design.md`, and a test refuses hand-written exceptions.
- Gold text, buttons, errors and field borders in the light theme are dark enough to read (WCAG AA). The UI check script now measures text contrast.
- Booking and contact forms accept phone numbers typed with Arabic digits. Before, the form showed such a number as its example and then refused it.
- Form fields share one look and line up, errors clear while typing, and sending an incomplete form moves to the first problem.
- The guest limit in the booking form follows the chosen room: one for a single, two for a double.
- Staff see the hotel's five rooms once; four duplicate room types are gone. Signed-in guests hold only the database permissions they need. Needs the migration `20261228000200_cleanup_rooms_and_grants.sql`.

### Removed

- Duplicate and unused images, unused dashboard fonts, and code, translations and packages that nothing used.
