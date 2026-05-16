# Bhaskar Enclave Mobile App Starter

This starter gives you the first working React Native / Expo app structure for the Bhaskar Enclave Society app.

## What is included

- Public Home page
- About Us page
- Contact Us page
- Public/Private Gallery screen
- Login and Signup screens
- Admin dashboard
- Member dashboard
- Notices screen
- Events screen
- Admin-only Members screen
- Profile screen with family member structure
- Role-based UI for `admin` and `member`
- API-ready Axios client
- Demo login buttons so you can preview without backend connection

## Recommended setup

Create the Expo app first:

```bash
npx create-expo-app@latest BhaskarEnclave-App --template default@sdk-54
cd BhaskarEnclave-App
```

Install required packages:

```bash
npx expo install expo-router expo-secure-store react-native-safe-area-context react-native-screens react-native-gesture-handler @expo/vector-icons
npm install axios
```

Copy the `app`, `src`, `.env.example`, and `app.json` files from this starter into your Expo project.

Then run:

```bash
npx expo start
```

## Backend URL

Create a `.env` file:

```env
EXPO_PUBLIC_API_URL=http://10.0.2.2:5000
```

Use:
- `http://10.0.2.2:5000` for Android emulator
- `http://YOUR_PC_LOCAL_IP:5000` for physical Android device
- `http://localhost:5000` for iOS simulator

## Demo login

Use the buttons on the Login screen:

- Demo Admin
- Demo Member

You can replace demo logic later with your existing Node/Express/MongoDB backend.
