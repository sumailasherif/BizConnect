/* Shared Mauritian SME Directory (43 shops across 7 categories with coordinates).
 * Used by both Home (index.html) and Map (map.html) so every shop card links to
 * its exact pin on the map and its shareable storefront page (/s/<id>).
 */
(function () {
  window.BAZAR_SHOP_CAT_LABELS = {
    all: "Businesses near you",
    food: "Food, Bakeries & Cafés",
    services: "Repairs & Professional Services",
    travel: "Travel, Taxis & Tours",
    phones: "Phones, Laptops & Tech",
    fashion: "Fashion & Island Boutiques",
    salons: "Salons, Barbers & Wellness Spas",
    home: "Home, Furniture & Living",
    vehicles: "Vehicles & Island Car Rentals",
    kids: "Kids, Baby & Toy Boutiques"
  };

  window.BAZAR_SHOPS = [
    // FEATURED REAL MAURITIUS BUSINESSES & SERVICES (Cover + Logo + Booking Config)
    {
      id: "mksmartlife", cat: "services", featured: true, bookable: true,
      name: "MK Smart Life Ltd",
      meta: "Business & Professional Services · Grand Baie, Rivière du Rempart",
      tagline: "Your Comfort, Your security, Our Priority. Sales & after-sales for Hikvision, Ezviz, Centurion, Nemtek & ZKTeco.",
      badge: "Shop · Services", dist: 1.4, rating: "5.0", revs: 64, lng: 57.5812, lat: -20.0124,
      img: "photos/shop-phones-4.jpg", logoBg: "#0e0e0c", logoFg: "#d4f53c", logoText: "MK",
      phone: "5888 4444", email: "mksmartlifeltd@myt.mu", address: "Morcellement Boucan, Grand Baie",
      hours: "Mon–Sat · 08:30–17:00", openNow: true, types: ["Shop", "Services"],
      booking: { mode: "Home / Site Visit", durationMin: 60, depositMur: 0, days: ["Mon","Tue","Wed","Thu","Fri","Sat"], slots: ["09:00","10:30","13:00","14:30","16:00"], requiresAddress: true, notePlaceholder: "Your address in Mauritius & system needed (CCTV, Alarm, Gate, Intercom)" },
      items: [["Hikvision 4-Cam CCTV Kit + Install", 14500], ["Smart Alarm System Setup", 8900], ["Centurion Gate Automation", 18500], ["Intercom & Access Control", 6200], ["On-Site Security Survey", 0]]
    },
    {
      id: "noutaxi", cat: "travel", featured: true, bookable: true,
      name: "Nou Taxi Mauritius",
      meta: "Travel & Leisure · Blue Bay, Grand Port",
      tagline: "Local drivers. Real care. No tourist traps. Private SSR airport transfers & bespoke island sightseeing tours.",
      badge: "24/7 Booking", dist: 2.2, rating: "5.0", revs: 148, lng: 57.7168, lat: -20.4436,
      img: "photos/mu-grand-baie.jpg", logoBg: "#0e0e0c", logoFg: "#f59e0b", logoText: "NT",
      phone: "5740 8820", address: "Coastal Road, Blue Bay",
      hours: "Daily · 24/7 Pickup", openNow: true, types: ["Services"],
      booking: { mode: "Airport / Pickup", durationMin: 120, depositMur: 0, days: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], slots: ["06:00","08:30","10:00","13:30","16:00","19:00"], requiresAddress: true, notePlaceholder: "Flight number / hotel pickup & drop-off location" },
      items: [["SSR Airport Private Transfer", 1600], ["Full-Day South Coast & Chamarel Tour", 4200], ["North & Port Louis Sightseeing Day", 3900], ["Blue Bay Lagoon & Catamaran Day", 2500]]
    },
    {
      id: "sosmaison", cat: "services", featured: false, bookable: true,
      name: "SOS Maison Ltd",
      meta: "Emergency Plumbing, AC & Electrical · Port Louis & Island-wide",
      tagline: "24/7 rapid response for leaks, AC servicing, locksmith & electrical maintenance across Mauritius.",
      badge: "24/7 Dispatch", dist: 0.9, rating: "4.9", revs: 132, lng: 57.5035, lat: -20.1631,
      img: "photos/shop-home-4.jpg", logoBg: "#1a206d", logoFg: "#d4f53c", logoText: "SM",
      phone: "5250 1122", address: "Port Louis · Island-wide Mobile Team",
      hours: "Daily · 24/7 Emergency", openNow: true, types: ["Services"],
      booking: { mode: "Home / Site Visit", durationMin: 60, depositMur: 300, days: ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"], slots: ["08:00","10:00","12:00","14:00","16:00","18:30"], requiresAddress: true, notePlaceholder: "Town, street address & issue (AC, leak, electrical)" },
      items: [["AC Deep Clean & Gas Check", 1800], ["Emergency Plumbing Call-Out", 1200], ["Electrical Fault Diagnostics", 1400]]
    },
    {
      id: "fixmen", cat: "services", featured: false, bookable: true,
      name: "Fix-men Mauritius",
      meta: "Home Maintenance & Plumbing · Grand Baie",
      tagline: "Reliable northern contractors for plumbing installations, AC maintenance, tiling & general repairs.",
      badge: "Slots today", dist: 1.9, rating: "4.8", revs: 74, lng: 57.5841, lat: -20.0148,
      img: "photos/shop-home-1.jpg", logoBg: "#0e0e0c", logoFg: "#d4f53c", logoText: "FM",
      phone: "5789 3310", address: "Grand Baie, Rivière du Rempart",
      hours: "Mon–Sat · 08:00–17:00", openNow: true, types: ["Services"],
      booking: { mode: "Home / Site Visit", durationMin: 90, depositMur: 0, days: ["Mon","Tue","Wed","Thu","Fri","Sat"], slots: ["08:30","11:00","14:00","16:00"], requiresAddress: true, notePlaceholder: "Your address & repair job details" },
      items: [["General Handyman (2 Hours)", 1200], ["Water Pump & Plumbing Install", 2400], ["Split AC Servicing", 1500]]
    },
    {
      id: "flavorsmu", cat: "travel", featured: false, bookable: true,
      name: "Flavors of Mauritius Food Tours",
      meta: "Street Food & Cultural Walks · Port Louis",
      tagline: "Small-group guided food walks through Port Louis Central Market — dholl puri, gato pima & island stories.",
      badge: "Top Rated", dist: 0.5, rating: "5.0", revs: 215, lng: 57.5022, lat: -20.1608,
      img: "photos/mu-portlouis-market.jpg", logoBg: "#0e0e0c", logoFg: "#d4f53c", logoText: "FM",
      phone: "5711 4590", address: "Caudan Waterfront Meeting Point, Port Louis",
      hours: "Mon–Sat · 09:30–16:00", openNow: true, types: ["Services"],
      booking: { mode: "In-Shop", durationMin: 180, depositMur: 500, days: ["Mon","Tue","Wed","Thu","Fri","Sat"], slots: ["09:30","10:30","13:30"], requiresAddress: false, notePlaceholder: "Number of guests & dietary preferences" },
      items: [["Port Louis Street Food Walk (Per Person)", 1950], ["North Coast & Cap Malheureux Food Tour", 3400]]
    },
    {
      id: "painsetmoulins", cat: "food", featured: false,
      name: "Pains et Moulins",
      meta: "French Bakery & Coffee · Grand Baie, Rivière du Rempart",
      tagline: "Authentic French pastries, warm croissants, artisan breads & specialty espresso.",
      badge: "Fresh daily", dist: 1.5, rating: "4.9", revs: 184, lng: 57.5790, lat: -20.0089,
      img: "photos/shop-le-fournil.jpg", logoBg: "#3d2b1f", logoFg: "#f4f0e6", logoText: "PM",
      hours: "Daily · 06:30–18:00", openNow: true, types: ["Shop"],
      items: [["All-Butter Croissants (Box of 4)", 300], ["Artisan Sourdough Boule", 190], ["French Fruit Tart (6 pax)", 780]]
    },
    {
      id: "capricesgervais", cat: "food", featured: false,
      name: "Les Caprices de Gervais",
      meta: "Pastry Shop & Lunch · Quatre Bornes",
      tagline: "St Jean Road favourite for classic Mauritian pastries, warm lunches & celebration cakes.",
      badge: "Delivers today", dist: 1.7, rating: "4.9", revs: 196, lng: 57.4785, lat: -20.2649,
      img: "photos/shop-food-2.jpg", logoBg: "#0e0e0c", logoFg: "#d4f53c", logoText: "CG",
      address: "St Jean Road, Quatre Bornes", hours: "Mon–Sat · 07:30–17:30", openNow: true, types: ["Shop"],
      items: [["Classic Mauritian Pastry Box (6)", 360], ["Gourmet Lunch Box + Dessert", 320], ["Custom Celebration Cake", 1850]]
    },
    {
      id: "gourmetworkshop", cat: "food", featured: false,
      name: "The Gourmet Workshop",
      meta: "Artisan Patisserie · Curepipe",
      tagline: "Light, refined French-Asian entremets, macarons & bespoke dessert tables crafted in Curepipe.",
      badge: "Made to order", dist: 1.3, rating: "5.0", revs: 121, lng: 57.5268, lat: -20.3170,
      img: "photos/shop-chelseas.jpg", logoBg: "#0e0e0c", logoFg: "#f4f0e6", logoText: "GW",
      address: "Curepipe, Plaines Wilhems", hours: "Tue–Sat · 09:00–17:00", openNow: true, types: ["Shop"],
      items: [["Signature Yuzu-Vanilla Entremet", 1350], ["Artisan Macaron Box (12)", 720]]
    },
    {
      id: "multimedia101", cat: "phones", featured: false,
      name: "101 Multimedia",
      meta: "IT Solutions & Hardware · Port Louis",
      tagline: "Trusted Mauritian IT partner for laptops, business networking, printers & electronics.",
      badge: "Verified Shop", dist: 0.7, rating: "4.8", revs: 230, lng: 57.5048, lat: -20.1619,
      img: "photos/shop-phones-2.jpg", logoBg: "#0e0e0c", logoFg: "#d4f53c", logoText: "101",
      address: "Port Louis", hours: "Mon–Sat · 09:00–17:00", openNow: true, types: ["Shop", "Services"],
      items: [["Business Laptop 16GB / 512GB SSD", 32900], ["Wi-Fi 6 Office Mesh Router", 4900], ["USB-C Docking Hub", 2150]]
    },
    {
      id: "compuspeed", cat: "phones", featured: false, bookable: true,
      name: "Compuspeed Ltd",
      meta: "Custom PCs & Repairs · Quatre Bornes",
      tagline: "Custom workstations, gaming PC builds, SSD upgrades & fast hardware diagnostics.",
      badge: "Shop · Repairs", dist: 1.6, rating: "4.9", revs: 142, lng: 57.4799, lat: -20.2661,
      img: "photos/shop-tech-hub.jpg", logoBg: "#0e0e0c", logoFg: "#d4f53c", logoText: "CS",
      address: "Quatre Bornes, Plaines Wilhems", hours: "Mon–Sat · 09:00–17:30", openNow: true, types: ["Shop", "Services"],
      booking: { mode: "In-Shop", durationMin: 45, depositMur: 0, days: ["Mon","Tue","Wed","Thu","Fri","Sat"], slots: ["09:30","11:00","13:30","15:00","16:30"], requiresAddress: false, notePlaceholder: "Device model & upgrade or repair needed" },
      items: [["Full Laptop Diagnostics & Cleanup", 950], ["NVMe SSD 1TB + OS Migration", 4600], ["Custom Workstation Consultation", 0]]
    },
    {
      id: "garagerenaissance", cat: "vehicles", featured: false, bookable: true,
      name: "Garage Renaissance Ltd",
      meta: "Auto Servicing & Diagnostics · Quatre Bornes",
      tagline: "Independent Mauritian automotive specialists for full servicing, brakes, AC & OBD diagnostics.",
      badge: "Book Service", dist: 1.8, rating: "4.9", revs: 118, lng: 57.4760, lat: -20.2682,
      img: "photos/shop-vehicles-5.jpg", logoBg: "#0e0e0c", logoFg: "#d4f53c", logoText: "GR",
      address: "Quatre Bornes, Plaines Wilhems", hours: "Mon–Sat · 08:00–16:30", openNow: true, types: ["Services"],
      booking: { mode: "In-Shop", durationMin: 90, depositMur: 0, days: ["Mon","Tue","Wed","Thu","Fri","Sat"], slots: ["08:30","10:30","13:00","14:30"], requiresAddress: false, notePlaceholder: "Vehicle make, model, year & service needed" },
      items: [["Full Oil, Filter & Safety Service", 3200], ["Computer OBD-II Fault Scan", 1100], ["Car AC Re-Gas & Leak Check", 1800]]
    },
    {
      id: "absolutebeauty", cat: "salons", featured: false, bookable: true,
      name: "Absolute Beauty Mauritius",
      meta: "Boutique Hair & Beauty · Port Louis",
      tagline: "Modern hair styling, botanical facials, nails & bridal beauty in the heart of Port Louis.",
      badge: "Slots today", dist: 0.6, rating: "4.9", revs: 156, lng: 57.5019, lat: -20.1638,
      img: "photos/shop-salons-2.jpg", logoBg: "#0e0e0c", logoFg: "#d4f53c", logoText: "AB",
      address: "Port Louis", hours: "Tue–Sat · 09:00–18:00", openNow: true, types: ["Services"],
      booking: { mode: "In-Shop", durationMin: 60, depositMur: 200, days: ["Tue","Wed","Thu","Fri","Sat"], slots: ["09:30","11:00","13:00","14:30","16:00"], requiresAddress: false, notePlaceholder: "Preferred stylist or treatment note" },
      items: [["Signature Blowout & Styling", 850], ["Glow Botanical Facial (60m)", 1600], ["Gel Manicure & Pedicure Duo", 1450]]
    },

    // 1. FOOD & CAFÉS (7 shops)
    { id: "chelseas", cat: "food", featured: true, name: "Chelsea's Cup N Cake", meta: "Artisan Patisserie · Curepipe", badge: "Delivers today", dist: 1.1, rating: "5.0", revs: 186, lng: 57.5259, lat: -20.3163, img: "photos/shop-chelseas.jpg", items: [["Signature Chocolate Fudge Cake", 950], ["Red Velvet Cupcakes (Box of 6)", 480]] },
    { id: "dodo", cat: "food", featured: true, name: "Dodo Café Boutique", meta: "Specialty Roastery · Pereybere", badge: "Local Roastery", dist: 0.8, rating: "4.9", revs: 218, lng: 57.5915, lat: -19.9940, img: "photos/shop-dodo-cafe.jpg", items: [["Single-Origin Roasted Beans 250g", 420], ["Iced Vanilla Oat Latte", 190]] },
    { id: "fournil", cat: "food", featured: true, name: "Le Fournil Bakery", meta: "French Bakery · Grand Baie", badge: "Fresh daily", dist: 1.4, rating: "4.8", revs: 164, lng: 57.5800, lat: -20.0110, img: "photos/shop-le-fournil.jpg", items: [["Artisan Butter Croissants (4)", 280], ["Warm Baguette Tradition", 65]] },
    { id: "laflore", cat: "food", featured: false, name: "La Flore Boodhoo", meta: "Mauritian Café & Snacks · Port Louis", badge: "Delivers today", dist: 0.6, rating: "5.0", revs: 245, lng: 57.5040, lat: -20.1622, img: "photos/shop-food-1.jpg", items: [["Mauritian Samoussas (Box of 12)", 180], ["Gato Pima & Chai Box", 150]] },
    { id: "levain", cat: "food", featured: false, name: "Artisan Levain Moka", meta: "Sourdough & Brioche · Moka", badge: "Wood-fired", dist: 2.3, rating: "4.9", revs: 98, lng: 57.4995, lat: -20.2235, img: "photos/shop-food-2.jpg", items: [["Country Seeded Sourdough Loaf", 240], ["Cinnamon Brioche Knot", 135]] },
    { id: "atelierbistro", cat: "food", featured: false, name: "L'Atelier Bistro Caudan", meta: "Brasserie & Lunch · Port Louis", badge: "Open now", dist: 0.7, rating: "4.8", revs: 132, lng: 57.4988, lat: -20.1618, img: "photos/shop-food-3.jpg", items: [["Grilled Catch of the Day Platter", 690], ["Palm Heart Salad Bowl", 380]] },
    { id: "barachois", cat: "food", featured: false, name: "Terrasse du Barachois", meta: "Coastal Café & Brunch · Tamarin", badge: "Delivers today", dist: 3.8, rating: "4.9", revs: 154, lng: 57.3718, lat: -20.3264, img: "photos/shop-food-4.jpg", items: [["Tropical Passionfruit Cheesecake", 320], ["Cold-Pressed Pineapple Mint", 160]] },

    // 2. PHONES & TECH (6 shops)
    { id: "sjtech", cat: "phones", featured: true, name: "St Jean Tech Hub", meta: "Smartphones & Repairs · Quatre Bornes", badge: "1-Yr Warranty", dist: 1.6, rating: "4.9", revs: 174, lng: 57.4791, lat: -20.2654, img: "photos/shop-tech-hub.jpg", items: [["iPhone 13 Pro 256GB Certified", 24500], ["20W Fast USB-C Power Adapter", 890]] },
    { id: "istorebag", cat: "phones", featured: false, name: "iStore Concept Bagatelle", meta: "Apple & Audio Gear · Moka", badge: "Delivers today", dist: 2.1, rating: "4.9", revs: 210, lng: 57.4952, lat: -20.2248, img: "photos/shop-phones-3.jpg", items: [["AirPods Pro (USB-C) Sealed", 11900], ["MagSafe Clear Case", 1450]] },
    { id: "ebenemac", cat: "phones", featured: false, name: "Ebene Cyber Mac", meta: "Laptops & Workstations · Ebene", badge: "Pro Partner", dist: 2.4, rating: "5.0", revs: 89, lng: 57.4892, lat: -20.2439, img: "photos/shop-phones-2.jpg", items: [["MacBook Air M2 16GB / 512GB", 56500], ["Aluminium Laptop Stand", 1650]] },
    { id: "plmobile", cat: "phones", featured: false, name: "Port Louis Mobile Lab", meta: "Unlocked Phones · Port Louis", badge: "Delivers today", dist: 0.9, rating: "4.8", revs: 143, lng: 57.5062, lat: -20.1636, img: "photos/shop-phones-1.jpg", items: [["Samsung Galaxy S23 256GB", 27900], ["Tempered Privacy Glass", 450]] },
    { id: "gbgadget", cat: "phones", featured: false, name: "Grand Baie Gadget Co.", meta: "Smart Tech & Creators · Grand Baie", badge: "Open now", dist: 3.2, rating: "4.8", revs: 77, lng: 57.5835, lat: -20.0135, img: "photos/shop-phones-4.jpg", items: [["Portable SSD 1TB Rugged", 4800], ["Wireless Travel Powerbank", 1850]] },
    { id: "rhphone", cat: "phones", featured: false, name: "Rose Hill Phone Care", meta: "Certified Pre-Owned · Rose Hill", badge: "Escrow Ready", dist: 1.9, rating: "4.7", revs: 116, lng: 57.4702, lat: -20.2442, img: "photos/shop-phones-5.jpg", items: [["iPhone 12 128GB Mint", 16900], ["Braided Lightning Cable", 390]] },

    // 3. FASHION & BOUTIQUES (6 shops)
    { id: "goyco", cat: "fashion", featured: true, name: "Goyco Boutique", meta: "Island Fashion & Jewellery · Pereybere", badge: "Delivers today", dist: 1.2, rating: "4.9", revs: 158, lng: 57.5880, lat: -19.9975, img: "photos/shop-goyco.jpg", items: [["Island Gold Drop Earrings", 650], ["Linen Wrap Resort Dress", 1850]] },
    { id: "tropique", cat: "fashion", featured: false, name: "Maison Tropique", meta: "Linen & Resort Wear · Grand Baie", badge: "Made in MU", dist: 2.8, rating: "4.9", revs: 129, lng: 57.5821, lat: -20.0082, img: "photos/shop-fashion-1.jpg", items: [["Pure Linen Breeze Shirt", 1650], ["Tailored Chino Shorts", 1290]] },
    { id: "filcoton", cat: "fashion", featured: false, name: "Atelier Fil & Coton", meta: "Womenswear Boutique · Curepipe", badge: "Delivers today", dist: 1.7, rating: "4.8", revs: 94, lng: 57.5238, lat: -20.3188, img: "photos/shop-fashion-2.jpg", items: [["Printed Midi Sundress", 1490], ["Handwoven Raffia Belt", 580]] },
    { id: "rueroyale", cat: "fashion", featured: false, name: "Rue Royale Studio", meta: "Contemporary Apparel · Port Louis", badge: "New Drop", dist: 0.6, rating: "4.8", revs: 112, lng: 57.5030, lat: -20.1602, img: "photos/shop-fashion-3.jpg", items: [["Structured Cotton Overshirt", 1750], ["Everyday Canvas Tote", 790]] },
    { id: "sablesoie", cat: "fashion", featured: false, name: "Sable & Soie", meta: "Knitwear & Minimalist · Flic en Flac", badge: "Made in MU", dist: 3.6, rating: "4.9", revs: 83, lng: 57.3645, lat: -20.2756, img: "photos/shop-fashion-4.jpg", items: [["Soft Cotton Ribbed Cardigan", 1590], ["Silk Hair Scarf", 490]] },
    { id: "phoenixloft", cat: "fashion", featured: false, name: "Phoenix Menswear Loft", meta: "Shirts & Smart Basics · Phoenix", badge: "Delivers today", dist: 2.2, rating: "4.7", revs: 71, lng: 57.4980, lat: -20.2835, img: "photos/shop-fashion-5.jpg", items: [["Pima Cotton Crew Tee (3-Pack)", 1350], ["Oxford Button-Down Shirt", 1450]] },

    // 4. SALONS & SPA (6 shops)
    { id: "lagon", cat: "salons", featured: true, name: "Lagon Beauty & Hair", meta: "Hair Styling & Nails · Grand Baie", badge: "Slots today", dist: 1.5, rating: "4.9", revs: 192, lng: 57.5844, lat: -20.0098, img: "photos/shop-salons-6.jpg", bookable: true, items: [["Hair Styling & Blowout", 650], ["Gel Manicure & Nail Art", 900]] },
    { id: "ateliercut", cat: "salons", featured: false, name: "Atelier Cut Studio", meta: "Barber & Grooming · Port Louis", badge: "Slots today", dist: 0.7, rating: "4.8", revs: 168, lng: 57.5015, lat: -20.1645, img: "photos/shop-salons-3.jpg", bookable: true, items: [["Skin Fade & Beard Sculpt", 350], ["Hot Towel Shave Ritual", 450]] },
    { id: "zenspa", cat: "salons", featured: false, name: "Zen Wellness Spa", meta: "Massage & Facials · Curepipe", badge: "Top Rated", dist: 1.8, rating: "5.0", revs: 224, lng: 57.5282, lat: -20.3150, img: "photos/shop-salons-4.jpg", bookable: true, items: [["60-Min Aromatherapy Massage", 1400], ["Hydra-Glow Botanical Facial", 1650]] },
    { id: "studiomiroir", cat: "salons", featured: false, name: "Studio Miroir Moka", meta: "Colour & Balayage · Moka", badge: "Slots today", dist: 2.1, rating: "4.9", revs: 109, lng: 57.5012, lat: -20.2212, img: "photos/shop-salons-1.jpg", bookable: true, items: [["Gloss & Cut Package", 1200], ["Botanical Hair Spa Mask", 750]] },
    { id: "rosevelours", cat: "salons", featured: false, name: "Rose & Velours Salon", meta: "Bridal & Beauty Bar · Quatre Bornes", badge: "Verified", dist: 1.6, rating: "4.8", revs: 87, lng: 57.4765, lat: -20.2625, img: "photos/shop-salons-2.jpg", bookable: true, items: [["Silk Press & Styling", 850], ["Brow Lamination & Tint", 600]] },
    { id: "bellemarehair", cat: "salons", featured: false, name: "Belle Mare Hair Care", meta: "Keratin & Treatments · Flacq", badge: "Slots today", dist: 4.1, rating: "4.9", revs: 95, lng: 57.7195, lat: -20.1932, img: "photos/shop-salons-5.jpg", bookable: true, items: [["Keratin Smoothing Ritual", 2200], ["Scalp Detox & Blowdry", 780]] },

    // 5. HOME & LIVING (6 shops)
    { id: "bookcourt", cat: "home", featured: true, name: "Bookcourt Caudan", meta: "Books, Stationery & Gifts · Port Louis", badge: "Caudan · Open", dist: 0.5, rating: "4.9", revs: 142, lng: 57.4977, lat: -20.1609, img: "photos/shop-bookcourt.jpg", items: [["Mauritius Coffee-Table Atlas", 1350], ["Linen Hardcover Journal", 480]] },
    { id: "vaneron", cat: "home", featured: false, name: "Vaneron Garden & Living", meta: "Indoor Plants & Ceramics · Moka", badge: "Delivers today", dist: 1.9, rating: "4.9", revs: 136, lng: 57.4960, lat: -20.2190, img: "photos/shop-home-5.jpg", items: [["Potted Tropical Succulent", 390], ["Matte Ceramic Planter", 550]] },
    { id: "maisonteck", cat: "home", featured: false, name: "Maison Teck & Rotin", meta: "Crafted Sofas & Wood · Curepipe", badge: "Made in MU", dist: 2.3, rating: "4.9", revs: 88, lng: 57.5215, lat: -20.3204, img: "photos/shop-home-1.jpg", items: [["Velvet Accent Cushion Pair", 1150], ["Solid Teak Side Table", 4900]] },
    { id: "nordik", cat: "home", featured: false, name: "Nordik Studio Bagatelle", meta: "Modern Lounge & Lighting · Moka", badge: "Delivers today", dist: 2.0, rating: "4.8", revs: 104, lng: 57.4945, lat: -20.2262, img: "photos/shop-home-2.jpg", items: [["Minimalist Brass Floor Lamp", 3450], ["Framed Abstract Wall Print", 1600]] },
    { id: "villaveranda", cat: "home", featured: false, name: "Villa Véranda Interiors", meta: "Coastal Living & Rugs · Grand Baie", badge: "Showroom", dist: 3.4, rating: "5.0", revs: 79, lng: 57.5782, lat: -20.0155, img: "photos/shop-home-3.jpg", items: [["Handwoven Jute Area Rug", 3900], ["Scented Vanilla Cane Candle", 590]] },
    { id: "qbhomeloft", cat: "home", featured: false, name: "Quatre Bornes Home Loft", meta: "Storage & Décor · Quatre Bornes", badge: "Delivers today", dist: 1.5, rating: "4.8", revs: 67, lng: 57.4812, lat: -20.2672, img: "photos/shop-home-4.jpg", items: [["Woven Seagrass Basket Set", 980], ["Matte Desk Reading Lamp", 1250]] },

    // 6. VEHICLES & RENTALS (6 shops)
    { id: "lagonauto", cat: "vehicles", featured: true, name: "Lagon Auto Rentals", meta: "Coastal Hatchbacks · Grand Baie", badge: "Instant Book", dist: 1.8, rating: "4.9", revs: 162, lng: 57.5860, lat: -20.0122, img: "photos/cat-car-rental.jpg", items: [["Compact Automatic (Per Day)", 1450], ["Airport Delivery Add-On", 600]] },
    { id: "plcitycars", cat: "vehicles", featured: false, name: "Port Louis City Cars", meta: "Compact & Hybrid Fleet · Port Louis", badge: "No Deposit", dist: 0.9, rating: "4.8", revs: 118, lng: 57.5082, lat: -20.1592, img: "photos/shop-vehicles-1.jpg", items: [["City Hatchback Rental (Day)", 1250], ["3-Day Island Explorer Pass", 3400]] },
    { id: "mokaprestige", cat: "vehicles", featured: false, name: "Moka Prestige Motors", meta: "Certified Pre-Owned · Moka", badge: "Escrow Ready", dist: 2.2, rating: "4.9", revs: 91, lng: 57.5032, lat: -20.2268, img: "photos/shop-vehicles-2.jpg", items: [["Full Vehicle Inspection & Diag", 1800], ["Weekend Sport Coupe Hire", 4500]] },
    { id: "island4x4", cat: "vehicles", featured: false, name: "Island 4x4 & SUV Hire", meta: "7-Seater & Family SUVs · Tamarin", badge: "Free Child Seat", dist: 3.5, rating: "4.9", revs: 134, lng: 57.3745, lat: -20.3285, img: "photos/shop-vehicles-3.jpg", items: [["7-Seater Family SUV (Per Day)", 2600], ["Roof Rack & Cooler Kit", 450]] },
    { id: "plaisancedrive", cat: "vehicles", featured: false, name: "Plaisance Executive Drive", meta: "SSR Airport Transfers · Mahébourg", badge: "24/7 Pickup", dist: 4.2, rating: "4.8", revs: 205, lng: 57.6995, lat: -20.4092, img: "photos/shop-vehicles-4.jpg", items: [["Private SSR Airport Transfer", 1600], ["Executive Sedan Full Day", 3200]] },
    { id: "phoenixauto", cat: "vehicles", featured: false, name: "Phoenix Performance Auto", meta: "Detailing & Dealership · Phoenix", badge: "Verified Dealer", dist: 2.5, rating: "4.9", revs: 84, lng: 57.4962, lat: -20.2865, img: "photos/shop-vehicles-5.jpg", items: [["Ceramic Coat & Interior Detail", 2900], ["Pre-Purchase Mechanical Check", 1200]] },

    // 7. KIDS & FAMILY (6 shops)
    { id: "petitdodo", cat: "kids", featured: true, name: "Petit Dodo Kids", meta: "Baby & Toddler Boutique · Bagatelle", badge: "Delivers today", dist: 1.7, rating: "4.9", revs: 149, lng: 57.4938, lat: -20.2238, img: "photos/shop-kids-1.jpg", items: [["Plush Safari Montessori Set", 890], ["Illustrated Kreol & EN Picture Book", 380]] },
    { id: "boisjeux", cat: "kids", featured: false, name: "Atelier Bois & Jeux", meta: "Wooden Educational Toys · Curepipe", badge: "Eco Safe", dist: 2.0, rating: "5.0", revs: 112, lng: 57.5270, lat: -20.3175, img: "photos/shop-kids-2.jpg", items: [["Wooden Train & Station Set", 1450], ["Rainbow Stacking Blocks", 690]] },
    { id: "playbox", cat: "kids", featured: false, name: "PlayBox Caudan", meta: "Figures, Puzzles & Games · Port Louis", badge: "Delivers today", dist: 0.6, rating: "4.8", revs: 127, lng: 57.4970, lat: -20.1614, img: "photos/shop-kids-3.jpg", items: [["Collector Adventure Figures Pack", 1150], ["Family Board Game Classic", 950]] },
    { id: "cocondoux", cat: "kids", featured: false, name: "Cocon Doux Layette", meta: "Organic Cotton Babywear · Quatre Bornes", badge: "Made in MU", dist: 1.5, rating: "4.9", revs: 93, lng: 57.4780, lat: -20.2642, img: "photos/shop-kids-4.jpg", items: [["Cozy Knit Bear Romper", 980], ["Organic Muslin Swaddle (2-Pack)", 720]] },
    { id: "lagonkids", cat: "kids", featured: false, name: "Lagon Kids Swim & Sun", meta: "UV Swimwear & Pool Floats · Grand Baie", badge: "Beach Ready", dist: 3.1, rating: "4.8", revs: 76, lng: 57.5810, lat: -20.0095, img: "photos/shop-kids-5.jpg", items: [["UPF 50+ Kids Swim Set & Ring", 850], ["Polarized Kids Sunnies", 420]] },
    { id: "explorateurs", cat: "kids", featured: false, name: "Les Petits Explorateurs", meta: "Kids Fashion & School Gear · Rose Hill", badge: "Delivers today", dist: 1.8, rating: "4.9", revs: 108, lng: 57.4688, lat: -20.2456, img: "photos/cat-kids.jpg", items: [["Cotton Everyday Play Outfit", 790], ["Junior Ergonomic Backpack", 1100]] }
  ];
})();
