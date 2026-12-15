# Billeteo

**Offline ticket wallet for Android** · [Leer en español](README.es.md)

If you book a week of train or bus journeys at once, finding today's ticket can mean opening several nearly identical attachments. Billeteo puts today's ticket or your next departure above the calendar. Tap once to show it at boarding, even without a signal.

**[Download the signed Android beta](https://github.com/migppdev/billeteo/releases/tag/v1.1.0-beta.8)** · [Installation](#installation) · [Engineering](#engineering) · [Report an issue](https://github.com/migppdev/billeteo/issues/new)

<p align="center">
  <img src="docs/calendar-en.png" width="31%" alt="Today's Madrid to Valencia ticket above the calendar">
  <img src="docs/wallet-en.png" width="31%" alt="Searchable wallet with four trips grouped by day">
  <img src="docs/settings-en.png" width="31%" alt="Automatic, English and Spanish language settings">
</p>

*Mobile web preview with sample journeys. Android also supports PDF sharing and local reminders.*

## A week of travel

1. **Save a ticket.** Choose a day, tap **Add ticket**, select a PDF or image and save. The date is prefilled. Add a departure time or route under **More details** if useful.
2. **Find a departure.** Pick any day to see all its journeys, or search **My tickets** by station, operator or name. Opening a saved PDF from another Android app takes you straight to the ticket.
3. **Get a reminder.** Enable the bell and choose a lead time from 5 to 120 minutes. Tickets without a departure time get an 08:00 reminder on the day of travel. Tap it to open the ticket.
4. **Show the code.** Pinch to zoom up to 800%. The viewer redraws the visible PDF area to keep small QR codes legible. Image detail depends on the original resolution.

## Engineering

Built by [migppdev](https://github.com/migppdev) with **React Native, Expo and TypeScript**. The project focuses on offline access, Android integration and a short import flow.

| Design problem | Implementation |
| --- | --- |
| The same file arrives through different apps | Android Open with and Share feed a common PDF import flow. File content identifies duplicates even after a rename. |
| One document contains two departures | PDF.js reads supported single-page Interbus tickets locally. Review the suggested dates, times and stops before saving. Both trips share one PDF and have independent reminders. |
| The phone loses connectivity | Tickets and preferences stay on the device. Local notifications open the corresponding journey. English and Spanish translations ship with the app. |
| Files vary in size and format | The importer checks contents and size before saving. It accepts PDFs and still JPEG, PNG, GIF, WebP and BMP images up to 12 MiB. Images are limited to 20 megapixels and 12,000 pixels per side. |

Other operators, scans and images use manual date entry. There is no OCR. Android battery restrictions can delay reminders.

## Installation

Open the [beta release](https://github.com/migppdev/billeteo/releases/tag/v1.1.0-beta.8) on an Android 7.0+ ARM phone and tap the APK link at the top. Open the download and follow Android's prompts. Install updates over the existing app. No computer, account or Expo Go required. An iOS build is not yet available.

**Keep your originals.** There is no cloud sync. Clearing app data or uninstalling can remove your tickets. When reporting bugs, use sample files and hide QR codes, names and booking references.

## Portfolio and usage

This repository hosts the product overview, sample screenshots and official downloads. Development and source history are private. GitHub's automatically generated source archives contain only the portfolio files.

© 2026 migppdev. Personal use of official builds is permitted. See the [terms](LICENSE) for restrictions on modification, redistribution and commercial use, and the [Expo notice](third-party/Expo-MIT.txt).
