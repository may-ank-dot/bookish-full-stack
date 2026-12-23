# Bookiss — Hyperlocal Book Marketplace (Web Frontend)

React + Vite web client for **Bookiss**, built as an interim frontend to exercise the full Spring Boot REST API while the React Native (Expo) mobile application is under development. The interface uses a restrained editorial palette, light/dark theme switching via CSS custom properties, and role-aware flows for individual readers (`Client`) and local bookstores (`Company`).

## Features

- **Search & Discovery (`/`):** Filter listings by title, city, PIN/ZIP code, category, and condition (`NEW` or `SECOND_HAND`) with an inline search bar and collapsible filter drawer.
- **Book Details & Privacy-First Inquiries (`/books/:id`):** Displays direct Call/WhatsApp links for bookstore inventory when `sellerPhone` is present, or a buy-request form for `Client` accounts that keeps buyer/seller phone numbers hidden until accepted.
- **Bookstore Directory & Catalogs (`/stores`, `/stores/:id`):** City-based storefront lookup and per-store inventory views.
- **Authentication (`/auth`):** Login and dual-role registration (`Client` reader/student or `Company` bookstore) with JWT storage in `localStorage` and automatic `Bearer` header injection.
- **Publishing (`/sell`):** Multipart cover image upload followed by `Client` second-hand listings or `Company` inventory additions.
- **Dashboard (`/dashboard`):** Manage personal listings (mark sold, delete) and, for `Client` accounts, review received or sent buy inquiries (accept/reject, view unlocked `sellerPhone`).
- **Profile (`/profile`):** View/edit `Client` profile fields, change password, delete account, or view `Company` profile details.
- **Editorial Pages:** `/about`, `/contact`, and `/privacy`, plus a persistent light/dark theme toggle (`#FAF9F6` / `#141413` surfaces, no gradients).

## Tech Stack

- **Framework & Build:** React, Vite, `react-router-dom`
- **HTTP Client:** Axios (with JWT request interceptor and `401` session cleanup)
- **Icons:** `lucide-react`
- **Styling:** Plain CSS with custom properties (`src/index.css`) and Google Fonts (`Newsreader`, `Inter`)
- **Backend Target:** Spring Boot REST API (Java 21, Spring Security JWT, MySQL)

## Project Structure

```text
bookiss-web/
├── .env
├── index.html
└── src/
    ├── App.jsx
    ├── main.jsx
    ├── index.css
    ├── api/
    │   ├── client.js
    │   └── bookissApi.js
    ├── components/
    │   ├── Footer.jsx
    │   └── Navbar.jsx
    ├── context/
    │   ├── AuthContext.jsx
    │   └── ThemeContext.jsx
    └── pages/
        ├── About.jsx
        ├── Auth.jsx
        ├── BookDetail.jsx
        ├── Contact.jsx
        ├── Dashboard.jsx
        ├── Home.jsx
        ├── Privacy.jsx
        ├── Profile.jsx
        ├── SellBook.jsx
        ├── StoreCatalog.jsx
        └── Stores.jsx
