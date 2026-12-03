/* BizKonet translations — English, Français, Kreol Morisien.
 *
 * How it works (no page markup needs to change):
 * - Each row below is: T("English text", "French", "Kreol").
 * - When the language changes (your flag menu calls setLang), every text,
 *   placeholder, alt text and button label on the page that matches an
 *   English row is swapped. Choosing English puts the originals back.
 * - Text added later by the page (AI chat replies, button labels) is
 *   translated automatically as it appears.
 * - Same English word, different meaning? Use the element's data-text name:
 *   T("#cats.7", "Maison", "Lakaz") only changes the element with data-text="cats.7".
 * - Text with a changing part: use {1}, {2}, e.g. T('Code sent to {1} via Resend', ...).
 * - Names of shops, places, prices and numbers are left as they are.
 *
 * To add a language later: add a column and a flag button.
 * The Kreol and French here should be checked by a native speaker before launch.
 */
(function () {
  var D = { fr: {}, mfe: {} };
  function T(en, fr, mfe) { D.fr[en] = fr; D.mfe[en] = mfe; }

  /* ───────────── Page titles ───────────── */
  T("BizKonet — Every Mauritian business, one intelligent app", "BizKonet — Chaque entreprise mauricienne, une seule app intelligente", "BizKonet — Tou bisnis morisien, enn sel app entelizan");
  T("BizKonet — Sign in or Sign up", "BizKonet — Connexion ou inscription", "BizKonet — Konekte ouswa enskri");
  T("BizKonet — Home", "BizKonet — Accueil", "BizKonet — Lakey");
  T("BizKonet — Account", "BizKonet — Compte", "BizKonet — Kont");
  T("BizKonet — Privacy Policy", "BizKonet — Politique de confidentialité", "BizKonet — Polisi konfidansialite");
  T("BizKonet — Terms of Service", "BizKonet — Conditions d'utilisation", "BizKonet — Kondision servis");

  /* ───────────── Landing page (business.html) — 2026-12-02 cleanup ───────────── */
  T("Book a", "Réservez un", "Rezerv enn");
  T("salon, tailor or repair", "salon, tailleur ou réparateur", "salon, tayer ouswa reparater");
  T("in two taps.", "en deux gestes.", "dan de tap.");
  T("Pick a time that suits you. The shop confirms on WhatsApp.", "Choisissez l'heure qui vous convient. La boutique confirme sur WhatsApp.", "Swazir ler ki konvenir ou. Laboutik konfirm lor WhatsApp.");
  T("Run your shop with", "Gérez votre boutique avec un", "Gere ou laboutik ar");
  T("real profit", "vrai bénéfice", "vre profi");
  T("in Rs.", "en Rs.", "an Rs.");
  T("Snap supplier bills, keep stock up to date and post to Facebook and WhatsApp in one tap.", "Photographiez les factures fournisseurs, gardez le stock à jour et publiez sur Facebook et WhatsApp en un geste.", "Pran foto faktir fourniser, gard stok azour ek poste lor Facebook ek WhatsApp dan enn tap.");
  T("One app for buying and selling in Mauritius", "Une seule app pour acheter et vendre à Maurice", "Enn sel app pou aste ek vann dan Moris");
  T("No more \"PM for price\" or orders lost in the comments.", "Fini les « PM pour le prix » et les commandes perdues dans les commentaires.", "Fini « PM pou pri » ek komann ki perdi dan komanter.");
  T("For shoppers", "Pour les acheteurs", "Pou asteter");
  T("See the real price before you message", "Voyez le vrai prix avant d'écrire", "Get vre pri avan ou ekrir");
  T("Prices and stock shown", "Prix et stock affichés", "Pri ek stok afise");
  T("No guessing", "Sans deviner", "Pa bizin devine");
  T("Book a service", "Réserver un service", "Rezerv enn servis");
  T("2 taps", "2 gestes", "2 tap");
  T("Verified local shops", "Boutiques locales vérifiées", "Laboutik lokal verifie");
  T("Real businesses", "Vraies entreprises", "Vre bisnis");
  T("Explore shops →", "Explorer les boutiques →", "Explor laboutik →");
  T("For shop owners", "Pour les commerçants", "Pou bann proprieter laboutik");
  T("Orders, stock and profit on one screen", "Commandes, stock et bénéfice sur un seul écran", "Komann, stok ek profi lor enn sel ekran");
  T("WhatsApp and Facebook orders", "Commandes WhatsApp et Facebook", "Komann WhatsApp ek Facebook");
  T("In one place", "Au même endroit", "Dan enn sel plas");
  T("Snap a supplier bill", "Photographiez une facture fournisseur", "Pran foto enn faktir fournisser");
  T("Stock updated", "Stock mis à jour", "Stok azour");
  T("Profit and 15% VAT", "Bénéfice et TVA 15 %", "Profi ek TVA 15%");
  T("In Rs", "En Rs", "An Rs");
  T("Open your free shop →", "Ouvrez votre boutique gratuite →", "Ouver ou laboutik gratis →");
  T("Open your free shop in 2 minutes", "Ouvrez votre boutique gratuite en 2 minutes", "Ouver ou laboutik gratis dan 2 minit");
  T("Add your products, share one link on WhatsApp and start taking orders.", "Ajoutez vos produits, partagez un lien sur WhatsApp et recevez vos premières commandes.", "Azout ou prodwi, partaz enn lien lor WhatsApp ek koumans pran komann.");
  T("Open my free shop", "Ouvrir ma boutique gratuite", "Ouver mo laboutik gratis");
  T("Browse shops near me", "Voir les boutiques près de moi", "Get laboutik pre kot mwa");

  /* ───────────── Landing: feature boxes + footer (2026-12-02) ───────────── */
  T("Built for how Mauritius buys and sells", "Pensé pour la façon dont Maurice achète et vend", "Fer pou fason Moris aste ek vann");
  T("Supplier bill", "Facture fournisseur", "Faktir fourniser");
  T("Flour 25 kg", "Farine 25 kg", "Lafarinn 25 kg");
  T("Butter ×12", "Beurre ×12", "Diber ×12");
  T("✓ Stock & profit updated", "✓ Stock et bénéfice à jour", "✓ Stok ek profi azour");
  T("Snap a bill, stock updates itself", "Photographiez une facture, le stock se met à jour", "Pran foto enn faktir, stok met li azour tousel");
  T("Point your camera at a supplier bill. Items, prices and VAT go straight into your stock and profit.", "Pointez la caméra sur une facture fournisseur. Articles, prix et TVA vont directement dans votre stock et votre bénéfice.", "Pwint ou kamera lor enn faktir fourniser. Zafer, pri ek TVA al direk dan ou stok ek profi.");
  T("Print your business breakdown PDF", "Imprimez votre bilan PDF en un clic", "Inprim ou PDF bilan bisnis an enn klik");
  T("Export a clean monthly PDF with your sales, stock costs, 15% MRA VAT, and real net profit in Rs.", "Exportez un PDF mensuel clair avec vos ventes, coûts de stock, TVA MRA 15% et bénéfice net réel en Rs.", "Export enn PDF sak mwa ar ou lavant, kou stok, TVA MRA 15% ek vre profi net an Rs.");
  T("Business Breakdown", "Bilan d'activité", "Bilan Bisnis");
  T("Gross Sales", "Ventes brutes", "Lavant brit");
  T("Stock & Cost", "Stock & Coûts", "Stok ek Kou");
  T("Net Profit", "Bénéfice net", "Profi net");
  T("Bagatelle · Shops near you", "Bagatelle · Boutiques près de vous", "Bagatelle · Laboutik pre kot ou");
  T("Live Map", "Carte en direct", "Kart an direk");
  T("350 m · 4 min · Open now", "350 m · 4 min · Ouvert", "350 m · 4 min · Ouver");
  T("Directions →", "Itinéraire →", "Direksion →");
  T("Bakery", "Boulangerie", "Boulanzri");
  T("Tailor", "Tailleur", "Tayer");
  T("Salon", "Salon", "Salon");
  T("Discover shops around you", "Découvrez les boutiques autour de vous", "Dekouver laboutik otour ou");
  T("One scan of your area shows verified local shops and services nearby, with directions inside the app.", "Un scan de votre quartier affiche les boutiques et services locaux vérifiés à proximité, avec l'itinéraire dans l'app.", "Enn sel scan ou landrwa montre laboutik ek servis lokal verifie pre kot ou, ar direksion dan app.");
  T("Fresh cakes today 🎂", "Gâteaux frais aujourd'hui 🎂", "Gato fre zordi 🎂");
  T("Rs 450 · Order on WhatsApp", "Rs 450 · Commandez sur WhatsApp", "Rs 450 · Komann lor WhatsApp");
  T("Post once, everywhere", "Publiez une fois, partout", "Poste enn fwa, partou");
  T("Write one post (or let Koudeme AI write it) and share the same price and photo to Facebook, WhatsApp and Instagram.", "Écrivez une publication (ou laissez Koudeme AI l'écrire) et partagez le même prix et la même photo sur Facebook, WhatsApp et Instagram.", "Ekrir enn post (ouswa les Koudeme AI ekrir li) ek partaz mem pri ek mem foto lor Facebook, WhatsApp ek Instagram.");
  T("Every Mauritian business, one simple app. Find real local shops, or run yours with orders, stock and profit in Rs.", "Chaque entreprise mauricienne, une seule app simple. Trouvez de vrais commerces locaux, ou gérez le vôtre : commandes, stock et bénéfice en Rs.", "Tou bisnis morisien, enn sel app sinp. Trouv vre laboutik lokal, ouswa gere pou ou ar komann, stok ek profi an Rs.");
  T("Open a free shop", "Ouvrir une boutique gratuite", "Ouver enn laboutik gratis");
  T("Explore shops", "Explorer les boutiques", "Explor laboutik");
  T("#foot.shop", "Acheter", "Aste");
  T("Marketplace", "Marché", "Bazar");
  T("Book a service", "Réserver un service", "Rezerv enn servis");
  T("Live map & directions", "Carte en direct et itinéraire", "Kart an dirak ek direksion");
  T("Resell (verified members)", "Resell (membres vérifiés)", "Resell (manb verifie)");
  T("For business", "Pour les entreprises", "Pou bisnis");
  T("Business dashboard", "Tableau de bord", "Tablo-bor bisnis");
  T("Insights & MRA VAT guide", "Analyses et guide TVA MRA", "Analiz ek gid TVA MRA");
  T("Take the tour", "Faire la visite", "Fer vizit");
  T("Your account", "Votre compte", "Ou kont");
  T("Privacy Policy", "Politique de confidentialité", "Polisi konfidansialite");
  T("Terms of Service", "Conditions d'utilisation", "Kondision servis");
  T("AI Promise", "Engagement IA", "Promes AI");
  T("Pay your way", "Payez comme vous voulez", "Pey kouma ou le");
  T("Cash on delivery", "Espèces à la livraison", "Kas kan livre");
  T("© 2026 BizKonet Mauritius · Made in Mauritius 🇲🇺", "© 2026 BizKonet Mauritius · Fait à Maurice 🇲🇺", "© 2026 BizKonet Mauritius · Fer dan Moris 🇲🇺");

  /* ───────────── Landing infographic #island (2026-12-02) ───────────── */
  T("BizKonet across Mauritius", "BizKonet partout à Maurice", "BizKonet partou dan Moris");
  T("Every dot is a real local business already on our map.", "Chaque point est une vraie entreprise locale déjà sur notre carte.", "Sak pwin se enn vre bisnis lokal ki deza lor nou kart.");
  T("local businesses mapped", "entreprises locales sur la carte", "bisnis lokal lor kart");
  T("malls & shopping hubs", "centres commerciaux", "mall ek sant komersial");
  T("9 of 9", "9 sur 9", "9 lor 9");
  T("districts covered", "districts couverts", "distrik kouver");
  T("languages: EN, FR, Kreol", "langues : EN, FR, Kreol", "lang: EN, FR, Kreol");
  T("Businesses by district", "Entreprises par district", "Bisnis par distrik");
  T("Tap or hover a district to see it on the map.", "Touchez ou survolez un district pour le voir sur la carte.", "Tap ouswa pas lor enn distrik pou trouv li lor kart.");
  T("businesses in", "entreprises à", "bisnis dan");
  T("Show as table", "Afficher en tableau", "Montre kouma tablo");
  T("District", "District", "Distrik");
  T("#mu.businesses", "Entreprises", "Bisnis");
  T("#mu.share", "Part", "Par");
  T("Total", "Total", "Total");

  /* ───────────── /verify prompts & tips (2026-12-02) ───────────── */
  T("Tip: hold the phone at arm's length, face a window or a light, and keep only your face in view.", "Astuce : tenez le téléphone à bout de bras, face à une fenêtre ou une lumière, avec seulement votre visage dans le cadre.", "Konsey: tini telefonn lwin ar ou lebra, get vers enn lafnet ouswa enn limier, ek gard zis ou figir dan kad.");
  T("Tip: close your eyes fully for about one second, then open them. If you wear glasses, try taking them off.", "Astuce : fermez complètement les yeux environ une seconde, puis ouvrez-les. Si vous portez des lunettes, essayez de les enlever.", "Konsey: ferm ou lizie net pandan enn segonn, apre ouver zot. Si ou met linet, esey tir zot.");
  T("Tip: turn your head slowly like saying \"no\", far enough to see the side of your face, while keeping it inside the oval.", "Astuce : tournez lentement la tête comme pour dire « non », assez pour voir le côté de votre visage, en restant dans l'ovale.", "Konsey: tourn ou latet dousman kouma pou dir « non », ase pou trouv bor ou figir, me res dan oval-la.");
  T("Retake the ID card photo", "Reprendre la photo de la carte", "Repran foto lakart ID");
  T("Try the selfie again", "Refaire le selfie", "Refer selfie-la");
  T("Start again", "Recommencer", "Rekoumanse");
  T("Camera off", "Caméra éteinte", "Kamera tegn");
  T("Getting the checks ready…", "Préparation des vérifications…", "Pe prepar bann verifikasion…");
  T("Put your face inside the oval.", "Placez votre visage dans l'ovale.", "Met ou figir dan oval-la.");
  T("Close your eyes for a moment, then open them", "Fermez les yeux un instant, puis ouvrez-les", "Ferm ou lizie enn ti moman, apre ouver zot");
  T("Now open your eyes", "Ouvrez maintenant les yeux", "Aster ouver ou lizie");
  T("Turn your head slowly to one side", "Tournez lentement la tête d'un côté", "Tourn ou latet dousman enn kote");
  T("Now turn slowly the other way", "Tournez maintenant lentement de l'autre côté", "Aster tourn dousman lot kote");
  T("Look straight at the camera", "Regardez droit vers la caméra", "Get drwat dan kamera");
  T("All checks passed ✓", "Toutes les vérifications sont réussies ✓", "Tou verifikasion inn pase ✓");

  /* ───────────── /verify: ID card or passport (2026-12-02) ───────────── */
  T("Face Check + ID check", "Vérification du visage + pièce d'identité", "Verifikasion figir + ID");
  T("Which document will you use?", "Quel document allez-vous utiliser ?", "Ki dokiman ou pou servi?");
  T("Mauritian National ID card", "Carte d'identité nationale mauricienne", "Lakart ID nasional morisien");
  T("For citizens of Mauritius", "Pour les citoyens mauriciens", "Pou sitwayen Moris");
  T("Passport", "Passeport", "Paspor");
  T("For foreign residents and visitors", "Pour les résidents étrangers et les visiteurs", "Pou bann rezidan etranze ek viziter");
  T("Country that issued your passport", "Pays qui a délivré votre passeport", "Pei ki finn donn ou paspor");
  T("Choose a country…", "Choisissez un pays…", "Swazir enn pei…");
  T("Choose a country first", "Choisissez d'abord un pays", "Swazir enn pei avan");
  T("Your National Identity Card", "Votre carte d'identité nationale", "Ou lakart idantite nasional");
  T("Your passport", "Votre passeport", "Ou paspor");
  T("Lay the card flat in good light, fill the frame and avoid glare.", "Posez la carte à plat, avec une bonne lumière, en remplissant le cadre et sans reflet.", "Poz lakart plat dan bon limier, ranpli kad-la ek evit refle.");
  T("Open the page with your photo. Include the two lines of letters and < signs at the bottom, flat, in good light and without glare.", "Ouvrez la page avec votre photo. Incluez les deux lignes de lettres et de signes < en bas, à plat, avec une bonne lumière et sans reflet.", "Ouver paz ar ou foto. Met bann de lign let ek sinn < anba dan foto-la, plat, dan bon limier ek san refle.");
  T("📷 Take photo of ID card", "📷 Photographier la carte d'identité", "📷 Pran foto lakart ID");
  T("📷 Take photo of passport page", "📷 Photographier la page du passeport", "📷 Pran foto paz paspor");
  T("Face photo found on the document", "Photo du visage trouvée sur le document", "Foto figir trouve lor dokiman");
  T("Number read from the document", "Numéro lu sur le document", "Nimero lir lor dokiman");
  T("National ID number (14 characters)", "Numéro d'identité nationale (14 caractères)", "Nimero ID nasional (14 karakter)");
  T("Passport number", "Numéro de passeport", "Nimero paspor");
  T("Type it exactly as printed on your passport's photo page.", "Saisissez-le exactement comme sur la page photo de votre passeport.", "Tap li ekzakteman kouma li ekrir lor paz foto ou paspor.");
  T("Retake the photo", "Reprendre la photo", "Repran foto-la");
  T("Retake the document photo", "Reprendre la photo du document", "Repran foto dokiman");
  T("Selfie matches your document photo", "Le selfie correspond à la photo du document", "Selfie koresponn ar foto dokiman");
  T("This doesn't match the number we read on your document.", "Cela ne correspond pas au numéro lu sur votre document.", "Sa pa koresponn ar nimero nou finn lir lor ou dokiman.");
  T("I am 18 or older and agree to this one-time check for Resell, under the terms above.", "J'ai 18 ans ou plus et j'accepte cette vérification unique pour Resell, selon les conditions ci-dessus.", "Mo ena 18 an ouswa plis ek mo dakor ar sa verifikasion enn sel fwa pou Resell, dapre kondision anwar.");

  /* ───────────── /verify upload & OCR fixes (2026-12-02) ───────────── */
  T("🖼️ Upload from gallery", "🖼️ Importer depuis la galerie", "🖼️ Met depi galri");
  T("Choose the country that issued your passport first.", "Choisissez d'abord le pays qui a délivré votre passeport.", "Swazir pei ki finn donn ou paspor avan.");
  T("This photo can't be opened here (some phones save photos as HEIC). Use \"Take photo\", or upload a JPG or PNG, for example a screenshot of the photo.", "Cette photo ne peut pas être ouverte ici (certains téléphones enregistrent en HEIC). Utilisez « Prendre une photo » ou importez un JPG ou PNG, par exemple une capture d'écran de la photo.", "Sa foto-la pa kapav ouver isi (serten telefonn sov foto an HEIC). Servi « Pran foto », ouswa met enn JPG ouswa PNG, par egzanp enn screenshot foto-la.");
  T("Reading the ID number…", "Lecture du numéro…", "Pe lir nimero-la…");

  /* ───────────── Resell welcome screen + ID scan (2026-12-02) ───────────── */
  T("Welcome to", "Bienvenue sur", "Byenveni lor");
  T("Welcome,", "Bienvenue,", "Byenveni,");
  T("Connection issue", "Problème de connexion", "Problem koneksion");
  T("Verified members only · Cash on meetup · ID stays private", "Membres vérifiés uniquement · Paiement en main propre · Pièce d'identité privée", "Manb verifie selman · Kas lor rankont · ID reste prive");
  T("Welcome to Resell,", "Bienvenue sur Resell,", "Byenveni lor Resell,");
  T("Welcome to Resell 👋", "Bienvenue sur Resell 👋", "Byenveni lor Resell 👋");
  T("Buy and sell second-hand items with real, verified people near you in Mauritius.", "Achetez et vendez des articles d'occasion avec de vraies personnes vérifiées près de chez vous à Maurice.", "Aste ek vann zafer segonn-min ar vre dimounn verifie pre kot ou dan Moris.");
  T("Why use Resell", "Pourquoi utiliser Resell", "Kifer servi Resell");
  T("Sell in minutes", "Vendez en quelques minutes", "Vann dan detrwa minit");
  T("Snap a photo and Koudeme AI writes the title and details and suggests a fair price in Rs. Posting an ad is free.", "Prenez une photo : Koudeme AI rédige le titre et les détails et propose un prix juste en Rs. Publier une annonce est gratuit.", "Pran enn foto ek Koudeme AI ekrir tit ek detay ek propoz enn pri zis an Rs. Poste enn anons gratis.");
  T("Reach more buyers", "Touchez plus d'acheteurs", "Zwenn plis asteter");
  T("Share your ad to Facebook Marketplace and WhatsApp in one tap.", "Partagez votre annonce sur Facebook Marketplace et WhatsApp en un geste.", "Partaz ou anons lor Facebook Marketplace ek WhatsApp dan enn tap.");
  T("Buy close to home", "Achetez près de chez vous", "Aste pre kot ou");
  T("Search by town or mall and sort by what's nearest to you.", "Cherchez par ville ou centre commercial et triez par proximité.", "Rod par lavil ouswa mall ek klas par seki pli pre.");
  T("Talk before you meet", "Discutez avant de vous rencontrer", "Koz avan zot zwenn");
  T("Message the seller in the app to ask questions and agree on a place.", "Écrivez au vendeur dans l'app pour poser vos questions et convenir d'un lieu.", "Ekrir vander dan app pou poz kestion ek dakor lor enn plas.");
  T("How you're protected", "Comment vous êtes protégé", "Kouma ou proteze");
  T("Only verified members", "Uniquement des membres vérifiés", "Zis manb verifie");
  T("Everyone passes a one-time Face Check with their ID card or passport. One document, one account.", "Chacun passe une vérification unique du visage avec sa carte d'identité ou son passeport. Un document, un compte.", "Tou dimounn pas enn verifikasion figir enn sel fwa ar zot lakart ID ouswa paspor. Enn dokiman, enn kont.");
  T("Cash on meetup", "Paiement en espèces lors du rendez-vous", "Kas kan zot zwenn");
  T("See and test the item before you pay. Never pay in advance or send money to a stranger.", "Voyez et testez l'article avant de payer. Ne payez jamais d'avance et n'envoyez pas d'argent à un inconnu.", "Get ek teste zafer-la avan ou pey. Zame pey davans ouswa avoy kas enn dimounn ou pa kone.");
  T("Your ID stays private", "Votre identité reste privée", "Ou ID res prive");
  T("Your ID photo and selfie are checked on your phone and never stored.", "Votre photo d'identité et votre selfie sont vérifiés sur votre téléphone et jamais conservés.", "Ou foto ID ek selfie verifie lor ou telefonn ek zame gard.");
  T("Meet safely", "Rencontrez-vous en sécurité", "Zwenn an sekirite");
  T("Meet in a busy public place, like a mall, during the day.", "Retrouvez-vous dans un lieu public fréquenté, comme un centre commercial, en journée.", "Zwenn dan enn plas piblik ki ena dimounn, kouma enn mall, pandan lazourne.");
  T("Verify in about a minute →", "Vérifiez-vous en une minute environ →", "Verifie dan apepre enn minit →");
  T("Sign in to continue →", "Connectez-vous pour continuer →", "Konekte pou kontinye →");
  T("One-time check · about 1 minute · then you're in.", "Vérification unique · environ 1 minute · ensuite vous y êtes.", "Enn sel verifikasion · apepre 1 minit · apre ou ladan.");
  T("Not now, back to shop", "Pas maintenant, retour aux boutiques", "Pa aster, retour dan laboutik");
  T("Getting Resell ready…", "Préparation de Resell…", "Pe prepar Resell…");
  T("Scanning for the passport number…", "Recherche du numéro de passeport…", "Pe rod nimero paspor…");
  T("Scanning for the ID number…", "Recherche du numéro d'identité…", "Pe rod nimero ID…");
  T("✓ Number found on your document", "✓ Numéro trouvé sur votre document", "✓ Nimero trouve lor ou dokiman");
  T("Filled in automatically", "Rempli automatiquement", "Ranpli otomatikman");
  T("✏️ Something wrong? Edit the number", "✏️ Une erreur ? Modifier le numéro", "✏️ Ena enn erer? Modifie nimero-la");
  T("⌨️ I can't get a clear photo, type the number myself", "⌨️ Je n'arrive pas à faire une photo nette, je saisis le numéro", "⌨️ Mo pa resi pran enn foto kler, mo tap nimero-la mwa-mem");
  T("This passport's machine-readable lines say a different number. If the photo is wrong, retake it.", "Les lignes lisibles par machine de ce passeport indiquent un autre numéro. Si la photo est mauvaise, reprenez-la.", "Bann lign lekter masinn sa paspor-la dir enn lot nimero. Si foto-la pa bon, repran li.");
  T("This is too different from the number on your document. Retake the photo if it was misread.", "Trop différent du numéro sur votre document. Reprenez la photo s'il a été mal lu.", "Sa tro diferan ar nimero lor ou dokiman. Repran foto-la si li finn mal lir.");
  T("We couldn't find the passport number. Retake the photo with the two lines at the bottom of the photo page sharp and in view.", "Nous n'avons pas trouvé le numéro de passeport. Reprenez la photo avec les deux lignes en bas de la page photo nettes et visibles.", "Nou pa finn trouv nimero paspor. Repran foto-la ar bann de lign anba paz foto kler ek vizib.");
  T("We couldn't find the ID number. Retake the photo closer, flat, in good light and without glare.", "Nous n'avons pas trouvé le numéro d'identité. Reprenez la photo de plus près, à plat, avec une bonne lumière et sans reflet.", "Nou pa finn trouv nimero ID. Repran foto-la pli pre, plat, dan bon limier ek san refle.");

  T("Take a quick live selfie: turn your head slowly to one side, then the other.", "Prenez un selfie en direct : tournez lentement la tête d'un côté, puis de l'autre.", "Pran enn selfie an dirak: tourn ou latet dousman enn kote, apre lot kote.");

  /* ───────────── /verify passport look-alikes (2026-12-02) ───────────── */
  T("Which number is on your passport? Some letters and numbers look alike (like G and 6).", "Quel numéro figure sur votre passeport ? Certaines lettres et certains chiffres se ressemblent (comme G et 6).", "Ki nimero ki lor ou paspor? Serten let ek sif resanble (kouma G ek 6).");
  T("That doesn't match your passport's machine-readable lines. You can only swap look-alike characters (like G and 6, or B and 8); otherwise retake the photo.", "Cela ne correspond pas aux lignes lisibles par machine de votre passeport. Vous ne pouvez changer que des caractères qui se ressemblent (comme G et 6, ou B et 8) ; sinon, reprenez la photo.", "Sa pa koresponn ar bann lign lekter masinn ou paspor. Ou kapav sanz zis bann karakter ki resanble (kouma G ek 6, ouswa B ek 8); sinon repran foto-la.");

  /* ───────────── /verify save + celebration (2026-12-02) ───────────── */
  T("Face matched ✓ Saving…", "Visage reconnu ✓ Enregistrement…", "Figir koresponn ✓ Pe sov…");
  T("Verified ✓", "Vérifié ✓", "Verifie ✓");
  T("✓ You're verified", "✓ Vous êtes vérifié", "✓ Ou finn verifie");
  T("Your photos were never uploaded and have been cleared from this page. Welcome to Resell!", "Vos photos n'ont jamais été envoyées et ont été effacées de cette page. Bienvenue sur Resell !", "Ou bann foto zame finn avoye ek inn efase lor sa paz-la. Byenveni lor Resell!");
  T("Not verified", "Non vérifié", "Pa verifie");
  T("Error code:", "Code d'erreur :", "Kod erer:");
  T("Verification can't be saved right now because of a problem on our side. Please try again later, or email admin@bizkonet.mu with the code below.", "La vérification ne peut pas être enregistrée pour le moment à cause d'un problème de notre côté. Réessayez plus tard ou écrivez à admin@bizkonet.mu avec le code ci-dessous.", "Verifikasion-la pa kapav sove aster akoz enn problem kot nou. Reesey pli tar, ouswa ekrir admin@bizkonet.mu ar kod anba.");

  /* ───────────── First-visit guided tour (bazar-tour.js) ───────────── */
  T("Skip", "Passer", "Sote");
  T("Back", "Retour", "Retour");
  T("Next", "Suivant", "Swivan");
  T("Done", "Terminé", "Fini");
  T("App tour", "Visite de l'app", "Vizit app");
  T("See the quick guide to BizKonet again.", "Revoir le guide rapide de BizKonet.", "Re-get gid rapid BizKonet.");
  T("Replay", "Revoir", "Re-get");
  T("Welcome to BizKonet 🇲🇺", "Bienvenue sur BizKonet 🇲🇺", "Byenveni lor BizKonet 🇲🇺");
  T("A 30-second tour of how to find shops, book services and order. You can skip at any time.", "Une visite de 30 secondes pour trouver des boutiques, réserver des services et commander. Vous pouvez passer à tout moment.", "Enn vizit 30 segonn pou trouv laboutik, rezerv servis ek komann. Ou kapav sote nenport ki ler.");
  T("Search near you", "Rechercher près de vous", "Rod pre kot ou");
  T("Set your town or a mall, then search shops, products and services close to you.", "Choisissez votre ville ou un centre commercial, puis cherchez des boutiques, produits et services près de vous.", "Swazir ou lavil ouswa enn mall, apre rod laboutik, prodwi ek servis pre kot ou.");
  T("Browse by category", "Parcourir par catégorie", "Get par kategori");
  T("Tap a category to see real Mauritian businesses: food, fashion, beauty, gifts, tech and home.", "Touchez une catégorie pour voir de vraies entreprises mauriciennes : alimentation, mode, beauté, cadeaux, tech et maison.", "Tap lor enn kategori pou trouv vre bisnis morisien: manze, lamod, bote, kado, tek ek lakaz.");
  T("Book a service in 2 taps", "Réservez un service en 2 gestes", "Rezerv enn servis dan 2 tap");
  T("Pick a day and time with a salon, tailor, repair or taxi. The shop confirms on WhatsApp.", "Choisissez un jour et une heure avec un salon, un tailleur, un réparateur ou un taxi. La boutique confirme sur WhatsApp.", "Swazir enn zour ek ler ar enn salon, tayer, reparater ouswa taxi. Laboutik konfirm lor WhatsApp.");
  T("Order products", "Commander des produits", "Komann prodwi");
  T("Add items to your cart and choose delivery or pick-up. Pay with MCB Juice, card or cash on delivery.", "Ajoutez des articles au panier et choisissez livraison ou retrait. Payez avec MCB Juice, carte ou en espèces à la livraison.", "Azout zafer dan ou panye ek swazir livrezon ouswa al pran. Pey ar MCB Juice, kart ouswa kas kan livre.");
  T("Alerts and messages", "Alertes et messages", "Alert ek mesaz");
  T("Order updates and chats with shops arrive here.", "Les suivis de commande et les discussions avec les boutiques arrivent ici.", "Nouvel komann ek koze ar laboutik vinn isi.");
  T("Ask Koudeme AI", "Demandez à Koudeme AI", "Demann Koudeme AI");
  T("Ask anything in English, French or Kreol, like \"cake shop open now in Curepipe\". You can drag this button anywhere.", "Demandez ce que vous voulez en anglais, français ou kreol, par exemple « pâtisserie ouverte à Curepipe ». Vous pouvez déplacer ce bouton où vous voulez.", "Demann nenport ki an angle, franse ouswa kreol, parey « laboutik gato ouver Curepipe ». Ou kapav bouz sa bouton-la kot ou le.");
  T("Shop, Explore, Sell", "Acheter, Explorer, Vendre", "Aste, Explor, Vann");
  T("Shop is home. Explore opens the live island map with directions. Sell is Resell for second-hand items, after a one-time ID check.", "Acheter, c'est l'accueil. Explorer ouvre la carte de l'île avec l'itinéraire. Vendre, c'est Resell pour l'occasion, après une vérification d'identité unique.", "Aste se lakey. Explor ouver kart lil ar direksion. Vann se Resell pou zafer segonn-min, apre enn sel verifikasion ID.");
  T("Welcome to your shop dashboard", "Bienvenue sur le tableau de bord de votre boutique", "Byenveni lor tablo-bor ou laboutik");
  T("A quick tour of the tools that run your business. You can skip at any time.", "Une visite rapide des outils qui font tourner votre entreprise. Vous pouvez passer à tout moment.", "Enn vizit rapid bann zouti ki fer ou bisnis marse. Ou kapav sote nenport ki ler.");
  T("Your shop at a glance", "Votre boutique en un coup d'œil", "Ou laboutik dan enn koudey");
  T("Today's greeting, orders to pack and sales this month. Switch your shop open or closed here.", "Le message du jour, les commandes à préparer et les ventes du mois. Ouvrez ou fermez votre boutique ici.", "Bonzour zordi, komann pou prepare ek lavant sa mwa-la. Ouver ouswa ferm ou laboutik isi.");
  T("Your key numbers", "Vos chiffres clés", "Ou bann sif prinsipal");
  T("Revenue, profit you keep, 15% VAT to set aside and active orders, always in Rs.", "Chiffre d'affaires, bénéfice gardé, TVA de 15 % à mettre de côté et commandes en cours, toujours en Rs.", "Lavant, profi ki reste, TVA 15% pou met de kote ek komann an kour, touzour an Rs.");
  T("Everything in one place", "Tout au même endroit", "Tou dan enn sel plas");
  T("Products & stock, orders or bookings, invoices & VAT and cash flow each have their own tab.", "Produits et stock, commandes ou réservations, factures et TVA, et trésorerie ont chacun leur onglet.", "Prodwi ek stok, komann ouswa rezervasion, faktir ek TVA ek kas ena zot prop tab.");
  T("Official reports", "Rapports officiels", "Rapor ofisiel");
  T("Make a PDF, Excel, CSV or Word report for any period, ready for your accountant or the MRA.", "Créez un rapport PDF, Excel, CSV ou Word pour n'importe quelle période, prêt pour votre comptable ou la MRA.", "Fer enn rapor PDF, Excel, CSV ouswa Word pou nenport ki peryod, pare pou ou kontab ouswa MRA.");
  T("Shop menu, orders and social", "Menu, commandes et réseaux sociaux", "Meni, komann ek rezo sosial");
  T("Open your shop menu, jump to orders, and set up Facebook and WhatsApp with AI-written posts and replies.", "Ouvrez le menu de votre boutique, allez aux commandes et configurez Facebook et WhatsApp avec des publications et réponses écrites par l'IA.", "Ouver meni ou laboutik, al dan komann, ek prepar Facebook ek WhatsApp ar post ek repons ki AI ekrir.");
  T("Koudeme AI, your business helper", "Koudeme AI, votre assistant d'entreprise", "Koudeme AI, ou led pou bisnis");
  T("Ask about your sales, stock, VAT or prices, or get a WhatsApp reply drafted. You can drag this button anywhere.", "Posez des questions sur vos ventes, votre stock, la TVA ou vos prix, ou faites rédiger une réponse WhatsApp. Vous pouvez déplacer ce bouton où vous voulez.", "Demann lor ou lavant, stok, TVA ouswa pri, ouswa fer ekrir enn repons WhatsApp. Ou kapav bouz sa bouton-la kot ou le.");

  /* ───────────── Sign-in legal notice (auth.html, keyed so FR/Kreol can reorder) ───────────── */
  T("#legal.lead", "Consultez la", "Get");
  T("#legal.privacy", "Politique de confidentialité", "Polisi konfidansialite");
  T("#legal.and", "et les", "ek");
  T("#legal.terms", "Conditions d'utilisation", "Kondision servis");
  T("#legal.tail", "de BizKonet pour comprendre comment BizKonet traite et protège vos données.", "BizKonet pou konpran kouma BizKonet servi ek protez ou bann done.");
  T("#legal.change", "Pour faire des modifications à tout moment, rendez-vous sur votre", "Pou fer sanzman nenport ki ler, al dan ou");
  T("#legal.account", "compte BizKonet", "kont BizKonet");
  T("#legal.learn", "En savoir plus sur", "Konn plis lor");
  T("#legal.google", "la connexion avec Google", "konekte ar Google");

  /* ───────────── Account screen + account menu ───────────── */
  T("Account & Settings", "Compte et paramètres", "Kont ek paramet");
  T("Manage account →", "Gérer le compte →", "Gere kont →");
  T("Account", "Compte", "Kont");
  T("Your account", "Votre compte", "Ou kont");
  T("Manage your profile picture, details, theme, language and sign-in.", "Gérez votre photo de profil, vos informations, le thème, la langue et la connexion.", "Gere ou foto profil, ou detay, tem, lang ek koneksion.");
  T("You're not signed in.", "Vous n'êtes pas connecté.", "Ou pa konekte.");
  T("Your theme, language and photo still save on this device. Sign in to save your profile to your BizKonet account.", "Votre thème, votre langue et votre photo restent enregistrés sur cet appareil. Connectez-vous pour enregistrer votre profil sur votre compte BizKonet.", "Ou tem, ou lang ek ou foto res sov lor sa aparey-la. Konekte pou sov ou profil lor ou kont BizKonet.");
  T("Sign in", "Se connecter", "Konekte");
  T("BizKonet guest", "Invité BizKonet", "Envite BizKonet");
  T("Not signed in", "Non connecté", "Pa konekte");
  T("Buyer", "Acheteur", "Asteter");
  T("Seller", "Vendeur", "Vander");
  T("Add photo", "Ajouter une photo", "Azout enn foto");
  T("Change photo", "Changer la photo", "Sanz foto");
  T("Remove photo", "Retirer la photo", "Tir foto");
  T("Choose a profile picture", "Choisir une photo de profil", "Swazir enn foto profil");
  T("JPG, PNG or WebP. We crop it to a square for you.", "JPG, PNG ou WebP. Nous la recadrons en carré pour vous.", "JPG, PNG ouswa WebP. Nou koup li an kare pou ou.");
  T("Profile details", "Informations du profil", "Detay profil");
  T("How you appear to shops and sellers on BizKonet.", "Ce que voient les boutiques et les vendeurs sur BizKonet.", "Kouma bann boutik ek vander trouv ou lor BizKonet.");
  T("Full name", "Nom complet", "Nom konple");
  T("e.g. Aisha Ramgoolam", "ex. Aisha Ramgoolam", "egz. Aisha Ramgoolam");
  T("Phone", "Téléphone", "Telefonn");
  T("International format, starting with +230 for Mauritius.", "Format international, commençant par +230 pour Maurice.", "Format internasional, ki koumans par +230 pou Moris.");
  T("Email", "E-mail", "Email");
  T("Sign in to see your email", "Connectez-vous pour voir votre e-mail", "Konekte pou trouv ou email");
  T("Save details", "Enregistrer", "Sov detay");
  T("Preferences", "Préférences", "Preferans");
  T("Saved on this device straight away.", "Enregistré tout de suite sur cet appareil.", "Sov lor sa aparey-la touswit.");
  T("Theme", "Thème", "Tem");
  T("Four BizKonet looks", "Quatre styles BizKonet", "Kat stil BizKonet");
  T("Cream", "Crème", "Krem");
  T("Light. Cream page, black text.", "Clair. Page crème, texte noir.", "Kler. Paz krem, tex nwar.");
  T("Night", "Nuit", "Lanwit");
  T("Dark. Soft black, cream text.", "Sombre. Noir doux, texte crème.", "Fonse. Nwar dou, tex krem.");
  T("Lime", "Citron vert", "Lime");
  T("Light. Lime-tinted page, bold accents.", "Clair. Page teintée citron vert, accents marqués.", "Kler. Paz ton lime, aksan for.");
  T("High contrast", "Contraste élevé", "Gran kontras");
  T("Dark. Near-black, brightest text, lime outlines.", "Sombre. Presque noir, texte très clair, contours citron vert.", "Fonse. Preske nwar, tex pli kler, kontour lime.");
  T("Following your device's light or dark setting.", "Suit le réglage clair ou sombre de votre appareil.", "Swiv reglaz kler ouswa fonse ou aparey.");
  T("Your choice is saved on this device.", "Votre choix est enregistré sur cet appareil.", "Ou swa sov lor sa aparey-la.");
  T("Follow my device", "Suivre mon appareil", "Swiv mo aparey");
  T("Following your device", "Suit votre appareil", "Pe swiv ou aparey");
  T("Theme:", "Thème :", "Tem:");
  T("Language", "Langue", "Lang");
  T("Menus and labels", "Menus et libellés", "Meni ek letiket");
  T("Reduce motion", "Réduire les animations", "Diminie animasion");
  T("Stops sliding banners and calms animations on every screen.", "Arrête les bannières défilantes et calme les animations sur chaque écran.", "Aret banner ki defile ek kalm animasion lor tou ekran.");
  T("Motion reduced", "Animations réduites", "Animasion diminie");
  T("Animations on", "Animations activées", "Animasion aktive");
  T("Account & security", "Compte et sécurité", "Kont ek sekirite");
  T("Sign-in, password and your shop.", "Connexion, mot de passe et votre boutique.", "Koneksion, modpas ek ou boutik.");
  T("Password", "Mot de passe", "Modpas");
  T("Change the password you sign in with.", "Changez le mot de passe de connexion.", "Sanz modpas ki ou servi pou konekte.");
  T("Change", "Modifier", "Sanze");
  T("New password", "Nouveau mot de passe", "Nouvo modpas");
  T("At least 6 characters", "Au moins 6 caractères", "Omwin 6 karakter");
  T("Save password", "Enregistrer le mot de passe", "Sov modpas");
  T("Password changed", "Mot de passe changé", "Modpas finn sanze");
  T("Sell on BizKonet", "Vendre sur BizKonet", "Vann lor BizKonet");
  T("Open a free shop and reach buyers across Mauritius.", "Ouvrez une boutique gratuite et touchez des acheteurs dans tout Maurice.", "Ouver enn boutik gratis ek zwenn asteter partou Moris.");
  T("Open a shop", "Ouvrir une boutique", "Ouver enn boutik");
  T("Manage products, orders and invoices.", "Gérez produits, commandes et factures.", "Gere prodwi, komann ek faktir.");
  T("Open dashboard", "Ouvrir le tableau de bord", "Ouver tablo-bor");
  T("Orders & saved items", "Commandes et favoris", "Komann ek favori");
  T("Your cart, orders and favourites.", "Votre panier, vos commandes et favoris.", "Ou pane, ou komann ek favori.");
  T("View", "Voir", "Gete");
  T("Use email, a code or Google.", "Utilisez l'e-mail, un code ou Google.", "Servi email, enn kod ouswa Google.");
  T("Signed in", "Connecté", "Konekte");
  T("Sign out", "Se déconnecter", "Dekonekte");
  T("Photo updated", "Photo mise à jour", "Foto finn sanze");
  T("Photo removed", "Photo retirée", "Foto finn tire");
  T("Details saved", "Informations enregistrées", "Detay finn sov");
  T("Saving…", "Enregistrement…", "Pe sov…");
  T("Preparing your photo…", "Préparation de la photo…", "Pe prepar ou foto…");
  T("Uploading…", "Envoi…", "Pe avoy…");
  T("Saved on this device. Sign in to keep it on your account.", "Enregistrée sur cet appareil. Connectez-vous pour la garder sur votre compte.", "Sov lor sa aparey-la. Konekte pou gard li lor ou kont.");
  T("That photo couldn't be read. Try a JPG or PNG.", "Impossible de lire cette photo. Essayez un JPG ou un PNG.", "Pa kapav lir sa foto-la. Esey enn JPG ouswa PNG.");
  T("Please sign in first.", "Veuillez d'abord vous connecter.", "Konekte dabor silvouple.");
  T("Use international format, e.g. +230 5712 3456.", "Format international, ex. +230 5712 3456.", "Servi format internasional, par egzanp +230 5712 3456.");
  T("Passwords need at least 6 characters.", "Le mot de passe doit faire au moins 6 caractères.", "Modpas bizin ena omwin 6 karakter.");
  T("Something went wrong. Please try again.", "Un problème est survenu. Veuillez réessayer.", "Enn problem finn arive. Reesey silvouple.");

  /* ───────────── Install the app (PWA) ───────────── */
  T("Install the BizKonet app", "Installer l'app BizKonet", "Instal app BizKonet");
  T("Faster shopping, works on a weak connection, opens full screen.", "Achats plus rapides, fonctionne avec une connexion faible, s'ouvre en plein écran.", "Aste pli vit, marse mem kan konexion feb, ouver plin ekran.");
  T("Tap the Share button, then “Add to Home Screen”.", "Touchez le bouton Partager, puis « Sur l'écran d'accueil ».", "Tap bouton Partaz, apre « Ajoute lor ekran lakey ».");
  T("Install", "Installer", "Instale");
  T("Not now", "Pas maintenant", "Pa asterla");
  T("Got it", "Compris", "Mo finn konpran");
  T("Add BizKonet to your home screen. Opens full screen.", "Ajoutez BizKonet à votre écran d'accueil. S'ouvre en plein écran.", "Azout BizKonet lor ou ekran lakey. Ouver plin ekran.");
  T("BizKonet installed", "BizKonet installé", "BizKonet finn instale");

  /* ───────────── Sign in: slides and messages ───────────── */
  T("Buy and resell pre-loved items safely with BizKonet Escrow protection.", "Achetez et revendez des articles d'occasion en toute sécurité avec la protection séquestre BizKonet.", "Aste ek revann artik dezyem lame an sekirite avek proteksion eskro BizKonet.");
  T("Auto-generate MRA invoices, scan receipts with your camera, and track live profit.", "Créez vos factures MRA automatiquement, scannez vos reçus avec la caméra et suivez votre bénéfice en direct.", "Kre faktir MRA otomatikman, scan ou reso avek kamera ek swiv ou profi an direk.");
  T("Continue to Preview Flow →", "Continuer en mode aperçu →", "Kontinie an mod laperci →");
  T("Enter the verification code sent to", "Saisissez le code envoyé à", "Met kod ki finn avoy lor");
  T("Account role", "Type de compte", "Tip kont");
  T("Password must be at least 6 characters.", "Le mot de passe doit faire au moins 6 caractères.", "Modpas bizin ena omwin 6 karakter.");
  T("Incorrect email or password. Try again or send a code.", "E-mail ou mot de passe incorrect. Réessayez ou demandez un code.", "Email ouswa modpas pa bon. Reesey ouswa dimann enn kod.");
  T("Please verify your email with the code sent to you.", "Veuillez vérifier votre e-mail avec le code reçu.", "Verifie ou email avek kod ki ou finn gagne.");
  T("An account with this email already exists. Switch to Login.", "Un compte existe déjà avec cet e-mail. Passez à la connexion.", "Ena deza enn kont avek sa email-la. Al lor Konekte.");
  T("Please enter your full code.", "Saisissez votre code complet.", "Met ou kod au complet.");
  T("That code is invalid or expired. Request a new code below.", "Ce code est invalide ou expiré. Demandez-en un nouveau ci-dessous.", "Sa kod-la pa bon ouswa finn expire. Dimann enn nouvo anba.");
  T("Too many attempts. Please wait a minute and try again.", "Trop de tentatives. Patientez une minute puis réessayez.", "Tro boukou tantativ. Atann enn minit apre reesey.");
  T("Google sign-in isn't enabled yet — use your email above or continue in preview mode below.", "La connexion Google n'est pas encore activée — utilisez votre e-mail ci-dessus ou continuez en mode aperçu.", "Koneksion Google pankor aktive — servi ou email lao ouswa kontinie an mod laperci.");
  T("Google sign-in could not be completed. Please try again.", "La connexion Google n'a pas abouti. Veuillez réessayer.", "Koneksion Google pa finn reisi. Reesey silvouple.");
  T("Backend keys (.env.local) are not connected yet — you can test the full preview flow right now!", "Les clés du serveur (.env.local) ne sont pas encore connectées — vous pouvez tester tout le parcours en aperçu.", "Bann kle server (.env.local) pankor konekte — ou kapav teste tou parkour an mod laperci.");
  T("Session check failed. Please reload the page.", "Échec de la vérification de session. Rechargez la page.", "Verifikasion sesion finn fann. Rasarz paz-la.");
  T("Could not complete request. Please try again.", "La demande n'a pas abouti. Veuillez réessayer.", "Demann-la pa finn pase. Reesey silvouple.");
  T("Server offline or static preview — tap below to continue in preview mode.", "Serveur hors ligne ou aperçu statique — touchez ci-dessous pour continuer en mode aperçu.", "Server offline ouswa laperci statik — tap anba pou kontinie an mod laperci.");
  T("Enter your email above first and we'll send a recovery code.", "Saisissez d'abord votre e-mail ci-dessus, nous enverrons un code de récupération.", "Met ou email lao avan, nou pou avoy enn kod rekiperasion.");
  T("Creating account…", "Création du compte…", "Pe kre kont…");
  T("Signing in…", "Connexion…", "Pe konekte…");
  T("✓ Fresh code sent.", "✓ Nouveau code envoyé.", "✓ Nouvo kod finn avoy.");
  T("Account storage isn't set up yet, so this can't be saved.", "Le stockage des comptes n'est pas encore configuré, impossible d'enregistrer.", "Stokaz kont pankor pare, pa kapav sov sa.");

  /* ───────────── Shared ───────────── */
  T("Endless possibilities for", "Des possibilités infinies pour", "Posibilite san limit pou");
  T("Mauritian business.", "les entreprises mauriciennes.", "bisnis morisien.");
  T("Discover verified local shops, order in 2 taps, and pay via MCB Juice or Cash on Delivery.",
    "Découvrez des boutiques locales vérifiées, commandez en 2 clics et payez par MCB Juice ou en espèces à la livraison.",
    "Dekouver laboutik lokal verifie, komande an 2 tap, ek peye par MCB Juice ouswa kas kan livre.");
  T("Food & Cakes", "Cuisine & Gâteaux", "Manze ek Gato");
  T("Fashion & Boutiques", "Mode & Boutiques", "Lamod ek Boutik");
  T("Beauty & Wellness", "Beauté & Bien-être", "Bote ek Bien-et");
  T("Artisan & Gifts", "Artisanat & Cadeaux", "Artizana ek Kado");
  T("Phones & Tech", "Téléphones & Tech", "Telefonn ek Tek");
  T("Home & Living", "Maison & Déco", "Lakaz ek Deko");
  T("Repairs & Home", "Réparations & Maison", "Reparasion ek Lakaz");
  T("Auto & Transport", "Auto & Transport", "Loto ek Transpor");
  T("Public Directory", "Annuaire public", "Anier piblik");
  T("✓ Verified Seller", "✓ Vendeur vérifié", "✓ Vander verifie");
  T("✓ WhatsApp Confirm", "✓ Confirmation WhatsApp", "✓ Konfirmasion WhatsApp");
  T("Public listing • Prices & stock pending owner verification.",
    "Fiche publique • Prix et stock en attente de vérification par le propriétaire.",
    "Lis piblik • Pri ek stok pe atann verifikasion propryeter.");
  T("Own this business?", "C'est votre entreprise ?", "Sa ou bisnis sa?");
  T("Claim free →", "Revendiquer gratuitement →", "Reklam gratis →");
  T("Change language", "Changer de langue", "Sanz lang");
  T("Get Started", "Commencer", "Koumanse");
  T("↳ Get Started", "↳ Commencer", "↳ Koumanse");
  T("Send", "Envoyer", "Avoy");
  T("Close", "Fermer", "Ferme");
  T("Koudeme AI", "Koudeme AI", "Koudeme AI");
  T("Discover Near You", "Découvrir autour de vous", "Dekouver pre kot ou");
  T("Open near me", "Ouvert près de moi", "Ouver pre kot mwa");
  T("VAT due?", "TVA due ?", "TVA pou pey?");
  T("My profit", "Mon bénéfice", "Mo profi");
  T("Overdue invoices", "Factures en retard", "Faktir anretar");
  T("Unanswered enquiries", "Demandes sans réponse", "Demann ki pankor reponn");
  T("Ask about your business...", "Posez une question sur votre entreprise...", "Poz enn kestion lor ou bisnis...");
  T("Ask about shops, prices, or near you...", "Posez une question sur les boutiques, les prix ou ce qui est près de vous...", "Demann lor laboutik, pri, ouswa seki pre kot ou...");
  T("Open now", "Ouvert maintenant", "Ouver aster");

  /* ───────────── Landing (business.html) ───────────── */
  T("Mauritius", "Maurice", "Moris");
  T("Landing navigation", "Navigation", "Navigasion");
  T("Features", "Fonctionnalités", "Fonksionalite");
  T("Insights & Invoices", "Analyses et factures", "Stat ek faktir");
  T("AI Assist", "Assistant IA", "Asistan AI");
  T("Marketplace", "Marketplace", "Marse");
  T("Platform highlights", "Points forts de la plateforme", "Seki BizKonet fer");
  T("Hyperlocal Discovery", "Découverte de proximité", "Dekouver pre kot ou");
  T("Port Louis · Open now", "Port Louis · Ouvert", "Port Louis · Ouver aster");
  T("Pereybere · Specialty coffee", "Pereybere · Café de spécialité", "Pereybere · Kafe spesialite");
  T("Koudeme AI", "Koudeme AI", "Koudeme AI");
  T("Customer enquiry · 2s ago", "Demande client · il y a 2 s", "Demann kliyan · ena 2 segonn");
  T("“Fresh croissants or cakes open near Curepipe or Grand Baie?”", "« Des croissants frais ou des gâteaux ouverts près de Curepipe ou Grand Baie ? »", "“Ena kroisan fre ouswa gato ouver pre Curepipe ouswa Grand Baie?”");
  T("→ 3 shops open nearby.", "→ 3 boutiques ouvertes à proximité.", "→ 3 laboutik ouver pre kot ou.");
  T("Chelsea's Cup N Cake & Le Fournil deliver today.", "Chelsea's Cup N Cake et Le Fournil livrent aujourd'hui.", "Chelsea's Cup N Cake ek Le Fournil livre zordi.");
  T("Koudeme AI · Owner view", "Koudeme AI · vue propriétaire", "Koudeme AI · propryeter");
  T("“VAT due this month?”", "« TVA due ce mois-ci ? »", "“Konbien TVA pou pey sa mwa-la?”");
  T("across 48 orders · 2 overdue invoices flagged.", "sur 48 commandes · 2 factures en retard signalées.", "lor 48 komand · 2 faktir anretar signale.");
  T("Mauritius AI Commerce Platform", "Plateforme de commerce IA de Maurice", "Platform komers AI Moris");
  T("Every Mauritian business,", "Chaque entreprise mauricienne,", "Tou bisnis morisien,");
  T("one app.", "une seule app.", "enn sel app.");
  T("Discover verified shops near you, chat with AI for instant enquiries, and run your business with smart invoicing and live analytics — all in one app.",
    "Découvrez des boutiques vérifiées près de chez vous, discutez avec l'IA pour des réponses instantanées, et gérez votre entreprise avec une facturation intelligente et des analyses en direct — le tout dans une seule app.",
    "Dekouver laboutik verifie pre kot ou, koz ar AI pou gagn repons tousuit, ek zer ou bisnis ar faktir entelizan ek stat an direk — tou dan enn sel app.");
  T("↳ Explore marketplace", "↳ Explorer le marketplace", "↳ Get marse-la");
  T("App sneak peek", "Aperçu de l'app", "Get app-la");
  T("DISCOVER.", "DÉCOUVREZ.", "DEKOUVER.");
  T("INVOICE. GROW.", "FACTUREZ. GRANDISSEZ.", "FAKTIR. PROGRESE.");
  T("A sneak peek inside BizKonet — live sales insights, automatic receipts, and 24/7 AI support in one app.",
    "Un aperçu de BizKonet — analyses en direct, factures automatiques et assistant IA 24/7 dans une seule app.",
    "Get ki ena dan BizKonet — stat bisnis an direk, faktir otomatik, ek AI 24/7 dan enn sel app.");
  T("Monthly sales", "Ventes du mois", "Lavant sa mwa");
  T("48 Orders", "48 commandes", "48 komand");
  T("Rs 12.4K VAT", "TVA Rs 12,4K", "TVA Rs 12.4K");
  T("BIZKONET RECEIPT", "REÇU BIZKONET", "RESI BIZKONET");
  T("AUTO INVOICE · MAURITIUS", "FACTURE AUTO · MAURICE", "FAKTIR OTOMATIK · MORIS");
  T("Shop:", "Boutique :", "Laboutik:");
  T("Subtotal:", "Sous-total :", "Sou-total:");
  T("VAT (15%):", "TVA (15 %) :", "TVA (15%):");
  T("Total:", "Total :", "Total:");
  T("Status:", "Statut :", "Sitiasion:");
  T("Paid · Juice", "Payé · Juice", "Peye · Juice");
  T("28 Nov 2026 · Koudeme AI", "28 nov. 2026 · Koudeme AI", "28 Novam 2026 · Koudeme AI");
  T("Instant AI Reply", "Réponse IA instantanée", "Repons AI tousuit");
  T("“Bonzour! Yes, our chocolate fudge cake (Rs 950) is fresh today. Same-day delivery to Curepipe & Port Louis available.”",
    "« Bonjour ! Oui, notre gâteau fondant au chocolat (Rs 950) est frais aujourd'hui. Livraison le jour même à Curepipe et Port Louis. »",
    "“Bonzour! Wi, nou gato fudge sokola (Rs 950) fre zordi. Nou kapav livre parzour mem Curepipe ek Port Louis.”");
  T("✓ Auto-replied in 2s · Order captured", "✓ Réponse auto en 2 s · Commande enregistrée", "✓ Reponn otomatik dan 2 s · Komand anrezistre");
  T("One local platform combining", "Une plateforme locale qui réunit", "Enn platform lokal ki met ansam");
  T("Near-Me Discovery", "Découverte de proximité", "Dekouver pre kot ou");
  T("Koudeme AI", "IA Koudeme AI", "AI Koudeme AI");
  T(", and", ", et", ", ek");
  T("WhatsApp-ready Shops", "Boutiques prêtes pour WhatsApp", "Laboutik pare pou WhatsApp");
  T("built for Mauritian SMEs.", "conçue pour les PME mauriciennes.", "fer pou PME morisien.");
  T("That’s", "C'est", "Sa li");
  T("The BizKonet System", "Le système BizKonet", "Sistem BizKonet");
  T("Three engines. One seamless experience.", "Trois moteurs. Une expérience fluide.", "Trwa moter. Enn sel lexperyans fasil.");
  T("Designed for phone-first speed, zero app-store friction, and instant local trust.",
    "Pensé pour la rapidité sur mobile, sans passer par un store, et pour une confiance locale immédiate.",
    "Fer pou vites lor telefonn, san bizin al dan app store, ek pou ou fer konfians tousuit.");
  T("500 m · Open", "500 m · Ouvert", "500 m · Ouver");
  T("Hyperlocal search by district and 5 km radius. Buyers find nearby bakeries, boutiques, electronics, and home services without digging through social feeds.",
    "Recherche hyperlocale par district et dans un rayon de 5 km. Les acheteurs trouvent boulangeries, boutiques, électronique et services à domicile à proximité, sans fouiller les réseaux sociaux.",
    "Rod par distrik ek dan enn rayon 5 km. Bann kliyan trouv boulanzri, boutik, elektronik ek servis lakaz pre kot zot, san bizin fouy partou lor rezo sosio.");
  T("Customer Enquiry AI", "IA pour les demandes clients", "AI pou demann kliyan");
  T("“Gato patate near me?”", "« Gâteau patate près de moi ? »", "“Gato patat pre kot mwa?”");
  T("“Delivery to Rose Hill?”", "« Livraison à Rose Hill ? »", "“Livrezon Rose Hill?”");
  T("Instant answer", "Réponse immédiate", "Repons tousuit");
  T("Shoppers ask Koudeme AI in plain English, French, or Kreol to check stock, compare prices, or send enquiries directly to local businesses.",
    "Les clients demandent à Koudeme AI, en anglais, en français ou en créole, de vérifier le stock, comparer les prix ou envoyer leurs demandes directement aux commerces locaux.",
    "Bann kliyan kapav demann Koudeme AI an Angle, Franse ouswa Kreol pou get stok, konpar pri, ouswa avoy zot demann direk ar bann bisnis lokal.");
  T("Business Support AI", "IA de soutien aux entreprises", "AI pou ed bisnis");
  T("VAT Due", "TVA due", "TVA pou pey");
  T("Net Profit", "Bénéfice net", "Profi net");
  T("An intelligent agent for merchants: auto-replies to buyer enquiries 24/7 and answers questions on profit, VAT due, and overdue invoices in one tap.",
    "Un agent intelligent pour les commerçants : il répond aux demandes des clients 24h/24 et vous renseigne sur vos bénéfices, la TVA due et les factures en retard en un geste.",
    "Enn azan entelizan pou bann marsan: li reponn demann kliyan 24/7 ek li dir ou ou profi, TVA pou pey ek faktir anretar dan enn sel tap.");
  T("Smart Business Tools", "Outils business intelligents", "Zouti bisnis entelizan");
  T("Automatic invoices, camera scan & live insights.", "Factures automatiques, scan par caméra et analyses en direct.", "Faktir otomatik, skan ar kamera ek stat an direk.");
  T("Know exactly how your business is performing — without spreadsheets or manual bookkeeping.",
    "Sachez exactement comment se porte votre entreprise — sans tableurs ni comptabilité manuelle.",
    "Kone exakteman kouma ou bisnis pe marse — san spreadsheet ni fer kont lor papie.");
  T("AUTO-GENERATED", "GÉNÉRÉE AUTOMATIQUEMENT", "FER OTOMATIK");
  T("TOTAL:", "TOTAL :", "TOTAL:");
  T("MERCHANT", "COMMERÇANT", "MARSAN");
  T("ITEMS", "ARTICLES", "ARTIK");
  T("2 × FUDGE CAKE, 1 × BOX", "2 × GÂTEAU FONDANT, 1 × BOÎTE", "2 × GATO FUDGE, 1 × BWAT");
  T("VAT (15%)", "TVA (15 %)", "TVA (15%)");
  T("PAYMENT", "PAIEMENT", "PEMAN");
  T("JUICE / CASH ON DEL.", "JUICE / ESPÈCES À LA LIVR.", "JUICE / KAS LOR LIVREZON");
  T("*** AUTOMATIC INVOICE ***", "*** FACTURE AUTOMATIQUE ***", "*** FAKTIR OTOMATIK ***");
  T("SAVED TO YOUR SHOP LEDGER", "ENREGISTRÉE DANS VOTRE REGISTRE", "SOV DAN LIV KONT OU LABOUTIK");
  T("Every order on BizKonet generates a clean digital receipt you can download, sign, or send via WhatsApp & email automatically.",
    "Chaque commande sur BizKonet génère un reçu numérique clair que vous pouvez télécharger, signer ou envoyer automatiquement par WhatsApp et e-mail.",
    "Sak komand lor BizKonet fer enn resi dizital prop ki ou kapav telesarze, signe, ouswa avoy otomatikman par WhatsApp ek email.");
  T("↓ Save", "↓ Enregistrer", "↓ Sov");
  T("⎙ Share", "⎙ Partager", "⎙ Partaz");
  T("✎ Sign", "✎ Signer", "✎ Signe");
  T("Scan paper invoices with your camera", "Scannez vos factures papier avec la caméra", "Skan ou faktir papie ar ou kamera");
  T("Camera AI", "IA caméra", "AI kamera");
  T("Snap any supplier bill, market receipt, or handwritten invoice with your phone camera. BizKonet reads the items, date, VAT, and total automatically into your books.",
    "Prenez en photo une facture fournisseur, un reçu du marché ou une facture manuscrite. BizKonet lit les articles, la date, la TVA et le total, et les ajoute automatiquement à vos comptes.",
    "Pran foto nenport ki faktir fourniser, resi bazar ouswa faktir ekrir ar lamin. BizKonet lir bann artik, dat, TVA ek total, ek met zot otomatikman dan ou kont.");
  T("Supplier Invoice #882 · Captured", "Facture fournisseur n°882 · Capturée", "Faktir fourniser #882 · Anrezistre");
  T("Flour & Packaging · Rs 4,150 · VAT Rs 541", "Farine et emballages · Rs 4,150 · TVA Rs 541", "Farinn ek anbalaz · Rs 4,150 · TVA Rs 541");
  T("✓ Recorded to Nov expenses in 1.4s", "✓ Ajoutée aux dépenses de nov. en 1,4 s", "✓ Met dan depans Novam dan 1.4 s");
  T("Clear breakdown of how your business is doing", "Une vue claire de la santé de votre entreprise", "Enn vi kler lor kouma ou bisnis pe marse");
  T("Live Insights", "Analyses en direct", "Stat an direk");
  T("See revenue, net profit, VAT due, overdue invoices, and your top-selling items at a glance — updated in real time with every sale and scanned receipt.",
    "Consultez chiffre d'affaires, bénéfice net, TVA due, factures en retard et meilleures ventes en un coup d'œil — mis à jour en temps réel à chaque vente et chaque reçu scanné.",
    "Get ou lavant, profi net, TVA pou pey, faktir anretar ek seki pli vann, dan enn kout-de-zie — mizazour an direk ar sak lavant ek sak resi skane.");
  T("Revenue", "Chiffre d'affaires", "Lavant");
  T("+18% this mo", "+18 % ce mois", "+18% sa mwa");
  T("59% margin", "59 % de marge", "59% maz");
  T("Due 20 Dec", "Échéance 20 déc.", "Pou 20 Desam");
  T("Cakes & Boxes", "Gâteaux et boîtes", "Gato ek bwat");
  T("Coffee & Drinks", "Cafés et boissons", "Kafe ek bwason");
  T("WhatsApp Orders", "Commandes WhatsApp", "Komand WhatsApp");
  T("Live Preview · Koudeme AI", "Aperçu en direct · Koudeme AI", "Esey an direk · Koudeme AI");
  T("One AI for shoppers. One AI for your shop.", "Une IA pour les clients. Une IA pour votre boutique.", "Enn AI pou kliyan. Enn AI pou ou laboutik.");
  T("Switch modes below to try how Koudeme AI handles customer enquiries and merchant business numbers.",
    "Changez de mode ci-dessous pour voir comment Koudeme AI gère les demandes clients et les chiffres de votre entreprise.",
    "Sanz mod anba-la pou get kouma Koudeme AI okip demann kliyan ek bann sif ou bisnis.");
  T("Koudeme AI mode", "Mode de Koudeme AI", "Mod Koudeme AI");
  T("Customer AI", "IA client", "AI kliyan");
  T("Business mode", "Mode business", "Mod bisnis");
  T("Customer mode", "Mode client", "Mod kliyan");
  T("Hi! I'm Koudeme AI. Ask me anything about your shop's numbers or customer enquiries.",
    "Bonjour ! Je suis Koudeme AI. Posez-moi vos questions sur les chiffres de votre boutique ou les demandes de vos clients.",
    "Bonzour! Mo Koudeme AI. Demann mwa nenport ki kestion lor sif ou laboutik ouswa demann ou bann kliyan.");
  T("Ask Koudeme AI", "Demander à Koudeme AI", "Demann Koudeme AI");
  T("Estimated VAT due for November is Rs 12,450 (15% across 48 taxable orders). Next filing deadline: 20 Dec.",
    "La TVA estimée pour novembre est de Rs 12,450 (15 % sur 48 commandes taxables). Prochaine déclaration : 20 déc.",
    "TVA estime pou Novam se Rs 12,450 (15% lor 48 komand taxab). Prosin dat pou deklare: 20 Desam.");
  T("This month's net profit is Rs 84,200 (+14% vs October). Top seller: Chocolate fudge cake (62 units).",
    "Le bénéfice net du mois est de Rs 84,200 (+14 % par rapport à octobre). Meilleure vente : gâteau fondant au chocolat (62 unités).",
    "Profi net sa mwa-la se Rs 84,200 (+14% konpare ar Oktob). Seki pli vann: gato fudge sokola (62).");
  T("You have 2 overdue invoices totalling Rs 6,800 (Hotel Le Palm Rs 4,500 · Café Nord Rs 2,300). Want me to draft a WhatsApp reminder?",
    "Vous avez 2 factures en retard pour un total de Rs 6,800 (Hotel Le Palm Rs 4,500 · Café Nord Rs 2,300). Voulez-vous que je prépare un rappel WhatsApp ?",
    "Ou ena 2 faktir anretar, total Rs 6,800 (Hotel Le Palm Rs 4,500 · Café Nord Rs 2,300). Ou anvi mo prepar enn rapel WhatsApp?");
  T("3 buyers asked about delivery to Quatre Bornes today. I've drafted replies in English & Kreol ready for 1-tap send.",
    "3 clients ont demandé une livraison à Quatre Bornes aujourd'hui. J'ai préparé des réponses en anglais et en créole, prêtes à envoyer en un geste.",
    "3 kliyan finn demann pou livrezon Quatre Bornes zordi. Mo finn prepar repons an Angle ek Kreol, pare pou avoy dan enn tap.");
  T("Bonzour! I'm Koudeme AI. Ask me to find shops near you, check stock, or message a seller.",
    "Bonjour ! Je suis Koudeme AI. Demandez-moi de trouver des boutiques près de vous, de vérifier un stock ou d'écrire à un vendeur.",
    "Bonzour! Mo Koudeme AI. Demann mwa rod laboutik pre kot ou, get stok, ouswa avoy enn mesaz enn vander.");
  T("3 verified shops are open within 1.5 km: Bookcourt Caudan (0.5 km), Dodo Café Boutique (0.8 km), and Chelsea's Cup N Cake (1.1 km).",
    "3 boutiques vérifiées sont ouvertes à moins de 1,5 km : Bookcourt Caudan (0,5 km), Dodo Café Boutique (0,8 km) et Chelsea's Cup N Cake (1,1 km).",
    "3 laboutik verifie ouver dan 1.5 km: Bookcourt Caudan (0.5 km), Dodo Café Boutique (0.8 km), ek Chelsea's Cup N Cake (1.1 km).");
  T("Snacks under Rs 300", "Snacks à moins de Rs 300", "Gajak mwins ki Rs 300");
  T("Found 2 local picks: La Flore Boodhoo (Mauritian samoussas · Rs 180) and Le Fournil (Artisan butter croissants · Rs 280, delivers today).",
    "2 trouvailles locales : La Flore Boodhoo (samoussas mauriciens · Rs 180) et Le Fournil (croissants pur beurre artisanaux · Rs 280, livrés aujourd'hui).",
    "Mo finn trouv 2: La Flore Boodhoo (samousa morisien · Rs 180) ek Le Fournil (kroisan diber artizanal · Rs 280, livre zordi).");
  T("Ask about delivery", "Demander la livraison", "Demann pou livrezon");
  T("Most nearby shops offer same-day cash-on-delivery via Grabbit Express (Rs 75–125). Which shop should I message for you?",
    "La plupart des boutiques proches proposent la livraison le jour même, avec paiement à la livraison, via Grabbit Express (Rs 75–125). À quelle boutique dois-je écrire pour vous ?",
    "Laplipar laboutik pre kot ou livre parzour mem, ou pey kas lor livrezon, ar Grabbit Express (Rs 75–125). Ki laboutik ou anvi mo avoy mesaz?");
  T('Got it! In the live app, Koudeme AI checks your orders, invoices, and customer messages to answer "{1}" instantly.',
    "Bien reçu ! Dans l'app, Koudeme AI consulte vos commandes, factures et messages clients pour répondre instantanément à « {1} ».",
    'Mo finn konpran! Dan vre app-la, Koudeme AI get ou komand, faktir ek mesaz kliyan pou reponn "{1}" tousuit.');
  T('Searching verified shops near Port Louis for "{1}" — 4 matches found with same-day delivery.',
    "Recherche de « {1} » dans les boutiques vérifiées près de Port Louis — 4 résultats avec livraison le jour même.",
    'Mo pe rod "{1}" dan laboutik verifie pre Port Louis — 4 rezilta ar livrezon parzour mem.');
  T("Get Started Today", "Commencez dès aujourd'hui", "Koumans zordi mem");
  T("Ready to run your business smarter?", "Prêt à gérer votre entreprise plus intelligemment ?", "Pare pou zer ou bisnis pli entelizan?");
  T("Create your free BizKonet account in 2 minutes. Get automatic invoices, camera receipt scanning, live business insights, and your own Mauritian storefront.",
    "Créez votre compte BizKonet gratuit en 2 minutes. Factures automatiques, scan des reçus par caméra, analyses en direct et votre propre vitrine mauricienne.",
    "Kre ou kont BizKonet gratis dan 2 minit. Gagn faktir otomatik, skan resi ar kamera, stat bisnis an direk ek ou prop laboutik morisien lor internet.");
  T("↳ Browse marketplace", "↳ Parcourir le marketplace", "↳ Get marse-la");
  T("↳ Try Koudeme AI", "↳ Essayer Koudeme AI", "↳ Esey Koudeme AI");
  T("Caudan Waterfront Port Louis Mauritius", "Caudan Waterfront, Port-Louis, Maurice", "Caudan Waterfront, Port Louis, Moris");
  T("Port Louis Central Market Mauritius", "Marché central de Port-Louis, Maurice", "BizKonet Port Louis, Moris");
  T("Port Louis Central Market · Local SMEs", "Marché central de Port-Louis · PME locales", "BizKonet Port Louis · PME lokal");
  T("Ready to shop local or grow your Mauritian business with AI?", "Prêt à acheter local ou à faire grandir votre entreprise mauricienne avec l'IA ?", "Pare pou aste lokal ouswa fer ou bisnis morisien grandi ar AI?");
  T("Enter BizKonet", "Entrer dans BizKonet", "Rant dan BizKonet");
  T("Product", "Produit", "Prodwi");
  T("Marketplace Home", "Accueil du marketplace", "Lakey marse");
  T("Discover Near Me", "Découvrir près de moi", "Dekouver pre kot mwa");
  T("Resell Secondhand", "Revendre d'occasion", "Revann segonn-lamin");
  T("For Business", "Pour les entreprises", "Pou bisnis");
  T("Open Your Shop", "Ouvrir votre boutique", "Ouver ou laboutik");
  T("AI Customer Support", "Service client IA", "Servis kliyan AI");
  T("VAT & Profit Insights", "TVA et bénéfices", "TVA ek profi");
  T("Explore", "Explorer", "Explor");
  T("Curepipe & Plaines Wilhems", "Curepipe et Plaines Wilhems", "Curepipe ek Plaines Wilhems");
  T("Connect", "Contact", "Kontak");
  T("WhatsApp Support", "Assistance WhatsApp", "Led lor WhatsApp");
  T("Partner Program", "Programme partenaires", "Program partner");
  T("© 2026 BizKonet Mauritius. All rights reserved.", "© 2026 BizKonet Mauritius. Tous droits réservés.", "© 2026 BizKonet Mauritius. Tou drwa rezerve.");
  T("Privacy Policy", "Politique de confidentialité", "Polisi konfidansialite");
  T("Terms of Use", "Conditions d'utilisation", "Kondision itilizasion");
  T("AI Data Promise", "Engagement données et IA", "Nou angazman lor done AI");

  /* ───────────── Sign in / Sign up (auth.html) ───────────── */
  T("← Back", "← Retour", "← Retour");
  T("What BizKonet offers", "Ce que propose BizKonet", "Seki BizKonet ofer");
  T("For Customers", "Pour les clients", "Pou kliyan");
  T("Discover businesses around you", "Découvrez les commerces autour de vous", "Dekouver bisnis otour ou");
  T("Explore verified local shops, food, and services nearby across Mauritius.", "Explorez boutiques, restaurants et services locaux vérifiés près de chez vous, partout à Maurice.", "Get laboutik, manze ek servis lokal verifie pre kot ou, partou Moris.");
  T("Get quality secondhand finds", "Trouvez de l'occasion de qualité", "Trouv bon zafer segonn-lamin");
  T("Buy and resell pre-loved items easily with people in your area.", "Achetez et revendez facilement des articles d'occasion avec les gens de votre quartier.", "Aste ek revann zafer segonn-lamin fasilman ar dimounn dan ou landrwa.");
  T("For Business Owners", "Pour les commerçants", "Pou proprieter bisnis");
  T("One dashboard to control your business", "Un tableau de bord pour piloter votre entreprise", "Enn sel tablo pou kontrol ou bisnis");
  T("Manage orders, boost visibility among nearby customers, and grow sales.", "Gérez vos commandes, gagnez en visibilité auprès des clients proches et augmentez vos ventes.", "Zer ou komand, fer kliyan pre kot ou trouv ou pli fasil, ek vann plis.");
  T("Smart invoicing, scan & analytics", "Facturation intelligente, scan et analyses", "Faktir entelizan, skan ek stat");
  T("Auto-generate invoices, scan receipts with your camera, and track live performance.", "Générez vos factures automatiquement, scannez vos reçus avec la caméra et suivez vos performances en direct.", "Fer faktir otomatik, skan resi ar ou kamera, ek swiv ou performans an direk.");
  T("Slide 1", "Diapo 1", "Paz 1");
  T("Slide 2", "Diapo 2", "Paz 2");
  T("Slide 3", "Diapo 3", "Paz 3");
  T("Slide 4", "Diapo 4", "Paz 4");
  T("Login", "Connexion", "Konekte");
  T("Sign up", "Inscription", "Enskri");
  T("Customer", "Client", "Kliyan");
  T("Business / SME", "Entreprise / PME", "Bisnis / PME");
  T("Full name or Business name", "Nom complet ou nom de l'entreprise", "Nom konple ouswa nom bisnis");
  T("e.g. Chelsea's Cup N Cake", "ex. Chelsea's Cup N Cake", "par egzanp Chelsea's Cup N Cake");
  T("Email", "E-mail", "Email");
  T("Password", "Mot de passe", "Modpas");
  T("Forgot?", "Oublié ?", "Bliye?");
  T("Toggle password visibility", "Afficher ou masquer le mot de passe", "Montre ouswa kasiet modpas");
  T("or", "ou", "ouswa");
  T("Continue with Google", "Continuer avec Google", "Kontinye ar Google");
  T("Verification code sent via Resend!", "Code de vérification envoyé via Resend !", "Kod verifikasion finn avoye ar Resend!");
  T("Code sent to {1} via Resend", "Code envoyé à {1} via Resend", "Kod finn avoye lor {1} ar Resend");
  T("Enter the 6-digit code sent to your email.", "Saisissez le code à 6 chiffres envoyé à votre e-mail.", "Tap kod 6 sif ki nou finn avoy lor ou email.");
  T("6-digit code", "Code à 6 chiffres", "Kod 6 sif");
  T("Verify →", "Vérifier →", "Verifie →");
  T("Remember me", "Se souvenir de moi", "Rapel mwa");

  /* ───────────── App Home (index.html) ───────────── */
  T("Home", "Accueil", "Lakey");
  T("#cats.7", "Maison", "Lakaz");            // the "Home" category, not the Home tab
  T("Shop", "Boutiques", "Laboutik");
  T("Map", "Carte", "Kart");
  T("Resell", "Revendre", "Revann");
  T("Sell", "Vendre", "Vann");
  T("Orders", "Commandes", "Komand");
  T("Messages", "Messages", "Mesaz");
  T("Cart", "Panier", "Pagne");
  T("Account menu", "Menu du compte", "Menu kont");
  T("My Profile", "Mon profil", "Mo profil");
  T("Saved Items", "Articles enregistrés", "Zafer sove");
  T("My Orders & Cart", "Mes commandes et panier", "Mo komand ek pagne");
  T("My Resell Listings", "Mes annonces de revente", "Mo bann anons revann");
  T("Sign in / Switch Account", "Se connecter / Changer de compte", "Konekte / Sanz kont");
  T("Change location", "Changer de lieu", "Sanz landrwa");
  T("Ask Koudeme AI", "Demander à BizKonet IA", "Demann Koudeme AI");
  T("Discover shops near you, ask Koudeme AI in English, French or Kreol, and order with island-wide delivery.",
    "Découvrez des boutiques près de chez vous, interrogez BizKonet IA en anglais, français ou créole, et commandez avec livraison dans toute l'île.",
    "Dekouver laboutik pre kot ou, poz kestion Koudeme AI an Angle, Franse ouswa Kreol, ek komande ar livrezon partou dan lil.");
  T("Search shops, products, or ask AI...", "Cherchez des boutiques, des produits ou demandez à l'IA...", "Rod laboutik, prodwi, ouswa demann AI...");
  T("Search", "Rechercher", "Rod");
  T("Filters", "Filtres", "Filt");
  T("Quick filters", "Filtres rapides", "Filt rapid");
  T("All", "Tout", "Tou");
  T("Near me", "Près de moi", "Pre kot mwa");
  T("Under Rs 500", "Moins de Rs 500", "Mwins ki Rs 500");
  T("Made in MU", "Fait à Maurice", "Fer Moris");
  T("Pre-loved", "Seconde main", "Segonn-lamin");
  T("Categories", "Catégories", "Kategori");
  T("See all", "Tout voir", "Get tou");
  T("Food", "Restauration", "Manze");
  T("Groceries", "Épicerie", "Provizion");
  T("Fashion", "Mode", "Lamod");
  T("Phones", "Téléphones", "Telefonn");
  T("Beauty", "Beauté", "Labote");
  T("Cakes", "Gâteaux", "Gato");
  T("Car rental", "Location de voitures", "Lokasion loto");
  T("Kids", "Enfants", "Zanfan");
  T("Businesses near you", "Commerces près de vous", "Bisnis pre kot ou");
  T("Change area", "Changer de zone", "Sanz landrwa");
  T("Caudan · Open", "Caudan · Ouvert", "Caudan · Ouver");
  T("Books & Gifts · Port Louis", "Livres et cadeaux · Port Louis", "Liv ek kado · Port Louis");
  T("Local Roastery", "Torréfaction locale", "Torefaksion lokal");
  T("Coffee & Lifestyle · Pereybere", "Café et art de vivre · Pereybere", "Kafe ek lifestyle · Pereybere");
  T("Delivers today", "Livre aujourd'hui", "Livre zordi");
  T("Patisserie · Curepipe", "Pâtisserie · Curepipe", "Patisri · Curepipe");
  T("Fresh daily", "Frais chaque jour", "Fre sak zour");
  T("Bakery · Grand Baie", "Boulangerie · Grand Baie", "Boulanzri · Grand Baie");
  T("Picked for you", "Sélectionné pour vous", "Swazi pou ou");
  T("Signature Chocolate Fudge Cake", "Gâteau fondant au chocolat signature", "Gato fudge sokola spesial");
  T("Same-day", "Jour même", "Parzour mem");
  T("Save item", "Enregistrer l'article", "Sov sa zafer-la");
  T("Signature chocolate fudge cake", "Gâteau fondant au chocolat signature", "Gato fudge sokola spesial");
  T("Popular", "Populaire", "Popiler");
  T("Single-Origin Mauritian Roast", "Café torréfié mauricien d'origine unique", "Kafe morisien torefie");
  T("Single-origin roasted beans, 250g", "Grains torréfiés d'origine unique, 250 g", "Grin kafe torefie enn sel lorizinn, 250g");
  T("Artisan Butter Croissants Box", "Boîte de croissants pur beurre artisanaux", "Bwat kroisan diber artizanal");
  T("Fresh", "Frais", "Fre");
  T("Artisan butter croissants (box of 4)", "Croissants pur beurre artisanaux (boîte de 4)", "Kroisan diber artizanal (bwat 4)");
  T("Refurbished Smartphone 128GB", "Smartphone reconditionné 128 Go", "Smartphone renove 128GB");
  T("Warranty", "Garantie", "Garanti");
  T("iPhone 13, 128GB (Certified)", "iPhone 13, 128 Go (certifié)", "iPhone 13, 128GB (sertifie)");
  T("Handwoven Raffia Tote Bag", "Sac cabas en raphia tissé main", "Sak rafia tres lamin");
  T("Handwoven raffia beach tote", "Cabas de plage en raphia tissé main", "Sak laplaz rafia tres lamin");
  T("Island Gold Drop Earrings", "Boucles d'oreilles pendantes dorées", "Zanno pandan kouler lor");
  T("Island gold drop earrings", "Boucles d'oreilles pendantes dorées", "Zanno pandan kouler lor");
  T("Fresh Mauritian Samoussas", "Samoussas mauriciens frais", "Samousa morisien fre");
  T("Mauritian samoussas (box of 12)", "Samoussas mauriciens (boîte de 12)", "Samousa morisien (bwat 12)");
  T("Under Rs 200", "Moins de Rs 200", "Mwins ki Rs 200");
  T("Natural Artisan Soap Bar", "Savon artisanal naturel", "Savon natirel artizanal");
  T("Botanical handmade soap bar", "Savon botanique fait main", "Savon ar plant fer lamin");
  T("Potted Monstera Plant", "Monstera en pot", "Monstera dan po");
  T("Potted monstera deliciosa", "Monstera deliciosa en pot", "Monstera deliciosa dan po");
  T("Fresh Tropical Juice", "Jus tropical frais", "Zi fri tropikal fre");
  T("Fresh pressed pineapple juice", "Jus d'ananas frais pressé", "Zi zannanas fre");
  T("Own a business?", "Vous avez une entreprise ?", "Ou ena enn bisnis?");
  T("Open your shop on BizKonet with 24/7 AI customer support & business insights. Free to start.",
    "Ouvrez votre boutique sur BizKonet avec un service client IA 24h/24 et des analyses business. Gratuit pour commencer.",
    "Ouver ou laboutik lor BizKonet ar servis kliyan AI 24/7 ek stat bisnis. Gratis pou koumanse.");
  T("Open Koudeme AI", "Ouvrir l'IA Koudeme AI", "Ouver AI Koudeme AI");
  T("Close Koudeme AI", "Fermer Koudeme AI", "Ferm Koudeme AI");
  T("Assistant mode", "Mode de l'assistant", "Mod asistan");
  T("Customer Enquiries", "Demandes clients", "Demann kliyan");
  T("Ask about shops near you...", "Posez une question sur les boutiques près de vous...", "Demann lor laboutik pre kot ou...");
  T("Message Koudeme AI", "Écrire à Koudeme AI", "Ekrir Koudeme AI");
  T("Send message", "Envoyer le message", "Avoy mesaz");
  T("Close location picker", "Fermer le choix du lieu", "Ferm swa landrwa");
  T("Town / District", "Ville / district", "Lavil / distrik");
  T("Search radius", "Rayon de recherche", "Rayon rod");
  T("All Mauritius", "Toute l'île", "Tou Moris");
  T("Show nearby businesses", "Voir les commerces proches", "Montre bisnis pre kot mwa");
  T("Main", "Principal", "Prinsipal");
  T("Bonzour! I'm Koudeme AI. Ask me to find shops near you, check stock, or make an enquiry.",
    "Bonjour ! Je suis Koudeme AI. Demandez-moi de trouver des boutiques près de vous, de vérifier un stock ou de faire une demande.",
    "Bonzour! Mo Koudeme AI. Demann mwa rod laboutik pre kot ou, get stok, ouswa fer enn demann.");
  T("3 verified shops are open near Port Louis & Curepipe: Bookcourt Caudan (0.5 km), Dodo Café Boutique (0.8 km), and Chelsea's Cup N Cake (1.1 km).",
    "3 boutiques vérifiées sont ouvertes près de Port Louis et Curepipe : Bookcourt Caudan (0,5 km), Dodo Café Boutique (0,8 km) et Chelsea's Cup N Cake (1,1 km).",
    "3 laboutik verifie ouver pre Port Louis ek Curepipe: Bookcourt Caudan (0.5 km), Dodo Café Boutique (0.8 km), ek Chelsea's Cup N Cake (1.1 km).");
  T("Top picks under Rs 500: La Flore Boodhoo samoussas (Rs 180), Le Fournil butter croissants (Rs 280), Dodo Café roasted beans (Rs 420).",
    "Meilleurs choix à moins de Rs 500 : samoussas La Flore Boodhoo (Rs 180), croissants pur beurre Le Fournil (Rs 280), café torréfié Dodo Café (Rs 420).",
    "Meyer swa mwins ki Rs 500: samousa La Flore Boodhoo (Rs 180), kroisan diber Le Fournil (Rs 280), kafe torefie Dodo Café (Rs 420).");
  T("Ask a shop about delivery", "Demander la livraison à une boutique", "Demann enn laboutik pou livrezon");
  T("Tell me which shop or item you like and I'll send your enquiry directly (in English, French, or Kreol).",
    "Dites-moi quelle boutique ou quel article vous intéresse et j'envoie votre demande directement (en anglais, français ou créole).",
    "Dir mwa ki laboutik ouswa ki zafer ou kontan, mo avoy ou demann direk (an Angle, Franse ouswa Kreol).");
  T("Hi! I'm Koudeme AI. Ask me anything about your shop's numbers or customer support.",
    "Bonjour ! Je suis Koudeme AI. Posez-moi vos questions sur les chiffres de votre boutique ou le service client.",
    "Bonzour! Mo Koudeme AI. Demann mwa nenport ki lor sif ou laboutik ouswa servis kliyan.");
  T("Estimated VAT due this month is Rs 12,450 across 48 taxable orders.", "La TVA estimée ce mois-ci est de Rs 12,450 sur 48 commandes taxables.", "TVA estime sa mwa-la se Rs 12,450 lor 48 komand taxab.");
  T("Net profit this month: Rs 84,200 (+14% vs last month).", "Bénéfice net ce mois-ci : Rs 84,200 (+14 % par rapport au mois dernier).", "Profi net sa mwa-la: Rs 84,200 (+14% konpare ar mwa pase).");
  T("2 overdue invoices totalling Rs 6,800. Tap to draft WhatsApp payment reminders.", "2 factures en retard pour un total de Rs 6,800. Touchez pour préparer des rappels de paiement WhatsApp.", "2 faktir anretar, total Rs 6,800. Tap pou prepar rapel peman WhatsApp.");
  T("3 buyer enquiries waiting — AI reply drafts in English & Kreol are ready for 1-tap approval.", "3 demandes clients en attente — des réponses IA en anglais et en créole sont prêtes à valider en un geste.", "3 demann kliyan pe atann — repons AI an Angle ek Kreol pare, zis tap pou aprouve.");
  T('In the live merchant app, Koudeme AI checks your sales, VAT, and buyer inbox to answer "{1}".',
    "Dans l'app commerçant, Koudeme AI consulte vos ventes, votre TVA et vos messages clients pour répondre à « {1} ».",
    'Dan vre app marsan, Koudeme AI get ou lavant, TVA ek mesaz kliyan pou reponn "{1}".');
  T('Checking nearby shops in {1} for "{2}" — 3 matches found.',
    "Recherche de « {2} » dans les boutiques près de {1} — 3 résultats.",
    'Mo pe rod "{2}" dan laboutik pre {1} — 3 rezilta.');

  /* ───────────── Added after your latest edits ───────────── */
  T("Live Preview · Koudeme AI", "Aperçu en direct · IA business", "Esey an direk · AI bisnis");
  T("Ask anything about your shop's numbers.", "Posez toutes vos questions sur les chiffres de votre boutique.", "Demann nenport ki lor sif ou laboutik.");
  T("Koudeme AI automatically adapts to your role — business owners get instant VAT, profit, overdue invoice alerts, and 24/7 customer enquiry drafts, while customers get a dedicated shopping assistant.",
    "Koudeme AI s'adapte automatiquement à votre rôle — les commerçants reçoivent instantanément TVA, bénéfices, alertes de factures en retard et brouillons de réponses clients 24h/24, tandis que les clients ont leur propre assistant shopping.",
    "Koudeme AI adapte li tousel dapre ki kalite itilizater ou ete — proprieter bisnis gagn TVA, profi, alert faktir anretar ek repons pou kliyan 24/7 tousuit, ek kliyan gagn zot prop asistan pou fer shopping.");
  T("Business Assistant", "Assistant business", "Asistan bisnis");
  T("Shopping & Enquiries · EN · FR · Kreol", "Achats et demandes · EN · FR · Kreol", "Shopping ek demann · EN · FR · Kreol");
  T("Ask about shops, prices, or secondhand finds...", "Posez une question sur les boutiques, les prix ou l'occasion...", "Demann lor laboutik, pri, ouswa zafer segonn-lamin...");
  T("Bonzour! I'm Koudeme AI. Ask me to discover businesses near you, find secondhand deals, or message a shop.",
    "Bonjour ! Je suis Koudeme AI. Demandez-moi de découvrir des commerces près de vous, de trouver de bonnes affaires d'occasion ou d'écrire à une boutique.",
    "Bonzour! Mo Koudeme AI. Demann mwa dekouver bisnis pre kot ou, rod bon zafer segonn-lamin, ouswa avoy enn mesaz enn laboutik.");
  T("Secondhand deals", "Bonnes affaires d'occasion", "Bon zafer segonn-lamin");
  T("Top pre-loved finds nearby: iPhone 13 128GB (Rs 18,500 at St Jean Tech Hub) & vintage home pieces in Quatre Bornes.",
    "Meilleures trouvailles d'occasion à proximité : iPhone 13 128 Go (Rs 18,500 chez St Jean Tech Hub) et objets déco vintage à Quatre Bornes.",
    "Meyer zafer segonn-lamin pre kot ou: iPhone 13 128GB (Rs 18,500 kot St Jean Tech Hub) ek zafer lakaz vintage Quatre Bornes.");
  T('Checking nearby shops in {1} for "{2}" — 3 matches found with same-day delivery.',
    "Recherche de « {2} » dans les boutiques près de {1} — 3 résultats avec livraison le jour même.",
    'Mo pe rod "{2}" dan laboutik pre {1} — 3 rezilta ar livrezon parzour mem.');

  /* ───────────── Resell & Escrow (resell.html) ───────────── */
  T("BizKonet — Resell & Escrow Dashboard", "BizKonet — Revente et séquestre", "BizKonet — Revann ek eskrow");
  T("+ List item", "+ Publier", "+ Met enn zafer");
  T("BizKonet Escrow Protected", "Protégé par BizKonet Séquestre", "Proteze par BizKonet Eskrow");
  T("Resell safely with built-in trust", "Revendez en toute sécurité, en toute confiance", "Revann an sekirite, ar konfians");
  T("Buyer payments are held securely in BizKonet Escrow and released to you the moment pickup or Grabbit delivery is confirmed.",
    "Le paiement de l'acheteur est conservé en sécurité par BizKonet Séquestre et vous est versé dès que le retrait ou la livraison Grabbit est confirmé.",
    "Larzan aseter la gard an sekirite dan BizKonet Eskrow, ek nou pey ou mem kan pickup ouswa livrezon Grabbit konfirme.");
  T("+ List an item", "+ Publier un article", "+ Met enn zafer pou vande");
  T("Browse deals", "Voir les bonnes affaires", "Get bon zafer");
  T("Resell overview", "Aperçu de vos reventes", "Rezime ou bann revant");
  T("Held in Escrow", "Bloqué en séquestre", "Bloke dan eskrow");
  T("1 active handover", "1 remise en cours", "1 livrezon pe fer");
  T("Released Payouts", "Paiements versés", "Larzan ki finn pey ou");
  T("Paid via Juice / MCB", "Payé via Juice / MCB", "Pe ar Juice / MCB");
  T("Trust Score", "Indice de confiance", "Nivo konfians");
  T("ID Verified · 14 sales", "Identité vérifiée · 14 ventes", "Idantite verifie · 14 lavant");
  T("Active Listings", "Annonces actives", "Anons aktif");
  T("{1} items", "{1} articles", "{1} zafer");
  T("{1} views this week", "{1} vues cette semaine", "{1} dimounn finn get sa semenn-la");
  T("{1} views", "{1} vues", "{1} vi");
  T("Active Escrow Deal", "Transaction en séquestre", "Tranzaksion dan eskrow");
  T("Protected #ESC-409", "Protégée #ESC-409", "Proteze #ESC-409");
  T("iPhone 13, 128GB (Midnight)", "iPhone 13, 128 Go (Minuit)", "iPhone 13, 128GB (Midnight)");
  T("Buyer: Kevin R. (Verified ID) · Quatre Bornes", "Acheteur : Kevin R. (identité vérifiée) · Quatre Bornes", "Aseter: Kevin R. (idantite verifie) · Quatre Bornes");
  T("Rs {1} Locked", "Rs {1} bloquées", "Rs {1} bloke");
  T("Rs {1} Released", "Rs {1} versées", "Rs {1} finn pey");
  T("✓ Step 1", "✓ Étape 1", "✓ Etap 1");
  T("✓ Step 2", "✓ Étape 2", "✓ Etap 2");
  T("● Step 2", "● Étape 2", "● Etap 2");
  T("3 · Payout", "3 · Versement", "3 · Peman");
  T("✓ Released", "✓ Versé", "✓ Finn pey");
  T("Buyer paid to Escrow", "L'acheteur a payé en séquestre", "Aseter finn pey dan eskrow");
  T("Handover / Grabbit pickup", "Remise / retrait Grabbit", "Livrezon / pickup Grabbit");
  T("Buyer confirms · Funds released", "L'acheteur confirme · Fonds versés", "Aseter konfirme · Larzan lib");
  T("Zero-scam guarantee: buyer inspects item before release.", "Garantie anti-arnaque : l'acheteur vérifie l'article avant le versement.", "Garanti zero kokin: aseter get zafer-la avan nou pey.");
  T("Message buyer", "Écrire à l'acheteur", "Ekrir aseter");
  T("Confirm handover", "Confirmer la remise", "Konfirm livrezon");
  T("Payout Sent ✓", "Paiement envoyé ✓", "Larzan finn avoye ✓");
  T("How Trust & Escrow protects you", "Comment la confiance et le séquestre vous protègent", "Kouma konfians ek eskrow protez ou");
  T("Money Locked First", "L'argent est bloqué d'abord", "Larzan bloke avan");
  T("Buyers pay via Juice or card into BizKonet Escrow before you hand over the item.",
    "L'acheteur paie par Juice ou par carte sur BizKonet Séquestre avant que vous remettiez l'article.",
    "Aseter pey ar Juice ouswa kart dan BizKonet Eskrow avan ou donn zafer-la.");
  T("Verified Profiles", "Profils vérifiés", "Profil verifie");
  T("National ID & phone verification plus real peer reviews stop fake buyers and no-shows.",
    "La vérification de la carte d'identité et du téléphone, plus de vrais avis, écartent les faux acheteurs et les rendez-vous manqués.",
    "Verifikasion kart idantite ek telefonn, ek vre lavi lezot itilizater, aret fo aseter ek dimounn ki pa vini.");
  T("Safe Meetup or Grabbit", "Rendez-vous sûr ou Grabbit", "Rann-vou an sekirite ouswa Grabbit");
  T("Meet at a verified public spot or book a tracked Grabbit Express rider to deliver.",
    "Retrouvez-vous dans un lieu public vérifié ou réservez un livreur Grabbit Express suivi en temps réel.",
    "Zwenn dan enn plas piblik verifie ouswa rezerv enn livrer Grabbit Express ki ou kapav swiv.");
  T("Your Resell Listings", "Vos annonces de revente", "Ou bann anons revann");
  T("+ Add new", "+ Ajouter", "+ Azout");
  T("In Escrow", "En séquestre", "Dan eskrow");
  T("Like New", "Comme neuf", "Kouma nef");
  T("Woven beach tote", "Cabas de plage tressé", "Sak laplaz tres");
  T("Artisan Raffia Tote", "Cabas artisanal en raphia", "Sak rafia artizanal");
  T("Active", "En ligne", "Aktif");
  T("Gently Used", "Peu utilisé", "Pa tro servi");
  T("Escrow Ready", "Prêt pour le séquestre", "Pare pou eskrow");
  T("Just listed", "Tout juste publié", "Fek met");
  T("List a secondhand item", "Publier un article d'occasion", "Met enn zafer segonn-lamin");
  T("Item name", "Nom de l'article", "Nom zafer-la");
  T("e.g. AirPods Pro 2, Wooden Desk", "ex. AirPods Pro 2, bureau en bois", "par egzanp AirPods Pro 2, biro dibwa");
  T("Price (MUR)", "Prix (MUR)", "Pri (MUR)");
  T("e.g. 4500", "ex. 4500", "par egzanp 4500");
  T("Condition", "État", "Leta");
  T("Brand New / Sealed", "Neuf / sous emballage", "Nef / pankor ouver");
  T("Publish with Escrow Protection", "Publier avec la protection séquestre", "Met li ar proteksion eskrow");

  /* ───────────── Map (map.html) ───────────── */
  T("BizKonet — Map", "BizKonet — Carte", "BizKonet — Kart");
  T("Map of businesses", "Carte des commerces", "Kart bann bisnis");
  T("Businesses on the map", "Commerces sur la carte", "Bisnis lor kart-la");
  T("Find me", "Me localiser", "Rod kot mo ete");
  T("Tap Find me to see distances", "Touchez « Me localiser » pour voir les distances", "Tap \"Rod kot mo ete\" pou get distans");
  T("Finding your location…", "Recherche de votre position…", "Pe rod kot ou ete…");
  T("You are here", "Vous êtes ici", "Ou isi");
  T("This browser can't share your location", "Ce navigateur ne peut pas partager votre position", "Sa navigater-la pa kapav partaz kot ou ete");
  T("Location is blocked — allow it in your browser", "Localisation bloquée — autorisez-la dans votre navigateur", "Lokalizasion bloke — permet li dan ou navigater");
  T("Couldn't find your location. Try again", "Position introuvable. Réessayez", "Pa finn kapav trouv kot ou ete. Reesey");
  T("Straight line", "À vol d'oiseau", "An ligne drwat");
  T("By road", "Par la route", "Par semin");
  T("Turn on your location to measure the distance.", "Activez votre position pour mesurer la distance.", "Allim ou lokalizasion pou mezir distans-la.");
  T("Tap Show route for the distance and time by car.", "Touchez « Voir l'itinéraire » pour la distance et le temps en voiture.", "Tap \"Montre semin\" pou gagn distans ek letan an loto.");
  T("Show route", "Voir l'itinéraire", "Montre semin");
  T("Calculating…", "Calcul…", "Pe kalkile…");
  T("Driving estimate. Real time depends on traffic.", "Estimation en voiture. Le temps réel dépend de la circulation.", "Estimasion an loto. Vre letan depann lor trafik.");
  T("Couldn't get the road distance. Try again.", "Distance par la route indisponible. Réessayez.", "Pa finn kapav gagn distans par semin. Reesey.");
  T("Dropped pin", "Point choisi", "Plas ki ou finn swazir");
  T("Street food · Port Louis", "Cuisine de rue · Port Louis", "Manze lari · Port Louis");
  T("Fashion · Pereybere", "Mode · Pereybere", "Lamod · Pereybere");
  T("Phones · Quatre Bornes", "Téléphones · Quatre Bornes", "Telefonn · Quatre Bornes");
  T("Plants · Moka", "Plantes · Moka", "Plant · Moka");

  /* ───────────── Landing: rotating trust line ───────────── */
  T("Trusted by Mauritian SMEs & shoppers across the island", "Adopté par les PME et les clients de toute l'île", "Bann PME ek kliyan partou dan lil fer BizKonet konfians");
  T("Discover verified shops near you on a live map", "Découvrez les boutiques vérifiées près de vous sur une carte en direct", "Dekouver laboutik verifie pre kot ou lor enn kart an direk");
  T("See the distance and route to any shop", "Voyez la distance et l'itinéraire vers chaque boutique", "Get distans ek semin pou al kot nenport ki laboutik");
  T("Buy & resell safely with BizKonet Escrow", "Achetez et revendez en sécurité avec BizKonet Séquestre", "Aste ek revann an sekirite ar BizKonet Eskrow");
  T("Chat with sellers without leaving BizKonet", "Discutez avec les vendeurs sans quitter BizKonet", "Koz ar vander san sorti dan BizKonet");
  T("AI helps you write better listings", "L'IA vous aide à rédiger de meilleures annonces", "AI ed ou ekrir pli bon anons");
  T("Automatic invoices, camera scan & live insights", "Factures automatiques, scan par caméra et analyses en direct", "Faktir otomatik, skan ar kamera ek stat an direk");
  T("Shop in English, Français or Kreol", "Achetez en anglais, français ou créole", "Aste an Angle, Franse ouswa Kreol");

  /* ───────────── Resell (new design) ───────────── */
  T("BizKonet — Resell Marketplace & Escrow", "BizKonet — Revente et séquestre", "BizKonet — Revann ek eskrow");
  T("+ Sell Item", "+ Vendre", "+ Vann enn zafer");
  T("BizKonet® Resell · Mauritius", "BizKonet® Revente · Maurice", "BizKonet® Revann · Moris");
  T("Browse", "Parcourir", "Get");
  T("My Escrow", "Mon séquestre", "Mo eskrow");
  T("01 · Peer-to-Peer Selling", "01 · Vente entre particuliers", "01 · Vann direk ant dimounn");
  T("Sell gadgets directly to", "Vendez vos appareils directement", "Vann ou bann gadget direk");
  T("people near you.", "aux gens près de chez vous.", "ar dimounn pre kot ou.");
  T("List phones, laptops, sneakers & gear in 30 seconds — zero middlemen, fair local prices.",
    "Publiez téléphones, ordinateurs, baskets et équipements en 30 secondes — sans intermédiaire, à prix justes.",
    "Met telefonn, laptop, sneakers ek lezot zafer dan 30 segonn — okenn intermedier, bon pri lokal.");
  T("Zero listing fee", "Publication gratuite", "Gratis pou met anons");
  T("Instant nearby reach", "Visible tout de suite près de chez vous", "Dimounn pre kot ou trouv li tousuit");
  T("Peer to peer gadgets", "Appareils entre particuliers", "Gadget ant dimounn");
  T("02 · Trust & Safe Payment", "02 · Confiance et paiement sûr", "02 · Konfians ek peman an sekirite");
  T("Money locked in", "L'argent est bloqué par", "Larzan bloke dan");
  T("BizKonet Escrow.", "BizKonet Séquestre.", "BizKonet Eskrow.");
  T("Payments stay protected until you inspect the item in person or via Grabbit Express and confirm handover.",
    "Le paiement reste protégé jusqu'à ce que vous vérifiiez l'article en personne ou via Grabbit Express et confirmiez la remise.",
    "Peman la reste proteze ziska ou get zafer-la ar ou prop lizie ouswa ar Grabbit Express ek konfirm livrezon.");
  T("Juice & Card Escrow", "Séquestre Juice et carte", "Eskrow Juice ek kart");
  T("Zero-scam guarantee", "Garantie anti-arnaque", "Garanti zero kokin");
  T("Locked until handover", "Bloqué jusqu'à la remise", "Bloke ziska livrezon");
  T("03 · Message, Call & Voice", "03 · Message, appel et vocal", "03 · Mesaz, apel ek vwa");
  T("Interact your way", "Échangez comme vous voulez", "Koz kouma ou anvi");
  T("before you buy.", "avant d'acheter.", "avan ou aste.");
  T("Message sellers, place an in-app voice call, or send quick voice notes in English, Français or Kreol.",
    "Écrivez aux vendeurs, appelez-les dans l'app ou envoyez des messages vocaux en anglais, français ou créole.",
    "Ekrir vander, apel zot dan app-la, ouswa avoy mesaz vokal an Angle, Franse ouswa Kreol.");
  T("💬 Message", "💬 Message", "💬 Mesaz");
  T("📞 Call", "📞 Appeler", "📞 Apel");
  T("🎙️ Voice Note", "🎙️ Message vocal", "🎙️ Mesaz vokal");
  T("🎙️ Voice", "🎙️ Vocal", "🎙️ Vwa");
  T("Direct call and voice interaction", "Appel direct et échanges vocaux", "Apel direk ek mesaz vokal");
  T("04 · Face & ID Verification", "04 · Vérification visage et identité", "04 · Verifikasion figir ek idantite");
  T("Real people.", "De vraies personnes.", "Vre dimounn.");
  T("Face & ID checked.", "Visage et identité vérifiés.", "Figir ek idantite verifie.");
  T("Every verified seller completes a live selfie Face Check matched to their Mauritius National ID.",
    "Chaque vendeur vérifié fait un selfie en direct comparé à sa carte d'identité mauricienne.",
    "Sak vander verifie fer enn selfie an direk ki nou konpar ar so kart idantite Moris.");
  T("🪪 National ID Check", "🪪 Contrôle de la carte d'identité", "🪪 Verifikasion kart idantite");
  T("🤳 Live Face Match", "🤳 Selfie en direct", "🤳 Selfie an direk");
  T("ID + Face Verified", "Identité + visage vérifiés", "Idantite + figir verifie");
  T("Trusted Mauritian badge", "Badge de confiance mauricien", "Badz konfians morisien");
  T("Slide controls", "Contrôle des diapositives", "Kontrol bann paz");
  T("Peer to peer", "Entre particuliers", "Ant dimounn");
  T("Escrow payment", "Paiement en séquestre", "Peman eskrow");
  T("Message call voice", "Message, appel, vocal", "Mesaz, apel, vwa");
  T("Face and ID check", "Vérification visage et identité", "Verifikasion figir ek idantite");
  T("Verified Sellers", "Vendeurs vérifiés", "Vander verifie");
  T("iPhone 13 Pro 256GB · Escrow", "iPhone 13 Pro 256 Go · Séquestre", "iPhone 13 Pro 256GB · Eskrow");
  T("+ Buy Rs {1}", "+ Acheter Rs {1}", "+ Aste Rs {1}");
  T("Filter by Mauritian town", "Filtrer par ville", "Filtre par lavil");
  T("Search iPhones, MacBooks, AirPods, cars...", "Cherchez iPhone, MacBook, AirPods, voitures...", "Rod iPhone, MacBook, AirPods, loto...");
  T("Search secondhand listings", "Rechercher dans les annonces d'occasion", "Rod dan anons segonn-lamin");
  T("Post Free Ad", "Publier gratuitement", "Met enn anons gratis");
  T("Featured categories", "Catégories en vedette", "Kategori an vedet");
  T("Shop verified secondhand gadgets & gear in seconds.", "Achetez des appareils d'occasion vérifiés en quelques secondes.", "Aste gadget segonn-lamin verifie dan enn ti moman.");
  T("All Categories ↗", "Toutes les catégories ↗", "Tou kategori ↗");
  T("Resell categories", "Catégories de revente", "Kategori revann");
  T("All Gadgets & Deals", "Tous les appareils et bonnes affaires", "Tou gadget ek bon zafer");
  T("All Ads", "Toutes les annonces", "Tou anons");
  T("{1} items", "{1} articles", "{1} zafer");
  T("{1} ads", "{1} annonces", "{1} anons");
  T("Laptops & Tablets", "Ordinateurs et tablettes", "Laptop ek tablet");
  T("Laptops", "Ordinateurs", "Laptop");
  T("Audio & Gadgets", "Audio et accessoires", "Odio ek gadget");
  T("Audio", "Audio", "Odio");
  T("Watches", "Montres", "Mont");
  T("Sneakers & Fashion", "Baskets et mode", "Sneakers ek lamod");
  T("Sneakers", "Baskets", "Sneakers");
  T("Vehicles", "Véhicules", "Loto");
  T("Latest", "Récents", "Pli resan");
  T("Price ↑", "Prix ↑", "Pri ↑");
  T("Price ↓", "Prix ↓", "Pri ↓");
  T("{1} Escrow deals", "{1} offres en séquestre", "{1} zafer ar eskrow");
  T("Paid via Juice", "Payé via Juice", "Pe ar Juice");
  T("My Active Ads", "Mes annonces actives", "Mo anons aktif");
  T("Escrow enabled", "Séquestre activé", "Eskrow aktive");
  T("Buyer: Kevin R. (ID Verified) · Quatre Bornes", "Acheteur : Kevin R. (identité vérifiée) · Quatre Bornes", "Aseter: Kevin R. (idantite verifie) · Quatre Bornes");
  T("Buyer paid Escrow", "L'acheteur a payé en séquestre", "Aseter finn pey eskrow");
  T("Handover / Pickup", "Remise / retrait", "Livrezon / pickup");
  T("3 · Release", "3 · Versement", "3 · Lib larzan");
  T("Buyer confirms", "L'acheteur confirme", "Aseter konfirme");
  T("Confirm Handover", "Confirmer la remise", "Konfirm livrezon");
  T("Item details", "Détails de l'article", "Detay zafer-la");
  T("✓ Face + ID Verified Seller · BizKonet Escrow:", "✓ Vendeur vérifié (visage + identité) · BizKonet Séquestre :", "✓ Vander verifie (figir + idantite) · BizKonet Eskrow:");
  T("Money stays locked safely until you inspect the item and confirm handover.", "L'argent reste bloqué en sécurité jusqu'à ce que vous vérifiiez l'article et confirmiez la remise.", "Larzan reste bloke an sekirite ziska ou get zafer-la ek konfirm livrezon.");
  T("Make Offer", "Faire une offre", "Fer enn ofer");
  T("Buy with Escrow", "Acheter avec séquestre", "Aste ar eskrow");
  T("✓ Escrow Protected", "✓ Protégé par séquestre", "✓ Proteze par eskrow");
  T("Grabbit / Meetup", "Grabbit / rendez-vous", "Grabbit / rann-vou");
  T("Sealed", "Sous emballage", "Pankor ouver");
  T("Create Listing", "Créer une annonce", "Kre enn anons");
  T("What are you selling?", "Que vendez-vous ?", "Ki ou pe vande?");
  T("Tailors options below", "Adapte les options ci-dessous", "Adapte bann opsion anba");
  T("All Products — General / Mixed", "Tous les produits — Général / Mixte", "Tou Zafer — Zeneral");
  T("Home, Furniture & Appliances", "Maison, Meubles & Électroménager", "Lakaz, Meb & Elektromenaze");
  T("Clothing, Shoes & Bags", "Vêtements, Chaussures & Sacs", "Linz, Soulye & Sak");
  T("Phones & Tablets", "Téléphones & Tablettes", "Telefonn & Tablet");
  T("Computers, Consoles & Gaming", "Ordinateurs, Consoles & Jeux", "Ordinater, Konsol & Zwer");
  T("Audio, TV & Cameras", "Audio, TV & Caméras", "Odio, TV & Kamera");
  T("Watches & Jewellery", "Montres & Bijoux", "Mont & Bizou");
  T("Kids, Baby & Toys", "Enfants, Bébé & Jouets", "Zanfan, Bebe & Zouzou");
  T("Books, Sports & Musical", "Livres, Sport & Musique", "Liv, Spor & Lamizik");
  T("Vehicles, Scooters & Parts", "Véhicules, Scooters & Pièces", "Loto, Skouter & Pies");
  T("Other / Custom Category (Type your own)", "Autre / Catégorie personnalisée (Saisir)", "Enn lot kategori (Ekrir ou-mem)");
  T("Home & Appliances", "Maison & Électroménager", "Lakaz & Elektromenaze");
  T("Clothing & Shoes", "Vêtements & Chaussures", "Linz & Soulye");
  T("Computers & Gaming", "Ordinateurs & Jeux", "Ordinater & Zwer");
  T("Audio & TV", "Audio & TV", "Odio & TV");
  T("Kids & Baby", "Enfants & Bébé", "Zanfan & Bebe");
  T("Books & Sports", "Livres & Sport", "Liv & Spor");
  T("Other / Type", "Autre / Saisir", "Lot / Ekrir");
  T("Product Type", "Type de produit", "Kalite prodwi");
  T("Pick or type", "Choisir ou saisir", "Swazir ouswa ekrir");
  T("Pick suggestion or type", "Suggestion ou saisie libre", "Swazir ouswa ekrir");
  T("Product / Item Name", "Nom du produit / article", "Nom prodwi / zafer");
  T("Product Details & Specs", "Détails & caractéristiques", "Detay & karakteristik");
  T("All Products · Pick or type", "Tous produits · Choisir ou saisir", "Tou prodwi · Swazir ouswa ekrir");
  T("Select or type…", "Choisir ou saisir…", "Swazir ouswa ekrir…");
  T("✎ Other / Type your own…", "✎ Autre / Saisir vous-même…", "✎ Enn lot / Ekrir ou-mem…");
  T("✎ Type your own…", "✎ Saisir vous-même…", "✎ Ekrir ou-mem…");
  T("+ Brand & model", "+ Marque et modèle", "+ Mark ek model");
  T("+ Size / dimensions", "+ Taille / dimensions", "+ Gran / dimansion");
  T("+ Age & usage", "+ Âge et utilisation", "+ Depi kan & lizaz");
  T("+ What's included", "+ Ce qui est inclus", "+ Ki ena avek");
  T("+ Condition note", "+ État général", "+ Leta zeneral");
  T("+ Dimensions / capacity", "+ Dimensions / capacité", "+ Dimansion / kapasite");
  T("+ Material / brand", "+ Matière / marque", "+ Matier / mark");
  T("+ Working condition", "+ État de marche", "+ Kouma li marse");
  T("+ Size & fit", "+ Taille et coupe", "+ Tay ek koup");
  T("+ Type custom point", "+ Ajouter un détail libre", "+ Ekrir enn lot detay");
  T("Pickup / Handover Area", "Lieu de retrait / remise", "Landrwa pickup / livrezon");
  T("Select town/mall or type", "Choisir ville/centre ou saisir", "Swazir lavil/mall ouswa ekrir");
  T("✨ AI Auto-fill", "✨ Remplissage IA", "✨ AI ranpli li");
  T("Item Photos", "Photos de l'article", "Foto zafer-la");
  T("Cover selected", "Photo principale choisie", "Foto prinsipal swazir");
  T("Item title", "Titre de l'article", "Tit zafer-la");
  T("e.g. MacBook Air M2, AirPods Max", "ex. MacBook Air M2, AirPods Max", "par egzanp MacBook Air M2, AirPods Max");
  T("Asking price (Rs)", "Prix demandé (Rs)", "Pri ou demande (Rs)");
  T("e.g. 18500", "ex. 18500", "par egzanp 18500");
  T("Category", "Catégorie", "Kategori");
  T("Brand New", "Neuf", "Nef");
  T("Fair", "État correct", "Korek");
  T("Pickup Area", "Lieu de retrait", "Landrwa pou vinn rod li");
  T("Save Draft", "Enregistrer le brouillon", "Sov brouyon");
  T("Publish Listing", "Publier l'annonce", "Met anons-la");

  /* Resell: smart description helper */
  T("Description", "Description", "Deskripsion");
  T("✨ Write it for me", "✨ Rédige-la pour moi", "✨ Ekrir li pou mwa");
  T("Tell buyers about the item: how old it is, how it works, any marks, what's included…", "Décrivez l'article : son âge, son état de marche, les marques éventuelles, ce qui est inclus…", "Dir aseter lor zafer-la: depi kan ou ena li, kouma li marse, si ena mark, ki ena avek…");
  T("Buyers usually ask about — tap to add:", "Les acheteurs demandent souvent — touchez pour ajouter :", "Aseter souvan demande — tap pou azoute:");
  T("Too short", "Trop court", "Tro kourt");
  T("Fill in the __ blanks", "Complétez les __", "Ranpli bann __");
  T("Basic", "Basique", "Baz");
  T("Good", "Bien", "Bon");
  T("Great", "Excellent", "Extra");
  T("Add a title first, e.g. iPhone 13 128GB", "Ajoutez d'abord un titre, ex. iPhone 13 128 Go", "Met enn tit avan, par egzanp iPhone 13 128GB");
  T("+ Battery health", "+ État de la batterie", "+ Leta batri");
  T("+ Storage", "+ Stockage", "+ Stokaz");
  T("+ Network", "+ Réseau", "+ Rezo");
  T("+ Screen & body", "+ Écran et coque", "+ Ekran ek lekor");
  T("+ Box & charger", "+ Boîte et chargeur", "+ Bwat ek sarzer");
  T("+ Receipt / warranty", "+ Facture / garantie", "+ Resi / garanti");
  T("+ Why selling", "+ Raison de la vente", "+ Kifer pe vande");
  T("+ Processor & RAM", "+ Processeur et RAM", "+ Prosesser ek RAM");
  T("+ Battery", "+ Batterie", "+ Batri");
  T("+ Charger", "+ Chargeur", "+ Sarzer");
  T("+ Keyboard & screen", "+ Clavier et écran", "+ Klavie ek ekran");
  T("+ Battery life", "+ Autonomie", "+ Dire batri");
  T("+ Noise cancelling", "+ Réduction de bruit", "+ Koup bri");
  T("+ Case & cable", "+ Étui et câble", "+ Lakaz ek kab");
  T("+ Cleaned", "+ Nettoyé", "+ Netwaye");
  T("+ Receipt", "+ Facture", "+ Resi");
  T("+ Box & papers", "+ Boîte et papiers", "+ Bwat ek papie");
  T("+ Last service", "+ Dernier entretien", "+ Dernie servis");
  T("+ Strap", "+ Bracelet", "+ Brasle");
  T("+ Authentic", "+ Authentique", "+ Otantik");
  T("+ Size", "+ Taille", "+ Gran");
  T("+ How often worn", "+ Nombre de ports", "+ Konbien fwa finn met li");
  T("+ Box", "+ Boîte", "+ Bwat");
  T("+ Year & mileage", "+ Année et kilométrage", "+ Lane ek kilometraz");
  T("+ Fitness & road tax", "+ Fitness et road tax", "+ Fitness ek road tax");
  T("+ Service history", "+ Historique d'entretien", "+ Istorik servis");
  T("+ Accidents", "+ Accidents", "+ Aksidan");
  T("+ Owners", "+ Propriétaires", "+ Proprieter");
  T("+ Tyres", "+ Pneus", "+ Pner");
  T("{1} · {2}. Pickup in {3} or delivery, paid safely through BizKonet Escrow.", "{1} · {2}. Retrait à {3} ou livraison, paiement sécurisé par BizKonet Séquestre.", "{1} · {2}. Pickup {3} ouswa livrezon, peman an sekirite ar BizKonet Eskrow.");

  /* Resell: in-app chat */
  T("Seller", "Vendeur", "Vander");
  T("✓ ID verified · usually replies in minutes", "✓ Identité vérifiée · répond en général en quelques minutes", "✓ Idantite verifie · dabitid reponn dan enn de minit");
  T("Write a message…", "Écrivez un message…", "Ekrir enn mesaz…");
  T("Message the seller", "Écrire au vendeur", "Ekrir vander");
  T("Message seller", "Écrire au vendeur", "Ekrir vander");
  T("Save listing", "Enregistrer l'annonce", "Sov anons-la");
  T("Chats stay inside BizKonet. Never pay outside BizKonet Escrow.", "Les discussions restent dans BizKonet. Ne payez jamais en dehors de BizKonet Séquestre.", "Bann diskision reste dan BizKonet. Zame pey deor BizKonet Eskrow.");
  T("Is it still available?", "Est-ce toujours disponible ?", "Li ankor disponib?");
  T("Can I see more photos?", "Puis-je voir plus de photos ?", "Mo kapav get plis foto?");
  T("What's your lowest price?", "Quel est votre dernier prix ?", "Ki ou dernie pri?");
  T("Can we meet in {1}?", "Peut-on se retrouver à {1} ?", "Nou kapav zwenn {1}?");
  T("Can you deliver?", "Pouvez-vous livrer ?", "Ou kapav livre?");
  T("Yes, it's still available!", "Oui, c'est toujours disponible !", "Wi, li ankor disponib!");
  T("Sure, I'll send more photos in a minute.", "Bien sûr, j'envoie d'autres photos tout de suite.", "Pa gagn traka, mo avoy plis foto dan enn minit.");
  T("I can do Rs {1} if you pay through BizKonet Escrow.", "Je peux faire Rs {1} si vous payez via BizKonet Séquestre.", "Mo kapav fer Rs {1} si ou pey ar BizKonet Eskrow.");
  T("Yes, we can meet at a public place in {1}.", "Oui, on peut se retrouver dans un lieu public à {1}.", "Wi, nou kapav zwenn dan enn plas piblik {1}.");
  T("Yes, you can choose delivery when you pay with BizKonet Escrow.", "Oui, vous pouvez choisir la livraison en payant avec BizKonet Séquestre.", "Wi, ou kapav swazir livrezon kan ou pey ar BizKonet Eskrow.");
  T("Thanks for your message! I'll reply shortly.", "Merci pour votre message ! Je réponds très vite.", "Mersi pou ou mesaz! Mo reponn ou byento.");

  /* ───────────── Camera window + listing photos (doc-tools.js, resell.html) ───────────── */
  T("Camera", "Caméra", "Kamera");
  T("Upload", "Importer", "Telesarz");
  T("Photo of your item", "Photo de votre article", "Foto ou zafer");
  T("Take a photo with the camera", "Prendre une photo avec la caméra", "Pran enn foto ar kamera");
  T("Upload photos", "Importer des photos", "Telesarz foto");
  T("Starting camera…", "Ouverture de la caméra…", "Pe ouver kamera…");
  T("Switch camera", "Changer de caméra", "Sanz kamera");
  T("Capture", "Prendre la photo", "Pran foto");
  T("Use phone camera / choose a photo", "Utiliser la caméra du téléphone / choisir une photo", "Servi kamera telefonn / swazir enn foto");
  T("This browser can't open the camera here.", "Ce navigateur ne peut pas ouvrir la caméra ici.", "Sa navigater-la pa kapav ouver kamera isi.");
  T("Camera is blocked. Allow it in your browser's site settings, or use the button below.", "La caméra est bloquée. Autorisez-la dans les réglages du site, ou utilisez le bouton ci-dessous.", "Kamera bloke. Permet li dan reglaz sit-la, ouswa servi bouton anba-la.");
  T("No camera found. Use the button below to choose a photo.", "Aucune caméra trouvée. Utilisez le bouton ci-dessous pour choisir une photo.", "Pena kamera. Servi bouton anba-la pou swazir enn foto.");

  /* ───────────── AI captions ───────────── */
  T("Writing your post…", "Rédaction de votre publication…", "Pe ekrir ou post…");
  T("AI isn't available right now, so this is a simple draft.", "L'IA n'est pas disponible pour le moment : voici un brouillon simple.", "AI pa disponib aster, alor ala enn brouyon senp.");

  /* ───────────── Real sign-in (auth.html) ───────────── */
  T("Send code", "Recevoir un code", "Avoy mwa enn kod");
  T("Sending…", "Envoi…", "Pe avoye…");
  T("Check your email", "Vérifiez vos e-mails", "Get ou email");
  T("Send a new code", "Renvoyer un code", "Avoy enn nouvo kod");
  T("New code sent.", "Nouveau code envoyé.", "Nouvo kod finn avoye.");
  T("Please enter a valid email address.", "Entrez une adresse e-mail valide.", "Met enn adres email ki bon.");
  T("The code is 6 numbers.", "Le code contient 6 chiffres.", "Kod-la ena 6 sif.");
  T("That code is wrong or has expired. Try again or send a new code.", "Ce code est faux ou a expiré. Réessayez ou demandez un nouveau code.", "Sa kod-la pa bon ouswa li finn expire. Reesey ouswa demann enn nouvo kod.");
  T("Too many tries. Please wait a minute and try again.", "Trop d'essais. Patientez une minute puis réessayez.", "Tro boukou esey. Atann enn minit ek reesey.");
  T("Sign-in isn't set up yet (Supabase keys missing).", "La connexion n'est pas encore configurée (clés Supabase manquantes).", "Konekte pankor pare (manke bann kle Supabase).");
  T("Something went wrong. Please reload the page.", "Un problème est survenu. Rechargez la page.", "Ena enn problem. Rafresi paz-la.");
  T("Something went wrong. Please try again.", "Un problème est survenu. Réessayez.", "Ena enn problem. Reesey.");
  T("No connection. Check your internet and try again.", "Pas de connexion. Vérifiez internet et réessayez.", "Pena koneksion. Get ou internet ek reesey.");
  T("Google sign-in is coming soon. Please use your email for now.", "La connexion Google arrive bientôt. Utilisez votre e-mail pour l'instant.", "Konekte ar Google pe vini byento. Servi ou email pou aster.");
  T("Demo mode — sample data. Add your Supabase keys to .env to sign in for real.", "Mode démo — données d'exemple. Ajoutez vos clés Supabase dans .env pour vous connecter.", "Mod demo — done egzanp. Met ou kle Supabase dan .env pou konekte pou vre.");
  T("Sign out of BizKonet?", "Se déconnecter de BizKonet ?", "Dekonekte dan BizKonet?");

  /* ───────────── Create your shop (onboarding.html) ───────────── */
  T("BizKonet — Create your shop", "BizKonet — Créez votre boutique", "BizKonet — Kre ou laboutik");
  T("Create your shop", "Créez votre boutique", "Kre ou laboutik");
  T("Three quick steps. You get your own shop link to share anywhere.", "Trois étapes rapides. Vous obtenez votre propre lien de boutique à partager partout.", "Trwa ti etap. Ou gagn ou prop lien laboutik pou partaz partou.");
  T("Step 1 of 3", "Étape 1 sur 3", "Etap 1 lor 3");
  T("Step 2 of 3", "Étape 2 sur 3", "Etap 2 lor 3");
  T("Step 3 of 3", "Étape 3 sur 3", "Etap 3 lor 3");
  T("Your shop name", "Le nom de votre boutique", "Nom ou laboutik");
  T("Shop name", "Nom de la boutique", "Nom laboutik");
  T("e.g. Rosie's Cakes", "ex. Rosie's Cakes", "par egzanp Rosie's Cakes");
  T("Your shop link", "Le lien de votre boutique", "Lien ou laboutik");
  T("Letters, numbers and dashes. You can change it.", "Lettres, chiffres et tirets. Vous pouvez le modifier.", "Let, sif ek tire. Ou kapav sanz li.");
  T("Checking…", "Vérification…", "Pe verifie…");
  T("Next", "Suivant", "Swivan");
  T("Back", "Retour", "Retour");
  T("What you sell, and where", "Ce que vous vendez, et où", "Ki ou vande, ek kot");
  T("Loading…", "Chargement…", "Pe sarze…");
  T("District", "District", "Distrik");
  T("Choose your district", "Choisissez votre district", "Swazir ou distrik");
  T("How customers reach you", "Comment les clients vous contactent", "Kouma kliyan kontak ou");
  T("WhatsApp number", "Numéro WhatsApp", "Nimero WhatsApp");
  T("Customers can message you here about orders.", "Les clients peuvent vous écrire ici pour leurs commandes.", "Kliyan kapav ekrir ou isi pou zot komand.");
  T("Logo (optional)", "Logo (facultatif)", "Logo (si ou anvi)");
  T("Upload logo", "Importer un logo", "Telesarz logo");
  T("JPG, PNG or WebP, up to 2 MB", "JPG, PNG ou WebP, 2 Mo maximum", "JPG, PNG ouswa WebP, ziska 2 MB");
  T("Short description (optional)", "Courte description (facultatif)", "Ti deskripsion (si ou anvi)");
  T("e.g. Homemade cakes for birthdays and weddings, delivered in Curepipe.", "ex. Gâteaux faits maison pour anniversaires et mariages, livrés à Curepipe.", "par egzanp Gato fer lakaz pou anniverser ek maryaz, livre Curepipe.");
  T("Create my shop", "Créer ma boutique", "Kre mo laboutik");
  T("Creating…", "Création…", "Pe kre…");
  T("Your shop is live!", "Votre boutique est en ligne !", "Ou laboutik an ligne!");
  T("Share your link on WhatsApp, Facebook or Instagram. We'll check your shop and add the verified badge soon.", "Partagez votre lien sur WhatsApp, Facebook ou Instagram. Nous vérifierons votre boutique et ajouterons le badge vérifié bientôt.", "Partaz ou lien lor WhatsApp, Facebook ouswa Instagram. Nou pou verifie ou laboutik ek met badz verifie byento.");
  T("Copy", "Copier", "Kopie");
  T("Copied ✓", "Copié ✓", "Kopie ✓");
  T("Go to my dashboard", "Aller à mon tableau de bord", "Al lor mo tablo");
  T("Please use at least 2 letters.", "Utilisez au moins 2 lettres.", "Servi omwin 2 let.");
  T("That's too long.", "C'est trop long.", "Sa tro long.");
  T("Please choose one.", "Choisissez une option.", "Swazir enn.");
  T("Use 3–40 letters, numbers or dashes (no dash at the start or end).", "Utilisez 3 à 40 lettres, chiffres ou tirets (pas de tiret au début ni à la fin).", "Servi 3–40 let, sif ouswa tire (pa met tire o koumansman ni lafin).");
  T("That link is reserved. Try another.", "Ce lien est réservé. Essayez-en un autre.", "Sa lien-la rezerve. Esey enn lot.");
  T("That link is already taken. Try another.", "Ce lien est déjà pris. Essayez-en un autre.", "Sa lien-la finn pran deza. Esey enn lot.");
  T("Enter a Mauritius mobile number, e.g. 5123 4567.", "Entrez un numéro mobile mauricien, ex. 5123 4567.", "Met enn nimero portab Moris, par egzanp 5123 4567.");
  T("The logo didn't upload. Try again.", "Le logo n'a pas pu être importé. Réessayez.", "Logo-la pa finn telesarze. Reesey.");
  T("Please use a JPG, PNG or WebP image.", "Utilisez une image JPG, PNG ou WebP.", "Servi enn imaz JPG, PNG ouswa WebP.");
  T("The logo must be 2 MB or less.", "Le logo doit faire 2 Mo maximum.", "Logo-la bizin 2 MB ouswa mwins.");
  T("Categories will appear once Supabase is connected.", "Les catégories apparaîtront une fois Supabase connecté.", "Bann kategori pou paret kan Supabase konekte.");
  T("Sign-in isn't set up yet — add your Supabase keys to .env. You can look through the steps, but the shop won't be saved.", "La connexion n'est pas encore configurée — ajoutez vos clés Supabase dans .env. Vous pouvez parcourir les étapes, mais la boutique ne sera pas enregistrée.", "Konekte pankor pare — met ou kle Supabase dan .env. Ou kapav get bann etap, me laboutik pa pou sove.");

  /* ───────────── Password, reset and Google (auth.html) ───────────── */
  T("Set a new password", "Choisissez un nouveau mot de passe", "Met enn nouvo modpas");
  T("At least 6 characters.", "Au moins 6 caractères.", "Omwin 6 karaktere.");
  T("New password", "Nouveau mot de passe", "Nouvo modpas");
  T("Saving…", "Enregistrement…", "Pe anrezistre…");
  T("Save →", "Enregistrer →", "Anrezistre →");
  T("Your code has expired. Please start again.", "Votre code a expiré. Recommencez, s'il vous plaît.", "Ou kod finn expire. Koumans ankor.");
  T("Continue with Google", "Continuer avec Google", "Kontinye ar Google");
  T("Forgot?", "Mot de passe oublié ?", "Bliye modpas?");
  T("Forgot? Send code", "Oublié ? Recevoir un code", "Bliye? Avoy mwa enn kod");
  T("Use email code →", "Utiliser un code →", "Servi kod →");
  T("Use password instead →", "Utiliser un mot de passe →", "Servi modpas plito →");
  T("Sign in with email & password", "Connectez-vous avec e-mail et mot de passe", "Konekte ar email ek modpas");
  T("Passwordless email code", "Code e-mail sans mot de passe", "Kod email san modpas");
  T("Create account + email verification", "Créer un compte + vérification par e-mail", "Kre kont + verifikasion email");
  T("Send email code", "Envoyer le code", "Avoy kod");
  T("Sending email code…", "Envoi du code…", "Pe avoy kod…");
  T("Create Account & Verify", "Créer le compte et vérifier", "Kre kont ek verifie");
  T("Check your email · code sent", "Vérifiez vos e-mails · code envoyé", "Get ou email · kod finn avoye");
  T("Email Code", "Code", "Kod");
  T("Send a new code", "Renvoyer un code", "Avoy enn nouvo kod");
  T("or continue with", "ou continuer avec", "ouswa kontinye ar");
  T("Switch to dark mode", "Passer au mode sombre", "Met mod nwar");
  T("Switch to light mode", "Passer au mode clair", "Met mod kler");

  /* ───────────── Business Dashboard (dashboard.html) ───────────── */
  T("BizKonet — Business Dashboard", "BizKonet — Tableau de bord", "BizKonet — Tablo bisnis");
  T("Dashboard", "Tableau de bord", "Tablo");
  T("Invoices", "Factures", "Faktir");
  T("Scan", "Scanner", "Skan");
  T("Search orders, invoices...", "Rechercher commandes, factures...", "Rod komand, faktir...");
  T("Track revenue, auto-invoices, scanned bills, and live orders in one place.", "Suivez chiffre d'affaires, factures auto, reçus scannés et commandes en direct au même endroit.", "Swiv ou lavant, faktir otomatik, resi skane ek komand an direk dan enn sel plas.");
  T("+ Scan Invoice", "+ Scanner une facture", "+ Skan enn faktir");
  T("+ New Invoice", "+ Nouvelle facture", "+ Nouvo faktir");
  T("PDF Statement", "Relevé PDF", "Relve PDF");
  T("Ask Koudeme AI", "Demander à l'IA business", "Demann AI bisnis");
  T("Total Revenue", "Chiffre d'affaires total", "Total lavant");
  T("Increased from last month", "En hausse par rapport au mois dernier", "Pli ot ki mwa pase");
  T("Healthy monthly margin", "Bonne marge mensuelle", "Bon maz sa mwa-la");
  T("VAT Due (15%)", "TVA due (15 %)", "TVA pou pey (15%)");
  T("Pending Orders", "Commandes en attente", "Komand pe atann");
  T("3 awaiting Grabbit pickup", "3 en attente de retrait Grabbit", "3 pe atann Grabbit vinn pran");
  T("Weekly Sales Analytics", "Ventes de la semaine", "Lavant sa semenn-la");
  T("This week", "Cette semaine", "Sa semenn-la");
  T("Camera AI Scan", "Scan caméra IA", "Skan kamera AI");
  T("Record supplier bills in 1 tap", "Enregistrez vos factures fournisseurs en 1 geste", "Anrezistre faktir fourniser dan 1 tap");
  T("Snap any paper receipt to extract items, totals & VAT automatically.", "Prenez en photo n'importe quel reçu papier pour extraire articles, totaux et TVA automatiquement.", "Pran foto nenport ki resi papie pou lir artik, total ek TVA otomatikman.");
  T("Scan Invoice", "Scanner une facture", "Skan enn faktir");
  T("Orders & Customer Enquiries", "Commandes et demandes clients", "Komand ek demann kliyan");
  T("Draft AI Replies", "Réponses IA", "Prepar repons AI");
  T("Paid", "Payé", "Peye");
  T("In Delivery", "En livraison", "Pe livre");
  T("AI Draft Ready", "Brouillon IA prêt", "Repons AI pare");
  T("Monthly Goal", "Objectif mensuel", "Obzektif mwa");
  T("Target Reached", "Objectif atteint", "Obzektif atenn");
  T("Escrow", "Séquestre", "Eskrow");
  T("Left", "Reste", "Reste");
  T("Auto Invoices", "Factures auto", "Faktir otomatik");
  T("+ New", "+ Nouveau", "+ Nouvo");
  T("2 Overdue", "2 en retard", "2 anretar");
  T("Rs 6,800 ready to follow up", "Rs 6,800 à relancer", "Rs 6,800 pare pou relanse");
  T("Overdue", "En retard", "Anretar");
  T("Open Koudeme AI", "Ouvrir l'IA business", "Ouver AI bisnis");
  T("Service Calendar & Bookings", "Calendrier et réservations", "Kalandriye ek rezervasion");
  T("Manage salon, spa & appointment slots", "Gérez vos créneaux salon, spa et rendez-vous", "Zer ou bann ler salon, spa ek rann-vou");
  T("Confirmed", "Confirmé", "Konfirme");
  T("Approve Slot", "Valider le créneau", " Konfirm ler-la");
  T("Scan a bill or invoice", "Scanner un reçu ou une facture", "Skan enn resi ouswa faktir");
  T("Take photo", "Prendre une photo", "Pran foto");
  T("Use your camera", "Avec la caméra", "Servi ou kamera");
  T("Upload photo", "Importer une photo", "Telesarz foto");
  T("Upload PDF", "Importer un PDF", "Telesarz PDF");
  T("Digital or scanned", "Numérique ou scanné", "Dizital ouswa skane");
  T("New invoice", "Nouvelle facture", "Nouvo faktir");
  T("View Public Shop ↗", "Voir la boutique publique ↗", "Get laboutik piblik ↗");
  T("Switch to Buyer View", "Passer en vue client", "Pas lor mod kliyan");
  T("Sign out", "Se déconnecter", "Dekonekte");
  T("Merchant Alerts", "Alertes commerçant", "Alert marsan");

  /* ───────────── Home 43-Shop Directory, Booking, Storefront & Drawers ───────────── */
  T("Every Mauritian business,", "Chaque entreprise mauricienne,", "Tou bisnis morisien,");
  T("Discover local shops near you, book services, and buy or resell safely with island-wide delivery.", "Découvrez les commerces près de chez vous, réservez des services et achetez ou revendez en sécurité avec livraison dans toute l'île.", "Dekouver laboutik pre kot ou, rezerv servis, ek aste ouswa revann an sekirite ar livrezon partou dan lil.");
  T("Search 43 Mauritian shops, products, or towns...", "Cherchez parmi 43 boutiques mauriciennes, produits ou villes...", "Rod parmi 43 laboutik morisien, prodwi ouswa lavil...");
  T("Near me (< 2 km)", "Près de moi (< 2 km)", "Pre kot mwa (< 2 km)");
  T("Top Rated 4.9★+", "Mieux notés 4.9★+", "Pli bien note 4.9★+");
  T("Same-Day Delivery", "Livraison jour même", "Livrezon parzour mem");
  T("Pre-loved Escrow ↗", "Occasion Séquestre ↗", "Segonn-lamin Eskrow ↗");
  T("Tap any category to explore 6–7 verified Mauritian shops with real photos.", "Touchez une catégorie pour explorer 6 à 7 commerces mauriciens vérifiés.", "Tap enn kategori pou get 6–7 laboutik morisien verifie.");
  T("All 43 shops ↓", "Les 43 boutiques ↓", "Tou le 43 laboutik ↓");
  T("Food & Cafés", "Restos et cafés", "Manze ek kafe");
  T("Phones & Tech", "Téléphones et tech", "Telefonn ek tech");
  T("Salons & Spa", "Salons et spa", "Salon ek spa");
  T("Home & Living", "Maison et déco", "Lakaz ek deko");
  T("Kids & Family", "Enfants et famille", "Zanfan ek fami");
  T("Book Salons & Services", "Réserver salons et services", "Rezerv salon ek servis");
  T("Pick a date & time slot — instant confirmation.", "Choisissez une date et une heure — confirmation immédiate.", "Swazir enn dat ek enn ler — konfirmasion tousuit.");
  T("All 6 salons ↓", "Les 6 salons ↓", "Tou le 6 salon ↓");
  T("Book slot", "Réserver", "Rezerve");
  T("All Featured", "À la une", "An vedet");
  T("Food, Bakeries & Cafés", "Restaurants, boulangeries et cafés", "Manze, boulanzri ek kafe");
  T("Phones, Laptops & Tech", "Téléphones, ordinateurs et tech", "Telefonn, laptop ek tech");
  T("Fashion & Island Boutiques", "Mode et boutiques locales", "Lamod ek boutik lokal");
  T("Salons, Barbers & Wellness Spas", "Salons, barbiers et spas", "Salon, barbie ek spa");
  T("Home, Furniture & Living", "Maison, meubles et déco", "Lakaz, meb ek deko");
  T("Vehicles & Island Car Rentals", "Véhicules et location de voitures", "Loto ek lokasion loto");
  T("Kids, Baby & Toy Boutiques", "Enfants, bébés et jouets", "Zanfan, bebe ek zouzou");
  T("Delivery options ↗", "Options de livraison ↗", "Opsion livrezon ↗");
  T("+ Add", "+ Ajouter", "+ Azout");
  T("✓ Added", "✓ Ajouté", "✓ Finn azoute");
  T("View ↗", "Voir ↗", "Get ↗");
  T("Shop Page ↗", "Page boutique ↗", "Paz laboutik ↗");
  T("Open Shop ↗", "Voir la boutique ↗", "Ouver laboutik ↗");
  T("Map ↗", "Carte ↗", "Kart ↗");
  T("Message Shop", "Écrire à la boutique", "Ekrir laboutik");
  T("Popular from this shop", "Populaire dans cette boutique", "Popiler dan sa laboutik-la");
  T("Notifications", "Notifications", "Notifikasion");
  T("Mark read", "Tout lu", "Mark kouma lir");
  T("Delivery & Cart", "Livraison et panier", "Livrezon ek pagne");
  T("Opt for Delivery", "Choisir la livraison", "Swazir livrezon");
  T("Store Pickup (Free)", "Retrait boutique (Gratuit)", "Pran dan laboutik (Gratis)");
  T("Your Items", "Vos articles", "Ou bann zafer");
  T("Cash on Delivery", "Paiement à la livraison", "Pey kas lor livrezon");
  T("Card (POS)", "Carte (TPE)", "Kart (TPE)");
  T("Confirm Order", "Confirmer la commande", "Konfirm komand");
  T("Confirm Order · Rs {1}", "Confirmer la commande · Rs {1}", "Konfirm komand · Rs {1}");
  T("Placing Order…", "Envoi de la commande…", "Pe avoy komand…");
  T("Cart", "Panier", "Pagne");
  T("My Orders", "Mes commandes", "Mo bann komand");
  T("Clear cart", "Vider le panier", "Vid pagne");
  T("Your cart is empty", "Votre panier est vide", "Ou pagne vid");
  T("Browse Products", "Voir les produits", "Get bann prodwi");
  T("Delivery Speed", "Vitesse de livraison", "Vites livrezon");
  T("Delivery Address", "Adresse de livraison", "Ladres livrezon");
  T("Contact Details", "Vos coordonnées", "Ou bann detay");
  T("Payment", "Paiement", "Peyman");
  T("District *", "District *", "Distrik *");
  T("Town / Village *", "Ville / Village *", "Lavil / Vilaz *");
  T("Street address & landmark *", "Rue et point de repère *", "Lari ek repere *");
  T("Full name *", "Nom complet *", "Nom konple *");
  T("Mobile / WhatsApp *", "Mobile / WhatsApp *", "Mobil / WhatsApp *");
  T("Email for receipt", "E-mail pour le reçu", "Imel pou resi");
  T("Order / delivery notes", "Instructions de livraison", "Not pou livrezon");
  T("MCB Juice reference (optional)", "Référence MCB Juice (optionnel)", "Referans MCB Juice (opsionel)");
  T("Free Store Collection", "Retrait gratuit en boutique", "Pran gratis dan laboutik");
  T("Subtotal", "Sous-total", "Sou-total");
  T("Total", "Total", "Total");
  T("Store Pickup", "Retrait boutique", "Pran dan laboutik");
  T("Delivery (Grabbit Express)", "Livraison (Grabbit Express)", "Livrezon (Grabbit Express)");
  T("Delivery (Same-Day)", "Livraison (Jour même)", "Livrezon (Mem zour)");
  T("Add Rs {1} more for FREE island-wide delivery!", "Ajoutez Rs {1} pour la livraison GRATUITE dans toute l'île !", "Azout Rs {1} pou gagn livrezon GRATIS partou dan lil !");
  T("✓ Free island-wide delivery unlocked!", "✓ Livraison gratuite dans toute l'île débloquée !", "✓ Livrezon gratis partou dan lil finn debloke !");
  T("No orders placed yet", "Aucune commande pour l'instant", "Pankor ena komand");
  T("Go to Cart", "Voir le panier", "Al lor pagne");
  T("WhatsApp Shop ↗", "WhatsApp boutique ↗", "WhatsApp laboutik ↗");
  T("Reorder", "Commander à nouveau", "Komand ankor");
  T("Cancel", "Annuler", "Anile");
  T("Order Placed", "Commande reçue", "Komand finn pase");
  T("Confirmed", "Confirmée", "Konfirme");
  T("Preparing", "En préparation", "Pe prepare");
  T("Ready", "Prête", "Pre");
  T("On the Way", "En route", "Lor sime");
  T("Delivered", "Livrée", "Finn livre");
  T("Collected", "Récupérée", "Finn pran");
  T("Cancelled", "Annulée", "Finn anile");
  T("No notifications yet", "Aucune notification", "Pankor ena notifikasion");
  T("Change", "Modifier", "Sanze");
  T("Select Your Location", "Choisir votre lieu", "Swazir kot ou ete");
  T("Set Location", "Valider le lieu", " Konfirm landrwa");
  T("Full Map ↗", "Grande carte ↗", "Gran kart ↗");
  T("Book Appointment", "Prendre rendez-vous", "Pran rann-vou");
  T("Confirm Appointment", "Confirmer le rendez-vous", "Konfirm rann-vou");
  T("Ratings & Reviews", "Notes et avis", "Not ek lavi");
  T("Post Verified Review", "Publier l'avis", "Met ou lavi");
  T("View my shop ↗", "Voir ma boutique ↗", "Get mo laboutik ↗");
  T("My Shop Dashboard", "Tableau de bord boutique", "Tablo mo laboutik");
  T("Open a Shop on BizKonet", "Ouvrir une boutique sur BizKonet", "Ouver enn laboutik lor BizKonet");
  T("My Resell & Escrow", "Mes reventes et séquestre", "Mo revann ek eskrow");
  T("Take a photo or upload", "Prenez une photo ou importez", "Pran enn foto ouswa telesarze");
  T("Take Photo", "Prendre une photo", "Pran foto");
  T("Open camera", "Ouvrir la caméra", "Ouver kamera");
  T("Upload Photos", "Importer des photos", "Telesarz foto");
  T("Choose or drop images", "Choisir ou glisser des images", "Swazir ouswa glis foto");
  T("✕ Remove", "✕ Supprimer", "✕ Retire");
  T("Read Photo with AI · Auto-fill listing", "Lire la photo avec l'IA · Remplir l'annonce", "Lir foto ar AI · Ranpli anons-la");
  T("Reading photo with AI…", "Lecture de la photo par l'IA…", "AI pe lir foto-la…");
  T("Please take a photo or upload at least one image of your item first.", "Prenez une photo ou importez au moins une image de votre article d'abord.", "Pran enn foto ouswa telesarz omwin enn imaz ou zafer avan.");

  /* ═════════════ Engine (no need to edit below) ═════════════ */
  var ATTRS = ["placeholder", "aria-label", "alt", "title"];
  var SKIP = "script,style,svg,textarea,[data-no-i18n],#edit-bar";
  var origText = new WeakMap(), origAttr = new WeakMap();
  /* Landing page copy (30 Nov 2026): plain Mauritian Rs language, no tax-led wording */
  T("Built for Mauritius · EN · FR · Kreol", "Pensé pour Maurice · EN · FR · Kreol", "Fer Moris · EN · FR · Kreol");
  T("Find local shops you can actually", "Trouvez des commerces locaux vraiment", "Rod bann laboutik lokal ki vreman");
  T("trust", "de confiance", "konfians");
  T(". Run yours without the chaos.", ". Gérez le vôtre sans stress.", ". Gere ou laboutik san brouyar.");
  T("Real prices, instant bookings, and verified Mauritian businesses near you — plus one simple app for owners to manage stock, WhatsApp orders, and profit without spreadsheets.", "Des prix réels, des réservations instantanées et des commerces mauriciens vérifiés près de chez vous — plus une app simple pour gérer stock, commandes WhatsApp et bénéfice sans tableurs.", "Vre pri, rezervasyon touswit ek bann bisnis Moris verifie kot ou — plis enn app senp pou zere stok, komand WhatsApp ek profi san tabour.");
  T("Explore Local Shops →", "Explorer les commerces →", "Get bann laboutik →");
  T("Open Your Free Shop", "Ouvrir ma boutique gratuite", "Ouver mo laboutik gratis");
  T("Real Profit in Rs", "Vrai bénéfice en Rs", "Vre profi an Rs");
  T("Know What You Keep", "Sachez ce que vous gardez", "Kone ki ou garde");
  T("Snap a receipt, see stock and profit — no spreadsheets.", "Photographiez un reçu, voyez stock et bénéfice — sans tableur.", "Fer foto enn resi, get stok ek profi — san tabour.");
  T("See Your Numbers →", "Voir mes chiffres →", "Get mo bann sif →");
  T('No more "Inbox for price" · Verified Mauritian Sellers · MCB Juice, Blink & Cash · Works with Facebook & WhatsApp', 'Fini le « prix en privé » · Vendeurs mauriciens vérifiés · MCB Juice, Blink & cash · Fonctionne avec Facebook & WhatsApp', 'Pa plis "pri an mesaz" · Vander Moris verifie · MCB Juice, Blink & kas · Marse ar Facebook & WhatsApp');
  T("What are you looking for today?", "Que cherchez-vous aujourd'hui ?", "Ki ou pe rode zordi?");
  T("View all shops →", "Voir tous les commerces →", "Get tou laboutik →");
  T("Tech & Home Essentials", "Tech & essentiels maison", "Tek & zafer lakaz");
  T("Phones · laptops · appliances · smart security", "Téléphones · ordinateurs · électroménager · sécurité", "Telefonn · laptop · elektromenaze · sekirite");
  T("Local Resell & Deals", "Revente locale & bonnes affaires", "Revann lokal & bon zafer");
  T("Second-hand phones, furniture, scooters and more. Meet in person, pay cash.", "Téléphones, meubles, scooters d'occasion et plus. Rencontrez en personne, payez cash.", "Telefonn, meb, skouter segonn-lamin ek plis. Rankontre dimounn, peye kas.");
  T("See resell deals →", "Voir les offres →", "Get bann bon zafer →");
  T("Salons, Spas & Home Pros", "Salons, spas & pros de la maison", "Salon, spa & pro lakaz");
  T("2-step Date & Time booking for salons, spas, repairs and home services.", "Réservation date & heure en 2 étapes pour salons, spas, réparations et services à domicile.", "Rezervasyon dat & ler an 2 pa pou salon, spa, reparasyon ek servis lakaz.");
  T("Book a service →", "Réserver un service →", "Rezerv enn servis →");
  T("Bakeries & Local Food", "Boulangeries & cuisine locale", "Boulanzeri & manze lokal");
  T("Fresh cakes · snacks · coffee · local kitchens", "Gâteaux frais · snacks · café · cuisines locales", "Gato fre · snack · kafe · lakwizinn lokal");
  T("The everyday difference", "La différence au quotidien", "Diferans toulezour");
  T('Tired of "PM for price" and lost WhatsApp orders?', 'Fatigué du « prix en privé » et des commandes WhatsApp perdues ?', 'Fatige ar "pri an mesaz" ek komand WhatsApp ki perdi?');
  T("Buying and selling in Mauritius should not feel like a treasure hunt. Here is the simple switch.", "Acheter et vendre à Maurice ne devrait pas être une chasse au trésor. Voici le changement simple.", "Aste ek vande Moris pa bizin enn lasas trezor. Isi enn sanzman senp.");
  T("Price hidden, order lost", "Prix caché, commande perdue", "Pri kase, komand perdi");
  T("Buyers scroll, ask, wait, and often buy elsewhere. Owners answer the same questions all day and still lose the sale.", "Les acheteurs défilent, demandent, attendent et achètent ailleurs. Les vendeurs répètent les mêmes réponses toute la journée et perdent la vente.", "Bann aste defile, demann, atann e souvan aste lot kote. Vandeur reponn menm kestion tou lazourne e perdi lavant.");
  T("Real price, real shop, one tap", "Vrai prix, vrai commerce, un clic", "Vre pri, vre laboutik, enn tap");
  T("Shoppers see the real price, the shop and the item before they message. Owners keep every order in one place.", "Les clients voient le vrai prix, la boutique et l'article avant d'écrire. Les vendeurs gardent chaque commande au même endroit.", "Kliyan get vre pri, laboutik ek zafer avan zot ekrir. Vandeur gard sak komand dan enn landrwa.");
  T("Run the shop without spreadsheets", "Gérez la boutique sans tableur", "Zere laboutik san tabour");
  T("Snap a receipt, update stock, and see what you actually keep — in plain Rs, on your phone.", "Photographiez un reçu, mettez le stock à jour et voyez ce que vous gardez — en Rs simples, sur votre téléphone.", "Fer foto enn resi, azour stok e get ki ou garde — an Rs senp, lor ou telefonn.");
  T("How BizKonet works", "Comment BizKonet marche", "Kouma BizKonet marse");
  T("One app. Built for how Mauritius actually buys and sells.", "Une app. Pensée pour la façon dont Maurice achète et vend.", "Enn app. Fer pou kouma Moris aste ek vande.");
  T("One simple app for buyers and shop owners, with real prices, real shops and real Rs — on phone, tablet or laptop.", "Une app simple pour acheteurs et commerçants, avec vrais prix, vrais commerces et vrais Rs — sur téléphone, tablette ou ordinateur.", "Enn app senp pou asteur ek proprieter, ar vre pri, vre laboutik ek vre Rs — lor telefonn, tablet ouswa laptop.");
  T("Discover Near You", "Découvrir près de vous", "Dekouver kot ou");
  T("See verified shops near you, with real prices and stock. Find bakeries, salons, tech shops, repairs and resell deals without digging through messy feeds.", "Voyez les commerces vérifiés près de vous, avec vrais prix et stock. Trouvez boulangeries, salons, tech, réparations et bonnes affaires sans fouiller.", "Get bann laboutik verifie kot ou, ar vre pri ek stok. Rod boulanzeri, salon, tek, reparasyon ek bon zafer san fouy.");
  T("Post Once, Sell Everywhere on FB & WhatsApp", "Publiez une fois, vendez partout sur FB & WhatsApp", "Post enn fwa, vande partou lor FB & WhatsApp");
  T("Cash on Meetup", "Cash au rendez-vous", "Kas dan rankont");
  T("Inspect, then pay", "Inspectez, puis payez", "Get, apre peye");
  T("Write a listing once and share it to Facebook Marketplace and WhatsApp. Shoppers ask Koudeme AI in English, Français or Kreol and get a real answer from your shop.", "Écrivez une annonce une fois et partagez-la sur Facebook Marketplace et WhatsApp. Les clients demandent à Koudeme AI en anglais, français ou créole et reçoivent une vraie réponse de votre boutique.", "Ekrir enn anons enn fwa e partaz li lor Facebook Marketplace ek WhatsApp. Kliyan demann Koudeme AI an Angle, Franse ouswa Kreol e gagn vre repons ar ou laboutik.");
  T("Know Your Real Profit in Rs", "Connaître votre vrai bénéfice en Rs", "Kone ou vre profi an Rs");
  T("Cash Left", "Cash restant", "Kas ki reste");
  T("Stock Value", "Valeur du stock", "Valer stok");
  T("Koudeme AI adds up sales, bills and stock in plain Rs, drafts buyer replies, and shows what you keep — no accounting words, no spreadsheets.", "Koudeme AI additionne ventes, factures et stock en Rs simples, rédige les réponses clients et montre ce que vous gardez — sans mots comptables ni tableur.", "Koudeme AI adisionn lavant, bann bill ek stok an Rs senp, ekrir repons kliyan e montre ki ou garde — san mo kontab, san tabour.");
  T("Snap a receipt. See your real profit. Zero spreadsheets.", "Photographiez un reçu. Voyez votre vrai bénéfice. Zéro tableur.", "Fer foto enn resi. Get ou vre profi. Zero tabour.");
  T("Take a photo of a supplier bill, keep stock up to date, and see what you really keep in Rs — without opening a spreadsheet.", "Photographiez une facture fournisseur, gardez le stock à jour et voyez ce que vous gardez en Rs — sans ouvrir de tableur.", "Fer foto enn bill fournisir, azour stok e get ki ou garde an Rs — san ouver tabour.");
  T("Snap a receipt, restock in seconds", "Photographiez un reçu, réapprovisionnez en quelques secondes", "Fer foto enn resi, restok dan detrwa segonn");
  T("Snap a supplier bill, market receipt or PDF. BizKonet reads the supplier, item and total, then helps you update stock and see your real cost in Rs.", "Photographiez une facture, un reçu de marché ou un PDF. BizKonet lit le fournisseur, l'article et le total, puis met le stock à jour et montre le vrai coût en Rs.", "Fer foto enn bill, resi ouswa PDF. BizKonet lir fournisir, zafer ek total, apre ed ou azour stok e get vre kou an Rs.");
  T("See your profit and stock in plain Rs", "Voyez bénéfice et stock en Rs simples", "Get profi ek stok an Rs senp");
  T("Track sales, bills, stock and what you keep, updated with every order. No accounting words, no end-of-month guesswork.", "Suivez ventes, factures, stock et ce que vous gardez, mis à jour à chaque commande. Sans mots comptables ni devinettes en fin de mois.", "Swiv lavant, bill, stok ek ki ou garde, azour ar sak komand. San mo kontab, san devin ziska fin mwa.");
  T("An assistant that speaks your language—and respects your privacy.", "Un assistant qui parle votre langue — et respecte votre vie privée.", "Enn asistan ki koz ou lang — e respe ou privat.");
  T("Ask about stock, orders, bills or a nearby shop in English, Français or Kreol. 100% opt-in: Koudeme AI only looks at your shop numbers when you ask.", "Posez vos questions sur stock, commandes, factures ou un commerce proche en anglais, français ou créole. 100 % volontaire : Koudeme AI ne regarde vos chiffres que si vous le demandez.", "Demann lor stok, komand, bill ouswa enn laboutik prosin an Angle, Franse ouswa Kreol. 100% opsionel: Koudeme AI get ou sif zis kan ou demann.");
  T("Your customers are already online. Make it effortless for them to buy from you.", "Vos clients sont déjà en ligne. Rendez l'achat simple pour eux.", "Ou kliyan deza lor internet. Fer zot aste fasil ar ou.");
  T("Launch your free shop in 2 minutes. Add products, share the link on WhatsApp, and keep stock and profit in plain Rs.", "Lancez votre boutique gratuite en 2 minutes. Ajoutez vos produits, partagez le lien sur WhatsApp et gardez stock et bénéfice en Rs simples.", "Lans ou laboutik gratis dan 2 minit. Azout prodwi, partaz link lor WhatsApp e gard stok ek profi an Rs senp.");
  T("Launch My Free Shop (2 mins)", "Lancer ma boutique gratuite (2 min)", "Lans mo laboutik gratis (2 min)");
  T("Browse Shops Near Me", "Voir les commerces près de moi", "Get laboutik kot mwa");
  T("Ti Konsey · today's tip", "Ti Konsey · conseil du jour", "Ti Konsey · konsey zordi");
  T("Dismiss / Next tip", "Fermer / conseil suivant", "Ferm / konsey swivan");
  T("Shop menu", "Menu boutique", "Menu laboutik");
  T("Settings", "Réglages", "Reglaz");
  T("Edit", "Modifier", "Modifie");
  T("Add", "Ajouter", "Azout");
  T("Language", "Langue", "Lang");
  T("English, Français or Kreol", "Anglais, français ou créole", "Angle, Franse ouswa Kreol");
  T("Shop status", "Statut boutique", "Sta laboutik");
  T("Open for orders", "Ouvert aux commandes", "Ouver pou komand");
  T("Closed", "Fermé", "Ferme");
  T("Change", "Changer", "Sanz");
  T("Business Glossary", "Glossaire business", "Glosser bisnis");
  T("Gov Portals (Mauritius)", "Portails officiels (Maurice)", "Portal gov (Moris)");

  /* ───────────── Greetings & Dynamic Counts ───────────── */
  T("Good morning", "Bonjour", "Bonzour");
  T("Good afternoon", "Bon après-midi", "Bonn apremidi");
  T("Good evening", "Bonsoir", "Bonswar");
  T("Good morning, {1}", "Bonjour, {1}", "Bonzour, {1}");
  T("Good afternoon, {1}", "Bon après-midi, {1}", "Bonn apremidi, {1}");
  T("Good evening, {1}", "Bonsoir, {1}", "Bonswar, {1}");
  T("{1} businesses", "{1} commerces", "{1} biznes");
  T("All ({1})", "Tous ({1})", "Tou ({1})");
  T("{1} items", "{1} articles", "{1} artik");
  T("{1} ads", "{1} annonces", "{1} anons");
  T("{1} sales this month", "{1} ventes ce mois-ci", "{1} lavant sa mwa-la");

  /* ───────────── Home Page (home.html) ───────────── */
  T("🇲🇺 Local Mauritian Businesses", "🇲🇺 Entreprises mauriciennes locales", "🇲🇺 Biznes morisien lokal");
  T("🚚 Same-Day Delivery", "🚚 Livraison le jour même", "🚚 Livrezon mem zour");
  T("🗓️ Instant Service Booking", "🗓️ Réservation instantanée", "🗓️ Rezervasion touswit");
  T("💳 MCB Juice & Cash", "💳 MCB Juice et espèces", "💳 MCB Juice ek kas");
  T("All Categories", "Toutes les catégories", "Tou kategori");
  T("📍 Near current location / Hubs", "📍 Près de ma position / Centres", "📍 Pre kot mo ete / Sant");
  T("📍 Nearby & malls", "📍 À proximité & centres", "📍 Pre kot mwa & mall");
  T("📍 Near current location (≤ 5 km)", "📍 Près de ma position (≤ 5 km)", "📍 Pre kot mo ete (≤ 5 km)");
  T("🧺 Craft Markets", "🧺 Marchés artisanaux", "🧺 Baza artizana");
  T("🎪 Trade Fairs & Pop-Ups", "🎪 Foires et pop-ups", "🎪 Fwar ek pop-up");
  T("🗓️ Book Services", "🗓️ Réserver un service", "🗓️ Rezerv servis");
  T("⭐ Top Rated 4.9+", "⭐ Mieux notés 4.9+", "⭐ Pli bien note 4.9+");
  T("🟢 Open Now", "🟢 Ouvert maintenant", "🟢 Ouver asterla");
  T("Clear filters", "Effacer les filtres", "Efas filt");
  T("Explore All", "Tout explorer", "Dekouver tou");
  T("Shops & Malls", "Boutiques et centres", "Boutik ek sant komersial");
  T("Book Services", "Réserver des services", "Rezerv servis");
  T("Products", "Produits", "Prodwi");
  T("Tap any category to explore verified Mauritian shops & local makers with real photos.", "Touchez une catégorie pour découvrir des boutiques mauriciennes vérifiées.", "Tap enn kategori pou dekouver bann boutik morisien verifie.");
  T("All shops ↓", "Toutes les boutiques ↓", "Tou bann boutik ↓");
  T("Book", "Réservez", "Rezerv");
  T("local services", "des services locaux", "bann servis lokal");
  T("in 2 taps.", "en 2 clics.", "an 2 klik.");
  T("Pick a time slot—from hair stylists and tailors to AC repairs and local taxis, confirmed straight on WhatsApp.", "Choisissez un créneau — coiffeurs, tailleurs, réparations clim ou taxis locaux, confirmés sur WhatsApp.", "Swazir enn ler — kwafir, tayer, reparasion klib ouswa taxi lokal, konfirme lor WhatsApp.");
  T("All services ↓", "Tous les services ↓", "Tou bann servis ↓");
  T("All Services", "Tous les services", "Tou bann servis");
  T("Showing featured shops · Distances calculated from your location", "Boutiques en vedette · Distances calculées depuis votre position", "Bann boutik an vedet · Distans kalkile depi kot ou ete");
  T("✓ Verified Seller", "✓ Vendeur vérifié", "✓ Vander verifie");
  T("Public listing • Prices & stock pending owner verification.", "Fiche publique • Prix et stock en attente de vérification.", "Lis piblik • Pri ek stok pe atann verifikasion.");
  T("Own this business? Claim free →", "C'est votre commerce ? Réclamer →", "Ou biznes sa ? Reklam gratis →");
  T("My Orders & Cart", "Mes commandes et panier", "Mo komann ek pane");
  T("Saved Items", "Favoris", "Artik sov");
  T("My Resell Listings", "Mes annonces revente", "Mo bann anons revann");
  T("Sign in / Switch Account", "Connexion / Changer de compte", "Konekte / Sanz kont");

  /* ───────────── Map Page (map.html) ───────────── */
  T("BizKonet — Map", "BizKonet — Carte", "BizKonet — Kart");
  T("🚗 Car", "🚗 Voiture", "🚗 Loto");
  T("🚶 Walk", "🚶 À pied", "🚶 A pie");
  T("🚆 Metro Train", "🚆 Métro Express", "🚆 Metro Express");
  T("Select a shop to start turn-by-turn navigation", "Sélectionnez une boutique pour démarrer le guidage", "Swazir enn boutik pou koumans gidaz");
  T("My location", "Ma position", "Mo pozision");
  T("Destination", "Destination", "Destinasion");
  T("Leaving now", "Départ maintenant", "Depar asterla");
  T("No Metro Express station within 2.5 km.", "Aucune station Metro Express à moins de 2,5 km.", "Pena stasion Metro Express mwins ki 2.5 km.");
  T("No Metro Express station within 2.5 km — try Walk or Car", "Aucune station Metro Express à moins de 2,5 km — essayez À pied ou Voiture", "Pena stasion Metro Express mwins ki 2.5 km — esey A pie ouswa Loto");
  T("No Metro Express station within 2.5 km of both points. Try Walk or Car.", "Aucune station Metro Express à moins de 2,5 km des deux points. Essayez À pied ou Voiture.", "Pena stasion Metro Express mwins ki 2.5 km. Esey A pie ouswa Loto.");
  T("Try Walk", "À pied", "A pie");
  T("Use Car", "En voiture", "An loto");
  T("Calculating directions from your current location…", "Calcul de l'itinéraire depuis votre position…", "Pe kalkil simin depi kot ou ete…");
  T("Start Live Route", "Démarrer le trajet", "Koumans simin an direk");
  T("Live Routing On (Stop)", "Guidage actif (Arrêter)", "Gidaz aktif (Arete)");
  T("▶ Simulate Trip", "▶ Simuler le trajet", "▶ Simile traze");
  T("■ Stop Sim", "■ Arrêter", "■ Arete");
  T("Open Shop ↗", "Ouvrir la boutique ↗", "Ouver boutik ↗");
  T("Claim free →", "Réclamer →", "Reklam gratis →");
  T("Add to Map", "Ajouter à la carte", "Azoute lor kart");
  T("📍 Add Yourself to Map", "📍 Ajoutez-vous sur la carte", "📍 Azout ou lor kart");
  T("✎ Edit Your Map Pin", "✎ Modifier votre épingle", "✎ Modifie ou zepeng lor kart");
  T("Business or Your Name *", "Nom ou nom du commerce *", "Ou nom ouswa nom biznes *");
  T("Your Business or Name", "Votre commerce ou nom", "Ou biznes ouswa ou nom");
  T("Assigned map pin updates by category", "L'épingle s'adapte à la catégorie", "Zepeng kart sanz dapre kategori");
  T("Category of Business (assigns your map pin) *", "Catégorie d'activité (définit l'épingle) *", "Kategori biznes (swazir ou zepeng kart) *");
  T("Pin Location in Mauritius *", "Emplacement à Maurice *", "Plasman dan Moris *");
  T("📡 Use My GPS", "📡 Utiliser mon GPS", "📡 Servi mo GPS");
  T("📍 Tap on Map", "📍 Toucher la carte", "📍 Tap lor kart");
  T("Or pick a town / area…", "Ou choisissez une ville / région…", "Ouswa swazir enn lavil / landrwa…");
  T("Choose GPS, tap on the map, or select a town.", "Utilisez le GPS, touchez la carte ou choisissez une ville.", "Servi GPS, tap lor kart ouswa swazir enn lavil.");
  T("WhatsApp / Phone (optional)", "WhatsApp / Téléphone (facultatif)", "WhatsApp / Telefonn (opsionel)");
  T("Short Note / What You Offer (optional)", "Courte note / Ce que vous proposez (facultatif)", "Ti not / Ki ou ofri (opsionel)");
  T("Place My Pin on Map", "Placer mon épingle", "Met mo zepeng lor kart");
  T("Save Pin Changes", "Enregistrer les modifications", "Anrezistre sanzman");
  T("+ Add Yourself Here", "+ M'ajouter ici", "+ Azout mwa isi");
  T("✎ Edit Pin", "✎ Modifier", "✎ Modifie");
  T("🗑 Remove", "🗑 Supprimer", "🗑 Tir li");
  T("★ Added by you", "★ Ajouté par vous", "★ Azoute par ou");
  T("📍 Tap anywhere on the map to place your pin", "📍 Touchez la carte pour placer votre épingle", "📍 Tap ninport kotsa lor kart pou met ou zepeng");
  T("🏁 You have arrived", "🏁 Vous êtes arrivé", "🏁 Ou finn arive");
  T("Done — Enjoy!", "Terminé — Bonne visite !", "Fini — Pas enn bon moman!");
  T("Face matched ✓ Verifying securely…", "Visage reconnu ✓ Vérification sécurisée…", "Figir parey ✓ Pe verifye an sekirite…");
  T("Your photos were verified securely and deleted immediately — never stored. Redirecting you to Resell…", "Vos photos ont été vérifiées en toute sécurité et supprimées immédiatement. Redirection vers Revendre…", "Ou bann foto finn verifye an sekirite ek efase touswit — zame anrezistre. Pe rediriz ou ver Revann…");
  T("Your ID photo was unreadable or had glare. Please retake a sharp, clear photo.", "Votre pièce d'identité est illisible ou comporte des reflets. Reprenez une photo nette.", "Foto ou kart pa kler ouswa ena refle. Repran enn foto bien kler.");
  T("Liveness check failed. Please take a real live selfie in good lighting (not a screen or photo).", "Vérification de présence échouée. Prenez un vrai selfie en direct avec un bon éclairage.", "Verifikasion live pa finn pase. Pran enn vre selfie an direk dan bon lalimier.");
  T("Your selfie did not match the photo on your ID document. Please retake both in good light.", "Votre selfie ne correspond pas à la photo de votre pièce d'identité. Reprenez les deux avec un bon éclairage.", "Ou selfie pa parey ar foto lor ou kart. Repran toulede dan bon lalimier.");
  T("Our verification server is temporarily busy. Please try again in a moment.", "Notre serveur de vérification est momentanément occupé. Réessayez dans un instant.", "Nou server verifikasion okipe pou enn ti moman. Resey dan enn ti ler.");

  /* ───────────── Landing Page (business.html) ───────────── */
  T("BizKonet: Every Mauritian business, one intelligent app", "BizKonet : Chaque commerce mauricien, une app intelligente", "BizKonet : Sak biznes morisien, enn app entelizan");
  T("Continue →", "Continuer →", "Kontinie →");
  T("Real prices, instant bookings, and one simple app to manage stock, WhatsApp orders, and profit in Rs.", "Vrais prix, réservations instantanées et une app simple pour gérer stock, commandes WhatsApp et bénéfices en Rs.", "Vre pri, rezervasion touswit ek enn app senp pou gere stok, komann WhatsApp ek profi an Rs.");
  T("Before", "Avant", "Avan");
  T("With BizKonet", "Avec BizKonet", "Avek BizKonet");
  T("“PM for price?”", "« MP pour le prix ? »", "« PM pou pri ? »");
  T("Wait for a reply", "Attendre une réponse", "Atann enn repons");
  T("Order in the comments", "Commander en commentaires", "Komande dan komanter");
  T("Easy to miss", "Facile à manquer", "Fasil pou rate");
  T("Stock in your head", "Stock dans la tête", "Stok dan latet");
  T("Hard to check", "Difficile à vérifier", "Difisil pou verifye");
  T("Price and stock shown", "Prix et stock affichés", "Pri ek stok afise");
  T("No guessing", "Plus d'incertitude", "Pena devin");
  T("Book or order in the app", "Réserver ou commander dans l'app", "Rezerv ouswa komande dan app");
  T("One clear place", "Un seul endroit clair", "Enn sel plas kler");
  T("Verified local shop", "Boutique locale vérifiée", "Boutik lokal verifie");
  T("Real Mauritian business", "Vrai commerce mauricien", "Vre biznes morisien");
  T("For owners", "Pour les commerçants", "Pou patron");
  T("Stock and orders", "Stock et commandes", "Stok ek komann");
  T("One screen", "Un seul écran", "Enn sel lekran");
  T("WhatsApp orders", "Commandes WhatsApp", "Komann WhatsApp");
  T("Captured, not lost", "Capturées, jamais perdues", "Anrezistre, pa perdi");
  T("Real profit in Rs", "Vrai bénéfice en Rs", "Vre profi an Rs");
  T("After real costs", "Après coûts réels", "Apre vre kou");
  T("Snap a receipt, update stock, and see what you actually keep in plain Rs, right on your phone.", "Photographiez un reçu, mettez à jour le stock et voyez ce que vous gardez vraiment en Rs sur votre téléphone.", "Tir foto enn reso, met stok azour ek gete ki ou vreman garde an Rs lor ou telefonn.");
  T("Take a photo of a supplier bill, keep stock up to date, and see what you really keep in Rs without opening a spreadsheet.", "Prenez une facture fournisseur en photo, gardez votre stock à jour et suivez vos bénéfices en Rs sans tableur.", "Pran foto faktir fournisser, gard stok azour ek swiv ou profi an Rs san tableur.");
  T("Camera scan · Live Rs", "Scan caméra · Rs en direct", "Scan kamera · Rs an direk");
  T("Open Business App →", "Ouvrir l'app Pro →", "Ouver App Biznes →");
  T("See full insights & PDF →", "Voir analyses et PDF →", "Get analiz ek PDF →");
  T("Koudeme AI · live preview", "Koudeme AI · aperçu en direct", "Koudeme AI · laperci an direk");
  T("An assistant that speaks your language and respects your privacy.", "Un assistant qui parle votre langue et respecte votre vie privée.", "Enn asistan ki koz ou lang ek respekte ou vi prive.");
  T("Business Mode", "Mode Pro", "Mod Biznes");
  T("Customer Mode", "Mode Client", "Mod Klian");
  T("Live Map", "Carte en direct", "Kart an direk");
  T("Business App", "App Pro", "App Biznes");
  T("Privacy", "Confidentialité", "Konfidansialite");

  /* ───────────── Resell Page (resell.html) ───────────── */
  T("BizKonet — Resell Marketplace - Cash on Meetup", "BizKonet — Revente entre particuliers", "BizKonet — Revann an sekirite");
  T("My Resell & Meetups", "Mes ventes et rencontres", "Mo bann revann ek rankont");
  T("My Meetups", "Mes rencontres", "Mo bann rankont");
  T("Peer-to-Peer Selling", "Vente entre particuliers", "Lavant ant dimounn");
  T("Buy & sell pre-loved items", "Achetez et vendez d'occasion", "Aste ek vann artik dezyem lame");
  T("near you.", "près de chez vous.", "pre kot ou.");
  T("List phones, fashion, furniture, vehicles & more in 30 seconds — zero middlemen, fair local prices.", "Publiez téléphones, mode, meubles, véhicules en 30 secondes — sans intermédiaire, à prix locaux.", "Met telefonn, lamod, meb, loto an 30 segonn — san intermedier, bon pri lokal.");
  T("Trust & Safe Payment", "Confiance & Paiement sûr", "Konfians & Peman sir");
  T("Cash when you", "Espèces lors de", "Kas kan ou");
  T("meet.", "la rencontre.", "zwenn.");
  T("Meet in a public place, check the item in person, then pay cash. No delivery, no waiting for a rider.", "Rencontrez-vous dans un lieu public, vérifiez l'article en personne, puis payez en espèces.", "Zwenn dan enn plas piblik, verifie artik-la an personn, apre pey kas.");
  T("Inspect before paying", "Vérifiez avant de payer", "Verifie avan peye");
  T("Direct Interaction", "Échange direct", "Kominikasion direk");
  T("Face & ID Verification", "Vérification visage et ID", "Verifikasion figir ek ID");
  T("National ID Check", "Vérification carte d'identité", "Verifikasion kart idantite");
  T("Live Face Match", "Reconnaissance faciale en direct", "Verifikasion figir an direk");

  /* ───────────── Dashboard & Insights (dashboard.html, insights.html) ───────────── */
  T("Bookings", "Réservations", "Rezervasion");
  T("AI Insights", "Analyses IA", "Analiz IA");
  T("Your shop", "Votre boutique", "Ou boutik");
  T("Add your business registration number", "Ajoutez votre numéro BRN", "Azout ou nimero BRN");
  T("Facebook & WhatsApp", "Facebook et WhatsApp", "Facebook ek WhatsApp");
  T("Not set up yet", "Pas encore configuré", "Pankor konfigire");
  T("Set up", "Configurer", "Konfigire");
  T("Today", "Aujourd'hui", "Zordi");
  T("Open", "Ouvert", "Ouver");
  T("Products Shop", "Boutique produits", "Boutik prodwi");
  T("Your shop is ready — here is today at a glance.", "Votre boutique est prête — voici l'aperçu du jour.", "Ou boutik pare — get laperci zordi.");
  T("Accepting product orders, deliveries, invoices, and payments in Mauritius.", "Accepte commandes, livraisons, factures et paiements à Maurice.", "Aksepte komann, livrezon, faktir ek peman Moris.");
  T("+ Add Product", "+ Ajouter produit", "+ Azout prodwi");
  T("Upload Brochure", "Importer brochure", "Sarz brosir");
  T("⚙ Booking Setup", "⚙ Config. réservations", "⚙ Reglaz rezervasion");
  T("Your shop is live", "Votre boutique est en ligne", "Ou boutik lor lin");
  T("Your shop is paused", "Votre boutique est en pause", "Ou boutik an poz");
  T("Products & Stock", "Produits et stock", "Prodwi ek stok");
  T("Invoices & VAT", "Factures et TVA", "Faktir ek TVA");
  T("Payments", "Paiements", "Peman");
  T("Revenue (This Month)", "Chiffre d'affaires (ce mois)", "Reveni (sa mwa-la)");
  T("Excl. 15% VAT", "Hors TVA 15 %", "San TVA 15%");
  T("MRA monthly summary", "Résumé mensuel MRA", "Rezime MRA tou le mwa");
  T("Active Orders", "Commandes actives", "Komann aktif");
  T("Live from storefront", "En direct de la vitrine", "An direk depi vitrin");
  T("Products & Live Stock", "Produits et stock en direct", "Prodwi ek stok an direk");
  T("Manage inventory or upload a brochure / hardcopy price list to fill products in automatically.", "Gérez votre stock ou importez une brochure pour remplir vos produits automatiquement.", "Gere ou stok ouswa sarz enn brosir pou ranpli prodwi otomatikman.");
  T("Export CSV", "Exporter CSV", "Eksporter CSV");
  T("Upload Brochure / Hardcopy", "Importer brochure / papier", "Sarz brosir / papie");
  T("No products in stock yet", "Aucun produit en stock", "Pena prodwi dan stok ankor");
  T("Net Profit", "Bénéfice net", "Profi net");
  T("VAT Due (15%)", "TVA due (15 %)", "TVA pou peye (15%)");
  T("Ask Koudeme AI", "Demander à Koudeme AI", "Dimann Koudeme AI");

  var lang = "en", origTitle = document.title;

  // Rows with {1}, {2} become patterns.
  var patterns = { fr: [], mfe: [] };
  Object.keys(D.fr).forEach(function (en) {
    if (!/\{\d\}/.test(en)) return;
    var nums = [];
    en.replace(/\{(\d)\}/g, function (_, n) { nums.push(n); });
    var re = new RegExp("^" + en.split(/\{\d\}/).map(function (s) { return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("(.+?)") + "$");
    ["fr", "mfe"].forEach(function (l) { patterns[l].push({ re: re, nums: nums, out: D[l][en] }); });
  });

  function tr(text, hint) {
    if (lang === "en") return null;
    var d = D[lang];
    if (hint && d["#" + hint] != null) return d["#" + hint];
    if (d[text] != null) return d[text];
    var ps = patterns[lang];
    for (var i = 0; i < ps.length; i++) {
      var m = text.match(ps[i].re);
      if (m) return ps[i].out.replace(/\{(\d)\}/g, function (_, n) { return m[ps[i].nums.indexOf(n) + 1]; });
    }
    return null;
  }

  function doText(n) {
    var p = n.parentElement;
    if (!p || p.closest(SKIP)) return;
    var o = origText.get(n);
    if (o === undefined) { o = n.nodeValue; origText.set(n, o); }
    var t = o.replace(/\s+/g, " ").trim();
    if (!t) return;
    var h = p.closest("[data-text]");
    var r = tr(t, h && h.getAttribute("data-text"));
    var nv = r == null ? o : o.match(/^\s*/)[0] + r + o.match(/\s*$/)[0];
    if (n.nodeValue !== nv) n.nodeValue = nv;
  }

  function doAttrs(el) {
    if (el.closest(SKIP)) return;
    ATTRS.forEach(function (a) {
      if (!el.hasAttribute(a)) return;
      var m = origAttr.get(el);
      if (!m) { m = {}; origAttr.set(el, m); }
      if (!(a in m)) m[a] = el.getAttribute(a);
      var r = tr(m[a].trim());
      var nv = r == null ? m[a] : r;
      if (el.getAttribute(a) !== nv) el.setAttribute(a, nv);
    });
  }

  function walk(root) {
    if (root.nodeType === 3) return doText(root);
    if (root.nodeType !== 1) return;
    doAttrs(root);
    root.querySelectorAll("*").forEach(doAttrs);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) doText(n);
  }

  // Translate whatever the page adds or changes later (chat replies, labels, placeholders).
  var obs = new MutationObserver(function (recs) {
    recs.forEach(function (r) {
      if (r.type === "childList") r.addedNodes.forEach(walk);
      else if (r.type === "characterData") {
        origText.set(r.target, r.target.nodeValue); // someone typed: new original
        doText(r.target);
      }
      else if (r.type === "attributes") {
        var m = origAttr.get(r.target) || {};
        m[r.attributeName] = r.target.getAttribute(r.attributeName);
        origAttr.set(r.target, m);
        doAttrs(r.target);
      }
    });
    obs.takeRecords(); // ignore our own changes
  });

  // Short language code beside the flag on the language button (EN / FR / KR).
  var CODES = { en: "EN", fr: "FR", mfe: "KR" };
  var codeCss = document.createElement("style");
  codeCss.textContent =
    "#langBtn.has-code{width:auto!important;display:inline-flex!important;align-items:center;gap:6px;" +
    "padding:0 12px 0 5px!important;border-radius:999px!important}" +
    "#langBtn .lang-code{font:700 12px/1 Inter,system-ui,sans-serif;letter-spacing:.04em;color:#0e0e0c}";
  document.head.appendChild(codeCss);
  function showCode() {
    var b = document.getElementById("langBtn");
    if (!b) return;
    var s = b.querySelector(".lang-code");
    if (!s) {
      s = document.createElement("span");
      s.className = "lang-code";
      s.setAttribute("data-no-i18n", "");
      s.setAttribute("aria-hidden", "true");
      b.appendChild(s);
      b.classList.add("has-code");
    }
    s.textContent = CODES[lang];
  }

  function apply(code) {
    lang = (code === "fr" || code === "mfe") ? code : "en";
    document.documentElement.lang = lang;
    showCode();
    walk(document.body);
    var tt = tr(origTitle);
    document.title = tt == null ? origTitle : tt;
    obs.takeRecords();
    document.dispatchEvent(new CustomEvent("bazar:lang", { detail: lang }));
  }

  // Hook into the page's own flag menu: setLang('fr') now also translates the page.
  var pageSetLang = window.setLang;
  window.setLang = function (code) {
    if (typeof pageSetLang === "function") pageSetLang(code);
    try { localStorage.setItem("bazar-lang", code); } catch {}
    apply(code);
  };
  window.bazarT = function (text) { var r = tr(text); return r == null ? text : r; };

  obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  var saved = "en";
  try { saved = localStorage.getItem("bazar-lang") || "en"; } catch {}
  apply(saved);
})();
