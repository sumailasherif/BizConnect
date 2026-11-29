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

    // 1. FOOD & CAFÉS (Real Mauritian Bakeries, Cafés & Mall Anchors)
    { id: "chelseas", cat: "food", featured: true, name: "Chelsea's Cup N Cake", meta: "Artisan Patisserie · Curepipe", tagline: "Handcrafted celebration cakes, cupcakes & sweet boxes baked fresh in Curepipe.", badge: "Delivers today", dist: 1.1, rating: "5.0", revs: 186, lng: 57.5259, lat: -20.3163, img: "photos/shop-chelseas.jpg", items: [["Signature Chocolate Fudge Cake", 950], ["Red Velvet Cupcakes (Box of 6)", 480]] },
    { id: "dodo", cat: "food", featured: true, name: "Artisan Coffee", meta: "Bagatelle Mall · Moka", tagline: "Mauritius's favourite specialty coffee house inside Bagatelle Mall & La Croisette.", badge: "Bagatelle Mall", dist: 0.8, rating: "4.9", revs: 312, lng: 57.4958, lat: -20.2244, img: "photos/shop-dodo-cafe.jpg", items: [["Single-Origin Roasted Beans 250g", 420], ["Iced Vanilla Oat Latte", 190]] },
    { id: "fournil", cat: "food", featured: true, name: "Le Fournil Bakery", meta: "Pointe aux Canonniers · Grand Baie", tagline: "Authentic French boulangerie — early-morning baguettes, croissants & fruit tarts.", badge: "Fresh daily", dist: 1.4, rating: "4.8", revs: 164, lng: 57.5625, lat: -20.0052, img: "photos/shop-le-fournil.jpg", items: [["Artisan Butter Croissants (4)", 280], ["Warm Baguette Tradition", 65]] },
    { id: "laflore", cat: "food", featured: false, name: "La Flore Boodhoo", meta: "La Paix Street · Port Louis", tagline: "Historic Port Louis pastry shop famous for Mauritian gateaux, samoussas & chai.", badge: "Delivers today", dist: 0.6, rating: "5.0", revs: 245, lng: 57.5040, lat: -20.1622, img: "photos/shop-food-1.jpg", items: [["Mauritian Samoussas (Box of 12)", 180], ["Gato Pima & Chai Box", 150]] },
    { id: "levain", cat: "food", featured: false, name: "Vida e Caffè", meta: "Tribeca Mall · Trianon", tagline: "Vibrant espresso bar, freshly baked muffins & toasties at Tribeca Mall.", badge: "Tribeca Mall", dist: 2.3, rating: "4.9", revs: 178, lng: 57.4895, lat: -20.2528, img: "photos/shop-food-2.jpg", items: [["Caffè Latte & Belgian Muffin Duo", 260], ["Artisan Sourdough Toastie", 290]] },
    { id: "atelierbistro", cat: "food", featured: false, name: "LUX* Café Caudan", meta: "Le Caudan Waterfront · Port Louis", tagline: "In-house roasted island blends, cold brews & harbourside lunches at Caudan Waterfront.", badge: "Caudan · Open", dist: 0.7, rating: "4.8", revs: 192, lng: 57.4988, lat: -20.1618, img: "photos/shop-food-3.jpg", items: [["Signature Island Cold Brew", 210], ["Palm Heart & Smoked Marlin Salad", 450]] },
    { id: "barachois", cat: "food", featured: false, name: "Kuumba Coffee", meta: "Cap Tamarin · Tamarin", tagline: "West-coast specialty coffee, smoothie bowls & brunch at Cap Tamarin.", badge: "Cap Tamarin", dist: 3.8, rating: "4.9", revs: 154, lng: 57.3718, lat: -20.3264, img: "photos/shop-food-4.jpg", items: [["Tropical Passionfruit Cheesecake", 320], ["Cold-Pressed Pineapple Mint", 160]] },

    // 2. PHONES & TECH (Real Mauritian Electronics Stores & Mall Anchors)
    { id: "sjtech", cat: "phones", featured: true, name: "Galaxy Electronics", meta: "Phoenix Mall · Phoenix", tagline: "Official smartphones, appliances & warranty support at Phoenix Mall.", badge: "Phoenix Mall", dist: 1.6, rating: "4.9", revs: 274, lng: 57.4978, lat: -20.2838, img: "photos/shop-tech-hub.jpg", items: [["Samsung Galaxy S24 256GB", 35900], ["Fast 25W USB-C Charger", 950]] },
    { id: "istorebag", cat: "phones", featured: false, name: "iShop by Leal", meta: "Bagatelle Mall · Moka", tagline: "Apple Authorised Reseller in Mauritius — iPhone, Mac, iPad & genuine accessories.", badge: "Bagatelle Mall", dist: 2.1, rating: "4.9", revs: 310, lng: 57.4952, lat: -20.2248, img: "photos/shop-phones-3.jpg", items: [["AirPods Pro (USB-C) Sealed", 11900], ["MagSafe Clear Case", 1950]] },
    { id: "ebenemac", cat: "phones", featured: false, name: "Courts Mammouth", meta: "Tribeca Mall · Trianon", tagline: "Laptops, workstations, smart TVs & home tech at Tribeca Mall.", badge: "Tribeca Mall", dist: 2.4, rating: "4.8", revs: 289, lng: 57.4892, lat: -20.2535, img: "photos/shop-phones-2.jpg", items: [["MacBook Air M2 16GB / 512GB", 56500], ["Ergonomic Aluminium Laptop Stand", 1650]] },
    { id: "plmobile", cat: "phones", featured: false, name: "CSmart Home & Tech", meta: "Le Caudan Waterfront · Port Louis", tagline: "Smart home gadgets, wearables & unlocked phones at Caudan Waterfront.", badge: "Caudan · Open", dist: 0.9, rating: "4.8", revs: 143, lng: 57.4982, lat: -20.1612, img: "photos/shop-phones-1.jpg", items: [["Smart Home Wi-Fi Camera", 2490], ["Tempered Privacy Glass", 450]] },
    { id: "gbgadget", cat: "phones", featured: false, name: "361° Electronics", meta: "Grand Baie La Croisette · Grand Baie", tagline: "Tech, audio gear & smart appliances at Grand Baie La Croisette.", badge: "La Croisette", dist: 3.2, rating: "4.8", revs: 177, lng: 57.5735, lat: -20.0175, img: "photos/shop-phones-4.jpg", items: [["Portable SSD 1TB Rugged", 4800], ["Wireless Travel Powerbank", 1850]] },
    { id: "rhphone", cat: "phones", featured: false, name: "Apex Digital", meta: "La City Trianon · Quatre Bornes", tagline: "Authorised Apple & IT specialist at La City Trianon.", badge: "La City Trianon", dist: 1.9, rating: "4.8", revs: 126, lng: 57.4862, lat: -20.2612, img: "photos/shop-phones-5.jpg", items: [["iPad 10th Gen Wi-Fi 64GB", 21900], ["Braided USB-C Charge Cable", 890]] },

    // 3. FASHION & BOUTIQUES (Real Mauritian Designers & Mall Stores)
    { id: "goyco", cat: "fashion", featured: true, name: "My Pop-Up Store", meta: "Bagatelle Mall · Moka", tagline: "Concept boutique showcasing 100+ local Mauritian designers, resort wear & jewellery.", badge: "100% Local Designers", dist: 1.2, rating: "4.9", revs: 218, lng: 57.4955, lat: -20.2242, img: "photos/shop-goyco.jpg", items: [["Mauritian Artisan Gold Drop Earrings", 650], ["Linen Wrap Resort Dress", 1850]] },
    { id: "tropique", cat: "fashion", featured: false, name: "Body & Soul Mauritius", meta: "Grand Baie La Croisette · Grand Baie", tagline: "Iconic Mauritian island lifestyle & cotton resort wear at La Croisette.", badge: "La Croisette", dist: 2.8, rating: "4.9", revs: 194, lng: 57.5741, lat: -20.0172, img: "photos/shop-fashion-1.jpg", items: [["Pure Linen Breeze Shirt", 1650], ["Tailored Island Chino Shorts", 1290]] },
    { id: "filcoton", cat: "fashion", featured: false, name: "Maille Street", meta: "So'flo Mall · Floreal, Curepipe", tagline: "Heritage Mauritian knitwear, linen & womenswear at So'flo Mall.", badge: "So'flo Mall", dist: 1.7, rating: "4.8", revs: 134, lng: 57.5088, lat: -20.3118, img: "photos/shop-fashion-2.jpg", items: [["Fine Cotton Knit Cardigan", 1590], ["Handwoven Raffia Belt", 580]] },
    { id: "rueroyale", cat: "fashion", featured: false, name: "Le Craft Market Caudan", meta: "Le Caudan Waterfront · Port Louis", tagline: "Authentic Mauritian textiles, hand-woven bags & artisan apparel at Caudan.", badge: "Caudan Craft", dist: 0.6, rating: "4.9", revs: 262, lng: 57.4979, lat: -20.1615, img: "photos/shop-fashion-3.jpg", items: [["Handwoven Vacacoas Tote Bag", 790], ["Embroidered Cotton Tunic", 1450]] },
    { id: "sablesoie", cat: "fashion", featured: false, name: "Island Haze", meta: "Cascavelle Shopping Mall · Flic en Flac", tagline: "Surf, beach & casual island apparel at Cascavelle Shopping Mall.", badge: "Cascavelle Mall", dist: 3.6, rating: "4.8", revs: 143, lng: 57.3985, lat: -20.2786, img: "photos/shop-fashion-4.jpg", items: [["UV Beach Shirt", 1390], ["Polarized Island Sunglasses", 950]] },
    { id: "phoenixloft", cat: "fashion", featured: false, name: "Woolworths Mauritius", meta: "Phoenix Mall · Phoenix", tagline: "Quality everyday menswear, womenswear & organic cotton basics at Phoenix Mall.", badge: "Phoenix Mall", dist: 2.2, rating: "4.8", revs: 211, lng: 57.4980, lat: -20.2835, img: "photos/shop-fashion-5.jpg", items: [["Pure Cotton Crew Tee (3-Pack)", 1350], ["Oxford Button-Down Shirt", 1650]] },

    // 4. SALONS & SPA (Real Mauritian Spas & Mall Salons — Bookable)
    { id: "lagon", cat: "salons", featured: true, name: "L'Occitane Beauty Lounge", meta: "Le Caudan Waterfront · Port Louis", tagline: "Botanical facials, hand rituals & skincare consultations at Caudan Waterfront.", badge: "Caudan · Bookable", dist: 0.8, rating: "4.9", revs: 192, lng: 57.4984, lat: -20.1611, img: "photos/shop-salons-6.jpg", bookable: true, items: [["Shea & Immortelle Glow Facial", 1850], ["Express Hand & Nail Care", 750]] },
    { id: "ateliercut", cat: "salons", featured: false, name: "The Barber Shop La Croisette", meta: "Grand Baie La Croisette · Grand Baie", tagline: "Precision fades, beard sculpting & hot-towel shaves at Grand Baie La Croisette.", badge: "La Croisette", dist: 2.9, rating: "4.8", revs: 168, lng: 57.5738, lat: -20.0178, img: "photos/shop-salons-3.jpg", bookable: true, items: [["Skin Fade & Beard Sculpt", 450], ["Hot Towel Shave Ritual", 500]] },
    { id: "zenspa", cat: "salons", featured: true, name: "Johaness Spa", meta: "Bagatelle Mall · Shop 20, Moka", tagline: "Premier Mauritian wellness spa at Bagatelle Mall — massages, facials & body rituals.", badge: "Bagatelle Mall", dist: 1.8, rating: "5.0", revs: 264, lng: 57.4950, lat: -20.2245, img: "photos/shop-salons-4.jpg", bookable: true, items: [["60-Min Aromatherapy Massage", 1600], ["Hydra-Glow Botanical Facial", 1850]] },
    { id: "studiomiroir", cat: "salons", featured: false, name: "Looks Hair Studio", meta: "Tribeca Mall · Trianon", tagline: "Colour, balayage, keratin & styling specialists inside Tribeca Mall.", badge: "Tribeca Mall", dist: 2.1, rating: "4.9", revs: 139, lng: 57.4898, lat: -20.2530, img: "photos/shop-salons-1.jpg", bookable: true, items: [["Gloss & Cut Package", 1250], ["Botanical Hair Spa Mask", 800]] },
    { id: "rosevelours", cat: "salons", featured: false, name: "So'flo Beauty & Nail Bar", meta: "So'flo Mall · Floreal, Curepipe", tagline: "Gel manicures, brow lamination & blowout bar at boutique So'flo Mall.", badge: "So'flo Mall", dist: 1.6, rating: "4.8", revs: 107, lng: 57.5092, lat: -20.3115, img: "photos/shop-salons-2.jpg", bookable: true, items: [["Gel Manicure & Nail Art", 900], ["Brow Lamination & Tint", 650]] },
    { id: "bellemarehair", cat: "salons", featured: false, name: "Coeur de Ville Hair & Spa", meta: "Coeur de Ville · Centre de Flacq", tagline: "East-coast hair smoothing, scalp detox & styling at Coeur de Ville Flacq.", badge: "Slots today", dist: 4.1, rating: "4.9", revs: 95, lng: 57.7195, lat: -20.1932, img: "photos/shop-salons-5.jpg", bookable: true, items: [["Keratin Smoothing Ritual", 2200], ["Scalp Detox & Blowdry", 780]] },

    // 5. HOME & LIVING (Real Mauritian Home, DIY & Lifestyle Stores)
    { id: "bookcourt", cat: "home", featured: true, name: "Bookcourt", meta: "Le Caudan Waterfront & Bagatelle Mall", tagline: "Mauritius's leading bookstore for island literature, stationery, art & gifts.", badge: "Caudan & Bagatelle", dist: 0.5, rating: "4.9", revs: 242, lng: 57.4977, lat: -20.1609, img: "photos/shop-bookcourt.jpg", items: [["Mauritius Coffee-Table Atlas", 1350], ["Linen Hardcover Journal", 480]] },
    { id: "vaneron", cat: "home", featured: false, name: "Espace Maison", meta: "La City Trianon & Bo'Valon Mall", tagline: "Mauritius's favourite garden, indoor plants, home décor & DIY superstore.", badge: "La City Trianon", dist: 1.9, rating: "4.9", revs: 316, lng: 57.4865, lat: -20.2615, img: "photos/shop-home-5.jpg", items: [["Potted Tropical Monstera", 490], ["Matte Ceramic Planter", 550]] },
    { id: "maisonteck", cat: "home", featured: false, name: "Mr. Bricolage Mauritius", meta: "Trianon & Curepipe", tagline: "Home improvement, lighting, outdoor teak & storage across Mauritius.", badge: "Delivers today", dist: 2.3, rating: "4.8", revs: 188, lng: 57.4875, lat: -20.2625, img: "photos/shop-home-1.jpg", items: [["Outdoor Teak Side Table", 4900], ["LED Warm Floor Lamp", 2450]] },
    { id: "nordik", cat: "home", featured: false, name: "Sofap Inspirations", meta: "Tribeca Mall · Trianon", tagline: "Mauritian-made designer paints, wall finishes & modern home accents at Tribeca Mall.", badge: "Tribeca Mall", dist: 2.0, rating: "4.9", revs: 124, lng: 57.4894, lat: -20.2532, img: "photos/shop-home-2.jpg", items: [["Tropical Matte Interior Paint 4L", 1690], ["Textured Decor Accent Tray", 890]] },
    { id: "villaveranda", cat: "home", featured: false, name: "Conforama Mauritius", meta: "Bagatelle Mall · Moka", tagline: "Sofas, bedroom sets, rugs & island living furniture at Bagatelle Mall.", badge: "Bagatelle Mall", dist: 2.1, rating: "4.8", revs: 209, lng: 57.4945, lat: -20.2262, img: "photos/shop-home-3.jpg", items: [["Handwoven Jute Area Rug", 3900], ["Scented Vanilla Cane Candle", 590]] },
    { id: "qbhomeloft", cat: "home", featured: false, name: "Manjoo Home", meta: "Phoenix Mall & Tribeca Mall", tagline: "Trusted Mauritian family brand for curtains, bedding, rugs & storage.", badge: "Phoenix Mall", dist: 1.5, rating: "4.8", revs: 167, lng: 57.4975, lat: -20.2840, img: "photos/shop-home-4.jpg", items: [["Woven Seagrass Basket Set", 980], ["Cotton Percale Sheet Set", 1450]] },

    // 6. VEHICLES & RENTALS (Real Mauritian Car Rentals & Dealerships — Bookable)
    { id: "lagonauto", cat: "vehicles", featured: true, bookable: true, name: "Maki Car Rental", meta: "Grand Baie & SSR Airport", tagline: "Top-rated local Mauritius car hire with hotel delivery & zero hidden fees.", badge: "Instant Book", dist: 1.8, rating: "4.9", revs: 262, lng: 57.5680, lat: -20.0085, img: "photos/cat-car-rental.jpg", items: [["Compact Automatic (Per Day)", 1450], ["SSR Airport Delivery Add-On", 600]] },
    { id: "plcitycars", cat: "vehicles", featured: false, bookable: true, name: "Sixt Car Rental (Leal)", meta: "Pailles · Port Louis & SSR Airport", tagline: "Hybrid, compact & executive fleet backed by Leal Group across Mauritius.", badge: "24/7 Support", dist: 1.2, rating: "4.8", revs: 198, lng: 57.4820, lat: -20.1920, img: "photos/shop-vehicles-1.jpg", items: [["City Hatchback Rental (Day)", 1550], ["3-Day Island Explorer Package", 4200]] },
    { id: "mokaprestige", cat: "vehicles", featured: false, bookable: true, name: "ABC Motors Servicing", meta: "Port Louis & Moka", tagline: "Authorised vehicle servicing, diagnostics & certified pre-owned inspections.", badge: "Verified Dealer", dist: 1.5, rating: "4.9", revs: 215, lng: 57.5032, lat: -20.1720, img: "photos/shop-vehicles-2.jpg", items: [["Full Vehicle Inspection & Diag", 1800], ["Scheduled Periodic Maintenance", 3900]] },
    { id: "island4x4", cat: "vehicles", featured: false, bookable: true, name: "First Car Rental Mauritius", meta: "Cascavelle · Flic en Flac & Airport", tagline: "7-seater family SUVs & automatic hatchbacks on the west coast and airport.", badge: "Free Child Seat", dist: 3.5, rating: "4.8", revs: 154, lng: 57.3980, lat: -20.2790, img: "photos/shop-vehicles-3.jpg", items: [["7-Seater Family SUV (Per Day)", 2600], ["Compact Crossover (Per Day)", 1850]] },
    { id: "plaisancedrive", cat: "vehicles", featured: false, bookable: true, name: "Pingouin Car Rental", meta: "SSR International Airport · Plaine Magnien", tagline: "Direct Counter 9 pickup at SSR Airport — 24/7 airport handovers.", badge: "SSR Airport Desk", dist: 4.2, rating: "4.9", revs: 285, lng: 57.6830, lat: -20.4300, img: "photos/shop-vehicles-4.jpg", items: [["Airport Counter Automatic (Day)", 1500], ["7-Day Unlimited Km Hire", 9500]] },
    { id: "phoenixauto", cat: "vehicles", featured: false, bookable: true, name: "Axess Auto Care", meta: "Bagatelle · Moka & Pailles", tagline: "Professional auto detailing, tyre alignment & mechanical checks near Bagatelle.", badge: "Bagatelle Area", dist: 2.0, rating: "4.9", revs: 144, lng: 57.4880, lat: -20.2150, img: "photos/shop-vehicles-5.jpg", items: [["Ceramic Coat & Interior Detail", 2900], ["Pre-Purchase Mechanical Check", 1500]] },

    // 7. KIDS & FAMILY (Real Mauritian Mall Toy & Kids Boutiques)
    { id: "petitdodo", cat: "kids", featured: true, name: "Tape à l'Oeil", meta: "Tribeca Mall · Trianon", tagline: "Stylish baby & kids fashion from newborn to 16 years at Tribeca Mall.", badge: "Tribeca Mall", dist: 1.7, rating: "4.9", revs: 169, lng: 57.4896, lat: -20.2531, img: "photos/shop-kids-1.jpg", items: [["Organic Cotton Kids Outfit", 890], ["Toddler Denim & Tee Set", 950]] },
    { id: "boisjeux", cat: "kids", featured: false, name: "Meem Baby & Kids", meta: "Cascavelle Shopping Mall · Flic en Flac", tagline: "Curated wooden educational toys, nursery essentials & baby gifts at Cascavelle.", badge: "Cascavelle Mall", dist: 3.4, rating: "5.0", revs: 112, lng: 57.3982, lat: -20.2784, img: "photos/shop-kids-2.jpg", items: [["Wooden Montessori Train Set", 1450], ["Rainbow Stacking Blocks", 690]] },
    { id: "playbox", cat: "kids", featured: false, name: "Toys \"R\" Us Mauritius", meta: "Bagatelle Mall & Phoenix Mall", tagline: "Mauritius's biggest selection of LEGO, board games, puzzles & outdoor play.", badge: "Bagatelle & Phoenix", dist: 1.9, rating: "4.9", revs: 247, lng: 57.4954, lat: -20.2246, img: "photos/shop-kids-3.jpg", items: [["Creative Building Bricks Box", 1250], ["Family Classic Board Game", 950]] },
    { id: "cocondoux", cat: "kids", featured: false, name: "Orchestra Mauritius", meta: "Bagatelle Mall · Moka", tagline: "Maternity, baby layette, strollers & children's shoes at Bagatelle Mall.", badge: "Bagatelle Mall", dist: 2.0, rating: "4.9", revs: 153, lng: 57.4951, lat: -20.2249, img: "photos/shop-kids-4.jpg", items: [["Newborn Cotton Romper Duo", 980], ["Organic Muslin Swaddle (2-Pack)", 720]] },
    { id: "lagonkids", cat: "kids", featured: false, name: "Decathlon Kids & Swim", meta: "Bagatelle Mall & La Croisette", tagline: "UV 50+ kids swimwear, snorkel masks, scooters & bicycles across Mauritius.", badge: "Bagatelle & North", dist: 2.1, rating: "4.9", revs: 318, lng: 57.4962, lat: -20.2255, img: "photos/shop-kids-5.jpg", items: [["UV 50+ Kids Swim Set & Goggles", 850], ["Easybreath Kids Snorkel Mask", 1190]] },
    { id: "explorateurs", cat: "kids", featured: false, name: "Miniso Mauritius", meta: "Tribeca Mall & Grand Baie La Croisette", tagline: "Plushies, stationery, school accessories & lifestyle gifts.", badge: "Tribeca & La Croisette", dist: 1.8, rating: "4.8", revs: 208, lng: 57.4893, lat: -20.2529, img: "photos/cat-kids.jpg", items: [["Soft Plush Companion", 590], ["Junior School Backpack", 990]] }
  ];
})();
