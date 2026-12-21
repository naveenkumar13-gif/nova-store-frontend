# NOVA STORE Frontend

Responsive electronics storefront built with React, Vite, Bootstrap 5, and React Router.

## Setup & Scripts

```bash
npm install
npm run dev
npm run lint
npm run build
npm run preview
```

## Phase 1 Decision Log & Reference Gap

- **Missing Reference PDF (`docs/`)**: The `docs/` folder and original visual reference PDF were not present in the workspace when Phase 1 was implemented. Per the Frontend Implementation Specification, exact reference fidelity is not claimed; instead, a clean, consistent blue-and-white NOVA STORE palette and layout were established in `src/styles/tokens.css` and `src/styles/components.css`.
- **Bootstrap 5 + React Navigation**: Bootstrap 5 CSS is imported once in `src/main.jsx`. Mobile navbar collapse in `src/components/Header/index.jsx` is managed with React state and `aria-expanded` / `aria-controls` attributes rather than Bootstrap's imperative JS bundle.
- **Home Page Curated Selection**: Curated electronics categories and Phase 1 preview cards are stored in `src/config/homeConfig.js` and will be hydrated from DummyJSON via `productService.js` in Phase 2.
- **Routes Configured**: `/`, `/products`, `/products/:id`, `/cart`, `/checkout`, `/login`, `/register`, and `*` (Not Found) are configured in `src/routes/AppRoutes.jsx` inside the shared `Layout`.
