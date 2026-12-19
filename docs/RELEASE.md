# Releasing Freelingo tr -> de on Google Play

A separate app in the owner's Google Play developer account, next to the
`tr -> en` app. Build steps: `docs/BUILD.md`. Tasks: PROGRESS.md Phase 7.

## 0. Facts

| | |
|---|---|
| App name | Freelingo (launcher, `appName` in `langpair.json`); store title "Freelingo: Almanca Öğren" (`storeTitle`) |
| Package (application ID) | `com.freelingo.tr.de` – permanent after the first upload |
| Version | 1.0.1 (versionCode 2), built 2026-12-19 with the two-flag icon; 1.0.0 (1) is on internal and closed testing. versionCode is raised for every upload |
| Default language | Turkish (tr-TR) |
| Category | Education |
| Price | Free; no ads; no in-app purchases |
| Target audience | 13 and older |
| Data | Stays on the phone (SQLite). No account, no analytics, no network |
| Privacy policy | `privacyPolicyUrl`, served from the owner's site repo `eneskaraoglu/eneskaraoglu.github.io` (folder `freelingo-tr-de/privacy/`, next to the other apps' policies). `docs/privacy/index.html` here is its source: change it here, copy it there unchanged and push both. No GitHub Pages on this repo (a project site would take over the same path) |

## 1. Before the Play Console (developer side)

PROGRESS.md Phase 7: icon and splash, store texts and graphics in `store/`,
phone screenshots, a new upload key (`docs/BUILD.md`), the privacy policy
page, a signed AAB and a release build tested on a phone.

## 2. Play Console steps (owner)

1. **Create app:** App name "Freelingo: Almanca Öğren", default language
   Turkish, App, Free. Accept the declarations.
2. **Set up your app → App content** – answers below (§3).
3. **Store presence → Main store listing:** paste the texts from
   `store/listing.md`; upload the phone screenshots, the icon and the
   feature graphic from `store/`.
4. **Testing → Internal testing:** create a release, upload
   the newest `release/freelingo-tr-de-<version>-<versionCode>.aab`, add
   yourself as tester, install from the opt-in link and check it works.
5. **Testing → Closed testing:** if the Play Console asks for it for this
   app (personal accounts: at least 12 testers opted in for 14 days in a
   row), create a track, add the testers (an email list or a Google
   Group), upload the same AAB and send it for review.
6. **Dashboard → Apply for production** when the console allows it; answer
   the questions about the test.
7. **Production → Create release** with the AAB; roll out.

## 3. App content answers

| Declaration | Answer |
|---|---|
| Privacy policy | The `privacyPolicyUrl` page |
| Ads | No, the app does not contain ads |
| App access | All functionality is available without special access |
| Content rating (IARC) | Category: Education / reference. No violence, sexuality, language, controlled substances, gambling, user interaction, sharing of location or personal info, no purchases. Expected result: rated for all ages (PEGI 3 / Everyone) |
| Target audience | 13–15, 16–17, 18+ (not under 13). App is not designed for children; listing art is not childlike |
| News app | No |
| Health | No |
| Data safety | **No data collected, no data shared.** Data is processed only on the device. Notifications are local. Encryption in transit: not applicable (no data sent). Users can delete data: yes, Settings → "İlerlemeyi sıfırla" or uninstalling |
| Government app | No |
| Financial features | None |

## 4. Tester guide (Turkish, for a closed test)

> **Freelingo Almanca kapalı testine hoş geldin!**
> 1. Sana gönderilen bağlantıyı Android telefonunda aç ve "Test kullanıcısı
>    ol" düğmesine bas.
> 2. Google Play'den Freelingo: Almanca Öğren'i yükle.
> 3. **14 gün boyunca testten ayrılma** (uygulamayı silsen bile test
>    listesinde kal). Mümkünse her gün kısa bir ders yap.
> 4. Bir hata görürsen ekran görüntüsüyle bize yaz.
>
> Uygulama ücretsizdir, reklam yoktur ve verilerin yalnızca telefonunda
> kalır.

## 5. Every later update

- Raise `VERSION_CODE` in `app.config.ts` (and `version` in `package.json`
  for visible changes).
- After building the AAB you upload, record its content:
  `npm run content:release -- <version> <versionCode>` (writes
  `content/tr-de/released.json` incl. the database schema version; commit
  it with the release). If the schema version is new, add
  `src/data/__tests__/releases/<version>.sql` with sample learner data in
  that schema (copy the previous one); `releaseUpgrade.test.ts` upgrades
  every release's data to the current schema and fails if anything is lost.
- Saved progress for lessons or words the app no longer has (e.g. from an
  old backup) is ignored (`knownMemories`, `knownLessonProgress`).
- Never remove or rename a released lesson or item ID, and never change a
  released word's German text (add a new item instead). `npm run check`
  fails if you do (`src/core/content/released.ts`). Exercise IDs may change.
- New database changes only as new migrations.
- Test the update installed over the previous build on a phone with
  progress before uploading.

## 6. Store listing rules

Learned from the `tr -> en` app's review (its listing was rejected once
under the Metadata policy for "Ücretsiz" in the title). The app name is
checked by `npx tsx store/check-listing.ts`.

- No price or promotion words (free / ücretsiz / bedava, sale, discount) in
  the **title, icon, developer name or graphics**. The short and full
  descriptions may say that the app is free.
- Listing changes go live only after **Publishing overview → Send changes
  for review** passes. If a rejection asks for a new release, build one
  with a higher `versionCode` and upload it to the same track.

## 7. Review history

| Date | What | Result |
|---|---|---|
| 2026-12-13 | 1.0.0 (versionCode 1) | Internal testing live; closed testing and the store listing sent for review |
| 2026-12-19 | 1.0.1 (versionCode 2) | Two-flag icon; signed AAB `release/freelingo-tr-de-1.0.1-2.aab` built, upload and the new store icon and feature graphic are the owner's step |
