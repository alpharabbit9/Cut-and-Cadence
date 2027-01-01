![CUT & CADENCE homepage: the headline "The cut. The cadence." beside a portrait of a customer in a barber chair](docs/screenshots/banner.jpg)

# CUT & CADENCE

A website for a modern barber studio, with a working sample booking journey. Visitors can compare services and prices, choose a barber, find a time that fits and review the appointment before confirming.

**[View the live site](https://cut-and-cadence.vercel.app)**

> **This is a fictional portfolio concept.** The shop, barbers, prices and availability are invented, and the photos are AI-generated. Nothing is really booked, no payment is taken, and the site never asks for personal details.

Built with Next.js, React, TypeScript, Tailwind CSS and React Three Fiber.

**Contents:** [Watch the demo](#watch-the-demo) · [What the site does](#what-the-site-does) · [Screenshots](#screenshots) · [Run it locally](#run-it-locally) · [Try the demo](#try-the-demo) · [Adapt it](#adapt-it) · [Testing](#testing) · [Deploy](#deploy)

## Watch the demo

[![Short moving preview of the demo video](docs/demo-video/preview.gif)](https://cdn.jsdelivr.net/gh/alpharabbit9/Cut-and-Cadence@main/docs/demo-video/cut-and-cadence-demo-small.mp4)

**[Watch the full video with sound](https://cdn.jsdelivr.net/gh/alpharabbit9/Cut-and-Cadence@main/docs/demo-video/cut-and-cadence-demo-small.mp4)** (91 seconds, 8 MB)

It walks through every page, both themes, a complete sample booking, the owner's day view and the phone layout.

## What the site does

It shows independent barbershops how their own branded site could take a customer from "I like that cut" to a clear choice of service, barber and time. A real shop could connect the same journey to its existing booking provider.

| Page | What you can do there |
|---|---|
| `/` | See the studio, featured services, team, recent work, opening hours and FAQs |
| `/services` | Filter six sample services, each with its price and duration |
| `/team` | Read about three barbers and start a booking with one already chosen |
| `/gallery` | Filter the lookbook and open photos in a larger view |
| `/studio` | Look around the studio and see how a visit works |
| `/book` | Book a sample appointment in four steps, then move or cancel it |
| `/studio-preview` | See a sample day across three chairs, as a shop owner might |

Details worth noticing:

- **Times that make sense.** The sample calendar accounts for service length, clean-down time, lunch breaks, barber shifts, closing time and UK clock changes.
- **Help on full days.** If a day has no free times, the booking page suggests other ways forward.
- **A 3D tool scene.** On larger screens, a clipper, comb and barber pole turn as you scroll through the booking steps. Phones and visitors who prefer reduced motion see a photo instead.
- **Light and dark themes.** The new theme opens in a circle from the bottom-left corner, and your choice is remembered.
- **Accessibility.** Keyboard navigation, visible focus and reduced-motion support are built in, with automated accessibility checks.

## Screenshots

### Light and dark themes

| Light | Dark |
|---|---|
| ![Homepage in the light theme](docs/screenshots/home-light.jpg) | ![Homepage in the dark theme](docs/screenshots/home-dark.jpg) |

### 3D tool scene

![Homepage booking section with a 3D clipper, comb and barber pole on a turntable](docs/screenshots/booking-3d.jpg)

### Booking journey

| Pick a date and time | Sample confirmation |
|---|---|
| ![Booking step three, with dates, times and an appointment summary](docs/screenshots/booking-time.jpg) | ![Confirmation page with buttons to change or cancel the sample appointment](docs/screenshots/booking-confirmed.jpg) |

### Pages

| Services | Team |
|---|---|
| ![Services page with category filters and service cards](docs/screenshots/services.jpg) | ![Team page showing Malik's profile and working days](docs/screenshots/team.jpg) |
| **Gallery** | **Studio** |
| ![Gallery page with filters and haircut photos](docs/screenshots/gallery.jpg) | ![Studio page with three leather barber chairs](docs/screenshots/studio.jpg) |

**Owner preview**

![Owner preview with a sample day for three barbers](docs/screenshots/owner-preview.jpg)

### Mobile

| Home | Services | Booking |
|---|---|---|
| ![Homepage on a phone](docs/screenshots/mobile-home.jpg) | ![Services page on a phone in the dark theme](docs/screenshots/mobile-services.jpg) | ![Choosing a date and time on a phone](docs/screenshots/mobile-booking-time.jpg) |

<details>
<summary><strong>See the full homepage</strong></summary>

![The full homepage from header to footer](docs/screenshots/home-full.jpg)

</details>

## Run it locally

You need [Git](https://git-scm.com/) and [Node.js 24](https://nodejs.org/). There is no database to set up, and no environment variables or API keys are needed.

```bash
git clone https://github.com/alpharabbit9/Cut-and-Cadence.git
cd Cut-and-Cadence
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To run the production version instead:

```bash
npm run build
npm start
```

## Try the demo

1. On the homepage, switch the theme from the header.
2. Open **The Team** and press **Book with Malik**. The booking page opens with Malik already chosen.
3. Choose a service, then a date and time.
4. Review the appointment, tick the demo box and confirm.
5. Try **Change the time** or **Cancel appointment**.
6. Open `/studio-preview`, choose **Two cancellations** and move a later appointment into the gap.

Refreshing the booking page clears the sample appointment.

## Adapt it

| To change | Edit |
|---|---|
| Services, prices and durations | `lib/data/services.ts` |
| Barbers and their shifts | `lib/data/barbers.ts` |
| Opening hours, breaks and sample bookings | `lib/data/schedule.ts` |
| FAQs and gallery | `lib/data/faq.ts`, `lib/data/gallery.ts` |
| Colours, type and animation | `app/globals.css` |
| Photos, logos and illustrations | `public/` |

<details>
<summary><strong>Project structure</strong></summary>

```text
app/
  (site)/           Homepage, services, team, gallery and studio
  book/             Sample booking journey
  studio-preview/   Owner's day view
components/         Layout, page sections, booking steps and motion
lib/
  booking/          Availability, booking state and validation
  data/             Editable sample content
public/             Photos, logos and illustrations
tests/              Unit and browser tests
docs/screenshots/   Images used in this README
```

</details>

## Testing

```bash
npm run lint
npm run typecheck
npm test
```

The browser tests run against the production build in Chromium, Firefox, WebKit and a phone-sized view:

```bash
npx playwright install
npm run build
npm run test:e2e
```

GitHub Actions runs all of these checks on every push to `main` and on pull requests.

## Deploy

The live site runs on Vercel. To deploy your own copy, import the repository at [vercel.com/new](https://vercel.com/new) and keep the default settings. Every page is marked `noindex` so search engines do not list a fictional shop. Keep that setting while the content is fictional.

## Credits and licence

- Photos are AI-generated for this concept. The logo and illustrations are original.
- The demo video's music and sound effects are original. Its piano notes use samples from Salamander Grand Piano by Alexander Holm (CC BY 3.0).
- Icons are from [Lucide](https://lucide.dev/) (ISC licence).
- The fonts, Barlow Condensed and Manrope, are covered by the SIL Open Font License.

No open-source licence has been added to this repository.
