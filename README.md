# 🍔 Food Delivery — On-Demand Food Ordering App

![React Native](https://img.shields.io/badge/REACT_NATIVE-Expo-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TYPESCRIPT-5.x-3178C6?logo=typescript&logoColor=white)
![Supabase](https://img.shields.io/badge/SUPABASE-Backend-3ECF8E?logo=supabase&logoColor=white)
![Expo Router](https://img.shields.io/badge/EXPO_ROUTER-File--based%20Nav-000020?logo=expo&logoColor=white)
[![Download APK](https://img.shields.io/badge/DOWNLOAD-Android%20APK-3DDC84?logo=android&logoColor=white)](https://github.com/Basanta444/food-delivery/releases/download/v1.0.0/Food-Delivery.apk)

**Food Delivery** is a cross-platform mobile app for browsing restaurants, ordering food, and tracking deliveries in real time, built with **React Native (Expo)**, **TypeScript**, and **Supabase**. The app ships with a full customer ordering flow alongside a built-in admin panel for managing restaurants, orders, and users, all from the same codebase.

---

## 📲 Download

A preview Android build is available to install directly — no Expo account or Play Store needed:

**[⬇️ Download Food-Delivery.apk (v1.0.0)](https://github.com/Basanta444/food-delivery/releases/download/v1.0.0/Food-Delivery.apk)**

> This is a pre-release preview build. Android may show a warning before installing an APK from outside the Play Store, this is expected for apps not yet published there.

---

## 🚀 Overview

The app lets users discover restaurants by category or search, build a cart, check out with locally relevant payment methods, and track their order live through each delivery stage. An admin dashboard sits on top of the same Supabase backend, giving restaurant/order/user management without needing a separate web app.

---

## 🛠️ Tech Stack & Architecture

- **Framework:** React Native with Expo (managed workflow)
- **Language:** TypeScript
- **Navigation:** Expo Router (file-based routing)
- **Backend & Database:** Supabase (Postgres database, Auth, and migrations)
- **Build & Distribution:** EAS (Expo Application Services)
- **Tooling:** Prettier for consistent code formatting

---

## ✨ Key Features

### 🛍️ Customer Experience

- **Personalized Home Screen** — Greets the user by name with a location-aware delivery address
- **Category Browsing & Search** — Quick filtering by cuisine type (Burgers, Pizza, Healthy, and more) plus a dedicated search screen with cuisine/restaurant/dish filters
- **Restaurant Discovery** — Listings with ratings, review counts, delivery time estimates, and delivery fees, sortable by _Recommended_, _Top Rated_, or _Fastest_
- **Menu & Cart** — Categorized restaurant menus with quantity steppers, live-updating cart totals (subtotal, delivery fee, tax)
- **Localized Checkout** — Delivery details form with support for regional mobile wallets (**eSewa**, **Khalti**) alongside standard card payment
- **Real-Time Order Tracking** — Visual delivery progress through _Order Received → Preparing → On the Way → Delivered_, with estimated arrival windows
- **Order History** — Full list of past and active orders with quick access to details
- **Profile Management** — Editable profile photo, saved addresses, saved payment methods, favorite restaurants, and notification preferences

### 🛠️ Admin Panel

- **Live Dashboard** — At a glance stats for total users, today's orders, and active restaurants
- **Order Management** — Move orders through each fulfillment stage in real time
- **Restaurant Management** — Add, edit, or remove restaurant listings
- **User Management** — View customer accounts
- **App Settings** — Configure delivery fees and platform rules

---

## 🗺️ Roadmap

- [ ] Username-based signup as an alternative to email
- [ ] Push notifications for order status updates
- [ ] Ratings & reviews for restaurants
- [ ] Order history filtering and re-ordering

---

## 📦 Getting Started

```bash
# Clone the repo
git clone https://github.com/Basanta444/food-delivery.git
cd food-delivery

# Install dependencies
npm install

# Start the Expo development server
npx expo start
```

You'll need a Supabase project set up with the included migrations, plus your Supabase URL and anon key added to a `.env` file.

---

## 👤 Author

Designed and built by **Basanta Khadka**.
