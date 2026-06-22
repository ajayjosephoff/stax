# Reusable Expo Router Boilerplate Generation Prompt

Use the prompt below in any AI coding assistant to generate a new project with the exact same auth-gated routing architecture, group structures, Redux state guards, and navigation patterns as this project.

***

```markdown
Generate a clean, reusable Expo Router (v6/v54) React Native boilerplate in TypeScript. The primary focus of this boilerplate is to establish a robust, auth-gated routing pattern using Redux Toolkit for state management, React Query for server state, and Expo Router Stack/Tabs layouts.

### 1. Navigation Architecture & Folder Structure
Create the following file structure inside the `/app` directory:
- `app/_layout.tsx` (Root layout with providers and Stack.Protected guards)
- `app/(auth)/_layout.tsx` (Stack navigator for authentication routes)
- `app/(auth)/index.tsx` (Intro Onboarding/Slider Walkthrough screen)
- `app/(auth)/signIn.tsx` (Login page with email/password and Google Sign-in buttons)
- `app/(auth)/signUp.tsx` (Sign-up page)
- `app/(auth)/forgotPassword.tsx` (Password reset request page)
- `app/(auth)/emailVerification.tsx` (OTP/Verification page)
- `app/(onboarding)/_layout.tsx` (Stack navigator for onboarding routes)
- `app/(onboarding)/index.tsx` (Complete Profile form: Username, Full Name, DOB, Bio, Account Type)
- `app/(onboarding)/welcome.tsx` (Welcome and configuration confirmation screen)
- `app/(main)/_layout.tsx` (Tabs navigator with custom animated bottom tab bar)
- `app/(main)/index.tsx` (Home Feed screen)
- `app/(main)/discover/index.tsx` (Search and Discover users)
- `app/(main)/create/index.tsx` (Create new post/content screen)
- `app/(main)/alerts/index.tsx` (Notifications and activity log screen)
- `app/(main)/profile/index.tsx` (Authenticated user's profile view screen)
- `app/(zShared)/_layout.tsx` (Stack navigator for shared secondary stack screens)
- `app/(zShared)/blockedAccounts.tsx` (List of blocked accounts with unblock action)
- `app/(zShared)/changePassword.tsx` (Change user password form)
- `app/(zShared)/deleteAccount.tsx` (Delete user account confirmation)
- `app/(zShared)/editProfile.tsx` (Edit profile details screen)
- `app/(zShared)/followersScreen.tsx` (Followers and Following lists tabbed screen)
- `app/(zShared)/postDetail.tsx` (Detailed post view with comment thread)
- `app/(zShared)/publicProfile.tsx` (Other user's profile view screen)
- `app/(zShared)/settings.tsx` (Settings panel: privacy switches, clear history, links)
- `app/(zShared)/termsContition.tsx` (Web View or Markdown reader for legal documents)

### 2. Authentication & Onboarding Guards (Root layout)
In `app/_layout.tsx`, wrap the `RootNavigator` in Redux, React Query, and context providers. Retrieve the `isAuthenticated` and `isOnboarded` flags from the Redux auth slice:
- Guard the `(auth)` group: Render only when `!isAuthenticated`.
- Guard the `(onboarding)` group: Render only when `isAuthenticated && !isOnboarded`.
- Guard the `(main)` and `(zShared)` groups: Render only when `isAuthenticated && isOnboarded`.

Use the exact layout guard structure:
```tsx
function RootNavigator() {
  const { isAuthenticated, isOnboarded } = useSelector((state: RootState) => state.auth);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && !isOnboarded}>
        <Stack.Screen name="(onboarding)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && isOnboarded}>
        <Stack.Screen name="(main)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated && isOnboarded}>
        <Stack.Screen name="(zShared)" />
      </Stack.Protected>
    </Stack>
  );
}
```

### 3. State Management (Redux Auth Slice)
Implement the Redux authentication slice `redux/reducers/authenticationReducer.tsx` with:
- Initial state: `isAuthenticated: false`, `isOnboarded: false`, `user: null`, `session: null`, `profile: null`.
- Action reducers:
  - `setSession`: Sets session details and `isAuthenticated = true` / `user` information.
  - `setProfile`: Sets profile object and sets `isOnboarded = true`.
  - `setSessionWithProfile`: Atomic dispatch setting both session and profile, preventing flash transitions.
  - `clearSession`: Reverts all state fields to initial values.
  - `updateProfileField`: Performs local updates to partial profile fields.

### 4. Custom Sliding Tab Bar (app/(main)/_layout.tsx)
Build a Custom Tab Bar in `app/(main)/_layout.tsx` using `@react-navigation/bottom-tabs` props:
- Animate a slide out of view (`translateY` offset) when the active tab name split path is `create/index` (so the create route has a full screen feel).
- Use `Animated.spring` scaling transitions on individual `TabItem` taps, altering active tab icon scale relative to inactive states.
- Configure tab titles and icons for: `Home` (`index`), `Discover` (`discover/index`), `Create` (`create/index`), `Alerts` (`alerts/index`), and `Profile` (`profile/index`).

### 5. API/Service Integration with Mock Fallback
- Create an `isMockMode` boolean flag that checks for missing backend configuration keys (e.g. Supabase, Firebase, or standard API environment variables).
- If `isMockMode` is true:
  - Provide local mock implementations for all API edge actions: sign-in, sign-up, session refresh, fetch feed list, check username availability, fetch notifications, follow/unfollow, block/unblock, and edit profile details.
  - Simulate server lag/network latency with short `setTimeout` promises to allow loaders and skeleton layouts to show correctly.
- If `isMockMode` is false, route API queries and authentication actions through standard axios endpoints or backend client SDK integrations.
```

***
