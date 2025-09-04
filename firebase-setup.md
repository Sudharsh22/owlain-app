# 🔥 Firebase Setup Instructions for Owlain

## Step 1: Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project" or "Add project"
3. Enter project name: `owlain-mood-tracker` (or your preferred name)
4. Enable Google Analytics (optional but recommended)
5. Click "Create project"

## Step 2: Enable Authentication

1. In your Firebase project, go to **Authentication** in the left sidebar
2. Click **Get started**
3. Go to **Sign-in method** tab
4. Enable the following providers:
   - **Email/Password**: Click and toggle "Enable"
   - **Google**: Click, toggle "Enable", and add your project's support email

## Step 3: Set up Firestore Database

1. Go to **Firestore Database** in the left sidebar
2. Click **Create database**
3. Choose **Start in test mode** (for development)
4. Select a location closest to your users
5. Click **Done**

## Step 4: Get Firebase Configuration

1. Go to **Project Settings** (gear icon in left sidebar)
2. Scroll down to "Your apps" section
3. Click the **Web** icon (`</>`)
4. Register your app with nickname: `owlain-web`
5. Copy the Firebase configuration object

## Step 5: Update Your Code

Replace the placeholder config in `script.js` with your actual Firebase config:

```javascript
// Replace this in script.js (around line 2-10)
const firebaseConfig = {
    apiKey: "your-actual-api-key-here",
    authDomain: "your-project-id.firebaseapp.com",
    projectId: "your-actual-project-id",
    storageBucket: "your-project-id.appspot.com",
    messagingSenderId: "your-actual-sender-id",
    appId: "your-actual-app-id"
};
```

## Step 6: Set up Firestore Security Rules (Optional but Recommended)

In Firestore Database > Rules, replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Allow access to user's data subcollections
      match /data/{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
  }
}
```

## Step 7: Test Your Setup

1. Open your `index.html` file in a web browser
2. Try creating a new account
3. Check if data syncs to Firestore
4. Test Google sign-in functionality

## 🔧 Troubleshooting

### Common Issues:

1. **"Firebase not defined" error**:
   - Make sure Firebase CDN scripts are loaded before your script.js

2. **Authentication not working**:
   - Check if you've enabled Email/Password and Google providers
   - Verify your domain is authorized (localhost should work by default)

3. **Firestore permission denied**:
   - Make sure you're in test mode or have proper security rules
   - Check if user is authenticated before writing data

4. **Google Sign-in popup blocked**:
   - Allow popups for your domain
   - Try using redirect method instead of popup

### Firebase Console Locations:
- **Authentication**: https://console.firebase.google.com/project/YOUR_PROJECT_ID/authentication
- **Firestore**: https://console.firebase.google.com/project/YOUR_PROJECT_ID/firestore
- **Project Settings**: https://console.firebase.google.com/project/YOUR_PROJECT_ID/settings/general

## 🚀 Features Enabled with Firebase:

✅ **User Authentication**
- Email/password signup and login
- Google OAuth integration
- Password reset functionality

✅ **Cloud Data Storage**
- Mood data synced across devices
- Journal entries backed up
- Sleep tracking data preserved
- User progress and achievements saved

✅ **Real-time Sync**
- Data automatically saves every 5 minutes
- Manual sync button available
- Data persists across sessions and devices

✅ **User Profiles**
- Display name and email
- Profile statistics
- Account creation date
- Google profile photos (if using Google sign-in)

## 🔒 Security Features:

- Users can only access their own data
- Authentication required for all operations
- Secure password requirements
- Session management handled by Firebase

## 📱 Next Steps:

After Firebase is set up, you can:
1. Deploy your app to Firebase Hosting
2. Add custom domains
3. Set up email templates for password reset
4. Add more OAuth providers (Facebook, Twitter, etc.)
5. Implement advanced security rules
6. Add Firebase Analytics for usage insights

---

**Need Help?** 
- [Firebase Documentation](https://firebase.google.com/docs)
- [Firebase Authentication Guide](https://firebase.google.com/docs/auth)
- [Firestore Getting Started](https://firebase.google.com/docs/firestore)