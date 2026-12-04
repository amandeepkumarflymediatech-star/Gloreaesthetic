export type ServiceCategory = 'Skin Treatments' | 'Brow Services' | 'Waxing';

export interface ServiceItem {
  id: number;
  slug: string;
  category: ServiceCategory;
  name: string;
  price: number;
  priceLabel: string;
  duration: number;
  shortDescription: string;
  fullDescription: string;
  image: string;
  relatedSlugs: string[];
  seo: {
    title: string;
    description: string;
    ogTitle: string;
    ogDescription: string;
    ogImage: string;
  };
}

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  'Skin Treatments',
  'Brow Services',
  'Waxing',
];

export const SERVICES: ServiceItem[] = [
  {
    "id": 9,
    "slug": "brow-mapping-shaping",
    "category": "Brow Services",
    "name": "Brow Mapping & Shaping",
    "price": 25,
    "priceLabel": "$25",
    "duration": 60,
    "shortDescription": "A fully customized brow design tailored to your unique features.",
    "fullDescription": "A fully customized brow design tailored to your unique features. Includes precise mapping and gentle grooming to create a clean, balanced, and refined shape.",
    "image": "/assets/images/services/brow-mapping.jpg",
    "relatedSlugs": [
      "brow-lamination",
      "brow-tinting",
      "brow-trio"
    ],
    "seo": {
      "title": "Brow Mapping & Shaping Chestermere | $25 Brow Service",
      "description": "Get professional brow mapping & shaping in Chestermere for $25. Customized eyebrow shaping for balanced, defined brows. Book Glore Aesthetic today.",
      "ogTitle": "Brow Mapping & Shaping in Chestermere | Glore Aesthetic",
      "ogDescription": "Define your perfect brow shape with customized brow mapping and professional shaping in Chestermere. Brow service available for $25.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 10,
    "slug": "brow-lamination",
    "category": "Brow Services",
    "name": "Brow Lamination",
    "price": 45,
    "priceLabel": "$45",
    "duration": 60,
    "shortDescription": "A smoothing treatment that lifts and sets each brow hair into place.",
    "fullDescription": "A smoothing treatment that lifts and sets each brow hair into place, creating a fuller, softly sculpted look with a polished finish.",
    "image": "/assets/images/services/brow-lamination.jpg",
    "relatedSlugs": [
      "brow-mapping-shaping",
      "brow-tinting",
      "brow-trio"
    ],
    "seo": {
      "title": "Brow Lamination Chestermere | Brow Lift Treatment $45",
      "description": "Get fuller, sculpted brows with professional brow lamination in Chestermere. Brow lamination costs $45 at Glore Aesthetic. Book your appointment today.",
      "ogTitle": "Brow Lamination in Chestermere | Fuller, Sculpted Brows",
      "ogDescription": "Lift, smooth and shape your natural brows with professional brow lamination at Glore Aesthetic in Chestermere. Treatment price: $45.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 11,
    "slug": "brow-tinting",
    "category": "Brow Services",
    "name": "Brow Tinting",
    "price": 25,
    "priceLabel": "$25",
    "duration": 60,
    "shortDescription": "Enhances your natural brows with rich, customized color.",
    "fullDescription": "Enhances your natural brows with rich, customized color, adding depth and definition for an effortlessly elevated look.",
    "image": "/assets/images/services/brow-tinting.jpg",
    "relatedSlugs": [
      "brow-mapping-shaping",
      "brow-lamination",
      "brow-trio"
    ],
    "seo": {
      "title": "Brow Tinting Chestermere | Professional Eyebrow Tint $25",
      "description": "Professional brow tinting in Chestermere for $25. Add colour, depth and definition to your natural eyebrows with a customized tint at Glore Aesthetic.",
      "ogTitle": "Professional Brow Tinting in Chestermere | $25",
      "ogDescription": "Enhance light or undefined brows with customized brow tinting in Chestermere. Get richer colour and natural-looking definition for $25.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 12,
    "slug": "brow-trio",
    "category": "Brow Services",
    "name": "Brow Trio",
    "price": 90,
    "priceLabel": "$90",
    "duration": 60,
    "shortDescription": "Your complete brow experience — lamination, tinting, and shaping.",
    "fullDescription": "Your complete brow experience. Includes lamination, tinting, and shaping for fuller, perfectly styled brows with a soft, elevated finish.",
    "image": "/assets/images/services/brow-trio.jpg",
    "relatedSlugs": [
      "brow-mapping-shaping",
      "brow-lamination",
      "brow-tinting"
    ],
    "seo": {
      "title": "Brow Trio Chestermere | Lamination, Tint & Shaping $90",
      "description": "Get a complete Brow Trio in Chestermere for $90, combining brow lamination, tinting and shaping for polished, beautifully defined eyebrows.",
      "ogTitle": "Brow Trio in Chestermere | Complete Brow Makeover",
      "ogDescription": "Lamination, tinting and professional shaping in one complete $90 brow treatment. Discover the Brow Trio at Glore Aesthetic in Chestermere.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 1,
    "slug": "oxygen-facial",
    "category": "Skin Treatments",
    "name": "Oxygen Facial",
    "price": 90,
    "priceLabel": "$90",
    "duration": 60,
    "shortDescription": "Revitalize dull, tired-looking skin with this refreshing oxygen-infused facial.",
    "fullDescription": "Revitalize dull, tired-looking skin with this refreshing oxygen-infused facial. Designed to brighten the complexion, improve skin texture, and support overall skin health. Leaves skin feeling refreshed, balanced, and radiant.",
    "image": "/assets/images/services/oxygen-facial.jpg",
    "relatedSlugs": [
      "hydrating-glow-facial",
      "age-defying-facial",
      "radiance-reset-facial"
    ],
    "seo": {
      "title": "Oxygen Facial Chestermere | Brightening Facial $90",
      "description": "Book an oxygen facial in Chestermere for $90. Refresh dull skin, improve texture and reveal a brighter, radiant complexion at Glore Aesthetic.",
      "ogTitle": "Oxygen Facial in Chestermere | Refresh & Brighten Skin",
      "ogDescription": "Revitalize dull, tired-looking skin with a professional $90 oxygen-infused facial designed to improve texture and radiance in Chestermere.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 2,
    "slug": "hydrating-glow-facial",
    "category": "Skin Treatments",
    "name": "Hydrating Glow Facial",
    "price": 90,
    "priceLabel": "$90",
    "duration": 60,
    "shortDescription": "Restore moisture and radiance with this deeply nourishing facial.",
    "fullDescription": "Restore moisture and radiance with this deeply nourishing facial. Gentle exfoliation and oxygen infusion help improve texture, leaving skin soft, smooth, and glowing.",
    "image": "/assets/images/services/hydrating-facial.jpg",
    "relatedSlugs": [
      "oxygen-facial",
      "age-defying-facial",
      "radiance-reset-facial"
    ],
    "seo": {
      "title": "Hydrating Facial Chestermere | Glow Facial Treatment $90",
      "description": "Restore dry, dehydrated skin with a $90 Hydrating Glow Facial in Chestermere. Deep hydration and gentle exfoliation for soft, glowing-looking skin.",
      "ogTitle": "Hydrating Glow Facial in Chestermere | $90 Treatment",
      "ogDescription": "Give dry, dull skin a moisture boost with our Hydrating Glow Facial. Enjoy smoother, softer and more radiant-looking skin in Chestermere.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 3,
    "slug": "age-defying-facial",
    "category": "Skin Treatments",
    "name": "Age Defying Facial",
    "price": 90,
    "priceLabel": "$90",
    "duration": 60,
    "shortDescription": "Targets signs of aging through firming massage and lymphatic drainage.",
    "fullDescription": "Targets signs of aging through firming massage and lymphatic drainage to reduce puffiness and boost circulation. Enhanced with targeted serums and a peptide-rich mask to improve elasticity, smooth fine lines, and enhance radiance.",
    "image": "/assets/images/services/age-defying.png",
    "relatedSlugs": [
      "oxygen-facial",
      "hydrating-glow-facial",
      "radiance-reset-facial"
    ],
    "seo": {
      "title": "Anti-Aging Facial Chestermere | Age Defying Facial $90",
      "description": "Try our $90 anti-aging facial in Chestermere targeting fine lines, elasticity, puffiness and dull skin with firming massage, serums and peptide care.",
      "ogTitle": "Age Defying Facial in Chestermere | Anti-Aging Skin Care",
      "ogDescription": "Target visible signs of aging with a $90 facial featuring firming massage, targeted serums and peptide-rich skincare at Glore Aesthetic.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 4,
    "slug": "radiance-reset-facial",
    "category": "Skin Treatments",
    "name": "Radiance Reset Facial",
    "price": 65,
    "priceLabel": "$65",
    "duration": 60,
    "shortDescription": "An express facial that deeply cleanses, purifies, and revitalizes the skin.",
    "fullDescription": "An express facial that deeply cleanses, purifies, and revitalizes the skin. Includes double cleansing, gentle exfoliation, extracts, and a customized mask. Ideal for maintenance — restores clarity, hydration, and a healthy glow.",
    "image": "/assets/images/services/radiance-reset.jpg",
    "relatedSlugs": [
      "oxygen-facial",
      "hydrating-glow-facial",
      "age-defying-facial"
    ],
    "seo": {
      "title": "Express Facial Chestermere | Radiance Reset Facial $65",
      "description": "Need a quick skin refresh? Book a $65 Radiance Reset express facial in Chestermere for cleansing, exfoliation and revitalized, refreshed-looking skin.",
      "ogTitle": "Radiance Reset Express Facial in Chestermere | $65",
      "ogDescription": "Refresh dull or congested-looking skin with an express cleansing and revitalizing facial at Glore Aesthetic in Chestermere. Treatment price: $65.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 5,
    "slug": "pregnancy-glow-facial",
    "category": "Skin Treatments",
    "name": "Pregnancy Glow Facial",
    "price": 70,
    "priceLabel": "$70",
    "duration": 60,
    "shortDescription": "A gentle, pregnancy-safe facial designed to deeply hydrate, nourish, and revitalize the skin.",
    "fullDescription": "A gentle, pregnancy-safe facial designed to deeply hydrate, nourish, and revitalize the skin. Infused with oxygen, enzymes, and antioxidant-rich ingredients. Perfect for expectant mothers seeking relaxation and refreshed, luminous skin.",
    "image": "/assets/images/services/pregnancy-glow.jpg",
    "relatedSlugs": [
      "oxygen-facial",
      "hydrating-glow-facial",
      "age-defying-facial"
    ],
    "seo": {
      "title": "Pregnancy Facial Chestermere | Pregnancy-Safe Facial $70",
      "description": "Enjoy a gentle $70 pregnancy facial in Chestermere designed to hydrate, nourish and refresh skin. Personalized pregnancy-safe skincare for expectant moms.",
      "ogTitle": "Pregnancy Glow Facial in Chestermere | Gentle Skin Care",
      "ogDescription": "Relax and refresh with a gentle pregnancy-safe facial designed for expectant mothers. Professional Pregnancy Glow Facial in Chestermere for $70.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 6,
    "slug": "dermaplaning-facial",
    "category": "Skin Treatments",
    "name": "Dermaplaning Facial",
    "price": 90,
    "priceLabel": "$90",
    "duration": 60,
    "shortDescription": "Reveals a smoother, brighter complexion by removing dead skin cells and fine facial hair.",
    "fullDescription": "Reveals a smoother, brighter complexion by removing dead skin cells and fine facial hair, improving skin texture while enhancing product absorption.",
    "image": "/assets/images/services/dermaplaning-facial.jpg",
    "relatedSlugs": [
      "oxygen-facial",
      "hydrating-glow-facial",
      "age-defying-facial"
    ],
    "seo": {
      "title": "Dermaplaning Facial Chestermere | Smooth Skin Facial $90",
      "description": "Book a $90 dermaplaning facial in Chestermere to remove dead skin buildup and fine facial hair while revealing smoother, brighter-looking skin.",
      "ogTitle": "Dermaplaning Facial in Chestermere | Glore Aesthetic",
      "ogDescription": "Combine professional dermaplaning with facial care for smoother texture, brighter-looking skin and improved product absorption. Price: $90.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 7,
    "slug": "classic-dermaplaning",
    "category": "Skin Treatments",
    "name": "Classic Dermaplaning",
    "price": 30,
    "priceLabel": "$30",
    "duration": 60,
    "shortDescription": "Instantly refines and brightens the skin by gently removing built-up dead skin cells and fine facial hair.",
    "fullDescription": "Instantly refines and brightens the skin by gently removing built-up dead skin cells and fine facial hair. Leaves skin exceptionally soft, radiant, and refreshed. Ideal for makeup application or special occasions.",
    "image": "/assets/images/services/classic-dermaplaning.jpg",
    "relatedSlugs": [
      "oxygen-facial",
      "hydrating-glow-facial",
      "age-defying-facial"
    ],
    "seo": {
      "title": "Dermaplaning Chestermere | Classic Dermaplaning $30",
      "description": "Classic dermaplaning in Chestermere for $30. Gently remove dead skin and fine facial hair for smoother, softer skin and flawless makeup application.",
      "ogTitle": "Classic Dermaplaning in Chestermere | Only $30",
      "ogDescription": "Refresh your complexion with classic dermaplaning in Chestermere. Remove dead skin buildup and fine facial hair for smoother-looking skin.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 8,
    "slug": "back-facial",
    "category": "Skin Treatments",
    "name": "Back Facial",
    "price": 95,
    "priceLabel": "$95",
    "duration": 60,
    "shortDescription": "Designed to deeply cleanse, exfoliate, and nourish the back.",
    "fullDescription": "Designed to deeply cleanse, exfoliate, and nourish the back. Helps improve congestion, breakouts, and uneven texture, leaving skin smooth, clear, and revitalized.",
    "image": "/assets/images/services/back-facial.jpg",
    "relatedSlugs": [
      "oxygen-facial",
      "hydrating-glow-facial",
      "age-defying-facial"
    ],
    "seo": {
      "title": "Back Facial Chestermere | Back Skin Treatment $95",
      "description": "Book a professional back facial in Chestermere for $95. Deep cleansing and skin care designed for congestion, breakouts and uneven-looking back skin.",
      "ogTitle": "Back Facial in Chestermere | Deep Cleansing Skin Treatment",
      "ogDescription": "Give hard-to-reach skin professional care with a deep-cleansing back facial for congestion, breakouts and uneven texture at Glore Aesthetic.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 13,
    "slug": "full-face-wax",
    "category": "Waxing",
    "name": "Full Face Wax",
    "price": 25,
    "priceLabel": "$25",
    "duration": 60,
    "shortDescription": "Complete facial waxing for a smooth, hair-free complexion.",
    "fullDescription": "Complete facial waxing for a smooth, hair-free complexion. Includes brow shaping, upper lip, chin, and sideburns.",
    "image": "/assets/images/services/full-face-wax.jpg",
    "relatedSlugs": [
      "brazilian-wax",
      "full-legs",
      "underarms"
    ],
    "seo": {
      "title": "Face Waxing Chestermere | Full Face Wax $25",
      "description": "Get full face waxing in Chestermere for $25, including brow shaping, upper lip, chin and sideburns for smooth, clean-looking skin.",
      "ogTitle": "Full Face Waxing in Chestermere | $25",
      "ogDescription": "Enjoy smooth-looking skin with professional full face waxing including brows, upper lip, chin and sideburns at Glore Aesthetic in Chestermere.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 14,
    "slug": "brazilian-wax",
    "category": "Waxing",
    "name": "Brazilian Wax",
    "price": 40,
    "priceLabel": "$40",
    "duration": 60,
    "shortDescription": "Professional Brazilian waxing for a clean, smooth finish.",
    "fullDescription": "Professional Brazilian waxing performed with premium wax for a clean, smooth finish and long-lasting results.",
    "image": "/assets/images/services/brazilian-wax.jpg",
    "relatedSlugs": [
      "full-face-wax",
      "full-legs",
      "underarms"
    ],
    "seo": {
      "title": "Brazilian Wax Chestermere | Professional Waxing $40",
      "description": "Professional Brazilian waxing in Chestermere for $40. Get a clean, smooth finish with premium wax and professional techniques at Glore Aesthetic.",
      "ogTitle": "Brazilian Waxing in Chestermere | Professional Care $40",
      "ogDescription": "Book professional Brazilian waxing in Chestermere with premium wax for smooth, long-lasting results. Brazilian wax price: $40.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 15,
    "slug": "full-legs",
    "category": "Waxing",
    "name": "Full Legs",
    "price": 35,
    "priceLabel": "$35",
    "duration": 60,
    "shortDescription": "Full leg waxing from ankles to upper thigh.",
    "fullDescription": "Full leg waxing from ankles to upper thigh, leaving skin silky smooth and hair-free for weeks.",
    "image": "/assets/images/services/full-legs-wax.jpg",
    "relatedSlugs": [
      "full-face-wax",
      "brazilian-wax",
      "underarms"
    ],
    "seo": {
      "title": "Leg Waxing Chestermere | Full Leg Waxing $35",
      "description": "Get professional full leg waxing in Chestermere for $35. Hair removal from ankles to upper thighs for silky, smooth-looking legs that last for weeks.",
      "ogTitle": "Full Leg Waxing in Chestermere | Smooth Legs for $35",
      "ogDescription": "Enjoy smooth, hair-free legs with professional full leg waxing from ankle to upper thigh at Glore Aesthetic in Chestermere. Price: $35",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  },
  {
    "id": 16,
    "slug": "underarms",
    "category": "Waxing",
    "name": "Underarms",
    "price": 25,
    "priceLabel": "$25",
    "duration": 60,
    "shortDescription": "Quick and effective underarm waxing for smooth, clean results.",
    "fullDescription": "Quick and effective underarm waxing for smooth, clean results.",
    "image": "/assets/images/services/underarms-wax.jpg",
    "relatedSlugs": [
      "full-face-wax",
      "brazilian-wax",
      "full-legs"
    ],
    "seo": {
      "title": "Underarm Waxing Chestermere | Underarm Hair Removal $25",
      "description": "Professional underarm waxing in Chestermere for $25. Quickly remove unwanted underarm hair for smooth, clean-looking skin at Glore Aesthetic.",
      "ogTitle": "Underarm Waxing in Chestermere | Smooth Skin for $25",
      "ogDescription": "Get quick, professional underarm hair removal with waxing at Glore Aesthetic in Chestermere. Smooth, clean results for $25.",
      "ogImage": "https://gloreaesthetic.ca/assets/images/hero/hero-main.jpg"
    }
  }
];

export function getServiceBySlug(slug: string): ServiceItem | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
