import type {
  MenuCategory,
  MenuItem,
  PrivateDiningSpace,
  RestaurantProfile,
} from '@/src/types/restaurant';

export const RESTAURANT_PROFILE: RestaurantProfile = {
  name: 'Ocean Dynasty Bali',
  tagline: 'Live ocean-to-table seafood and Cantonese culinary craft in the heart of Kuta.',
  address: 'Jl. Raya Kuta No. 23F, Kuta, Bali 80361, Indonesia',
  district: 'Kuta, Bali',
  hours: 'Open Daily · 10:00 AM – 10:00 PM',
  phone: '+62 811-1920-9007',
  email: 'oceandynastybali@gmail.com',
  conceptNotice:
    'Unofficial redesign concept built as a visual and interactive showcase. Menu pricing follows daily market weights where indicated, and reservation submissions remain local to your browser.',
  heroImage: '/src/assets/images/hero_dining_room_1798202498782.jpg',
  privateDiningImage: '/src/assets/images/private_dining_collection_1798206977090.jpg',
};

export const EDITORIAL_IMAGES = {
  philosophyCraft: '/src/assets/images/philosophy_tea_craft_1798208218142.jpg',
  closingBanner: '/src/assets/images/closing_evening_table_1798208217798.jpg',
};

export const MENU_CATEGORIES: { id: MenuCategory; label: string }[] = [
  { id: 'all', label: 'All Signatures' },
  { id: 'live-seafood', label: 'Live Seafood' },
  { id: 'roast-classics', label: 'Roast & Classics' },
  { id: 'appetizers-soups', label: 'Starters & Soups' },
];

export const SIGNATURE_MENU: MenuItem[] = [
  {
    id: 'butter-pearl-lobster',
    index: '01',
    name: 'Caramelized Butter Pearl Lobster',
    category: 'live-seafood',
    categoryLabel: 'Live Seafood',
    description:
      'Selected live from our entrance tanks and wok-glazed in rich caramelized butter with aromatic golden garlic crumbs and crisp curry leaf notes.',
    preparationNote: 'Hong Kong wok finish · served warm',
    pricingNote: 'Market price · per 100g',
    image: '/src/assets/images/dish_butter_lobster_1798202498788.jpg',
    imageAlt:
      'Caramelized butter pearl lobster plated on matte black lacquerware with an antique brass rim, golden garlic crumbs, and scallion curls.',
    customizableDishId: 'lobster',
  },
  {
    id: 'steamed-tiger-grouper',
    index: '02',
    name: 'Steamed Tiger Grouper (Hong Kong Style)',
    category: 'live-seafood',
    categoryLabel: 'Live Seafood',
    description:
      'Whole live tiger grouper steamed to pearlescent tenderness, finished tableside with warm supreme soy broth, julienned fresh ginger, and blistered scallions.',
    preparationNote: 'Classic Cantonese steam · light soy emulsion',
    pricingNote: 'Market price · per 100g',
    image: '/src/assets/images/dish_tiger_grouper_1798202499879.jpg',
    imageAlt:
      'Whole Hong Kong style steamed tiger grouper on a slate celadon platter in clear amber soy broth with shredded ginger and scallions.',
    customizableDishId: 'grouper',
  },
  {
    id: 'singapore-chili-crab',
    index: '03',
    name: 'Singapore Chili Papuan Crab',
    category: 'live-seafood',
    categoryLabel: 'Live Seafood',
    description:
      'Wild Papuan mud crab gently simmered in a velvety vermilion glaze balancing slow-cooked chilies, ripe tomato, fermented bean depth, and silky egg ribbons.',
    preparationNote: 'Rich Southeast Asian spice · family-style vessel',
    pricingNote: 'Market price · per 100g',
    image: '/src/assets/images/dish_chili_crab_1798202500432.jpg',
    imageAlt:
      'Singapore chili Papuan crab glistening in a deep vermilion-amber spiced sauce inside a handcrafted dark stoneware bowl.',
    customizableDishId: 'crab',
  },
  {
    id: 'peking-duck',
    index: '04',
    name: 'Traditional Roasted Peking Duck',
    category: 'roast-classics',
    categoryLabel: 'Roast & Classics',
    description:
      'Air-dried and lacquer-roasted until the mahogany skin shatters cleanly, traditionally carved for the table with delicate wraps, cucumber, and scallion.',
    preparationNote: 'Signature roast · carved for sharing',
    pricingNote: 'Whole or half table service',
  },
  {
    id: 'suan-cai-yu',
    index: '05',
    name: 'Suan Cai Yu Fish Soup',
    category: 'appetizers-soups',
    categoryLabel: 'Starters & Soups',
    description:
      'Sichuan-style sour pickled mustard green broth infused with gentle warmth, cradling silken poached fish fillets and fragrant aromatic oil.',
    preparationNote: 'Tangy aromatic broth · shared tureen',
    pricingNote: 'Prepared to order',
  },
  {
    id: 'marinated-jellyfish',
    index: '06',
    name: 'Marinated Jellyfish & Century Eggs',
    category: 'appetizers-soups',
    categoryLabel: 'Starters & Soups',
    description:
      'A classic banquet prelude pairing cool, crisp sesame-dressed jellyfish ribbons with silky amber-yolk century egg wedges and pickled ginger.',
    preparationNote: 'Chilled first course · banquet classic',
    pricingNote: 'Starter selection',
  },
  {
    id: 'crispy-crabmeat-rolls',
    index: '07',
    name: 'Crispy Crabmeat Rolls',
    category: 'appetizers-soups',
    categoryLabel: 'Starters & Soups',
    description:
      'Delicate hand-rolled parcels filled with sweet crabmeat and aromatics, fried to a weightless golden lace crust for sharing over first pours of tea.',
    preparationNote: 'Crisp small plate · served hot',
    pricingNote: 'Starter selection',
  },
  {
    id: 'prawn-fruit-salad',
    index: '08',
    name: 'Mixed Fruits with Prawn Salad',
    category: 'appetizers-soups',
    categoryLabel: 'Starters & Soups',
    description:
      'Plump poached tiger prawns dressed lightly alongside chilled seasonal tropical fruit—a bright Cantonese banquet favorite tailored to Bali evenings.',
    preparationNote: 'Chilled starter · tropical pairing',
    pricingNote: 'Starter selection',
  },
];

export const CULINARY_PILLARS: { index: string; title: string; detail: string }[] = [
  {
    index: '01',
    title: 'Live Tank Selection',
    detail:
      'Guests begin at the entrance display tanks, selecting live lobster, Papuan crab, tiger prawns, grouper, and shellfish prepared fresh to order per 100g.',
  },
  {
    index: '02',
    title: 'Cantonese Technique',
    detail:
      'Master chefs pair restrained Hong Kong steaming, wok-hei precision, and XO sauce stir-fries with vibrant Southeast Asian aromatics.',
  },
  {
    index: '03',
    title: 'TWG Tea & Cocktail Bar',
    detail:
      'Pair delicate steamed seafood and rich chili glazes with a curated collection of TWG fine teas or house-crafted evening cocktails.',
  },
];

export const DINING_SPACES: PrivateDiningSpace[] = [
  {
    id: 'main-dining',
    label: 'Main Dining Room',
    capacity: '2–12 Guests',
    setting: 'Grand round stone tables with recessed lazy Susans',
    summary:
      'Designed around warm dark lacquer paneling and amber lantern light for relaxed lunches, family dinners, and celebratory evenings.',
  },
  {
    id: 'private-dining',
    label: 'Private Dining Suites',
    capacity: '8–24 Guests',
    setting: 'Enclosed walnut-screened rooms with semi-outdoor terraces',
    summary:
      'Quiet acoustic privacy and dedicated banquet service tailored for executive dinners, anniversaries, and multi-generational reunions.',
  },
  {
    id: 'sangjit',
    label: 'Sangjit & Ceremonies',
    capacity: 'Custom Layout',
    setting: 'Full banquet arrangement and curated family menus',
    summary:
      'Dedicated space for traditional Sangjit ceremonies, engagement gatherings, and milestone celebrations coordinated with the dining team.',
  },
];

export const TIME_SLOTS: string[] = [
  '11:30 AM',
  '12:30 PM',
  '01:30 PM',
  '05:30 PM',
  '06:30 PM',
  '07:30 PM',
  '08:30 PM',
];
