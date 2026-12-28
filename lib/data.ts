export type SizeVariant = { label: string; price: number; stock: number; sku: string };
export type Product = {
  slug: string; num: string; name: string; word: string; category: "Face" | "Hands";
  colour: string; soft: string; deep: string; dark?: boolean;
  tagline: string; description: string; rating: number; reviews: number;
  ingredients: string[]; tags: string[]; howTo: string; fullIngredients: string;
  sizes: SizeVariant[]; floaters: string[];
};
const S = (slug: string, rows: [string, number, number][]): SizeVariant[] =>
  rows.map(([label, price, stock]) => ({ label, price, stock, sku: `BR-${slug.toUpperCase()}-${label.replace("ml", "")}` }));

export const PRODUCTS: Product[] = [
  {
    slug: "jasmine", num: "01", name: "Jasmine Hand Cream", word: "JASMINE", category: "Hands",
    colour: "#f2c49b", soft: "#f9e3cd", deep: "#8a4d1c",
    tagline: "For dry hands and wrists",
    description: "A soft jasmine cream for dry hands and wrists. It sinks in fast, leaves nothing greasy on your phone, and smells like a Grasse garden at dusk.",
    rating: 4.9, reviews: 1204, ingredients: ["Golden squalane", "Jasmine flower · Grasse", "Shea butter"],
    tags: ["HANDS", "JASMINE", "SQUALANE"],
    howTo: "A pea of cream, warmed between the palms. Work over hands, wrists and cuticles whenever they ask. Reapply after washing.",
    fullIngredients: "Aqua, Butyrospermum Parkii (Shea) Butter, Squalane, Glycerin, Jasminum Officinale Flower Extract, Cetearyl Alcohol, Panthenol, Tocopherol.",
    sizes: S("jasmine", [["30ml", 18, 14], ["75ml", 32, 9], ["150ml", 54, 0]]),
    floaters: ["✿", "❀", "✿", "◌"],
  },
  {
    slug: "dew", num: "02", name: "Dew Serum", word: "DEW", category: "Face",
    colour: "#f3d34a", soft: "#faecae", deep: "#7a5d00",
    tagline: "Morning light, bottled",
    description: "Three drops of golden serum under your cream. Skin looks like it slept eight hours and drank the water, even when neither happened.",
    rating: 4.8, reviews: 847, ingredients: ["Golden squalane", "Fennel seed", "Vitamin C"],
    tags: ["FACE", "SERUM", "GLOW"],
    howTo: "Three drops on damp skin, morning and night, before cream. Press, don't rub. Follow with Cloud Cream to seal it in.",
    fullIngredients: "Squalane, Caprylic/Capric Triglyceride, Foeniculum Vulgare (Fennel) Seed Extract, Ascorbyl Glucoside, Tocopherol, Helianthus Annuus Seed Oil.",
    sizes: S("dew", [["15ml", 38, 11], ["30ml", 64, 7], ["50ml", 92, 2]]),
    floaters: ["◍", "◌", "◍", "❧"],
  },
  {
    slug: "cloud", num: "03", name: "Cloud Cream", word: "CLOUD", category: "Face",
    colour: "#c7dff0", soft: "#e6f1f9", deep: "#2f5b7d",
    tagline: "A duvet for your face",
    description: "A whipped ceramide cream that sits like weather over skin — soft, cool, and gone by the time you've found your keys.",
    rating: 4.9, reviews: 2031, ingredients: ["Ceramide NP", "Colloidal oat", "Panthenol"],
    tags: ["FACE", "CERAMIDE", "BARRIER"],
    howTo: "A pea of cream, warmed between the fingertips. Smooth over face and neck, morning and night. Last step before sunscreen.",
    fullIngredients: "Aqua, Glycerin, Ceramide NP, Avena Sativa (Oat) Kernel Flour, Panthenol, Squalane, Cetearyl Alcohol, Allantoin.",
    sizes: S("cloud", [["30ml", 52, 16], ["50ml", 78, 12], ["100ml", 128, 5]]),
    floaters: ["☁", "◌", "☁", "○"],
  },
  {
    slug: "rose", num: "04", name: "Rose Mist", word: "ROSE", category: "Face",
    colour: "#f4c6d4", soft: "#fbe7ee", deep: "#8f3d5c",
    tagline: "A garden, mid-air",
    description: "Damask rose water in the finest mist we could engineer. Over makeup, under cream, or at 3pm when the day needs restarting.",
    rating: 4.8, reviews: 612, ingredients: ["Damask rose water", "Glycerin", "Rose petals"],
    tags: ["FACE", "MIST", "ROSE"],
    howTo: "Hold 20cm away, close your eyes, mist in an X. Use after cleansing, over makeup, or whenever. Then press in with palms.",
    fullIngredients: "Rosa Damascena Flower Water, Glycerin, Aqua, Rosa Centifolia Flower Extract, Pentylene Glycol.",
    sizes: S("rose", [["50ml", 24, 18], ["100ml", 38, 10], ["200ml", 58, 2]]),
    floaters: ["❀", "✿", "❀", "◌"],
  },
  {
    slug: "night", num: "05", name: "Night Oil", word: "NIGHT", category: "Face",
    colour: "#3d2440", soft: "#5a3a5e", deep: "#e8c48a", dark: true,
    tagline: "The last step of the night",
    description: "Rosehip, jojoba and a breath of neroli. Three drops, pressed in as the last step of the night, and you wake up looking like the evening was kind.",
    rating: 5.0, reviews: 936, ingredients: ["Rosehip oil", "Neroli flower", "Jojoba"],
    tags: ["ROSEHIP", "NEROLI", "FACE"],
    howTo: "Three drops warmed between palms, pressed over face and neck as the final step at night. In winter, mix one drop into Cloud Cream.",
    fullIngredients: "Rosa Canina (Rosehip) Fruit Oil, Simmondsia Chinensis (Jojoba) Seed Oil, Citrus Aurantium Amara (Neroli) Flower Oil, Tocopherol.",
    sizes: S("night", [["15ml", 34, 13], ["30ml", 52, 8], ["50ml", 76, 4]]),
    floaters: ["☾", "✦", "❀", "✦"],
  },
  {
    slug: "milk", num: "06", name: "Milk Cleanser", word: "MILK", category: "Face",
    colour: "#c9e7d0", soft: "#e8f5ec", deep: "#2f6543",
    tagline: "Wash, gently",
    description: "An almond-milk cleanser that takes the day off without taking your skin with it. No squeak, no tightness, no drama.",
    rating: 4.9, reviews: 1108, ingredients: ["Almond milk", "Aloe vera", "Colloidal oat"],
    tags: ["FACE", "CLEANSE", "ALMOND"],
    howTo: "Massage the milk onto dry skin, add a little water, rinse. Your skin keeps its own oils. Morning and night, or just night.",
    fullIngredients: "Aqua, Prunus Amygdalus Dulcis (Almond) Milk, Aloe Barbadensis Leaf Juice, Avena Sativa (Oat) Kernel Flour, Glycerin, Coco-Glucoside.",
    sizes: S("milk", [["75ml", 22, 20], ["150ml", 36, 15], ["300ml", 58, 6]]),
    floaters: ["◌", "❧", "○", "◍"],
  },
];

export const INGREDIENTS = [
  { name: "Jasmine", from: "Grasse, FR", note: "Picked at dawn, when the scent is loudest.", colour: "#f2c49b", emoji: "✿" },
  { name: "Golden squalane", from: "Olives", note: "The oil your skin already makes, topped up.", colour: "#f3d34a", emoji: "◍" },
  { name: "Ceramide NP", from: "Lab, Lyon", note: "Bricks for the barrier wall.", colour: "#c7dff0", emoji: "☁" },
  { name: "Damask rose", from: "Isparta, TR", note: "Steam-distilled within a day of picking.", colour: "#f4c6d4", emoji: "❀" },
  { name: "Rosehip", from: "Patagonia", note: "Cold-pressed, never heated, always amber.", colour: "#5a3a5e", emoji: "●" },
  { name: "Neroli", from: "Tunisia", note: "Orange blossom, one breath per bottle.", colour: "#e8c48a", emoji: "✦" },
  { name: "Almond milk", from: "Sicily", note: "Cleanses like food, not detergent.", colour: "#c9e7d0", emoji: "◌" },
  { name: "Shea butter", from: "Burkina Faso", note: "Fair-trade, unrefined, still smells nutty.", colour: "#f9e3cd", emoji: "◍" },
  { name: "Fennel seed", from: "Provence", note: "The green note in Dew. Quietly depuffing.", colour: "#faecae", emoji: "❧" },
  { name: "Colloidal oat", from: "Finland", note: "Calms redness on contact.", colour: "#e6f1f9", emoji: "○" },
  { name: "Panthenol", from: "Lab, Lyon", note: "Vitamin B5. Holds water where you put it.", colour: "#fbe7ee", emoji: "◌" },
  { name: "Jojoba", from: "Arizona", note: "Technically a wax. Behaves like skin.", colour: "#e8f5ec", emoji: "●" },
];

export const JOURNAL = [
  { slug: "colour-worlds", title: "Why every product gets its own colour", date: "12 Dec 2026", read: "4 min", colour: "#f2c49b", excerpt: "You don't read labels in a steamy bathroom at 7am. You reach for the peach one. Colour is the fastest interface we have.", body: ["You don't read labels in a steamy bathroom at 7am. You reach for the peach one. Colour is the fastest interface we have, so we gave every Brume product its own world — the box, the shelf card, the page, the bag. When the whole store floods peach, you know you're holding the hand cream before you've read a word.", "It started as a wayfinding trick and became the brand. Six products, six colours, zero squinting."] },
  { slug: "batch-314", title: "Batch 314: notes from Grasse", date: "28 Nov 2026", read: "6 min", colour: "#c7dff0", excerpt: "Jasmine picked before sunrise, a copper still older than the building, and why we still make 400 at a time.", body: ["Batch 314 started at 5:40am in a jasmine field outside Grasse, because jasmine picked after sunrise has already given its best scent to the air. By nine, the flowers were in a copper still older than the building around it.", "We make 400 units at a time — not as a marketing line, but because that's what one still, one morning, and one very patient distiller can do properly. When a batch sells out, the next one is already on its way."] },
  { slug: "three-drops", title: "Three drops is enough (a defence of less)", date: "9 Nov 2026", read: "3 min", colour: "#5a3a5e", excerpt: "The skincare industry sells you more. Your skin mostly wants less, applied consistently, in the right order.", body: ["Three drops of Night Oil covers a face. Not three droppers — three drops. The industry sells volume because volume is easy to charge for; skin, inconveniently, has a surface area.", "Our whole range is six products because a ritual you actually finish beats a shelf you admire. Wash, mist, treat, seal. That's the article. That's also the routine."] },
];

export const RITUAL = [
  { step: "01", title: "Wash, gently.", slug: "milk", note: "Massage the milk onto dry skin, add a little water, rinse. Your skin keeps its own oils." },
  { step: "02", title: "Mist.", slug: "rose", note: "Rose water over damp skin. Everything after this lands better on a wet canvas." },
  { step: "03", title: "Light it up.", slug: "dew", note: "Three drops of Dew, pressed in. This is the step that does the visible work." },
  { step: "04", title: "Seal the night.", slug: "night", note: "Night Oil last, or Cloud Cream by day. Lock the whole ritual in and go to bed." },
];

export type Promo = { code: string; pct: number; active: boolean; expiry: string; minSpend: number; uses: number };
export const DEFAULT_PROMOS: Promo[] = [{ code: "BRUME10", pct: 10, active: true, expiry: "2027-12-31", minSpend: 0, uses: 0 }];
export const DEFAULT_SETTINGS = { storeName: "brume°", eurRate: 0.92, bdtRate: 122, shipFee: 6, freeShip: 60, taxPct: 0, lowStock: 2, demoBanner: true };
export const DEFAULT_CONTENT = {
  heroKicker: "BATCH 314 — GRASSE, FR",
  heroLine: "Six products. Six colours. Nothing else.",
  shelfTitle: "Six things. That's the range.",
  shelfNote: "Hover a jar to see what's in it. Every product has its own colour, so you'll know it on the shelf.",
  ingredientsTitle: "Twelve ingredients. No fillers.",
  ritualTitle: "Four steps. Every night.",
  footerLine: "Made by hand in Grasse, in batches of 400.",
};
export const img = (slug: string, kind: "hero" | "texture" | "flat") => `/img/${slug}-${kind}.jpg`;
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
