export type CocomoSkuId =
  | 'triple-chocolate'
  | 'double-chocolate'
  | 'nutty-choc'
  | 'milk'
  | 'strawberry'
  | 'orange';

export interface NutritionRow {
  readonly label: string;
  readonly per100g: string;
  readonly dailyValue?: string;
}

export interface StoryBeat {
  readonly step: string;
  readonly eyecatch: string;
  readonly headline: string;
  readonly body: string;
  readonly badge: string;
}

export interface CocomoVariant {
  readonly id: CocomoSkuId;
  readonly name: string;
  readonly fullName: string;
  readonly tagline: string;
  readonly packFormat: string;
  readonly verifiedWeight: string | null;
  readonly verifiedPricePkr: number | null;
  readonly retailBadge: string;
  readonly frontImage: string;
  readonly backImage: string | null;
  readonly hasAuthenticBack: boolean;
  readonly aspectRatio: number;
  readonly foilColor: string;
  readonly bgColor: string;
  readonly bgDeep: string;
  readonly textColor: string;
  readonly mutedTextColor: string;
  readonly accentColor: string;
  readonly accentTextColor: string;
  readonly cardSurface: string;
  readonly glowColor: string;
  readonly pillBg: string;
  readonly isLightBackdrop: boolean;
  readonly fillingNote: string;
  readonly shellNote: string;
  readonly ingredients: string | null;
  readonly allergens: string | null;
  readonly nutritionPer100g: readonly NutritionRow[] | null;
  readonly verifiedHighlights: readonly string[];
  readonly sourceName: string;
  readonly sourceUrl: string;
  readonly sourceDate: string;
  readonly licensingNote: string;
  readonly storyBeats: readonly StoryBeat[];
}

export const COCOMO_VARIANTS: readonly CocomoVariant[] = [
  {
    id: 'triple-chocolate',
    name: 'Triple Chocolate',
    fullName: 'Bisconni Cocomo Triple Chocolate Cream Biscuit',
    tagline: '20 Years of Friendship — #MujheBhiDo Moments',
    packFormat: 'Stand-Up Resealable Zip Pouch',
    verifiedWeight: '39.6g',
    verifiedPricePkr: 50,
    retailBadge: '39.6g Pouch · Rs. 50 (Verified)',
    frontImage: '/assets/packs/triple-chocolate-front.webp',
    backImage: '/assets/packs/triple-chocolate-back.webp',
    hasAuthenticBack: true,
    aspectRatio: 612 / 916,
    foilColor: '#3B2118',
    bgColor: '#F2DFC6',
    bgDeep: '#E3C39E',
    textColor: '#24120B',
    mutedTextColor: '#5B392A',
    accentColor: '#C81922',
    accentTextColor: '#FFFFFF',
    cardSurface: '#FFF8F0',
    glowColor: '#F7C927',
    pillBg: 'rgba(36, 18, 11, 0.08)',
    isLightBackdrop: true,
    fillingNote: 'Triple chocolate cream center',
    shellNote: 'Golden-baked crisp Cocomo shell',
    ingredients:
      'Wheat Flour, Sugar, Vegetable Oil (Palm Oil), Whey Powder, Cocoa Powder, Skimmed Milk Powder, Ammonium Bicarbonate (E-503), Sodium Bicarbonate (E-500), Emulsifier Soy Lecithin (E-322), Invert Syrup, Salt, Artificial Food Flavoring (Milk), Tartaric Acid (E-334), Sodium Acid Pyrophosphate (E-450), Baking Powder, Maltodextrin (E-1400), Vanillin, Sodium Metabisulphite (E-223), Permitted Food Color Caramel (E-150).',
    allergens: 'Contains Wheat (Gluten), Milk (Whey/Skimmed Milk), and Soy Lecithin.',
    nutritionPer100g: [
      { label: 'Energy', per100g: '509.2 Kcal' },
      { label: 'Protein', per100g: '6.3 g', dailyValue: '12.60%' },
      { label: 'Total Fat', per100g: '24.0 g', dailyValue: '36.92%' },
      { label: 'Total Carbohydrates', per100g: '67.0 g', dailyValue: '22.33%' },
      { label: 'Sugars', per100g: '33.8 g' },
      { label: 'Sodium', per100g: '213 mg', dailyValue: '8.88%' },
      { label: 'Fibre', per100g: '1.8 g', dailyValue: '7.20%' },
    ],
    verifiedHighlights: [
      'Resealable zip pouch keeps biscuits crisp',
      '509.2 Kcal per 100g verified on pack',
      'Made in Karachi by Ismail Industries Ltd.',
    ],
    sourceName: 'Naheed.pk Product Photography & Pack Label',
    sourceUrl: 'https://www.naheed.pk/bisconni-cocomo-triple-chocolate-cream-biscuit-39-6g',
    sourceDate: '2026-12-02',
    licensingNote:
      'Authentic pack photograph sourced for non-commercial DigiFormation portfolio showcase. Trademarks belong to Ismail Industries Limited.',
    storyBeats: [
      {
        step: '01',
        eyecatch: 'The Iconic Shell',
        headline: 'A LITTLE BITE. A BIG MOMENT.',
        body: 'Crisp, golden-baked biscuit spheres stamped with cheerful characters—engineered to snap cleanly right before the chocolate cream meets your palate.',
        badge: 'Baked Wheat Shell',
      },
      {
        step: '02',
        eyecatch: 'Authentic Back Label',
        headline: '20 YEARS OF FRIENDSHIP.',
        body: 'Flip the real 39.6g zip pouch to inspect Bisconni’s tribute to childhood memories—from sharing Cocomo in the park to sneaking bites between classes.',
        badge: '#MujheBhiDo',
      },
      {
        step: '03',
        eyecatch: 'Verified Craft',
        headline: 'INSIDE THE BITE.',
        body: 'Formulated with wheat flour, real cocoa powder, skimmed milk powder, and whey inside Ismail Industries Limited’s Karachi bakery.',
        badge: '509.2 Kcal / 100g',
      },
      {
        step: '04',
        eyecatch: 'Ready to Share',
        headline: 'RESEALABLE. UNMISTAKABLE.',
        body: 'Designed with a top ziplock seal to lock in crunch—turning a quick tea-break snack into an instant celebration pouch.',
        badge: '39.6g Zip Pouch',
      },
    ],
  },
  {
    id: 'double-chocolate',
    name: 'Double Chocolate',
    fullName: 'Bisconni Cocomo Double Chocolate',
    tagline: 'Uncommonly Made, Uncommonly Good',
    packFormat: 'Classic Foil Pillow Pack',
    verifiedWeight: null,
    verifiedPricePkr: null,
    retailBadge: 'Official Classic Pack · Demo',
    frontImage: '/assets/packs/double-chocolate-front.webp',
    backImage: null,
    hasAuthenticBack: false,
    aspectRatio: 737 / 967,
    foilColor: '#B51015',
    bgColor: '#2A110B',
    bgDeep: '#160704',
    textColor: '#FFF8EE',
    mutedTextColor: '#E8CFC0',
    accentColor: '#FF4B4F',
    accentTextColor: '#FFFFFF',
    cardSurface: '#FFF6EE',
    glowColor: '#FF4B4F',
    pillBg: 'rgba(255, 248, 238, 0.12)',
    isLightBackdrop: false,
    fillingNote: 'Rich double chocolate cream swirl',
    shellNote: 'Signature Sun, Lion & Fish stamped biscuits',
    ingredients: null,
    allergens: 'Refer to physical pack label for exact batch ingredients & allergens.',
    nutritionPer100g: null,
    verifiedHighlights: [
      'Flagship red wrapper featured on bisconni.com',
      'Filled segment pioneer across Pakistan',
      'Official Rs. 5, Rs. 10 & Rs. 50 retail heritage',
    ],
    sourceName: 'Bisconni Official Website (Ismail Industries Ltd.)',
    sourceUrl: 'https://www.bisconni.com/our-brands/',
    sourceDate: '2026-12-02',
    licensingNote:
      'Official Bisconni wrapper PNG referenced for non-commercial DigiFormation showcase. Front-only official asset; reverse uses neutral crimson foil.',
    storyBeats: [
      {
        step: '01',
        eyecatch: 'The Flagship Crimson Pack',
        headline: 'THE ORIGINAL COCOMO ICON.',
        body: 'Recognizable from across any Pakistani tuck shop or supermarket aisle—bright Bisconni red wrapping three stamped biscuit icons bursting with cocoa cream.',
        badge: 'Signature Classic',
      },
      {
        step: '02',
        eyecatch: '360° Foil Silhouette',
        headline: 'FILLED SEGMENT PIONEER.',
        body: 'Turn the crimped metallic pillow pouch cleanly in space—no fabricated back labels, just pure glossed foil curvature and crisp front artwork.',
        badge: 'Clean Foil Reverse',
      },
      {
        step: '03',
        eyecatch: 'Burst of Chocolate',
        headline: 'DOUBLE CHOCOLATE MAZA.',
        body: 'Bisconni pairs a delicate crunchy baked outer sphere with a smooth, molten-style cocoa cream center that never gets soggy inside the seal.',
        badge: 'Cocoa Cream Core',
      },
      {
        step: '04',
        eyecatch: 'Lunchbox Legend',
        headline: 'COCOMO MUJHE BHI DO.',
        body: 'One pocket pack, endless nostalgia. Ready to launch through our biscuit particle burst straight onto the showcase shelf below.',
        badge: 'Bisconni Heritage',
      },
    ],
  },
  {
    id: 'nutty-choc',
    name: 'Nutty Choc',
    fullName: 'Bisconni Cocomo Nutty Choc',
    tagline: 'Hazelnut Cream Filled Biscuit in Chocolate Flavoured Shell',
    packFormat: 'Single-Serve Foil Pillow Pack',
    verifiedWeight: '15.4g',
    verifiedPricePkr: 20,
    retailBadge: '15.4g Pack · Rs. 20 (Verified)',
    frontImage: '/assets/packs/nutty-choc-front.webp',
    backImage: '/assets/packs/nutty-choc-back.webp',
    hasAuthenticBack: true,
    aspectRatio: 795 / 894,
    foilColor: '#4A1511',
    bgColor: '#EAD0A8',
    bgDeep: '#D6B07A',
    textColor: '#24110B',
    mutedTextColor: '#5D3627',
    accentColor: '#7C1D16',
    accentTextColor: '#FFFFFF',
    cardSurface: '#FFF8F1',
    glowColor: '#D69F4C',
    pillBg: 'rgba(36, 17, 11, 0.08)',
    isLightBackdrop: true,
    fillingNote: 'Smooth hazelnut paste cream center',
    shellNote: 'Deep cocoa chocolate-flavoured biscuit shell',
    ingredients:
      'Wheat Flour, Sugar, Vegetable Oil (Palm Oil), Whey Powder, Hazelnut Paste, Cocoa Powder, Raising Agents (Ammonium Bicarbonate E-503, Sodium Bicarbonate E-500), Invert Syrup, Artificial Food Flavoring (Chocolate, Hazelnut), Emulsifier Soya Lecithin (E-322), Permitted Food Color Caramel (E-150), Salt, Leavening Agents (Baking Powder, Sodium Acid Pyrophosphate E-450), Acidity Regulator (Tartaric Acid E-334), Flour Treatment Agent (Sodium Metabisulphite E-223), Maltodextrin (E-1400), Vanillin.',
    allergens: 'Allergen Warning: Wheat Gluten, Milk, Hazelnut & Soy.',
    nutritionPer100g: [
      { label: 'Energy', per100g: '508.93 Kcal' },
      { label: 'Protein', per100g: '5.50 g', dailyValue: '11%' },
      { label: 'Total Fat', per100g: '24.37 g', dailyValue: '31.24%' },
      { label: 'Saturated Fat', per100g: '11.33 g', dailyValue: '56.65%' },
      { label: 'Carbohydrates', per100g: '66.90 g', dailyValue: '24.32%' },
      { label: 'Sugars', per100g: '38.23 g' },
      { label: 'Sodium', per100g: '147.70 mg', dailyValue: '6.42%' },
      { label: 'Dietary Fibre', per100g: '2.02 g', dailyValue: '7.21%' },
    ],
    verifiedHighlights: [
      'Real hazelnut paste paired with cocoa shell',
      'Compact 15.4g snack pack (Rs. 20 verified)',
      'Clear bilingual English & Urdu ingredient panel',
    ],
    sourceName: 'Naheed.pk Product Photography & Pack Label',
    sourceUrl: 'https://www.naheed.pk/bisconi-cocomo-nutty-choc-15-4gm',
    sourceDate: '2026-12-02',
    licensingNote:
      'Authentic pack front & back photographs sourced for non-commercial DigiFormation showcase. Trademarks belong to Ismail Industries Limited.',
    storyBeats: [
      {
        step: '01',
        eyecatch: 'Inside-Out Twist',
        headline: 'COCOA SHELL. HAZELNUT CORE.',
        body: 'Unlike the golden original shell, Nutty Choc bakes real cocoa straight into the outer crunch—crowned with a rich hazelnut cream swirl.',
        badge: 'Cocoa Shell',
      },
      {
        step: '02',
        eyecatch: 'Authentic Back Label',
        headline: 'TRANSPARENT DOWN TO THE GRAM.',
        body: 'Inspect the photographed reverse: bilingual English & Urdu ingredient list, Pakistan Standards mark P.S. 383-2014(R), and hazelnut allergen notice.',
        badge: '508.93 Kcal / 100g',
      },
      {
        step: '03',
        eyecatch: 'Tea-Time Companion',
        headline: 'CRAFTED WITH HAZELNUT PASTE.',
        body: 'Balanced with whey powder, cocoa powder, and roasted hazelnut notes in an effortless 15.4g single-serve sachet.',
        badge: '15.4g Portion',
      },
      {
        step: '04',
        eyecatch: 'Pocket-Sized Crunch',
        headline: 'READY FOR THE BURST.',
        body: 'Compact, richly aromatic, and built to glide smoothly from story spotlight into your three-pack selection.',
        badge: 'Rs. 20 Verified',
      },
    ],
  },
  {
    id: 'milk',
    name: 'Milk',
    fullName: 'Bisconni Cocomo Milk',
    tagline: 'Creamy Milk Burst in a Crisp Biscuit Shell',
    packFormat: 'Classic Foil Pillow Pack',
    verifiedWeight: null,
    verifiedPricePkr: null,
    retailBadge: 'Official Classic Pack · Demo',
    frontImage: '/assets/packs/milk-front.webp',
    backImage: null,
    hasAuthenticBack: false,
    aspectRatio: 737 / 966,
    foilColor: '#0082BA',
    bgColor: '#0C2D4A',
    bgDeep: '#06192B',
    textColor: '#F3FAFF',
    mutedTextColor: '#B8DCF5',
    accentColor: '#00A8EF',
    accentTextColor: '#FFFFFF',
    cardSurface: '#F3FAFF',
    glowColor: '#3CC6FF',
    pillBg: 'rgba(243, 250, 255, 0.12)',
    isLightBackdrop: false,
    fillingNote: 'Velvety sweet milk cream filling',
    shellNote: 'Golden-baked Cocomo shell with mascot stamps',
    ingredients: null,
    allergens: 'Refer to physical pack label for exact batch ingredients & allergens.',
    nutritionPer100g: null,
    verifiedHighlights: [
      'Official Milk variant featured on bisconni.com',
      'Distinct sky-blue foil wrapper',
      'Silky dairy-style cream filling',
    ],
    sourceName: 'Bisconni Official Website (Ismail Industries Ltd.)',
    sourceUrl: 'https://www.bisconni.com/our-brands/',
    sourceDate: '2026-12-02',
    licensingNote:
      'Official Bisconni wrapper PNG referenced for non-commercial DigiFormation showcase. Front-only official asset; reverse uses neutral sky-blue foil.',
    storyBeats: [
      {
        step: '01',
        eyecatch: 'Sky-Blue Signature',
        headline: 'SMOOTH MILK CREAM BURST.',
        body: 'For fans of pure creamy sweetness—Cocomo Milk wraps a velvety white milk cream splash inside the unmistakable crunchy shell.',
        badge: 'Dairy Cream Note',
      },
      {
        step: '02',
        eyecatch: '360° Foil Silhouette',
        headline: 'LIGHTER. CREAMIER. PLAYFUL.',
        body: 'Catch the subtle gloss across the sky-blue pillow pack as it sweeps through 3D space with an uncluttered metallic foil reverse.',
        badge: 'Clean Foil Reverse',
      },
      {
        step: '03',
        eyecatch: 'Golden Crunch Contrast',
        headline: 'CRISP SHELL MEETS VELVET.',
        body: 'Every bite balances toasted biscuit warmth against sweet milky smoothness—stamped with Cocomo’s classic Sun, Lion, and Fish artwork.',
        badge: 'Official Variant',
      },
      {
        step: '04',
        eyecatch: 'School-Bag Staple',
        headline: 'BUILT FOR EVERY MOOD.',
        body: 'Pair Milk alongside Triple Chocolate or Strawberry in the custom 3-pack builder right below the showcase.',
        badge: 'Bisconni Classic',
      },
    ],
  },
  {
    id: 'strawberry',
    name: 'Strawberry',
    fullName: 'Bisconni Cocomo Strawberry',
    tagline: 'Playful Berry Cream Burst in Every Bite',
    packFormat: 'Classic Foil Pillow Pack',
    verifiedWeight: null,
    verifiedPricePkr: null,
    retailBadge: 'Official Classic Pack · Demo',
    frontImage: '/assets/packs/strawberry-front.webp',
    backImage: null,
    hasAuthenticBack: false,
    aspectRatio: 738 / 968,
    foilColor: '#B30065',
    bgColor: '#FCE0EE',
    bgDeep: '#F5C1DA',
    textColor: '#3A0823',
    mutedTextColor: '#78224E',
    accentColor: '#D6007B',
    accentTextColor: '#FFFFFF',
    cardSurface: '#FFF5FA',
    glowColor: '#FF47A6',
    pillBg: 'rgba(58, 8, 35, 0.08)',
    isLightBackdrop: true,
    fillingNote: 'Sweet pink strawberry-flavoured cream',
    shellNote: 'Crisp golden biscuit dome',
    ingredients: null,
    allergens: 'Refer to physical pack label for exact batch ingredients & allergens.',
    nutritionPer100g: null,
    verifiedHighlights: [
      'Official Strawberry variant featured on bisconni.com',
      'Bold berry-magenta wrapper with New Flavor ribbon',
      'Fruity twist on the classic Cocomo shell',
    ],
    sourceName: 'Bisconni Official Website (Ismail Industries Ltd.)',
    sourceUrl: 'https://www.bisconni.com/our-brands/',
    sourceDate: '2026-12-02',
    licensingNote:
      'Official Bisconni wrapper PNG referenced for non-commercial DigiFormation showcase. Front-only official asset; reverse uses neutral magenta foil.',
    storyBeats: [
      {
        step: '01',
        eyecatch: 'Berry Pop Edition',
        headline: 'SWEET STRAWBERRY SPLASH.',
        body: 'Wrapped in vibrant berry magenta, Cocomo Strawberry pairs the golden toasted biscuit dome with a lively pink strawberry cream center.',
        badge: 'Berry Cream',
      },
      {
        step: '02',
        eyecatch: '360° Foil Silhouette',
        headline: 'UNAPOLOGETICALLY BRIGHT.',
        body: 'The puffed pillow-pack catches crisp highlights across its crimped top and bottom seals, turning smoothly with zero invented label text.',
        badge: 'Clean Foil Reverse',
      },
      {
        step: '03',
        eyecatch: 'Fruity & Crisp',
        headline: 'FRUITY SWEETNESS. GOLDEN SNAP.',
        body: 'A playful departure from cocoa—crafted by Bisconni to bring bright berry aroma into Pakistan’s favorite bite-sized biscuit.',
        badge: 'Official Variant',
      },
      {
        step: '04',
        eyecatch: 'Mix & Match Ready',
        headline: 'COLOR YOUR THREE-PACK.',
        body: 'Watch the strawberry pack soar through the biscuit particle cloud and land directly onto its showcase card below.',
        badge: 'Bisconni Classic',
      },
    ],
  },
  {
    id: 'orange',
    name: 'Orange',
    fullName: 'Bisconni Cocomo Orange',
    tagline: 'Zesty Orange Cream Burst Inside a Crunchy Shell',
    packFormat: 'Classic Foil Pillow Pack',
    verifiedWeight: null,
    verifiedPricePkr: null,
    retailBadge: 'Official Classic Pack · Demo',
    frontImage: '/assets/packs/orange-front.webp',
    backImage: null,
    hasAuthenticBack: false,
    aspectRatio: 737 / 968,
    foilColor: '#C54007',
    bgColor: '#2A150B',
    bgDeep: '#180B04',
    textColor: '#FFF7ED',
    mutedTextColor: '#F1CBB0',
    accentColor: '#F35C18',
    accentTextColor: '#FFFFFF',
    cardSurface: '#FFF7F0',
    glowColor: '#FF7A33',
    pillBg: 'rgba(255, 247, 237, 0.12)',
    isLightBackdrop: false,
    fillingNote: 'Tangy-sweet orange cream filling',
    shellNote: 'Toasted golden biscuit shell',
    ingredients: null,
    allergens: 'Refer to physical pack label for exact batch ingredients & allergens.',
    nutritionPer100g: null,
    verifiedHighlights: [
      'Official Orange variant featured on bisconni.com',
      'Vibrant tangerine wrapper',
      'Unique citrus-cream biscuit profile',
    ],
    sourceName: 'Bisconni Official Website (Ismail Industries Ltd.)',
    sourceUrl: 'https://www.bisconni.com/our-brands/',
    sourceDate: '2026-12-02',
    licensingNote:
      'Official Bisconni wrapper PNG referenced for non-commercial DigiFormation showcase. Front-only official asset; reverse uses neutral orange foil.',
    storyBeats: [
      {
        step: '01',
        eyecatch: 'Citrus Cream Twist',
        headline: 'ZESTY ORANGE BURST.',
        body: 'Bright tangerine packaging signals a playful citrus-sweet cream filling tucked inside Bisconni’s signature patterned biscuit shell.',
        badge: 'Citrus Cream',
      },
      {
        step: '02',
        eyecatch: '360° Foil Silhouette',
        headline: 'BOLD FROM EVERY ANGLE.',
        body: 'Sculpted pillow geometry highlights the serrated crimped edges and bright orange sheen with an honest, clean foil back.',
        badge: 'Clean Foil Reverse',
      },
      {
        step: '03',
        eyecatch: 'Playful Contrast',
        headline: 'WARM BISCUIT MEETS CITRUS.',
        body: 'One of the four signature flavours championed on Bisconni’s official brand showcase alongside Chocolate, Milk, and Strawberry.',
        badge: 'Official Variant',
      },
      {
        step: '04',
        eyecatch: 'Complete Lineup',
        headline: 'FINISH THE EXPERIENCE.',
        body: 'Glide down through the flying biscuit particle stream right onto your verified Cocomo Orange showcase card.',
        badge: 'Bisconni Classic',
      },
    ],
  },
];

export const PARTICLE_TEXTURES: readonly {
  readonly id: string;
  readonly src: string;
  readonly kind: 'biscuit' | 'chocolate';
}[] = [
  { id: 'biscuit-1', src: '/assets/particles/biscuit-1.webp', kind: 'biscuit' },
  { id: 'biscuit-2', src: '/assets/particles/biscuit-2.webp', kind: 'biscuit' },
  { id: 'biscuit-3', src: '/assets/particles/biscuit-3.webp', kind: 'biscuit' },
  { id: 'biscuit-4', src: '/assets/particles/biscuit-4.webp', kind: 'biscuit' },
  { id: 'biscuit-5', src: '/assets/particles/biscuit-5.webp', kind: 'biscuit' },
  { id: 'choc-1', src: '/assets/particles/choc-drop-1.webp', kind: 'chocolate' },
  { id: 'choc-2', src: '/assets/particles/choc-drop-2.webp', kind: 'chocolate' },
  { id: 'choc-3', src: '/assets/particles/choc-drop-3.webp', kind: 'chocolate' },
];
