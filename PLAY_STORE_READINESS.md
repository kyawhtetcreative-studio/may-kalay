# May Kalay — Google Play release readiness

This checklist supplements the existing website and beta APK. It does not replace clinical review, device testing, or Google Play's review.

## Current state
- Public PWA remains on GitHub Pages.
- Android CI currently generates a debug APK. A debug APK is not a Play Store production artifact.
- App ID: `com.kyawhtetcreative.maykalay`.
- The app is offline-first and has no account/backend in the current code. Health records and reading preferences are stored in local WebView/browser storage; this storage is not encrypted.
- The privacy policy is published as `privacy-policy.html` and linked inside the app. Re-check it whenever data flows, SDKs, permissions, or external services change.

## Required before Play submission
1. Build and test a **signed Android App Bundle (.aab)**. Google Play new apps use Android App Bundles and Play App Signing.
2. Target **Android 16 / API 36 or higher** for new app submissions from 31 August 2026.
3. Test installation, navigation, all core pages, offline mode after first launch, data entry/export/import/delete, external links, back navigation, font scaling, and low-memory behavior on real Android devices.
4. Confirm app icon, 512×512 Play listing icon, feature graphic (1024×500), phone screenshots, short description, full description, app category, contact details, and content rating.
5. Complete the Play Console App content declarations, Data safety form, target audience/content declarations, ads declaration, app access instructions (if relevant), and privacy policy URL. Declarations must match the actual shipped binary and SDK inventory.
6. Complete clinical review by appropriate Myanmar medical professionals before presenting the material as medically reviewed or authoritative. The current app clearly says clinical review is not complete.
7. Verify hospital directory details and emergency/service availability before release; do not imply that the directory is exhaustive or live-verified.
8. If the developer account is a personal account created after 13 November 2023, Google requires a closed test with at least 12 testers opted in continuously for 14 days before applying for production access.

## Signing key handling
- Create one upload keystore and keep a secure offline backup. Never commit the keystore, passwords, or signing properties to Git.
- Configure repository Actions secrets only after the keystore has been safely backed up:
  - `ANDROID_KEYSTORE_BASE64`
  - `ANDROID_KEYSTORE_PASSWORD`
  - `ANDROID_KEY_ALIAS`
  - `ANDROID_KEY_PASSWORD`
- Enable Play App Signing in Play Console. Keep the upload key and Google-managed app signing key distinct.
- Increment Android `versionCode` for every uploaded release. Keep `applicationId` stable after the first Play upload.

## Account and publishing
- Play Console developer registration requires an eligible Google account and a one-time US$25 registration fee. Account identity/verification and any testing requirements must be completed by the account owner.
- Do not publish a debug APK as a production release.
- Upload the signed AAB to Internal testing first, then Closed testing, and only request Production access after the required testing and policy declarations are complete.

## Current blockers / owner actions
- Play Console developer account status and account type have not been verified.
- No upload keystore or signing secrets have been configured.
- No signed AAB has been generated or tested.
- Real-device offline testing has not been completed.
- Medical professionals have not completed chapter-by-chapter review.
- Store listing artwork/screenshots and final listing copy still need approval.

## Official references
- [Target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878)
- [New personal developer account testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Privacy policy and review preparation](https://support.google.com/googleplay/android-developer/answer/9859455)
- [Data safety / user data policy](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Android App Bundle overview](https://developer.android.com/guide/app-bundle)
- [Play Console developer account setup](https://support.google.com/googleplay/android-developer/answer/6112435)
