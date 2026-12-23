/**
 * Design tokens — Dr. Tarek Fahmy Dental Clinic.
 *
 * The identity rests on three colour roles and nothing else:
 *
 *   teal  — the clinic (brand, interaction, "go")
 *   clay  — consequence (destructive, error, cancelled)
 *   green — completion (success badges only)
 *
 * Two default ramps are re-pointed here so the whole app warms up without
 * 600+ hand edits. Both are deliberate and should not be reverted casually:
 *
 *   `slate` is no longer Tailwind's cool grey. It is the warm greige
 *   neutral scale the identity is built on — greys with a paper cast, from
 *   `#F7F6F3` (page ground) to `#232119` (ink).
 *
 *   `white` is porcelain, `#FDFCF9`. Every `bg-white` surface in the app
 *   therefore reads as glazed ceramic rather than screen white.
 *
 * Status hues (blue / amber / orange) are untouched: they are functional
 * signals, paired with a text label everywhere they appear.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        /* Porcelain surfaces and warm greige neutrals. */
        white: '#FDFCF9',

        slate: {
          50: '#F5F3EF',
          100: '#F0EEEA',
          200: '#E4E1DB',
          300: '#D0CCC4',
          400: '#9C978D',
          500: '#79746B', /* muted text — 4.6:1 on porcelain */
          600: '#615D55',
          700: '#4A473F',
          800: '#34322C',
          900: '#232119', /* ink */
          950: '#16140F',
        },

        brand: {
          50: '#E6F6F4',
          100: '#C6EDE8',
          200: '#96DED6',
          300: '#5FC7BC',
          400: '#2EAA9E',
          500: '#009B86', /* the logo teal — icons, focus, large type */
          600: '#008372', /* interactive; white text on it passes AA at 4.7:1 */
          700: '#00675A',
          800: '#045248',
          900: '#073F38',
          950: '#04302B', /* the login field and the navigation rail */
        },

        clay: {
          50: '#FBF2EF',
          100: '#F7E3DC',
          200: '#EFC8BC',
          300: '#E2A494',
          400: '#D07C67',
          500: '#BC604A',
          600: '#A44C38', /* destructive button; white text passes AA at 5.7:1 */
          700: '#8A3D2D', /* error text — 7.5:1 on porcelain */
          800: '#6F3226',
          900: '#5B2B21',
        },

        /* Kept only for its historical use; nothing new should reference it. */
        navy: {
          800: '#0f172a',
          900: '#090d16',
        },
      },

      fontFamily: {
        sans: ['Archivo', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        /* The display face: page titles, the sign-in headline, KPI figures. */
        heading: ['Newsreader', 'Georgia', 'Times New Roman', 'serif'],
      },

      boxShadow: {
        /* Shadows are for floating layers only. Panels use hairlines. */
        raise: '0 12px 32px -12px rgba(35, 33, 25, 0.28)',
        lift: '0 2px 8px -2px rgba(35, 33, 25, 0.10)',
      },

      /* Motion tokens. Feedback starts on pointer-down, so colour/press
         changes are fast (120ms); surfaces that arrive (menus, banners)
         use the slower base. `fluid` is the iOS ease-out curve — quick
         start, soft settle. Springs for overlays live in the components
         (motion/react), not here. */
      transitionDuration: {
        fast: '120ms',
        base: '200ms',
      },
      transitionTimingFunction: {
        fluid: 'cubic-bezier(0.2, 0, 0, 1)',
      },
    },
  },
  plugins: [],
}
