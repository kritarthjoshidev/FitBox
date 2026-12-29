export interface BowlPalette {
  baseColor: string;
  baseAccent: string;
  cubeColor: string;
  toppingA: string;
  toppingB: string;
  toppingC: string;
  drizzleColor: string;
  seedColor: string;
  bandColor: string;
}

export interface BowlItem {
  id: string;
  day: string;
  shortDay: string;
  name: string;
  heroWord: string;
  price: number;
  proteinGrams: number;
  calories: number;
  description: string;
  highlights: string[];
  layerCaption: string;
  image: string;
  palette: BowlPalette;
}

export const DELIVERY_WINDOW = '7:30 AM – 9:30 AM';
export const ORDER_CUTOFF = "Order before 9:00 PM for next morning's fresh batch.";
/** Replace with your real 14-digit FSSAI registration number before final launch */
export const FSSAI_NUMBER = '00000000000000';
/** Replace with your real Instagram profile URL before final launch */
export const INSTAGRAM_URL = 'https://instagram.com/fitboxpune';

export const WEEKLY_MENU: BowlItem[] = [
  {
    id: 'monday-chana-paneer',
    day: 'Monday',
    shortDay: 'Mon',
    name: 'Chana Paneer Bowl',
    heroWord: 'CHANA',
    price: 99,
    proteinGrams: 21,
    calories: 390,
    description:
      'Boiled chana, paneer cubes, fresh garden veggies & tangy dressing.',
    highlights: ['Boiled chana', 'Seared paneer', 'Tangy dressing'],
    layerCaption: 'Start the week grounded with slow-digesting protein and crisp garden crunch.',
    image: '/bowls/monday-chana-paneer.jpg',
    palette: {
      baseColor: '#8C5A33',
      baseAccent: '#B17A48',
      cubeColor: '#F4E8CF',
      toppingA: '#B93F28',
      toppingB: '#D4A359',
      toppingC: '#7F2227',
      drizzleColor: '#C85A32',
      seedColor: '#2E231D',
      bandColor: '#C85A32',
    },
  },
  {
    id: 'tuesday-paneer-power',
    day: 'Tuesday',
    shortDay: 'Tue',
    name: 'Paneer Power Bowl',
    heroWord: 'POWER',
    price: 129,
    proteinGrams: 24,
    calories: 420,
    description:
      'Spiced paneer, sprouts, sweet corn & nutrient-rich greens.',
    highlights: ['Spiced paneer', 'Fresh sprouts', 'Sweet corn'],
    layerCaption: 'Warm roasted spices paired with protein-packed sprouts and sweet golden corn.',
    image: '/bowls/tuesday-paneer-power.jpg',
    palette: {
      baseColor: '#9E794E',
      baseAccent: '#C59A57',
      cubeColor: '#C85A32',
      toppingA: '#E2B649',
      toppingB: '#B8422B',
      toppingC: '#5E4B32',
      drizzleColor: '#D4A359',
      seedColor: '#1F1A17',
      bandColor: '#1F1A17',
    },
  },
  {
    id: 'wednesday-fresh-fruit',
    day: 'Wednesday',
    shortDay: 'Wed',
    name: 'Fresh Fruit Bowl',
    heroWord: 'FRESH',
    price: 99,
    proteinGrams: 6,
    calories: 260,
    description:
      'Freshly cut seasonal fruits, berries & mixed seeds.',
    highlights: ['Seasonal fruits', 'Mixed berries', 'Toasted seeds'],
    layerCaption: 'Mid-week reset with crisp morning-cut fruit, deep berry tones, and roasted crunch.',
    image: '/bowls/wednesday-fresh-fruit.jpg',
    palette: {
      baseColor: '#E8B872',
      baseAccent: '#F3DFBE',
      cubeColor: '#D65A3F',
      toppingA: '#5A2D4F',
      toppingB: '#9E2A2B',
      toppingC: '#F2E5C6',
      drizzleColor: '#D4A359',
      seedColor: '#6D4C30',
      bandColor: '#D4A359',
    },
  },
  {
    id: 'thursday-quinoa-veggie',
    day: 'Thursday',
    shortDay: 'Thu',
    name: 'Quinoa Veggie Bowl',
    heroWord: 'QUINOA',
    price: 129,
    proteinGrams: 16,
    calories: 370,
    description:
      'Protein-rich quinoa, chickpeas, roasted veggies & herbs.',
    highlights: ['Fluffy quinoa', 'Roasted veggies', 'House herbs'],
    layerCaption: 'Tri-color quinoa layered under caramelized chickpeas and oven-roasted seasonal veggies.',
    image: '/bowls/thursday-quinoa-veggie.jpg',
    palette: {
      baseColor: '#D4BA93',
      baseAccent: '#A67A4B',
      cubeColor: '#C85A32',
      toppingA: '#B94A2A',
      toppingB: '#8C6239',
      toppingC: '#D4A359',
      drizzleColor: '#E0C088',
      seedColor: '#2B211A',
      bandColor: '#C85A32',
    },
  },
  {
    id: 'friday-chocolate-oats',
    day: 'Friday',
    shortDay: 'Fri',
    name: 'Chocolate Oats Bowl',
    heroWord: 'COCOA',
    price: 89,
    proteinGrams: 12,
    calories: 340,
    description:
      'Cocoa-infused rolled oats, fresh banana & seeds.',
    highlights: ['Cocoa oats', 'Fresh banana', 'Toasted almonds'],
    layerCaption: 'Rich dark-cocoa rolled oats topped with ripe banana medallions and roasted crunch.',
    image: '/bowls/friday-chocolate-oats.jpg',
    palette: {
      baseColor: '#4A2E20',
      baseAccent: '#633F2C',
      cubeColor: '#F3E3BE',
      toppingA: '#D9BC8A',
      toppingB: '#7A5236',
      toppingC: '#241812',
      drizzleColor: '#2A1810',
      seedColor: '#E8D5B5',
      bandColor: '#1F1A17',
    },
  },
  {
    id: 'saturday-chia-pudding',
    day: 'Saturday',
    shortDay: 'Sat',
    name: 'Chia Pudding Bowl',
    heroWord: 'CHIA',
    price: 109,
    proteinGrams: 11,
    calories: 310,
    description:
      'Nutritious chia seeds in milk, topped with seasonal fruits.',
    highlights: ['Soaked chia', 'Creamy milk base', 'Berry topping'],
    layerCaption: 'Slow-soaked creamy chia pudding finished with hand-placed berries and golden crunch.',
    image: '/bowls/saturday-chia-pudding.jpg',
    palette: {
      baseColor: '#DDD6CA',
      baseAccent: '#B5AB9C',
      cubeColor: '#B83A2D',
      toppingA: '#4E2A48',
      toppingB: '#D4A359',
      toppingC: '#9B2226',
      drizzleColor: '#D4A359',
      seedColor: '#3A322C',
      bandColor: '#D4A359',
    },
  },
];

export const WEEKLY_TOTAL_PRICE = WEEKLY_MENU.reduce((sum, b) => sum + b.price, 0);

export interface BowlLayerSpec {
  id: number;
  indexLabel: string;
  name: string;
  tag: string;
  copy: string;
}

export const BOWL_LAYERS: BowlLayerSpec[] = [
  {
    id: 1,
    indexLabel: '01',
    name: 'Kraft Meal Bowl',
    tag: 'Earth-First',
    copy: 'Matte tan food-grade kraft bowl with a rolled rim that keeps every layer crisp and warm.',
  },
  {
    id: 2,
    indexLabel: '02',
    name: 'Brown Rice & Grain Base',
    tag: 'Slow Fuel',
    copy: 'Fluffy whole-grain brown rice, quinoa, rolled oats, or soaked chia — always zero maida.',
  },
  {
    id: 3,
    indexLabel: '03',
    name: 'Glazed Boiled Chana',
    tag: 'Protein Rich',
    copy: 'Plump golden-brown chickpeas lightly glazed with tangy house seasoning and sesame.',
  },
  {
    id: 4,
    indexLabel: '04',
    name: 'Seared Golden Paneer',
    tag: 'Artisan Cut',
    copy: 'Thick cottage cheese cubes pan-seared until golden at the edges for rich savory bite.',
  },
  {
    id: 5,
    indexLabel: '05',
    name: 'Crisp Dressed Cucumber',
    tag: 'Pure Veg',
    copy: 'Fresh diced cucumber lightly tossed in our warm homemade dressing with toasted sesame.',
  },
  {
    id: 6,
    indexLabel: '06',
    name: 'Halved Cherry Tomatoes',
    tag: 'Morning Cut',
    copy: 'Sweet halved cherry tomatoes bursting with fresh juiciness and bright balanced acidity.',
  },
  {
    id: 7,
    indexLabel: '07',
    name: 'Ruby Pomegranate Arils',
    tag: 'Antioxidant',
    copy: 'Jewel-like crimson pomegranate pearls adding crisp pops of natural sweetness.',
  },
  {
    id: 8,
    indexLabel: '08',
    name: 'Fresh Herb & Sesame',
    tag: 'Homemade',
    copy: 'Finished with fragrant fresh herb sprigs and toasted white sesame seeds right before sealing.',
  },
];

export const BRAND_USPS = [
  {
    number: '01',
    title: '100% Pure Veg',
    description: 'Thoughtfully crafted vegetarian bowls cooked in a dedicated pure-veg home kitchen.',
  },
  {
    number: '02',
    title: 'Protein Rich',
    description: 'Built around paneer, chana, sprouts, quinoa, oats, and seeds to keep you fueled all day.',
  },
  {
    number: '03',
    title: 'Zero Maida',
    description: 'No refined flour, no heavy fillers, and no shortcuts — just whole, honest ingredients.',
  },
  {
    number: '04',
    title: 'Homemade with Love',
    description: 'Prepared fresh each morning in small batches across Pune with balanced house dressings.',
  },
];

export const TRUST_GALLERY = [
  {
    title: 'Fresh Morning Prep',
    subtitle: 'Cut, seared, and assembled fresh after 5:30 AM for the morning batch.',
    image: '/bowls/ingredients-flatlay.jpg',
    badge: 'Zero Preservatives',
  },
  {
    title: 'Food-Grade Kraft Packaging',
    subtitle: 'Sturdy matte kraft bowls with clean snap-fit lids built for mess-free transit.',
    image: '/bowls/monday-chana-paneer.jpg',
    badge: 'Eco-Conscious',
  },
  {
    title: 'Portion-Checked Daily',
    subtitle: 'Balanced homemade grains, protein, and crunch weighed consistently every day.',
    image: '/bowls/thursday-quinoa-veggie.jpg',
    badge: '100% Pure Veg',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQS: FaqItem[] = [
  {
    question: 'Kya kisi din meal skip ya pause kar sakte hain?',
    answer:
      'Haan bilkul! Bas previous night 9:00 PM se pehle WhatsApp pe message kar do — hum aapka bowl pause karke next available day pe carry forward kar denge.',
  },
  {
    question: 'Dressing alag milti hai ya mix karke?',
    answer:
      'House dressings alag chhote container mein packed milti hain taaki paneer, veggies aur fruits crunchy aur fresh rahein jab tak aap khane ke liye ready na hon.',
  },
  {
    question: 'Payment kaise hogi — UPI / GPay chalega?',
    answer:
      'Haan, 100% easy digital payment via UPI, Google Pay, PhonePe, ya Paytm. WhatsApp pe order confirm hote hi direct payment details bhej di jaati hain.',
  },
  {
    question: 'Delivery timing aur order cutoff kya hai?',
    answer:
      'Morning batch delivery Mon–Sat 7:30 AM – 9:30 AM ke beech hoti hai. Next morning delivery ke liye raat 9:00 PM se pehle order place karein.',
  },
  {
    question: 'Kya bulk office, gym ya team orders milte hain?',
    answer:
      'Bilkul! Hum Pune offices, gyms, aur fitness groups ke liye custom morning/lunch batches prep karte hain. WhatsApp pe quantity aur area bhej do, custom quote mil jayega.',
  },
];

export const PUNE_LOCALITIES = [
  'Koregaon Park',
  'Baner',
  'Viman Nagar',
  'Kothrud',
  'Wakad',
  'Hinjewadi',
] as const;

export type PuneLocality = (typeof PUNE_LOCALITIES)[number];

/**
 * Configure your real WhatsApp business number in international format (no '+' or spaces).
 * Example for India: '919876543210'
 */
export const WHATSAPP_NUMBER = '919800000000';

export function buildQuickWhatsAppUrl(text?: string): string {
  const defaultMsg =
    'Hi FitBox Pune! I want to book my trial healthy meal bowl. Please share today’s slot availability.';
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text || defaultMsg)}`;
}

export function buildWhatsAppOrderUrl(params: {
  name: string;
  locality: string;
  bowlName: string;
  slot: string;
  planType?: 'Single Trial Bowl' | 'Weekly Subscription (Mon–Sat)';
  note?: string;
}): string {
  const plan = params.planType || 'Single Trial Bowl';
  const lines = [
    'Hi FitBox Pune! I would like to place an order.',
    '',
    `Plan: ${plan}`,
    `Name: ${params.name.trim() || 'FitBox Guest'}`,
    `Preferred Bowl: ${params.bowlName}`,
    `Locality: ${params.locality}, Pune`,
    `Delivery Slot: ${params.slot}`,
  ];
  if (params.note && params.note.trim()) {
    lines.push(`Note: ${params.note.trim()}`);
  }
  const message = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}
