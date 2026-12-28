# Changelog

Notable changes to the website, the dashboard and the database, newest first. Merged pull requests hold the full detail.

## Unreleased

### Added

- Wi-Fi card on a guest's account page, shown only during a confirmed stay, and a dashboard page where an admin enters the network. Needs the migration `20261228000100_guest_wifi.sql`.
- Guides for design and spacing, images, and operations; a web app README, a support page, a code of conduct and a feature request form.

### Changed

- One spacing scale for every section and page, including the gap above the footer. See [Design](docs/design.md).

### Fixed

- The Wi-Fi QR code visible in a guest photo is covered.
- Guest photos now tell the browser their real width.

### Removed

- Duplicate and unused images, unused dashboard fonts, and code, translations and packages that nothing used.
