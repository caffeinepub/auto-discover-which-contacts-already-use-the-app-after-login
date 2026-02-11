# Specification

## Summary
**Goal:** Automatically identify which in-app contacts are registered users after login (based on phone number) and allow starting 1:1 chats with them.

**Planned changes:**
- Backend: Maintain a phoneNumber → user Principal index for profiles with phone numbers, updating the index when users save/change their phoneNumber.
- Backend: Add an authenticated method that matches the caller’s saved in-app contacts against registered users and returns match results with the matched user’s Principal and basic profile fields needed by the Contacts UI.
- Frontend: Update Contacts UI to load discovery results via React Query, visually indicate matched contacts (e.g., “On Messenger”), and only enable starting a 1:1 chat when a contact is matched to an app user.
- Frontend: Ensure login/onboarding requires a saved profile phone number (via existing ProfileSetupDialog) before running contact discovery, and refresh discovery automatically after saving.
- Frontend: Add clear English explanation on the Contacts page that contacts must be added/imported into the in-app contact list (no device address-book syncing in the web app).

**User-visible outcome:** After signing in and providing a phone number, users can see which of their in-app contacts are on the app and can start 1:1 chats with those matched contacts; non-matched contacts are clearly indicated and cannot be chatted with.
