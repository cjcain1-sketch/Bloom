# Bloom

Bloom is a simple, calm app that makes a phone less frightening for older adults.

It started with a family member and with residents at a long-term care home who found
modern technology confusing. Bloom's job is to do a few important things (call family,
remember medication, share medical details, get help) with big buttons, plain words and
no surprises.

## What it does today

- **Call Family**: one list of people, one tap to call.
- **Reminders**: things to remember, such as medication or a walk.
- **Medical Information**: allergies, medications and notes that helpers may need.
- **Settings**: three text sizes and light or dark colours. Choices are remembered.
- **Emergency**: a quick way to reach help.

Everything is stored on the device. Bloom has no accounts and does not send anything anywhere.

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
npx tsc --noEmit
```

## How the code is organised

```
src/
  app/          One file per screen (file-based routing with expo-router)
  components/
    ui/         Building blocks every screen shares: Screen, Button, Card, Field, Dialog...
  constants/
    theme.ts    Every colour, text size and spacing value. Change the look here.
  context/      Settings (text size, colours), saved between launches
  hooks/        usePersistentState: useState that is saved on the device
  lib/          Plain data code for contacts, reminders and the medical profile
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
