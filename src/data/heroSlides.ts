export type KenBurnsVariant = 'hero-kb-a' | 'hero-kb-b' | 'hero-kb-c' | 'hero-kb-d';

export interface HeroSlide {
  id: string;
  index: string;
  eyebrow: string;
  headline: string;
  description: string;
  primaryCtaLabel: string;
  secondaryCtaLabel: string;
  secondaryCtaHref: string;
  image: string;
  imageAlt: string;
  objectPositionClass: string;
  kenBurnsVariant: KenBurnsVariant;
  storyLabel: string;
}

export const HERO_SLIDE_DURATION_MS = 7000;

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'signature-lobster',
    index: '01',
    storyLabel: 'Signature Seafood',
    eyebrow: 'Kuta, Bali · Live Tank Selection',
    headline: 'Caramelized Butter Pearl Lobster, Wok-Glazed to Order',
    description:
      'Chosen live from our entrance tanks and finished in golden garlic crumbs, fragrant curry leaf, and aged brass warmth.',
    primaryCtaLabel: 'Reserve Table',
    secondaryCtaLabel: 'Explore Food Studio',
    secondaryCtaHref: '#atelier',
    image: '/src/assets/images/hero_slide_lobster_1798206637555.jpg',
    imageAlt:
      'Whole-split caramelized butter pearl lobster plated on matte charcoal lacquerware with an antique brass rim, golden garlic crumbs, curry leaves, and curled scallions over dark jade basalt.',
    objectPositionClass: 'object-[64%_54%] md:object-[62%_56%]',
    kenBurnsVariant: 'hero-kb-a',
  },
  {
    id: 'dining-atmosphere',
    index: '02',
    storyLabel: 'Dining Room',
    eyebrow: 'Evening Service · Warm Lacquer & Brass',
    headline: 'Ocean to Table, Shaped in Quiet Grandeur',
    description:
      'Fluted walnut screens, glowing pendant lanterns, and circular stone banquet tables overlooking Kuta’s twilight gardens.',
    primaryCtaLabel: 'Reserve Table',
    secondaryCtaLabel: 'House Philosophy',
    secondaryCtaHref: '#philosophy',
    image: '/src/assets/images/hero_dining_room_1798202498782.jpg',
    imageAlt:
      'Ocean Dynasty Bali main dining room at dusk featuring fluted dark walnut walls, glowing antique brass pendant lanterns, and grand round stone banquet tables.',
    objectPositionClass: 'object-center',
    kenBurnsVariant: 'hero-kb-b',
  },
  {
    id: 'cantonese-presentation',
    index: '03',
    storyLabel: 'Cantonese Feast',
    eyebrow: 'Shared Banquet · Hong Kong Technique',
    headline: 'Steamed Tiger Grouper & Wild Papuan Chili Crab',
    description:
      'Whole live grouper in delicate amber soy broth alongside rich vermilion crab, balanced for unhurried table conversation.',
    primaryCtaLabel: 'Reserve Table',
    secondaryCtaLabel: 'View Signatures',
    secondaryCtaHref: '#signatures',
    image: '/src/assets/images/hero_slide_cantonese_feast_1798206639269.jpg',
    imageAlt:
      'Elevated Cantonese seafood banquet on dark jade basalt showcasing whole steamed tiger grouper in amber soy broth, vermilion chili crab in dark stoneware, brass chopsticks, and a cast-iron teapot.',
    objectPositionClass: 'object-[56%_58%] md:object-[58%_54%]',
    kenBurnsVariant: 'hero-kb-c',
  },
  {
    id: 'chef-craft',
    index: '04',
    storyLabel: 'Culinary Craft',
    eyebrow: 'From the Pass · Precision Over Steam',
    headline: 'Every Course Finished by Hand at the Moment of Serving',
    description:
      'Classic Hong Kong timing meets Balinese warmth, from razor-fine ginger julienne to tableside soy emulsions.',
    primaryCtaLabel: 'Reserve Table',
    secondaryCtaLabel: 'Explore Food Studio',
    secondaryCtaHref: '#atelier',
    image: '/src/assets/images/hero_slide_chef_craft_1798206638421.jpg',
    imageAlt:
      'Cantonese master chef in a tailored dark jacket delicately placing julienned ginger and scallions onto steamed whole fish with brass tweezers amid soft rising steam.',
    objectPositionClass: 'object-[72%_22%] md:object-[68%_24%]',
    kenBurnsVariant: 'hero-kb-d',
  },
  {
    id: 'private-dining',
    index: '05',
    storyLabel: 'Private Suites',
    eyebrow: '8–24 Guests · Sangjit & Celebrations',
    headline: 'Enclosed Private Suites for Milestone Gatherings',
    description:
      'Rosewood privacy screens, circular dark marble tables, and garden terrace access curated for family reunions and ceremonies.',
    primaryCtaLabel: 'Inquire for Suite',
    secondaryCtaLabel: 'Private Dining',
    secondaryCtaHref: '#private-dining',
    image: '/src/assets/images/private_dining_sanctuary_1798202499246.jpg',
    imageAlt:
      'Private dining sanctuary with a grand circular dark marble table, antique brass ring chandelier, louvered rosewood screens, and open sliding doors leading to an illuminated tropical courtyard.',
    objectPositionClass: 'object-[58%_52%] md:object-[54%_52%]',
    kenBurnsVariant: 'hero-kb-a',
  },
];
