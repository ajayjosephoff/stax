# Stax Mobile Application

[![React Native](https://img.shields.io/badge/React_Native-0.81.4-61DAFB?logo=react&logoColor=white)](https://reactnative.dev/)
[![Expo](https://img.shields.io/badge/Expo-SDK_54-000020?logo=expo&logoColor=white)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9.2-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Redux](https://img.shields.io/badge/Redux-Toolkit-764ABC?logo=redux&logoColor=white)](https://redux-toolkit.js.org/)
[![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Stax is a high-performance, visually polished, and secure photo-sharing social media mobile application. Built using **React Native (Expo SDK 54)** and powered by **Supabase** backend integration, Stax offers recruiters, hiring managers, and software engineers an exemplary showcase of modern mobile architecture, optimized data-fetching, optimistic UI updates, and enterprise-grade security practices.

---

## 📱 Project Overview

Stax solves the problem of public/private social documentation by providing users with a robust platform to capture, catalog, and share life's moments. The application caters to modern mobile users who expect instant responsiveness, offline support, robust privacy controls, and rich media handling.

### Key Capabilities
* **Authentic Interactions:** Real-time post feed, comment threads, post liking, and user following.
* **Privacy Controls:** Toggle profiles between public and private models, block/unblock accounts, change passwords, and safely delete accounts.
* **Intelligent Media Selection:** Custom media picker allowing selection of up to 10 photos, on-the-fly camera capturing, and high-performance base64 asset encoding.
* **Instant Notifications:** Custom Expo Push Notification stack integrating foreground/background handling and automated queue processing.

---

## 🛠️ Tech Stack

Stax uses a modern mobile stack structured to maximize performance, security, and developer efficiency:

| Category | Technology |
| :--- | :--- |
| **Frontend Core** | React Native (v0.81.4), TypeScript, React (v19.1.0) |
| **Framework & Router** | Expo (SDK 54), Expo Router (v6/v54) |
| **State Management** | Redux Toolkit (`@reduxjs/toolkit`), Redux Persist, TanStack React Query (v5) |
| **Database & Backend** | Supabase (PostgreSQL, Supabase Edge Functions) |
| **Authentication** | Supabase Auth, Google OAuth (`@react-native-google-signin/google-signin`) |
| **Push Notifications** | Expo Notifications (`expo-notifications`) |
| **Storage Utilities** | `react-native-mmkv` (Fast Caching), `expo-secure-store` (Keychain Storage) |
| **Networking & API** | Axios (JWT-injecting Interceptors), Supabase client |
| **Media Handling** | `expo-image-picker`, `expo-media-library`, `expo-image-manipulator`, `expo-image` |
| **Styling & UI** | React Native StyleSheet, Custom HSL Color Palette, `expo-shimmer-placeholder`, `react-native-actions-sheet` |
| **Developer Tools** | ESLint, TypeScript, EAS Build CLI |

---

## 🏗️ Architecture & Engineering Decisions

Stax implements a **Clean Layered MVVM-style Architecture** with strong separation of concerns, structured data flow, and secure API abstractions.

```mermaid
graph TD
    A[UI Screens / Components] -->|Reads State| B(Redux Store / React Query Cache)
    A -->|Dispatches Actions| C(Redux Slices / Mutations)
    C -->|Calls API| D[Edge Functions / Supabase Auth]
    B -->|Persists State| E(MMKV / SecureStore Keychain)
    D -->|Updates DB| F[(Supabase Database)]
```

### 1. File-Based Routing & Declarative Route Guards
Stax utilizes Expo Router's folder group conventions to split routing scopes. Security is enforced directly at the root navigation layer (`app/_layout.tsx`) using a declarative wrapper pattern:
* **`(auth)` Group:** Open to unauthenticated users only.
* **`(onboarding)` Group:** Accessible to authenticated users who have not yet completed their profile.
* **`(main)` & `(zShared)` Groups:** Restricted strictly to authenticated, onboarded users.

### 2. State Management Strategy
The state layer is explicitly divided into two domains:
* **Global App State (Redux Toolkit):** Manages user session tokens, active profiles, and foreground notification statuses. Redux state is persisted in MMKV.
* **Server State (TanStack React Query):** Manages server-side entities (Feed list, search results, notifications, follower list) with automated garbage collection, refetch boundaries, and query invalidation.

### 3. API Abstraction & Request Interception
Network calls are abstracted into clean service functions (`services/edgeFunctions.ts`). Rather than using standard API calls directly, requests route through a centralized Axios client (`utilities/api.ts`). This client utilizes request interceptors to automatically fetch the active Supabase JWT token and inject it as a bearer token, while response interceptors handle session-expired errors gracefully.

### 4. Interactive Bottom Tab Animation
The custom tab bar (`app/(main)/_layout.tsx`) incorporates fluid micro-animations:
* **Spring Scaling:** Tab items execute a spring animation scale-up when selected.
* **Dynamic Translation:** When navigating to the `create` screen, the tab bar executes a smooth `translateY` transition, sliding off-screen to give the composer screen a premium, full-frame workspace.

---

## 📁 Folder Structure

Below is the directory breakdown highlighting the separation of concerns:

```
stax/
├── android/                   # Native Android configuration files
├── ios/                       # Native iOS configuration files
├── app/                       # Expo Router file-based route tree
│   ├── (auth)/                # Sign-In, Sign-Up, Forgot Password, Verification
│   ├── (onboarding)/          # Complete Profile wizard, Welcome landing
│   ├── (main)/                # Main Tab Screens (Home, Discover, Create, Alerts, Profile)
│   ├── (zShared)/             # Secondary detail stacks (Settings, PostDetail, PublicProfile)
│   └── _layout.tsx            # Global layout, state providers, and router guards
├── assets/                    # Static resources (Custom Inter fonts, Icons, Images)
├── components/                # Reusable presentation and UI components
│   ├── actionSheet/           # Comments, image picker, and post action sheet modals
│   ├── buttons/               # Gradient and animated touchable components
│   ├── shimmer/               # Skeleton loading placeholders for layouts and grids
│   └── ui/                    # Base UI layout wrappers
├── configs/                   # External service setup (Google API, Supabase URLs)
├── context/                   # Context providers (Notification Context)
├── hooks/                     # Custom React hooks (Notification Listeners, Queue Processor)
├── redux/                     # Redux Toolkit store config, MMKV persistor, and slices
├── services/                  # Business logic services (Supabase, Google Auth, Edge Functions)
├── themes/                    # Visual identity tokens (Colors, Fonts, Sizes)
├── types/                     # Shared TypeScript type definitions
└── utilities/                 # Helper utilities (API interceptors, validators, dimensions)
```

---

## 🚀 Features & Implementation Details

### 🔒 Authentication & Google OAuth Integration
* **Double-layered Auth:** Users sign up with Email/Password or authenticate via Google OAuth.
* **Secure OAuth:** Google Sign-in utilizes custom platform configurations (iOS Client ID, Web Client ID). On iOS, it generates a secure random cryptographic nonce, hashes it with SHA-256 for iOS OAuth verification, and sends the unhashed nonce securely to Supabase to verify user identity.
* **Verification Flow:** Sign-up is gated by email confirmation screens with automatic resend functionalities.

### 📡 Real-time Push Notification Engine
Notifications are implemented using a decoupled service pattern:
1. **Token Registration:** Retrieves system push tokens via Expo and uploads them directly to Supabase via `updateUserPushToken`.
2. **Foreground Handler (`useNotificationListener`):** Listens for incoming system notifications while the app is active, dispatching actions to Redux, which dynamically renders red unread notification badges on the alerts tab bar.
3. **Queue Processor (`useNotificationProcessor`):** Periodically triggers a Supabase edge function (`process-notification-queue`) every 30 seconds when the app is in the foreground, maintaining background-to-foreground message queues.

### 🖼️ Rich Media post Creation
* **Multi-Image Picker:** Support for picking up to 10 photos concurrently from the user's library using `expo-media-library`.
* **Instant Capture:** Camera launching support using `expo-image-picker` with user permission validation wrappers.
* **Base64 Encoder:** High-performance local URI to base64 conversion utility (`urisToBase64.ts`), optimizing upload payloads sent to Supabase edge functions.

### 🔍 Debounced User Discovery & Search History
* **Debounced API Dispatch:** Discourages API spamming by debouncing user search inputs and username availability checks by 500ms.
* **MMKV Search History:** Retains a maximum of 5 recent search terms stored in MMKV, supporting dynamic query click-backs and individual chip deletions.

---

## ⚡ Performance Optimizations

* **TanStack Query Optimistic Updates:** Liking/unliking posts triggers an optimistic UI change (instant count increment/decrement and heart state fill) before the database transaction completes. The query cache automatically rolls back to the previous state on failure.
* **Expo Image Caching:** Profile avatars and feed images utilize `expo-image` featuring a `disk` cache policy to avoid redundant downloads, combined with fast placeholder rendering.
* **List Rendering Performance:** FlatLists implement light rendering configurations (such as standard rendering items, separator components, and lazy image sizing) to keep memory consumption low.
* **Tab Navigation Freezing:** Custom tabs config features `lazy: true` and `freezeOnBlur: true` properties, which freezes off-screen tab views to save rendering passes and CPU cycles.

---

## 🛡️ Security Measures

* **Device-Level Key Encryption:** MMKV cache values are encrypted dynamically using a dynamic key. The encryption key is randomly generated on first boot and written to the secure device keychain using iOS Keychain/Android Keystore (`expo-secure-store`).
* **Supabase JWT Integration:** Supabase session details (bearer token, refresh token) are held inside SecureStoreAdapter and loaded automatically for credentials verification.
* **Sensitive Inputs Protection:** Password inputs leverage secure entry toggles with built-in validation helpers mapping robust regular expressions.

---

## 📱 Screenshots

| Onboarding & Login | Home Feed | User Search | Profile Grid | Alerts & Activity |
| :---: | :---: | :---: | :---: | :---: |
| [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] | [Placeholder] |

*Screenshots will be uploaded upon production release.*

---

## ⚙️ Getting Started

### Prerequisites
* Node.js (version 18+ recommended)
* npm or Yarn
* Expo Go app on your physical device, or Xcode/Android Studio simulator
* EAS CLI installed globally (`npm install -g eas-cli`)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/ajayjosephoff/stax.git
   cd stax
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and add the following placeholder values:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
   EXPO_PUBLIC_SUPABASE_KEY=your-supabase-anon-key
   EXPO_PUBLIC_SUPABASE_PROJECT_REF=your-project-ref
   ```

4. **Running Locally:**
   * **Start Metro Bundler:**
     ```bash
     npm run start
     ```
   * **Run on iOS Simulator:** Press `i` in the terminal or run:
     ```bash
     npm run ios
     ```
   * **Run on Android Emulator:** Press `a` in the terminal or run:
     ```bash
     npm run android
     ```

---

## 🔮 Future Improvements

* **Supabase Realtime Comments:** Transition commenting layers to Supabase Realtime subscription models to support instant live chat threads on post feeds.
* **Direct Messaging:** Implement secure end-to-end encrypted direct messaging between users.
* **Video Uploading:** Add support for short video uploading, compression, and high-performance video playing components using `expo-video`.
* **Advanced Media Filters:** Add photo-editing capabilities, overlay filters, and crop ratios during post creation.

---

## 👤 Author

**Ajay Joseph**
* GitHub: [@ajayjosephoff](https://github.com/ajayjosephoff)
* Portfolio / Project Repository: [https://github.com/ajayjosephoff/stax](https://github.com/ajayjosephoff/stax)
