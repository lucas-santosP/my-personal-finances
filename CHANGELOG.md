# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [Unreleased]

### Added

- Aero glass visual style: translucent surfaces, sky-blue palette, Plus Jakarta Sans and animated background.
- New aero logo used in the app, favicon and Apple touch icon, generated from a single SVG (`bun run gen-icons`).
- Draggable split between the income and expenses tables, remembered between visits.
- Side-by-side income and expenses tables on very wide screens, with horizontal resize.
- Overlay scrollbars that appear on hover without shifting the layout (tables, dashboard, sidebar, entry modal).
- Bottom drawer for the entry modal on mobile, with drag to dismiss.
- Month picker when creating a new month, so any free month of the year can be chosen.
- Warning before copying a month onto one that already has entries.
- About dialog with project info and a link to the repository.
- MIT license.

### Changed

- Month view header shows Balance, Unpaid and a wider Spending rate card; income and expenses totals stay in the table headers.
- Tables use fixed column widths on large screens and scroll horizontally when narrow.
- App width capped at 2400px on ultrawide screens.
- Note field in the entry modal is a two-line text area; modal is wider on large screens.
- Page transitions are a simple fade.
- Dashboard header matches the month view style.
- The "New month" button is disabled when the year already has all 12 months.

### Removed

- The "+ year" button in the sidebar; a year now exists once it has a month.

### Fixed

- Sticky table header is opaque, so rows no longer show through while scrolling.
- Copying December now defaults to January of the next year.
- Copying a month onto itself is no longer possible.
- Entry modal close animation now plays.
