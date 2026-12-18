# Mohamed Al-Qaffas (Ma16q) Portfolio

<div align="center">

[![Live Demo][live]](https://mohammed-al-qaffas-portfolio.vercel.app)
[![GitHub][github]](https://github.com/Ma16q)
[![LinkedIn][linkedin]](https://www.linkedin.com/in/ma16q/)
[![Google Play][play]](https://play.google.com/store/apps/details?id=com.mustahabbat.sunan)

**Computer Science Student at [Imam Abdulrahman Bin Faisal University (IAU)](https://www.iau.edu.sa) • Software Engineer • 3D Modeler**

*Eastern Province, Saudi Arabia*

</div>

---

## Overview

My portfolio in Arabic and English: the web platforms and Android apps I have worked on, and a developer terminal visitors can type commands into.

Built with **React 19**, **TypeScript** and **Motion**. The styling is plain CSS with no UI framework: warm neutrals, one ink-blue accent and an eight-pointed khatam lattice.

---

## Screenshots

![Home page with the introduction and portrait](docs/screenshots/hero_preview.png)

<table>
  <tr>
    <td width="60%" valign="top">
      <img src="docs/screenshots/projects_preview.png" alt="Projects section with search and filters" />
      <img src="docs/screenshots/terminal_preview.png" alt="Developer terminal after running the skills command" />
    </td>
    <td width="40%" align="center" valign="top">
      <img src="docs/screenshots/email_notification_phone.png" alt="A real rating from the site arriving by email, shown on a phone" />
    </td>
  </tr>
  <tr>
    <td align="center">Projects and the developer terminal</td>
    <td align="center">A visitor's rating arriving by email</td>
  </tr>
</table>

---

## My Tech Stack & Engineering Tools

Grouped by area, with the projects that use each one.

| Area | Technologies | Used in |
| :--- | :--- | :--- |
| **Frontend** | ![TypeScript][ts] ![JavaScript][js] ![React][react] ![Tailwind CSS][tailwind] ![Motion][motion] ![Vite][vite] ![HTML][html] ![CSS][css] | This portfolio, Capsule Tahawul |
| **Backend** | ![Node.js][node] ![Express][express] ![Prisma][prisma] ![PHP][php] ![Python][python] ![Flask][flask] | Capsule Tahawul, ghos, MotriLog |
| **Databases** | ![PostgreSQL][postgres] ![MySQL][mysql] ![MongoDB][mongo] ![SQLite][sqlite] | Capsule Tahawul, ghos, MotriLog, MotriLog for Android |
| **Mobile** | ![Java][java] ![Android SDK][android] ![Android Studio][studio] ![Material 3][material] | MotriLog for Android, Numbers Game, Google Play apps |
| **Tools** | ![Git][git] ![Docker Compose][docker] ![Vercel][vercel] ![Google Play Console][console] | Docker in MotriLog, Vercel for this portfolio |
| **3D** | ![Blender][blender] | Personal projects |
| **Learning** | ![Flutter][flutter] ![Dart][dart] | In progress |

---

## Featured Projects

| Project | What it does |
| :--- | :--- |
| **[Capsule Tahawul](https://github.com/capsuletahawul/team_c)**<br/><sub>TypeScript, React, Tailwind CSS,<br/>Express, Prisma, PostgreSQL</sub> | Bilingual training platform for students, trainers and companies.<br/>**Team of 5.** I worked on the Moyasar payments, the AI course assistant and the admin panel. |
| **[ghos (GameHub Store)](https://github.com/Ma16q/ghos)**<br/><sub>PHP, MySQL, JavaScript, Resend API</sub> | Game keys store with email 2FA, 6-digit codes that expire after 10 minutes, and a cart that follows guests into their account.<br/>**Team of 5.** I worked on the admin dashboard, the 2FA sign-in and the account settings. |
| **[MotriLog](https://github.com/Ma16q/MotriLog)**<br/><sub>Python, Flask, MongoDB,<br/>Docker Compose, Leaflet.js</sub> | Vehicle maintenance tracker for the Software Engineering (SWE) course. Predicts the next service from mileage, sends Telegram alerts and maps nearby workshops.<br/>**Team of 4.** I worked on the frontend pages. |
| **[MotriLog for Android](https://github.com/Ma16q/MotriLog-App)**<br/><sub>Java, SQLite, Android SDK</sub> | Native app for vehicle services and expenses, with reminders by date or mileage and monthly cost reports. Arabic and English, Android 8.0+. |
| **[Mustahabbat Wa Sunan](https://play.google.com/store/apps/details?id=com.mustahabbat.sunan)**<br/><sub>Java, Android SDK</sub> | Reader for a book of daily Islamic manners and Sunnah practices, with adjustable text size, four reading themes, copy and share. Published on Google Play. |
| **[Musbihati](https://play.google.com/store/apps/details?id=com.musbihati)**<br/><sub>Java, Android SDK</sub> | Digital tasbih counter with a countdown to a target, and layouts for phones, landscape and watches. Published on Google Play. |
| **[Numbers Game](https://github.com/Ma16q/Numbers-Game)**<br/><sub>Java, Material 3</sub> | Tap the higher of two numbers. Keeps a streak and saves the high score. Arabic and English, Android 7.0+. |
| **[My First React](https://github.com/Ma16q/My-First-React)**<br/><sub>React, JavaScript</sub> | My first React project: components, lists and plain CSS. |

---

## Core Technical Features

- **Arabic and English from one typed dictionary.** Both languages implement the same TypeScript interface, so the build catches missing translations. Switching also flips the page to right-to-left. ([translations.ts](src/i18n/translations.ts))
- **Developer terminal.** Opens from the hero or with the <kbd>&#96;</kbd> key and understands both languages: `projects`, `skills`, `play`, `bio`, `training`, `contact`, `theme dark`, `clear`, and the rest under `help`. ([DevTerminal.tsx](src/components/DevTerminal.tsx))
- **Circular theme switch.** The new theme opens in a circle from the button, using the View Transitions API. Touch screens, older browsers and visitors who prefer reduced motion get an instant switch. ([App.tsx](src/App.tsx))
- **Contact form with a fallback.** Messages reach my inbox through FormSubmit without a page reload. If sending fails, the visitor's mail app opens with the message already written. ([sendMessage.ts](src/lib/sendMessage.ts), [ContactSection.tsx](src/components/ContactSection.tsx))

---

## Project Structure

```text
src/
├── components/   # Page sections, terminal, modal and docks
├── context/      # Language and toast providers
├── data/         # Projects, skills and experience
├── hooks/        # Active section tracking, typed line
├── i18n/         # Arabic and English text
├── lib/          # Email sending, clipboard, pointer effects
├── types/        # Shared types
└── App.tsx       # Layout, theme and terminal shortcut
```

---

## Local Setup

Requires [Node.js](https://nodejs.org/) 20.19+ or 22.12+.

```bash
git clone https://github.com/Ma16q/Mohammed-Al-Qaffas-portfolio.git
cd Mohammed-Al-Qaffas-portfolio
npm install
npm run dev
```

Then open `http://localhost:5173`.

| Command | What it does |
| :--- | :--- |
| `npm run dev` | Starts the development server |
| `npm run build` | Checks types and builds to `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Runs Oxlint |

---

## Author

**Mohamed Al-Qaffas (Ma16q / Mohamed Ahmed)**
- **University**: Imam Abdulrahman Bin Faisal University (IAU), Eastern Province, Saudi Arabia
- **LinkedIn**: [linkedin.com/in/ma16q](https://www.linkedin.com/in/ma16q/)
- **GitHub**: [@Ma16q](https://github.com/Ma16q)
- **Email**: [mohammed.alqaffas1@gmail.com](mailto:mohammed.alqaffas1@gmail.com)

---

<div align="center">
  <sub>© 2026 Mohamed Al-Qaffas</sub>
</div>

<!-- Badges -->
[live]: https://img.shields.io/badge/Live_Demo-1c1917?style=flat-square&logo=vercel
[github]: https://img.shields.io/badge/GitHub-1c1917?style=flat-square&logo=github
[linkedin]: https://img.shields.io/badge/LinkedIn-1c1917?style=flat-square&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyNCIgZmlsbD0iIzcwYjBmNSI%2BPHBhdGggZD0iTTIwLjQ1IDIwLjQ1aC0zLjU2di01LjU3YzAtMS4zMy0uMDItMy4wNC0xLjg1LTMuMDRzLTIuMTMgMS40NS0yLjEzIDIuOTR2NS42N0g5LjM1VjloMy40MXYxLjU2aC4wNWMuNDgtLjkgMS42NC0xLjg1IDMuMzctMS44NSAzLjYgMCA0LjI3IDIuMzcgNC4yNyA1LjQ2djYuMjh6TTUuMzQgNy40M2EyLjA2IDIuMDYgMCAxIDEgMC00LjEzIDIuMDYgMi4wNiAwIDAgMSAwIDQuMTN6TTcuMTIgMjAuNDVIMy41NVY5aDMuNTd6Ii8%2BPC9zdmc%2B
[play]: https://img.shields.io/badge/Google_Play-1c1917?style=flat-square&logo=googleplay

[ts]: https://img.shields.io/badge/TypeScript-1c1917?style=flat-square&logo=typescript
[js]: https://img.shields.io/badge/JavaScript-1c1917?style=flat-square&logo=javascript
[react]: https://img.shields.io/badge/React-1c1917?style=flat-square&logo=react
[tailwind]: https://img.shields.io/badge/Tailwind_CSS-1c1917?style=flat-square&logo=tailwindcss
[motion]: https://img.shields.io/badge/Motion-1c1917?style=flat-square&logo=framer
[vite]: https://img.shields.io/badge/Vite-1c1917?style=flat-square&logo=vite
[html]: https://img.shields.io/badge/HTML-1c1917?style=flat-square&logo=html5
[css]: https://img.shields.io/badge/CSS-1c1917?style=flat-square&logo=css
[node]: https://img.shields.io/badge/Node.js-1c1917?style=flat-square&logo=nodedotjs
[express]: https://img.shields.io/badge/Express-1c1917?style=flat-square&logo=express
[prisma]: https://img.shields.io/badge/Prisma-1c1917?style=flat-square&logo=prisma
[php]: https://img.shields.io/badge/PHP-1c1917?style=flat-square&logo=php
[python]: https://img.shields.io/badge/Python-1c1917?style=flat-square&logo=python
[flask]: https://img.shields.io/badge/Flask-1c1917?style=flat-square&logo=flask
[postgres]: https://img.shields.io/badge/PostgreSQL-1c1917?style=flat-square&logo=postgresql&logoColor=7aa5f0
[mysql]: https://img.shields.io/badge/MySQL-1c1917?style=flat-square&logo=mysql&logoColor=7fb2dc
[mongo]: https://img.shields.io/badge/MongoDB-1c1917?style=flat-square&logo=mongodb
[sqlite]: https://img.shields.io/badge/SQLite-1c1917?style=flat-square&logo=sqlite
[java]: https://img.shields.io/badge/Java-1c1917?style=flat-square&logo=openjdk
[android]: https://img.shields.io/badge/Android_SDK-1c1917?style=flat-square&logo=android
[studio]: https://img.shields.io/badge/Android_Studio-1c1917?style=flat-square&logo=androidstudio
[material]: https://img.shields.io/badge/Material_3-1c1917?style=flat-square&logo=materialdesign
[git]: https://img.shields.io/badge/Git-1c1917?style=flat-square&logo=git
[docker]: https://img.shields.io/badge/Docker_Compose-1c1917?style=flat-square&logo=docker
[vercel]: https://img.shields.io/badge/Vercel-1c1917?style=flat-square&logo=vercel
[console]: https://img.shields.io/badge/Google_Play_Console-1c1917?style=flat-square&logo=googleplay
[blender]: https://img.shields.io/badge/Blender-1c1917?style=flat-square&logo=blender
[flutter]: https://img.shields.io/badge/Flutter-1c1917?style=flat-square&logo=flutter
[dart]: https://img.shields.io/badge/Dart-1c1917?style=flat-square&logo=dart
