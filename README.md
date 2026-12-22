# LassiHub — Mobile App

React Native · Expo · TypeScript · Expo Router · React Query

## Setup

```bash
npm install
cp .env.example .env
npx expo start
```

Press `a` for Android emulator, `i` for iOS simulator, or scan QR code with Expo Go.

## Build APK / IPA

```bash
npm install -g eas-cli
eas login
eas build --platform android   # APK / AAB
eas build --platform ios       # IPA (requires Apple Developer account)
```

## Structure

```
app/
├── _layout.tsx             # Root layout + providers
├── (tabs)/
│   ├── _layout.tsx         # Bottom tab navigator
│   ├── index.tsx           # Home screen
│   ├── search.tsx          # Directory search
│   ├── notifications.tsx   # Alerts
│   └── profile.tsx         # Auth / dashboard
├── (auth)/
│   ├── login.tsx
│   └── register.tsx
└── business/
    └── [slug].tsx          # Business detail

src/
├── components/
│   └── BusinessCard.tsx
├── services/
│   └── api.ts              # Axios + all API calls
├── store/
│   └── auth.ts             # Zustand auth store
└── types/
    └── index.ts
```

## Screens

| Screen | Route |
|--------|-------|
| Home + Top 5 | `/(tabs)/` |
| Directory Search | `/(tabs)/search` |
| Notifications | `/(tabs)/notifications` |
| Profile / Dashboard | `/(tabs)/profile` |
| Business Detail | `/business/[slug]` |
| Login | `/(auth)/login` |
| Register | `/(auth)/register` |
