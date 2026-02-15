

# Add Firebase Authentication SDK

## Overview

Replace the current Lovable Cloud authentication with Firebase Authentication so you can see and manage all users directly in your Firebase Console. The database and other backend features will continue using Lovable Cloud — only the login/signup system changes to Firebase.

## Prerequisites (you need to do before we implement)

1. Go to https://console.firebase.google.com and create a project (or use an existing one)
2. Enable Authentication in the Firebase Console (go to Build > Authentication > Get Started)
3. Enable the "Email/Password" sign-in method
4. Go to Project Settings > General and copy the Firebase config values:
   - apiKey
   - authDomain
   - projectId
   - storageBucket
   - messagingSenderId
   - appId

You will need to paste these values when prompted.

## What Changes

### 1. Install Firebase SDK
Add the `firebase` npm package to the project.

### 2. Create Firebase config file
New file: `src/lib/firebase.ts`
- Initialize Firebase app with your config values
- Export the Firebase Auth instance

### 3. Update Auth Hook
Modify `src/hooks/useAuth.tsx` to:
- Replace Supabase auth calls with Firebase Auth methods (`createUserWithEmailAndPassword`, `signInWithEmailAndPassword`, `signOut`, `onAuthStateChanged`)
- Keep the same `AuthContext` interface so no other components need changing
- Map Firebase `User` object to the existing context shape

### 4. Update Auth Page
Minor updates to `src/pages/Auth.tsx` if needed (should mostly work as-is since the `useAuth` hook interface stays the same).

### 5. Sync users to database (optional but recommended)
Create a database trigger or edge function call on signup to store user profile data in the existing `profiles` table, so your app can still query user info from the database.

## What Stays the Same
- All UI components (Login, Signup forms)
- Database, storage, edge functions (still Lovable Cloud)
- The `useAuth()` hook API (same interface, different backend)

## Result
Every user who signs up or logs in will appear in your Firebase Console under Authentication > Users, where you can view, disable, or delete accounts.

---

## Technical Details

### Firebase config file (`src/lib/firebase.ts`)
```text
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
```

### Updated useAuth hook core changes
- `signUp` uses `createUserWithEmailAndPassword(auth, email, password)` + `updateProfile(user, { displayName })`
- `signIn` uses `signInWithEmailAndPassword(auth, email, password)`
- `signOut` uses `firebaseSignOut(auth)`
- Auth state listener uses `onAuthStateChanged(auth, callback)`
- The `user` and `session` objects are mapped from Firebase User type

### Files modified
| File | Change |
|---|---|
| `src/lib/firebase.ts` | New file - Firebase initialization |
| `src/hooks/useAuth.tsx` | Replace Supabase auth with Firebase auth |
| `frontend/src/hooks/useAuth.tsx` | Same changes mirrored |
| `src/pages/Auth.tsx` | Minor adjustments if needed |
| `frontend/src/pages/Auth.tsx` | Same changes mirrored |

### No database changes required
The profiles table and RLS policies remain unchanged. User IDs from Firebase will be stored instead of Supabase auth IDs.

