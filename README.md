# Bloom

Bloom is a simple, calm app that makes a phone less frightening for older adults.

It started with a family member and with residents at a long-term care home who found
modern technology confusing. Bloom's job is to do a few important things (call family,
remember medication, share medical details, get help) with big buttons, plain words and
no surprises.

## What it does today

- **Call Family**: one list of people, one tap to call. Each person can have a photo, and can be
  marked as someone to call in an emergency.
- **Reminders**: pick a time and Bloom alerts at that time every day, even when the app is closed.
  If a reminder is not marked done, Bloom gently alerts again 20 and 60 minutes later.
- **Today**: on the home screen, what is due now and what is coming later. A big "I Took It" or
  "Done" button appears once something is due, and "Undo" is always there.
- **Medical Information**: allergies, medications and notes that helpers may need. Kept in the
  phone's encrypted storage (Keychain on iPhone, Keystore on Android).
- **Settings**: three text sizes and light or dark colours. Choices are remembered.
- **Emergency**: a big red "Call 911" button (it asks once before calling), the people marked as
  emergency contacts, and the medical details a helper would need.

Everything is stored on the device. Contact photos are copies kept inside Bloom. Bloom has no accounts and does not send anything anywhere.

## Run it

You need [Node.js](https://nodejs.org). Then:

```bash
npm install
npx expo start
```

Press `w` to open it in a browser (narrow the window to phone width), or scan the QR code
with [Expo Go](https://expo.dev/go) on a phone. Bloom uses Expo SDK 57, so the Expo docs for
[version 57](https://docs.expo.dev/versions/v57.0.0/) are the ones to read.

Check the code with:

```bash
npm run typecheck   # types for the app and the tests
npm test            # unit tests for reminders, contacts, medical storage, practice data and the alert planner
```

## Practice Mode

For showing Bloom to residents or anyone else, without real information. Turn it on at the bottom of
Settings ("Practice Mode, for helpers"). While it is on:

- a banner shows on every screen;
- Bloom uses its own made-up family, reminders and medical details, kept under separate `practice.`
  storage keys, so real information is never read, changed or shown;
- no phone call is ever placed (including 911): a message says what would have happened;
- "Reset Practice Information" brings back the sample and forgets what was ticked off.

The made-up phone numbers are all in the reserved fictional range 555-0100 to 555-0199.

The web preview does not keep contact photos and has no encrypted storage, so use a phone for
anything real. The emergency number is set in `src/lib/emergency.ts` (911 works in Canada and the
United States).

Alerts are local notifications, so they work in Expo Go on a phone but not in the web preview.
On Android 12 and newer, alerts can arrive a few minutes late unless the phone allows exact alarms
and battery saving is not limiting Bloom.

## How the code is organised

```
src/
  app/          One file per screen (file-based routing with expo-router)
  components/
    ui/         Building blocks every screen shares: Screen, Button, Card, Field, Dialog...
  constants/
    theme.ts    Every colour, text size and spacing value. Change the look here.
  context/      Settings (text size, colours, Practice Mode), reminders, and the one place calls start from
  hooks/        usePersistentState: useState that is saved on the device
  lib/          Plain data code for contacts, reminders, the daily log and the medical profile.
                medical.ts also holds the safe move from old plain storage to secure storage.
                alert-plan.ts decides which alerts to schedule (pure, tested); alerts.ts hands
                them to the phone (alerts.web.ts is a stub for the browser).
tests/          Unit tests (node:test, run with tsx)
```

## Design rules

These are the rules every screen follows. They matter more than any single feature.

1. **One job per screen.** Home has five buttons and no more.
2. **Words, not just icons.** Every button has a label.
3. **Back is always in the same place**, at the top left.
4. **Everything is big.** Nothing tappable is shorter than 64 points.
5. **Show every choice.** No buttons that cycle through options when tapped.
6. **Ask before deleting,** and make the safe choice the easy one.
7. **Never rely on colour alone.** A chosen option also gets a tick and a thicker border.
8. **Respect the phone's text size setting,** and offer Bloom's own on top.
9. **No hidden gestures, no timeouts, no jargon.**

All text goes through `AppText`, all buttons through `Button`, and all colours and sizes come
from `src/constants/theme.ts`. If you find yourself typing a colour or a font size into a
screen, add it to the theme instead.

## Licence

See [LICENSE](LICENSE).
