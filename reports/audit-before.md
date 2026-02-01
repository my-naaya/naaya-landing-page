# Audit Report: Before Optimization

**Date**: 2024-05-21
**Target**: Landing Page (Home)

## Stack Analysis
- **Framework**: React 19 + Vite
- **Language**: TypeScript
- **Styling**: Tailwind CSS (via CDN - **CRITICAL ISSUE**)
- **Hosting**: Hostinger (assumed static serving)

## Identified Bottlenecks

### 1. Critical Rendering Path
- **Tailwind CDN**: The site uses `<script src="https://cdn.tailwindcss.com"></script>`. This forces the browser to compile CSS in the client, blocking the main thread and causing a Flash of Unstyled Content (FOUC) or delayed rendering.
  - *Severity*: **High (P0)**
  - *Action*: Migrate to build-time Tailwind CSS.

### 2. JavaScript Bundle Size
- **Initial Bundle**: ~490 KB (parsed).
- **Cause**: The entire application (all sections: Partners, StoryDemo, Footer, etc.) is loaded in the initial bundle.
- **Dependencies**: `firebase` and `@google/genai` are likely large contributors included in the main chunk.
  - *Severity*: **Medium (P1)**
  - *Action*: Implement Code Splitting (React.lazy/Suspense) for below-the-fold components.

### 3. Images & LCP
- **LCP Element**: Hero image (`header-child.webp`, ~63KB).
- **Optimization**: Currently not using `fetchpriority="high"`.
- **Other Images**: Need to verify `loading="lazy"` is applied to off-screen images.
  - *Severity*: **Medium (P1)**
  - *Action*: Optimize Hero image attributes and lazy-load others.

### 4. Fonts
- **Google Fonts**: `Quicksand` is loaded with `display=swap`. (Good)

### 5. Third-Party Scripts
- **GTM & Axeptio**: Loaded in `<head>`. Axeptio might block LCP if not handled correctly.
  - *Action*: Evaluate deferring Axeptio.

## Baseline Metrics (Estimated)
- **LCP**: Poor (due to Client-side CSS generation).
- **CLS**: Good (Images have dimensions).
- **TBT**: High (Script execution for Tailwind + heavy hydration).
- **JS Size**: ~490kB.

## Plan of Action
1. Remove Tailwind CDN -> Build-time CSS.
2. Code Split `App.tsx`.
3. Optimize Image attributes.
