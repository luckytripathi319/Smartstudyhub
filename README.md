# SmartStudy Hub — Free CBSE & NCERT Classes 6–12 Educational Platform

SmartStudy Hub is a responsive, mobile-first educational learning platform for students in **Classes 6 to 12** following the CBSE and NCERT curriculum frameworks.

> **Disclaimer:** SmartStudy Hub is not affiliated with or endorsed by CBSE/NCERT. All notes, worked examples, formulas, quizzes, and summaries are original educational materials developed to align with official curriculum outlines.

---

## 1. AI Study Chatbot Architecture

The AI Tutor is built using Google Gemini's **free API tier** with zero fake fallback responses or simulated sources:
- **Server-Side API Key Security**: The `GEMINI_API_KEY` is kept strictly on the backend (`server.ts`) and never exposed to client browsers.
- **Real-Time Streaming**: Uses Server-Sent Events (`POST /api/gemini/chat-stream`) powered by `@google/genai`'s `ai.models.generateContentStream`.
- **Verified Free Models**: Automatically routes across verified free-tier models:
  - `gemini-3.1-flash-lite` (Primary high-efficiency conversational engine)
  - `gemini-3-flash-preview` (Fast reasoning fallback)
  - `gemini-3.8-flash`
- **Natural Student-Friendly Persona**: Answers directly and naturally across English, Hindi, and Hinglish. It does not repeat user questions or give repetitive clichés like "this is an important topic." Supports higher-class concepts, coding, and general STEM problem solving.
- **Reliable Rate Limiting**: Server-side rate limiter enforces 10 messages/minute and 150 messages/day per client IP.
- **Controls & Error Handling**: Includes live streaming Stop button, real loading indicators, and genuine error reporting with a single-click Retry button.

---

## 2. Updated Class 9 Syllabus (2026–27 NCERT Curriculum)

The Class 9 curriculum is aligned with the latest official NCERT publications:
- **Mathematics**: *Ganita Manjari (गणित मंजरी)* — Class IX (NCERT 2026–27 Edition)
- **Science**: *Exploration (जिज्ञासा)* — Class IX (NCERT 2026–27 Edition)
- **Social Science**: *Understanding Society: India and Beyond* (Class IX)
- **English**: *Kaveri — English Textbook for Grade 9*
- **Hindi**: *Ganga (गंगा) — कक्षा 9 हिंदी पाठ्यपुस्तक*
- **Computer Applications & AI**: *Computer Applications & AI Foundations — Class IX*

---

## 3. Homepage Layout Hierarchy

The homepage dashboard is structured in the required sequence:
1. **Welcome / Header & Class Selector**: Global search, student greeting, and instant class buttons (Classes 6–12).
2. **Selected Class's Subjects & Chapters**:
   - Class subject cards with real chapter counts.
   - Interactive subject filter tabs (`All Subjects` + individual subject pills).
   - Direct chapter cards with "Read Notes" and "Quiz" buttons.
   - **Ad Placement**: `AdSlot placement="home_mid"` located in the middle of the chapter list.
3. **Summary Section**:
   - Genuine user metrics: Completed Chapters, Quiz Performance Average, Flashcards Learned, and Study Planner Tasks.
4. **Quick Access Materials**:
   - 8 Quick Access Study Modules (Chapter Notes, Quizzes, AI Tutor, AI Study Mode, Flashcards, Planner, Calculators, Student Account).
   - Continue Studying (Recently Opened Chapters) and Upcoming Study Tasks.

---

## 4. Advertising Monetization Architecture & AdSense Integration

SmartStudy Hub features a complete, policy-compliant, production-ready advertising system designed specifically to respect educational workflows while your Google AdSense account application is under review.

### Google AdSense Verification Script
The official AdSense verification script is embedded exactly once in the `<head>` of `index.html`:
```html
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2767233334595775"
     crossorigin="anonymous"></script>
```

### Publisher Account & Authorized Sellers (`public/ads.txt`)
- **Publisher Account ID:** `ca-pub-2767233334595775`
- **Authorized Digital Sellers Declaration:** Maintained at `public/ads.txt` and served at `https://<domain>/ads.txt`:
  ```text
  google.com, pub-2767233334595775, DIRECT, f08c47fec0942fa0
  ```
  *(Matches Google's canonical seller record for your AdSense publisher account ID. No unauthorized or unjoined network records are included).*

### AdSense Review Workflow & Pre-Approval State
During the Google AdSense application review process, real AdSense ads will not deliver fill until Google completes its domain review.
- **Graceful Unconfigured Handling:** All ad slots remain dormant and disabled until you configure real ad-slot IDs. Broken or blank `<ins>` tags are never rendered.
- **Contextual House Promotions:** While slot IDs are empty (or if `VITE_AD_PROVIDER="house"`), SmartStudy Hub displays clearly labelled internal promotions (`SmartStudy Hub Promotion`) highlighting platform study tools (Revision Notes, Topic Quizzes, SM-2 Flashcards, Daily Planner, AI Tutor).
- **Clean Collapse:** Setting `VITE_ENABLE_HOUSE_ADS="false"` completely collapses unconfigured ad slots with zero layout shift and no blank spaces.
- **Ad Blocker Safety:** If an ad blocker blocks the script or a network error occurs, the component safely catches exceptions without breaking the parent app or console errors.

### Placement Rules & Student-First UX Policies
- **Max 2 Visible Ads:** The UI enforces a strict maximum of two visible ad placements per page across both mobile and desktop views.
- **Never Inside Sensitive Touchpoints:** Ads are strictly banned inside quiz questions, answer options, calculation inputs, flashcard review actions, and AI Tutor message bubbles.
- **Approved Placements:**
  1. `home_mid`: In the middle of the selected class's chapter catalogue.
  2. `notes_inline`: Between chapter topic sections (mobile/tablet; hidden on desktop to respect visibility limit).
  3. `notes_sidebar`: Desktop reading sidebar (desktop only; hidden on mobile).
  4. `notes_end`: At the end of the chapter notes reader and catalogue.
  5. `quiz_results`: Below completed quiz score cards and answer reviews only.
  6. `flashcards_end`: Displayed only after a spaced repetition review session is finished.
  7. `chatbot_footer`: Positioned strictly below the AI Tutor conversation container.

### Step-by-Step: Adding Real Ad-Slot IDs After Approval
Once Google AdSense approves your domain and application:
1. Log into your [Google AdSense Console](https://adsense.google.com).
2. Go to **Ads** > **By ad unit** > **Display ads**.
3. Create a responsive Display ad unit for each placement you wish to activate (e.g. *Notes End Banner*, *Quiz Results Banner*).
4. Copy the numeric 10-digit **`data-ad-slot`** ID from the generated snippet.
5. In your production environment variables (or `.env`), assign each slot ID to its corresponding key:
   ```bash
   VITE_AD_PROVIDER="adsense"
   VITE_ADSENSE_PUB_ID="ca-pub-2767233334595775"
   VITE_ADSENSE_SLOT_HOME_MID="1234567890"
   VITE_ADSENSE_SLOT_NOTES_INLINE="2345678901"
   VITE_ADSENSE_SLOT_NOTES_END="3456789012"
   VITE_ADSENSE_SLOT_NOTES_SIDEBAR="4567890123"
   VITE_ADSENSE_SLOT_QUIZ_RESULTS="5678901234"
   VITE_ADSENSE_SLOT_FLASHCARDS_END="6789012345"
   VITE_ADSENSE_SLOT_CHATBOT_FOOTER="7890123456"
   ```
6. Rebuild or redeploy the app. Google AdSense will automatically serve live ads in those configured units. Any slot left blank continues to fall back to clean house promotions or collapse gracefully.

### Provider Switching
SmartStudy Hub supports dynamic provider switching via `VITE_AD_PROVIDER`:
- `adsense`: Google AdSense (default).
- `house`: Internal SmartStudy Hub feature promotions only.
- `alternative`: Optional verified partner (only when `VITE_ALTERNATIVE_AD_KEY` is configured). Competing scripts are never loaded simultaneously.
- `none`: Completely removes all ads and promotions from the interface.

---

## 5. Privacy, Cookie Consent & Compliance

- **Interactive Consent Center:** New visitors receive a non-intrusive cookie notice giving choices between &ldquo;Accept All&rdquo; and &ldquo;Essential Only&rdquo;.
- **Non-Personalized Ads (NPA) Signaling:** When a student selects &ldquo;Essential Only&rdquo;, the app signals `(window.adsbygoogle.requestNonPersonalizedAds = 1)`, ensuring Google AdSense only requests contextual, non-personalized ads without behavioral profiling.
- **Permanent Footer Controls:** A persistent **&ldquo;Cookie &amp; Ad Settings&rdquo;** button in the global footer allows students to view, update, or revoke consent choices at any time.
- **Legally Thorough Privacy Policy:** Accurately documents Google AdSense technologies, DoubleClick DART cookies, purpose of cookies, opt-out links (Google Ads Settings, NAI, DAA), student privacy guarantees, and contact details.
- **Child & Student Safety:** No student personal information is sold or traded. All educational core modules remain 100% accessible and free regardless of user cookie preferences.
- **Independent Disclaimer:** Prominently featured across the app: *"SmartStudy Hub is not affiliated with or endorsed by CBSE/NCERT."*
