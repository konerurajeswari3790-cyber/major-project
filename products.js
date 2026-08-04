let PRODUCTS = JSON.parse(localStorage.getItem('aura_products'));
const DEFAULT_PRODUCTS = [
  {
    id: 1,
    name: "Aura Soundscape Max",
    category: "Audio",
    price: 299.99,
    originalPrice: 349.99,
    rating: 4.8,
    reviewsCount: 124,
    description: "Experience absolute audio purity. The Soundscape Max features hybrid active noise cancellation, custom-tuned 40mm dynamic drivers, and memory foam earcups wrapped in premium breathable mesh.",
    features: [
      "Hybrid Active Noise Cancellation (ANC)",
      "Up to 40 Hours Battery Life with Fast Charge",
      "Hi-Res Audio Certified with LDAC Support",
      "Multi-Point Bluetooth Connection"
    ],
    specs: {
      "Driver Size": "40mm Dynamic",
      "Frequency Response": "4Hz - 40,000Hz",
      "Connectivity": "Bluetooth 5.2 / 3.5mm Aux",
      "Weight": "270g"
    },
    variants: {
      colors: [
        { name: "Slate Black", hex: "#1e1e24" },
        { name: "Polar White", hex: "#f4f4f9" },
        { name: "Midnight Blue", hex: "#1e293b" }
      ]
    },
    images: [
      "assets/products/headphones_1.png",
      "assets/products/headphones_2.png"
    ],
    reviews: [
      { author: "Sarah M.", rating: 5, date: "2026-07-01", text: "The ANC is incredible. Easily blocks out office noise, and the sound profile is very balanced." },
      { author: "David K.", rating: 4, date: "2026-06-28", text: "Very comfortable for long sessions, though the bass could be slightly punchier out of the box." }
    ]
  },
  {
    id: 2,
    name: "Aura Chronos Pro",
    category: "Wearables",
    price: 249.99,
    originalPrice: 249.99,
    rating: 4.6,
    reviewsCount: 89,
    description: "A premium smartwatch sculpted from aerospace-grade titanium and sapphire glass. Offers advanced biometric tracking, multi-sport GPS mapping, and an always-on AMOLED display with up to 14 days of battery life.",
    features: [
      "Aerospace Titanium Bezel & Sapphire Glass",
      "Continuous Blood Oxygen & HR Monitoring",
      "Built-in Precision Dual-Band GPS",
      "Water Resistant up to 50 Meters (5 ATM)"
    ],
    specs: {
      "Display": "1.43\" AMOLED (466x466)",
      "Battery Life": "Up to 14 Days (Smart Mode)",
      "Sensors": "Heart Rate, SpO2, Gyroscope, Barometer",
      "Materials": "Titanium Alloy, Fluoroelastomer strap"
    },
    variants: {
      colors: [
        { name: "Titanium Silver", hex: "#cbd5e1" },
        { name: "Stealth Black", hex: "#0f172a" }
      ]
    },
    images: [
      "assets/products/watch_1.png",
      "assets/products/watch_2.png"
    ],
    reviews: [
      { author: "Liam T.", rating: 5, date: "2026-07-05", text: "Absolutely gorgeous watch. The titanium feel is premium, and battery easily lasts 10-12 days with heavy use." }
    ]
  },
  {
    id: 3,
    name: "Aura Keystone Neo",
    category: "Workspace",
    price: 189.99,
    originalPrice: 219.99,
    rating: 4.9,
    reviewsCount: 56,
    description: "Transform your typing. The Keystone Neo combines hot-swappable tactile switches with a solid American walnut frame. Includes double-shot PBT keycaps and custom RGB backlight customisations.",
    features: [
      "Solid Handcrafted American Walnut Frame",
      "Hot-Swappable 5-Pin Switch Sockets",
      "Pre-lubed Custom Tactile Switches",
      "Tri-Mode Connectivity (2.4GHz / BT 5.1 / USB-C)"
    ],
    specs: {
      "Form Factor": "75% Layout (84 Keys)",
      "Switches": "Aura Tactile Brown (Lubed)",
      "Keycaps": "Cherry Profile Double-Shot PBT",
      "Battery": "4000mAh Lithium-Polymer"
    },
    variants: {
      colors: [
        { name: "Walnut Dark", hex: "#5c4033" },
        { name: "Maple Light", hex: "#d2b48c" }
      ]
    },
    images: [
      "assets/products/keyboard_1.png",
      "assets/products/keyboard_2.png"
    ],
    reviews: [
      { author: "Elena R.", rating: 5, date: "2026-07-10", text: "Best keyboard I've ever owned. The sound profile is deep and thocky, and the wood frame looks incredible on my desk." }
    ]
  },
  {
    id: 4,
    name: "Aura ErgoFlow Chair",
    category: "Workspace",
    price: 449.99,
    originalPrice: 499.99,
    rating: 4.7,
    reviewsCount: 72,
    description: "Settle into ergonomic bliss. Designed with responsive, breathable elastomeric mesh that dynamically conforms to your body. Outfitted with self-adjusting lumbar support and 4D adjustable armrests.",
    features: [
      "Adaptive Auto-Tension Lumbar Support System",
      "High-Elastomer Breathable Mesh Backrest",
      "4-Directional Armrest Customisation",
      "Smooth Class 4 Gas Lift & Aluminum Wheelbase"
    ],
    specs: {
      "Recline Angle": "90° - 135° Synchro-tilt",
      "Weight Capacity": "Up to 150kg (330lbs)",
      "Seat Depth": "Adjustable (5cm range)",
      "Casters": "65mm Silent PU Wheels"
    },
    variants: {
      colors: [
        { name: "Carbon Grey", hex: "#475569" },
        { name: "Alabaster White", hex: "#e2e8f0" }
      ]
    },
    images: [
      "assets/products/chair_1.png",
      "assets/products/chair_2.png"
    ],
    reviews: [
      { author: "Marcus P.", rating: 4, date: "2026-06-20", text: "My lower back pain vanished after a week. Setup was simple enough. Armrests are slightly loose but highly adjustable." }
    ]
  },
  {
    id: 5,
    name: "Aura Horizon View 34",
    category: "Gaming",
    price: 599.99,
    originalPrice: 649.99,
    rating: 4.8,
    reviewsCount: 43,
    description: "Immerse yourself in panoramic visuals. This 34-inch curved ultra-wide monitor delivers a stunning QHD resolution with a 144Hz refresh rate, 1ms response time, and HDR400 color fidelity.",
    features: [
      "34\" UWQHD (3440 x 1440) 1500R Curved Panel",
      "144Hz Refresh Rate with AMD FreeSync Premium",
      "VESA DisplayHDR 400 & 98% DCI-P3 Gamut",
      "Integrated 90W USB-C Power Delivery Hub"
    ],
    specs: {
      "Panel Type": "VA Curved 1500R",
      "Response Time": "1ms (MPRT)",
      "Ports": "2x HDMI 2.0, 1x DP 1.4, 1x USB-C (90W PD)",
      "Contrast Ratio": "3000:1"
    },
    variants: {
      colors: [
        { name: "Stealth Charcoal", hex: "#334155" }
      ]
    },
    images: [
      "assets/products/monitor_1.png",
      "assets/products/monitor_2.png"
    ],
    reviews: [
      { author: "Jason S.", rating: 5, date: "2026-07-02", text: "Crystal clear screen. Playing games or editing videos is wonderful on this space. USB-C charging for laptop works flawlessly." }
    ]
  },
  {
    id: 6,
    name: "Aura Beam Duo",
    category: "Audio",
    price: 79.99,
    originalPrice: 99.99,
    rating: 4.5,
    reviewsCount: 112,
    description: "Transform your room's vibe. The Aura Beam Duo features smart RGB lightbars that synchronise with your music, screen colors, or ambient sounds. Control via app or voice controls.",
    features: [
      "Smart Ambient Sound Synchronization",
      "16 Million Colors & Multiple Dynamic Effects",
      "Smart App, Alexa & Google Assistant Integrations",
      "Dual Stand and Wall Mount Configurations Included"
    ],
    specs: {
      "Light Source": "RGBIC Addressable LEDs",
      "Control Method": "Wi-Fi + Bluetooth App",
      "Power Input": "USB 5V / 2A",
      "Length": "38cm per Lightbar"
    },
    variants: {
      colors: [
        { name: "Midnight Ash", hex: "#1e293b" }
      ]
    },
    images: [
      "assets/products/lights_1.png",
      "assets/products/lights_2.png"
    ],
    reviews: [
      { author: "Emily B.", rating: 5, date: "2026-07-08", text: "Super cool effects. Syncing with my Spotify playlist works like a charm. Adds so much character to my desk setup!" }
    ]
  }
];

if (!PRODUCTS || PRODUCTS.length === 0) {
  PRODUCTS = DEFAULT_PRODUCTS;
  localStorage.setItem('aura_products', JSON.stringify(PRODUCTS));
}

window.saveProductsToStorage = function() {
  localStorage.setItem('aura_products', JSON.stringify(PRODUCTS));
};

