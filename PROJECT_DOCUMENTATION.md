# Nutty Girl Pantry — Software Project Documentation & Technical Specification

> **Version:** 1.0.0  
> **Status:** Production Ready  
> **Framework:** Node.js (ES Modules) + Express + Google Gen AI SDK (`@google/genai`)  
> **Frontend:** Semantic HTML5, Custom CSS3 Design System, Vanilla ECMAScript (Zero Framework Overhead)  
> **AI Architecture:** Multimodal Gemini Engine (`gemini-3.8-flash` + `gemini-nano-banana-2.1`)  
> **Last Updated:** November 2026  

---

## Table of Contents
1. [Executive Summary & Vision](#1-executive-summary--vision)
2. [Problem Statement & Value Proposition](#2-problem-statement--value-proposition)
3. [System Architecture](#3-system-architecture)
4. [Technology Stack Matrix](#4-technology-stack-matrix)
5. [Core Functional Modules](#5-core-functional-modules)
   - [5.1 Pre-Homepage Animated Loader (Peanut Bus)](#51-pre-homepage-animated-loader-peanut-bus)
   - [5.2 Navigation & Single Page Application (SPA) Engine](#52-navigation--single-page-application-spa-engine)
   - [5.3 Search & Discovery Engine](#53-search--discovery-engine)
   - [5.4 Interactive Showcase & Carousels](#54-interactive-showcase--carousels)
   - [5.5 Product Catalog & Quick View System](#55-product-catalog--quick-view-system)
   - [5.6 Harvest Bag (Cart Drawer) & Promo Engine](#56-harvest-bag-cart-drawer--promo-engine)
   - [5.7 Wishlist & Persistent Favorites](#57-wishlist--persistent-favorites)
6. [Artificial Intelligence Engine (Google Gemini Integration)](#6-artificial-intelligence-engine-google-gemini-integration)
   - [6.1 Gemini Mix Chef (AI Sommelier)](#61-gemini-mix-chef-ai-sommelier)
   - [6.2 Nano Banana Generative Blend Visualizer](#62-nano-banana-generative-blend-visualizer)
   - [6.3 Stateful AI Pantry Concierge ("Shell-o!")](#63-stateful-ai-pantry-concierge-shell-o)
   - [6.4 AI API Key Fallback Architecture](#64-ai-api-key-fallback-architecture)
7. [REST API Specifications](#7-rest-api-specifications)
8. [Data Models & Catalog Schema](#8-data-models--catalog-schema)
9. [UI/UX Design System & Styling Tokens](#9-uiux-design-system--styling-tokens)
10. [Installation, Configuration & Execution Guide](#10-installation-configuration--execution-guide)
11. [Security, Performance & Resilience](#11-security-performance--resilience)
12. [Future Roadmap](#12-future-roadmap)

---

## 1. Executive Summary & Vision

**Nutty Girl** is an artisanal e-commerce storefront specializing in whole nuts, raw super seeds, and sun-dried fruits sourced directly from single-origin orchards. The brand adheres to a strict culinary philosophy: zero refined seed oils, zero artificial sulphites, and small-batch packaging sealed fresh at peak crunch in Portland, Oregon.

The digital storefront bridges heritage food packaging aesthetics (inspired by classic American roastery and Planters® heritage branding) with cutting-edge Generative AI capabilities powered by Google Gemini:
- An **AI Mix Sommelier** (`gemini-3.8-flash`) that synthesizes personalized 3-ingredient harvest blends from customer cravings or dietary goals.
- A **Generative Blend Visualizer** (`gemini-nano-banana-2.1`) that renders ultra-realistic 16:9 editorial food photography banners of custom mixes on the fly.
- A **Stateful AI Pantry Concierge** (*"Shell-o!"*) that maintains multi-turn conversational context via Google Gen AI Interactions API, aware of the customer's live cart contents and catalog nutrition.

---

## 2. Problem Statement & Value Proposition

### The Problem
Traditional online dry fruit and nut retailers suffer from three major shortcomings:
1. **Generic, Static Catalogs:** Customers are forced to choose pre-packaged mixes that often include unwanted filler ingredients (e.g., peanuts, excess raisins, cheap vegetable oils).
2. **Lack of Dietary Personalization:** Shoppers with specific goals (keto, high-protein, post-workout, heart health, iron deficiency) cannot easily determine which nut and seed combinations offer complementary micronutrient profiles.
3. **Impersonal Customer Support:** Automated bots rely on rigid rule trees rather than understanding nuanced cravings, food pairings, or recipe ideas.

### The Nutty Girl Solution
| Feature | Traditional Storefronts | Nutty Girl Experience |
| :--- | :--- | :--- |
| **Purity Standard** | Often oil-roasted, salted with industrial salt, sulphur-treated | 100% dry roasted or raw natural, Himalayan pink salt, unsweetened |
| **Custom Blends** | None or manual picklists without guidance | **Gemini Mix Chef**: AI designs custom 3-item recipes with nutritional synergy |
| **Visual Confirmation** | Generic placeholder icons | **Gemini Nano Banana**: Generates custom 16:9 photorealistic blend previews |
| **Assistance** | Static FAQ or scripted chatbot | **Stateful AI Concierge**: Conversational assistant grounded in live catalog & cart state |
| **Interface Speed** | Bloated JavaScript bundles (React/Next hydration lag) | **Ultra-lightweight Vanilla JS**: Sub-second load times, silky 60fps animations |

---

## 3. System Architecture

Nutty Girl is architected as a lightweight, high-performance client-server application. It decouples the presentation layer from the AI orchestration backend while maintaining zero third-party UI framework bloat.

```mermaid
graph TD
    subgraph Client ["Client Tier (Browser)"]
        UI[Semantic HTML5 & Custom CSS3]
        AppJS[app.js - State, Carousels, Cart & SPA Router]
        Storage[(Browser LocalStorage & SessionStorage)]
    end

    subgraph Server ["Server Tier (Node.js & Express)"]
        Srv[server.js - Express Engine]
        Cors[CORS & Static Asset Middleware]
        EnvConfig[dotenv Config & Key Resolution]
        CatalogData[Nutty Girl Product Catalog Store]
    end

    subgraph AI ["Google Gemini Cloud API Tier"]
        SDK["@google/genai SDK (GoogleGenAI)"]
        TextModel["gemini-3.8-flash (Mix Chef & Concierge)"]
        ImageModel["gemini-nano-banana-2.1 (Blend Visualizer)"]
    end

    UI <--> AppJS
    AppJS <--> Storage
    AppJS -- "REST API (JSON / HTTP Fetch)" --> Srv
    Srv --> Cors
    Srv --> EnvConfig
    Srv --> CatalogData
    Srv -- "ai.interactions.create()" --> SDK
    SDK --> TextModel
    SDK --> ImageModel
```

### Architectural Highlights
- **Single-Page Application (SPA) Views:** Hash/Tab driven view switcher (`#home`, `#about`, `#products`, `#deals`, `#store`, `#contact`) rendering dynamically without full page reloads.
- **Stateless Node.js Backend:** Express endpoints execute on-demand calls to Google Gemini without retaining server-side session memory.
- **Interactions API Context Chaining:** Conversational memory for the AI Concierge is preserved seamlessly through Google Gemini's `previous_interaction_id` parameter, passing the state token back and forth between client and server.

---

## 4. Technology Stack Matrix

| Domain | Technology / Library | Version | Purpose |
| :--- | :--- | :--- | :--- |
| **Runtime Environment** | Node.js | v20+ / v22+ | Server-side JavaScript runtime |
| **Module System** | ES Modules (`"type": "module"`) | ES2022+ | Modern `import`/`export` syntax across server and scripts |
| **Web Framework** | Express.js | `^4.21.2` | Minimalist HTTP server, routing, and static file serving |
| **AI Integration** | `@google/genai` | `^2.29.1` | Official Google Gen AI SDK for text, chat, and image generation |
| **Environment Config** | `dotenv` | `^16.4.7` | Zero-dependency `.env` credential management |
| **Language & Markup** | HTML5 / Vanilla ECMAScript | ES6+ | Lightweight, highly optimized browser logic |
| **Styling & Theming** | CSS3 (Custom Variables, Flexbox, Grid) | Native | Modular Planters-inspired design system |
| **Typography** | Google Fonts (`Barlow Condensed`, `Plus Jakarta Sans`) | Web Fonts | High-contrast editorial display and legible sans-serif body |
| **Vector Assets** | SVG (Scalable Vector Graphics) | Vector | Crisp Nutmobile body, rotating wheels, mascot avatars |

---

## 5. Core Functional Modules

### 5.1 Pre-Homepage Animated Loader (Peanut Bus)
- **Visual Staging:** Features the animated *"Nutty Girl Peanut Bus"* (custom SVG body with independent front and rear rotating wheels over an endless scrolling asphalt strip).
- **Control & Dismissal:** Automatically reveals the store once DOM and key assets resolve, accompanied by a pulsing 3-dot animation and an explicit `"Enter Store →"` skip button for instant user access.
- **Accessibility:** Configured with `role="status"` and `aria-live="polite"` with keyboard-accessible bypass.

### 5.2 Navigation & Single Page Application (SPA) Engine
- **Primary Views:** 
  1. `home`: Search banner, hero offers carousel, bento category grid, best sellers, editorial split, contact form.
  2. `about`: Single-origin orchard narrative, 3-point harvest quality cards, and tasting collection grid.
  3. `products`: Dedicated catalog gallery with dynamic category filter pills and total item counter.
  4. `deals`: Promotional spotlight featuring buy-2-get-1 specials, flash harvest coupons, and discounted bundles.
  5. `store`: Complete storefront with real-time text filtering, category pills, and multi-field sorting (Price: Low/High, Rating, Featured).
  6. `contact`: Interactive feedback and wholesale inquiry form with inline validation and status updates.
- **Sticky Announcement Ribbon:** Displays live free-shipping thresholds and an interactive JavaScript countdown timer (`Ends in 04:42:18`) to induce purchase momentum.

### 5.3 Search & Discovery Engine
- **Instant Header Search Bar:** Expandable top search drawer with keyboard escape listener (`Esc`) and debounced matching against product names, categories, and descriptions.
- **Hero Search & Suggested Tag Chips:** Direct inline search on the home hero banner with clickable quick-filter tags: `Almonds`, `Cashews`, `Medjool Dates`, and `Super Seeds`.
- **Live Search Dropdowns:** Dynamic popover showing product thumbnail, name, price range, and a direct `"View"` button.

### 5.4 Interactive Showcase & Carousels
- **Dual-Card Offers Carousel:** Showcases seasonal harvest packages (e.g., Whole Orchard Nuts at 25% off, Dry Fruits & Super Seeds Buy-2-Get-1). Supports auto-play with pause-on-hover, arrow step buttons, and indicator dots.
- **Pantry Favourites Best-Sellers Carousel:** Dynamically renders product cards with instant category switching (`All`, `Nuts`, `Seeds`, `Dry Fruits`, `Saved ♥`).
- **Responsive Geometry:** Automatically computes visible card count based on viewport width (1 card on mobile `<640px`, 2 on tablet `<1024px`, 3-4 on desktop).

### 5.5 Product Catalog & Quick View System
- **10 Curated SKUs:** Encompassing raw, dry-roasted, and sun-cured items.
- **Interactive Product Cards:**
  - Dynamic weight variant switcher (`250g`, `500g`, `1kg` or `240g`, `480g`).
  - Real-time unit price calculation.
  - Heart icon for one-click wishlist toggling.
  - Informative macro badges (e.g., `21g Protein • 12g Fiber`).
  - Origin tags (e.g., `Central Valley, California`).
- **Quick View Modal:** In-depth modal dialog featuring high-resolution imagery, full ingredient breakdown, preparation style selectors, and direct cart injection.

### 5.6 Harvest Bag (Cart Drawer) & Promo Engine
- **Off-Canvas Slide-In Drawer:** Smooth CSS transition sliding in from the right edge with a backdrop blur overlay.
- **Free Shipping Progress Meter:** Dynamic visual progress bar tracking distance to the complimentary shipping threshold (₹999.00).
- **Tiered Pricing & Quantity Adjustment:** Real-time quantity increment/decrement/removal with auto-recalculation.
- **Promotional Coupon Code Engine:**
  - `NUTTY15`: 15% discount across the total cart value.
  - `SEEDS10`: 10% discount across the total cart value.
  - Error state handling for invalid promo codes with clear visual feedback.

### 5.7 Wishlist & Persistent Favorites
- **LocalStorage Backed:** Persists customer selections across page reloads and browser sessions without requiring account creation.
- **Header Badge Synchronization:** Dynamic notification badge displaying real-time item count with a celebratory pop animation.
- **Dedicated Favorite Filter:** Dedicated `Saved ♥` tab in all product filter bars to isolate favorited items in one click.

---

## 6. Artificial Intelligence Engine (Google Gemini Integration)

Nutty Girl utilizes the latest official Google Gen AI SDK (`@google/genai`) to power three intelligent customer experiences:

```mermaid
sequenceDiagram
    autonumber
    actor Shopper as Customer (Browser)
    participant Client as app.js (Frontend)
    participant Server as server.js (Express)
    participant Gemini as Google Gemini API

    Note over Shopper, Gemini: 1. AI Custom Mix Sommelier
    Shopper->>Client: Enters craving: "Post-workout high protein with a touch of sweetness"
    Client->>Server: POST /api/gemini/mix { prompt, preferredSize: "600g" }
    Server->>Gemini: ai.interactions.create(model: "gemini-3.8-flash", schema: MIX_RESPONSE_SCHEMA)
    Gemini-->>Server: Structured JSON (blendName, 3 ingredientIds, tastingNotes, nutritionHighlight)
    Server-->>Client: { ok: true, mix: {...} }
    Client->>Shopper: Displays artisanal recipe card & 3-layer blend breakdown

    Note over Shopper, Gemini: 2. Generative Image Visualizer
    Client->>Server: POST /api/gemini/mix-image { ingredientIds, blendName, size }
    Server->>Gemini: ai.interactions.create(model: "gemini-nano-banana-2.1", aspect_ratio: "16:9")
    Gemini-->>Server: Base64 JPEG data
    Server-->>Client: { ok: true, imageDataUrl: "data:image/jpeg;base64,..." }
    Client->>Shopper: Renders 16:9 editorial bowl photography with Lightbox zoom

    Note over Shopper, Gemini: 3. Stateful Pantry Concierge ("Shell-o!")
    Shopper->>Client: "What can I pair with Greek yogurt for low sugar breakfast?"
    Client->>Server: POST /api/gemini/chat { message, cartSummary, previousInteractionId }
    Server->>Gemini: ai.interactions.create(model: "gemini-3.8-flash", previous_interaction_id)
    Gemini-->>Server: JSON { reply, recommendedProductIds: ["chia-flax-seeds", "kashmiri-walnuts"] }
    Server-->>Client: { ok: true, answer: {...}, interactionId: "..." }
    Client->>Shopper: Renders Shell-o's reply with interactive product cards & mix shortcuts
```

### 6.1 Gemini Mix Chef (AI Sommelier)
- **Model:** `gemini-3.8-flash`
- **System Instruction:** Acts as the *Nutty Girl Custom Mix Sommelier*. Enforces selecting exactly 3 distinct ingredients from the verified 10-item mixable catalog.
- **Pouch Sizing & Pricing:**
  - **300g Pouch:** ₹599 (100g per ingredient)
  - **600g Pouch:** ₹999 (200g per ingredient)
- **Structured Output Schema:** Strictly enforced via `response_format.schema` (JSON Schema object):
  ```json
  {
    "blendName": "Mountain Peak Crunch",
    "ingredientIds": ["california-almonds", "pumpkin-seeds", "ruby-cranberries"],
    "recommendedSize": "600g",
    "tastingNotes": "A balanced fusion of dry-roasted California almond crunch, earthy pumpkin pepitas, and tart ruby cranberries.",
    "nutritionHighlight": "Delivers 25g plant protein, zinc, and powerful antioxidants per serving.",
    "servingIdea": "Perfect as a mid-run trail boost or sprinkled over warm steel-cut oatmeal."
  }
  ```

### 6.2 Nano Banana Generative Blend Visualizer
- **Model:** `gemini-nano-banana-2.1`
- **Output Specifications:** 16:9 aspect ratio, 1K resolution, JPEG format.
- **Prompt Engineering Strategy:** Composes a rich editorial prompt targeting artisanal food magazine quality:
  > *"Wide editorial food photography banner of an artisanal '[Blend Name]' ([Size]) gourmet snack blend from Nutty Girl. In a handmade matte ceramic bowl beside a deep navy (#002E5D) and warm gold (#FED141) kraft stand-up pouch on a warm cream (#FAF5E4) stone counter, clearly showcasing these three whole ingredients mixed together: [Ingredients List]. Crisp natural morning sunlight, sharp macro nut and fruit textures, appetizing luxury pantry aesthetic..."*
- **Base64 Inline Streaming:** Extracts image bytes from `interaction.output_image.data` or `step.content.image` and returns a ready-to-render `data:image/jpeg;base64,...` payload directly to the browser.

### 6.3 Stateful AI Pantry Concierge ("Shell-o!")
- **Persona:** *"Shell-o!"* — a warm, witty, knowledgeable nut and dry fruit specialist.
- **Context Awareness:** Injects the customer's current Harvest Bag contents into the prompt on every turn (e.g., `Current shopper Harvest Bag: 2x Almond Reserve (250g)`).
- **Session Continuity:** Employs `previous_interaction_id` to maintain seamless multi-turn conversation without resending the entire chat transcript.
- **Product Recommendation Engine:** Returns 0 to 3 verified catalog product IDs matching the conversation topic, rendered directly inside the chat interface as interactive add-to-cart cards.

### 6.4 AI API Key Fallback Architecture
To enable flexible development and production deployments:
1. **Primary Source:** Server-side `.env` configuration (`process.env.GEMINI_API_KEY`).
2. **Client Fallback:** If unconfigured on the server, the frontend presents a discreet in-app key configuration modal. The user can supply a session key that is delivered securely via the `x-gemini-api-key` HTTP header and never persisted to the server filesystem.

---

## 7. REST API Specifications

The server exposes four focused JSON endpoints under `/api/gemini`:

### 7.1 `GET /api/gemini/status`
Checks server readiness and configured model identifiers.
- **Request Headers:** None
- **Response `200 OK`:**
  ```json
  {
    "ok": true,
    "configured": true,
    "models": {
      "text": "gemini-3.8-flash",
      "image": "gemini-nano-banana-2.1"
    }
  }
  ```

### 7.2 `POST /api/gemini/mix`
Generates a 3-ingredient custom blend recipe.
- **Request Body:**
  ```json
  {
    "prompt": "high energy running snacks with no added sugar",
    "preferredSize": "600g"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "ok": true,
    "interactionId": "int_7a8b9c...",
    "mix": {
      "blendName": "Endurance Stride Trio",
      "ingredientIds": ["california-almonds", "medjool-dates-figs", "chia-flax-seeds"],
      "recommendedSize": "600g",
      "tastingNotes": "Crisp nonpareil almonds blended with caramel-sweet Medjool dates and nutty flax crunch.",
      "nutritionHighlight": "High fiber and clean natural carbs paired with sustained plant fats.",
      "servingIdea": "Eat a handful 30 minutes before distance training."
    }
  }
  ```
- **Response `400 Bad Request`:** Missing prompt or unconfigured API key.

### 7.3 `POST /api/gemini/mix-image`
Generates an editorial food photography banner for the custom mix.
- **Request Body:**
  ```json
  {
    "blendName": "Endurance Stride Trio",
    "ingredientIds": ["california-almonds", "medjool-dates-figs", "chia-flax-seeds"],
    "size": "600g"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "ok": true,
    "interactionId": "int_4d5e6f...",
    "imageDataUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQ..."
  }
  ```
- **Response `502 Bad Gateway`:** AI generation failed or image blocked by safety filters.

### 7.4 `POST /api/gemini/chat`
Conversational endpoint for the Pantry Concierge.
- **Request Body:**
  ```json
  {
    "message": "Which nut has the highest amount of Omega-3?",
    "cartSummary": "1x Royal Cashews (500g)",
    "previousInteractionId": "int_chat_123"
  }
  ```
- **Response `200 OK`:**
  ```json
  {
    "ok": true,
    "interactionId": "int_chat_124",
    "answer": {
      "reply": "Our Kashmiri Walnut Halves lead the pack with an impressive 9g of plant Omega-3 ALA per serving, supporting brain and heart health!",
      "recommendedProductIds": ["kashmiri-walnuts"],
      "suggestedMixPrompt": "Brain & Focus blend with walnuts, almonds, and dark blueberries"
    }
  }
  ```

---

## 8. Data Models & Catalog Schema

The Nutty Girl product catalog contains 10 verified master SKUs. Each item defines nutritional highlights, origins, style variants, and pricing structures:

| Product ID | Name | Category | Macro Highlight | Origin | Available Styles | Base Price | Deal? |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `california-almonds` | Almond Reserve | Nuts | 21g Protein • 12g Fiber | Central Valley, California | Raw, Dry Roasted, Himalayan Salt | ₹450 (250g) | Yes |
| `jumbo-cashews` | Royal Cashews | Nuts | 18g Protein • Magnesium | Coastal Single-Origin | Lightly Roasted, Raw Unsalted, Pepper Roast | ₹550 (250g) | No |
| `kashmiri-walnuts` | Walnut Halves | Nuts | 9g Omega-3 • 15g Protein | High-Altitude Orchard | Raw Halves, Lightly Toasted | ₹580 (250g) | Yes |
| `green-pistachios` | Green Pistachios | Nuts | 20g Protein • 10g Fiber | Sun-Ripened Naturally Opened | Salted In-Shell, Unsalted Kernels | ₹620 (250g) | Yes |
| `pumpkin-seeds` | Pumpkin Pepitas | Seeds | 30g Protein • High Zinc | Unroasted Raw Harvest | Raw Natural, Tamari Toasted | ₹350 (250g) | No |
| `chia-flax-seeds` | Chia & Flax Blend | Seeds | 34g Fiber • Plant Omega-3 | Certified Organic Raw | Whole Raw, Sprouted Blend | ₹320 (250g) | No |
| `medjool-dates-figs` | Medjool Dates & Figs | Dry Fruits | Natural Iron • Potassium | Sun-Cured Zero Sugar | Whole Pitted, With Seed | ₹480 (250g) | Yes |
| `apricots-cranberries` | Apricots & Cranberries | Dry Fruits | Vitamin A • Antioxidants | Orchard Sun-Dried | Apple-Juice Infused, Unsweetened | ₹450 (250g) | No |
| `rosemary-mixed-nuts` | Rosemary Trail Trio | Nuts | 19g Protein • Low Carb | Small-Batch Hearth Roast | Rosemary Sea Salt, Smoked Paprika | ₹590 (240g) | Yes |
| `ruby-cranberries` | Ruby Dried Cranberries | Dry Fruits | Antioxidants • Low Fat | Orchard Harvest Whole Berries | Whole Berries, Unsweetened | ₹350 (250g) | No |

---

## 9. UI/UX Design System & Styling Tokens

Nutty Girl adheres to an artisanal **Heritage Modernism** aesthetic inspired by classic American pantry packaging, distinguished roasteries, and bold, high-contrast print typography.

### 9.1 Color Palette
```css
:root {
  /* Canvas & Surface */
  --bg-ivory: #FAF5E4;         /* Warm Heritage Cream background */
  --bg-ivory-alt: #FFFFFF;     /* Crisp White card surface */
  --bg-espresso: #002E5D;      /* Planters Deep Navy brand anchor */
  --bg-espresso-deep: #002042; /* Midnight Navy for footers and bands */

  /* Text & Ink */
  --text-primary: #002E5D;     /* Navy primary typography */
  --text-secondary: #1E446D;   /* Slate blue secondary copy */
  --text-muted: #526E8C;       /* Soft blue-gray metadata */
  --text-inverse: #FAF5E4;     /* Cream inverse text on dark navy */

  /* Accents & Brand Badges */
  --accent-caramel: #FED141;   /* Planters Signature Warm Gold */
  --accent-caramel-dark: #E6B822; /* Darker gold for active states */
  --accent-cobalt: #024B96;    /* Vibrant Royal Cobalt */
  --pl-sky: #B9D9EB;           /* Powder Blue accent */
  --pl-sky-soft: #E3F2FB;      /* Light sky tint for chips and pills */
  --accent-sage: #2F6B3B;      /* Forest Sage for organic/deal indicators */
  --accent-berry: #C93A3A;     /* Ruby Cranberry for discount tags */
}
```

### 9.2 Typography Hierarchy
- **Display Headings (`--font-display`):** `'Barlow Condensed', Impact, sans-serif`  
  Heavy, knockout proportions with uppercase tracking for high-impact section titles and hero messages.
- **Body & Controls (`--font-sans`):** `'Plus Jakarta Sans', Arial, sans-serif`  
  Geometric, humanistic sans-serif engineered for maximum legibility in pricing tables, cart metadata, and conversational bubbles.

### 9.3 Key Micro-Interactions & Animation
- **Peanut Bus Drive-By:** Two-axis CSS keyframe animation simulating physical chassis bounce alongside SVG wheel rotations (`@keyframes spinTire`).
- **Smooth View Transitions:** SPA views execute instantaneous opacity and translateY easing (`var(--transition-smooth)`).
- **Cart Drawer Slide:** 380ms cubic-bezier transition (`cubic-bezier(0.22, 1, 0.36, 1)`) with zero layout shift.
- **Lightbox Zoom:** Full-screen modal overlay presenting 1K AI-generated food banners with smooth backdrop dismissal.

---

## 10. Installation, Configuration & Execution Guide

### Prerequisites
- Node.js (version 18.0.0 or higher; v20/v22 LTS recommended)
- npm (Node Package Manager)
- A Google Gemini API Key ([Obtain from Google AI Studio](https://aistudio.google.com/apikey))

### Step 1: Clone or Navigate to Directory
```powershell
cd c:\Users\brind\Downloads\nutty-girl-pantry-carousel-fixed\nutty-girl
```

### Step 2: Install Dependencies
```powershell
npm install
```

### Step 3: Environment Setup
Copy `.env.example` to `.env` and assign your Gemini API Key:
```powershell
Copy-Item .env.example .env
```
Open `.env` in your editor and configure:
```env
PORT=3000
GEMINI_API_KEY=your_actual_google_gemini_api_key_here
```

### Step 4: Launch the Server
**Production Mode:**
```powershell
npm start
```
**Development Mode (Hot Reloading via Node Watch):**
```powershell
npm run dev
```

### Step 5: Access the Application
Open any modern web browser and navigate to:
```
http://localhost:3000
```

---

## 11. Security, Performance & Resilience

### 11.1 Security Best Practices
- **API Key Masking:** The Google Gemini API key resides strictly in server memory (`process.env.GEMINI_API_KEY`) and is never sent to the client browser in production mode.
- **Scoped Static Serving:** `server.js` explicitly whitelists only `/assets`, `/styles.css`, `/app.js`, and `index.html`. Server scripts, `.env`, and dependencies remain inaccessible from the web.
- **Input Sanitization:** HTML strings rendered into the DOM utilize `escapeHtml()` utilities to eliminate Cross-Site Scripting (XSS) risks.
- **CORS Restraints:** Strict origin verification permits only local development domains (`localhost`, `127.0.0.1`) and explicit production hosts.

### 11.2 Performance & Efficiency
- **Zero Frontend Framework Overhead:** By omitting heavy client-side frameworks (such as React, Angular, or Vue), the total JavaScript payload is under 90KB unminified, ensuring instantaneous first contentful paint (FCP).
- **CSS Hardware Acceleration:** Carousels and animations leverage `transform: translateX()` and `will-change: transform`, offloading graphics processing to the GPU at 60 frames per second.
- **Lazy Rendering & Debounced Search:** Search input events are debounced to avoid unnecessary DOM traversals.

### 11.3 Resilience & Graceful Degradation
- If Google Gemini experiences network timeouts or rate limits, the frontend catches the HTTP status gracefully and displays actionable toast alerts rather than crashing the interface.
- If the image generation model (`gemini-nano-banana-2.1`) is unavailable, the custom blend text recipe remains fully functional and allows shoppers to add the blend to their cart without visual rendering.

---

## 12. Future Roadmap

1. **Payment Gateway Integration:** Direct Stripe Elements or Apple Pay / Google Pay integration for one-click checkout.
2. **Nutritional Customizer & Calorie Counter:** Real-time macro calculator dynamically summing grams of protein, fats, and dietary fiber as users add or remove ingredients from their custom mix.
3. **Pantry Subscription Service:** Bi-weekly or monthly automated replenishment delivery model with 10% subscriber savings.
4. **Customer Accounts & Order History:** Optional lightweight authentication for saving customized blend recipes to a permanent profile.
5. **Multi-Currency & International Shipping:** Currency conversion and localized customs calculations for international artisanal orders.

---

*(End of Project Documentation — Nutty Girl Pantry 2026)*
