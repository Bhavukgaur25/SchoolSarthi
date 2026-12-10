# SchoolSaathi demo app

Every Child. Every Journey. Every School Day. Connected.

A working demo of a school app for Sunrise International School, Jaipur, a fictional school. It has four logins: Parent, Teacher, Transport Driver and Admin. All data is sample data and the demo resets when the app is reopened.

This project gives you two things for free:

- **An Android APK** for testing on phones, built automatically by GitHub.
- **A public website** of the same app on GitHub Pages, for sharing a link with schools.

## What is in this folder

| Path | What it is |
|---|---|
| `www/` | The app itself (HTML, JavaScript and icons). Works offline. |
| `android/` | The Android project that wraps `www/` into an APK (Capacitor 6). |
| `.github/workflows/build.yml` | Tells GitHub to build the APK and publish the website on every upload. |
| `package.json`, `capacitor.config.json` | Settings for the Android build. |

## Get the APK and the website (about 10 minutes, all free)

1. **Create a repository.** Sign in at github.com (a free account works) and create a new **public** repository, for example `schoolsaathi-demo`. Public repositories get free Pages hosting and free build minutes.
2. **Upload the files.** Pick one way:
   - *With git (easiest if you have it):*
     ```bash
     cd schoolsaathi-demo-project
     git init && git add . && git commit -m "SchoolSaathi demo"
     git branch -M main
     git remote add origin https://github.com/YOUR-NAME/schoolsaathi-demo.git
     git push -u origin main
     ```
   - *In the browser:* on the empty repository page choose **uploading an existing file** and drag in everything from this folder. The `.github` folder is hidden on some computers. If it does not upload, use **Add file → Create new file**, type `.github/workflows/build.yml` as the name, paste in the contents of that file from this folder and commit.
3. **Turn on Pages.** In the repository go to **Settings → Pages**, and under **Build and deployment → Source** choose **GitHub Actions**.
4. **Run the build.** Open the **Actions** tab. If nothing is running, choose **Build APK and publish website → Run workflow**. It takes about 5 minutes.
5. **Collect the results.**
   - **APK:** go to **Releases** (right side of the repository page) and download `SchoolSaathi-demo.apk`. Open it on an Android phone and allow *Install unknown apps* when asked.
   - **Website:** `https://YOUR-NAME.github.io/schoolsaathi-demo/`. The link is also shown on the finished workflow run. On Android, Chrome can also install it from the menu with **Add to Home screen**.

Every time you upload changed files, GitHub builds a new APK and updates the website.

## No GitHub? Other free options

- **Website only:** go to app.netlify.com/drop and drag the `www` folder onto the page. You get a public link in seconds.
- **APK from that website:** paste the website link into pwabuilder.com, choose **Package for stores → Android**, and download the test package.

## Demo logins

All accounts are filled in on the sign-in screen. No real passwords are used.

| Role | Person | Login ID |
|---|---|---|
| Parent | Neha Sharma (Aarav 7B, Anaya 3A) | 90010 41207 |
| Teacher | Ms. Kavita Rao, Science, class teacher 7B | kavita.rao@sunrise.edu |
| Transport Driver | Mahesh Meena, Bus 4 | RJ14PB4211 |
| Admin | Dr. Meenakshi Rathore, Principal | principal@sunrise.edu |

## Notes

- The APK is debug-signed for testing. Publishing on the Play Store needs a signed release build and a Play Console account.
- The demo runs on one device. Each phone has its own copy of the data, so roles only affect each other within the same app session. A shared backend would be the next step for a pilot.
