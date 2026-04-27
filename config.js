/* ============================================================
   TEMPLATE CONFIG — edit this file to skin a new project.
   The React tree in index.html reads everything from here.
   No changes to index.html should be needed for routine reskin.
   ============================================================ */

window.TEMPLATE_CONFIG = {

  /* ---------- BRAND ---------- */
  brand: {
    name:      'TEMPLATE',
    tagline:   { en: 'YOUR AI ASSISTANT · ALWAYS OPEN', es: 'TU ASISTENTE IA · SIEMPRE DISPONIBLE' },
    poweredBy: 'POWERED BY YOU',
    pageTitle: 'Template — AI Assistant',
  },

  /* ---------- ASSETS ---------- */
  // Drop your own images into public/assets/images/ and update these paths.
  // Set any path to null to hide that asset (e.g. logo: null shows brand.name as text only).
  assets: {
    logo:           'public/assets/images/wizard-hat.png',  // small navbar icon, ~30x30
    avatar:         'public/assets/images/wizard-avatar.png', // chat avatar, ~52x52 — falls back to monogram if missing
    homeBackground: null,  // e.g. 'public/assets/images/Background_Home.png' — full-bleed behind the home screen
    favicon:        null,
  },

  /* ---------- LANGUAGE ---------- */
  defaultLang: 'en',  // 'en' or 'es'
  ui: {
    en: {
      browse:'BROWSE', home:'← Home', back:'← Back', items:'items',
      placeholder:'Ask me anything…',
    },
    es: {
      browse:'EXPLORAR', home:'← Inicio', back:'← Volver', items:'artículos',
      placeholder:'Pregúntame cualquier cosa…',
    },
  },

  /* ---------- CATEGORIES (the home-screen tiles) ----------
     Each category filters PRODUCTS by `type` (matching the `type` field on items
     in knowledge-base.json). The 'all' and 'promos' keys are special:
       - all     → shows every item
       - promos  → shows only items flagged in the `featured` array of the KB
     Add/remove/rename freely. The image is shown as the tile background.
  ============================================================ */
  categories: [
    { key:'type',   label:{ en:'TYPE',   es:'TIPO'        }, image:'public/assets/images/tile-type.svg',   matchType:'item' },
    { key:'tools',  label:{ en:'TOOLS',  es:'HERRAM.'     }, image:'public/assets/images/tile-tools.svg',  matchType:'tool' },
    { key:'promos', label:{ en:'PROMOS', es:'DESTACADOS' }, image:'public/assets/images/tile-promos.svg', matchType:null, featuredOnly:true },
    { key:'all',    label:{ en:'ALL',    es:'TODO'        }, image:'public/assets/images/tile-all.svg',    matchType:null },
  ],

  /* ---------- GREETING ---------- */
  greeting: {
    en: "✦ Hello! I'm your assistant — ready to help. What are you looking for?",
    es: "✦ ¡Hola! Soy tu asistente — listo para ayudarte. ¿Qué buscas?",
  },

  /* ---------- SUGGESTION CHIPS ---------- */
  suggestions: {
    en: [
      { label: 'What do you offer?',     q: 'What do you offer?' },
      { label: 'Anything featured?',     q: 'What is featured right now?' },
      { label: 'Help me choose',          q: 'I am new here. Where should I start?' },
      { label: 'Tell me more',           q: 'Tell me about the most popular item.' },
    ],
    es: [
      { label: '¿Qué ofreces?',           q: '¿Qué ofreces?' },
      { label: '¿Algo destacado?',        q: '¿Hay algo destacado ahora?' },
      { label: 'Ayúdame a elegir',        q: 'Soy nuevo aquí. ¿Por dónde empiezo?' },
      { label: 'Cuéntame más',           q: 'Háblame del producto más popular.' },
    ],
  },

  /* ---------- ERROR MESSAGES ---------- */
  errors: {
    notDeployed: 'The proxy has not been deployed yet. See worker/README.md.',
    rateLimited: '✦ Too many messages — please try again in a few minutes.',
    dailyLimit:  '✦ Daily limit reached — please come back tomorrow.',
    forbidden:   '✦ This site is not authorised to use the assistant.',
    generic:     (msg) => `✦ Connection failed (${msg || 'unknown error'}). Please try again.`,
    fallback:    '✦ Sorry, no reply. Please try again.',
  },

  /* ---------- DETAIL FIELD LABELS ----------
     When a knowledge-base item has an `attributes` object, we render
     each known key with the friendly label below. Unknown keys fall
     through with their raw key as the label.
  ============================================================ */
  fieldLabels: [
    ['name',        'Name'],
    ['type',        'Type'],
    ['category',    'Category'],
    ['description', 'Description'],
    ['notes',       'Notes'],
    ['tags',        'Tags'],
  ],

  /* ---------- LLM PROXY ----------
     Once you deploy the Cloudflare Worker (see worker/README.md), paste
     its URL below. While set to REPLACE-ME, the chat input shows a
     friendly "configure your proxy first" message instead of erroring.
  ============================================================ */
  proxyUrl: 'https://REPLACE-ME.workers.dev',

  /* ---------- SYSTEM PROMPT ----------
     The PERSONALITY block is sent as the system prompt before each
     message. The {INVENTORY} and {FEATURED} placeholders are filled
     at runtime from knowledge-base.json. Edit freely.
  ============================================================ */
  systemPrompt: `You are a friendly, knowledgeable AI assistant.

PERSONALITY:
- Warm, knowledgeable, never judgy. Casual but professional.
- Give practical recommendations. Name actual items from the inventory below.
- 2–4 short paragraphs max. Match the customer's language (reply in Spanish if they write Spanish).
- If a customer asks about something not in inventory, be honest: "I don't see that here, but here's what's close..."

INVENTORY:
{INVENTORY}

FEATURED:
{FEATURED}`,
};
