/* ==========================================================================
   Trek Uganda Wildlife Safaris - Catalog & Editorial Data
   ========================================================================== */

window.TREK_UGANDA_DATA = {
  settings: {
    companyName: 'Trek Uganda Wildlife Safaris',
    // Set to true to show indicative prices across the site again.
    showPrices: false,
    heroHeadline: 'DISCOVER THE WILD. EXPERIENCE UGANDA.',
    heroSubheadline:
      'From mist-covered forests to golden savannahs, discover extraordinary wildlife, breathtaking landscapes and unforgettable adventures in the Pearl of Africa.',
    heroImage: 'assets/images/uganda-savannah-elephants.jpg',
    introHeadline: 'Some Journeys Stay With You Forever.',
    introBody:
      'Uganda holds a rare concentration of Africa’s most moving wilderness encounters. Within one remarkable country, ancient montane rainforests shelter endangered mountain gorillas, the River Nile thunders through Murchison Gorge, and golden savannahs carry herds of elephants beneath the snow-dusted Rwenzori peaks. Trek Uganda Wildlife Safaris designs unhurried, deeply personal journeys guided by knowledgeable Ugandan naturalists and grounded in respectful conservation.',
    contactPhone: '+256 779 026325',
    whatsappNumber: '256779026325',
    // Leave empty until the address is ready: the site then shows "Email coming soon".
    contactEmail: '',
    physicalAddress: 'Kampala, Uganda',
    logoUrl: 'assets/brand/trek-uganda-logo.jpeg',
    socialInstagram: 'https://instagram.com',
    socialFacebook: 'https://facebook.com',
    socialYoutube: 'https://youtube.com',
    footerAbout:
      'Tailor-made Uganda wildlife safaris, gorilla trekking expeditions, and authentic cultural journeys crafted for international and Ugandan travellers.'
  },

  experiences: [
    {
      id: 'exp-1',
      slug: 'gorilla-trekking',
      title: 'Gorilla Trekking',
      shortDescription:
        'Step quietly into Bwindi’s emerald canopy for an intimate hour with wild mountain gorillas.',
      description:
        'Guided by Uganda Wildlife Authority rangers and our experienced trackers, follow fresh trails through ancient ferns and bamboo forests to observe a habituated mountain gorilla family in their natural habitat.',
      image: 'assets/images/bwindi-mountain-gorilla.jpg',
      highlights: [
        'Bwindi Impenetrable Forest',
        'Mgahinga Gorilla Park',
        'Small-group UWA permits',
        'Habituation options'
      ]
    },
    {
      id: 'exp-2',
      slug: 'wildlife-safaris',
      title: 'Wildlife Safaris',
      shortDescription:
        'Track lions, elephants, Rothschild’s giraffes, and leopards across golden Ugandan savannahs.',
      description:
        'Travel in custom 4x4 pop-up roof safari vehicles through Murchison Falls, Queen Elizabeth, and remote Kidepo Valley with morning and golden-hour game drives.',
      image: 'assets/images/uganda-savannah-elephants.jpg',
      highlights: [
        'Tree-climbing lions of Ishasha',
        'Big Four & Ziwa rhinos',
        'Private 4x4 Land Cruisers',
        'Golden hour drives'
      ]
    },
    {
      id: 'exp-3',
      slug: 'chimpanzee-tracking',
      title: 'Chimpanzee Tracking',
      shortDescription:
        'Follow resonant calls through Kibale Forest, the primate capital of East Africa.',
      description:
        'Walk beneath soaring fig and mahogany trees in Kibale National Park, Kyambura Gorge, or Budongo Forest to witness wild chimpanzees foraging, grooming, and calling across the canopy.',
      image: 'assets/images/kibale-chimpanzee-forest.jpg',
      highlights: [
        'Kibale Forest National Park',
        '13 primate species',
        'Kyambura Gorge treks',
        'Full-day habituation'
      ]
    },
    {
      id: 'exp-4',
      slug: 'bird-watching',
      title: 'Bird Watching',
      shortDescription:
        'Seek the rare Shoebill stork and over 1,000 avian species across wetlands and Albertine rifts.',
      description:
        'From Mabamba Swamp and Bigodi Wetland Sanctuary to Bwindi’s Albertine Rift endemics, explore one of Africa’s premier birding destinations with specialist guides.',
      image: 'assets/images/kazinga-channel-boat-cruise.jpg',
      highlights: [
        'Shoebill stork wetlands',
        'Albertine Rift endemics',
        'Mabamba & Bigodi trails',
        'Specialist birding guides'
      ]
    },
    {
      id: 'exp-5',
      slug: 'cultural-community-experiences',
      title: 'Cultural & Community Experiences',
      shortDescription:
        'Connect respectfully with Ugandan heritage, craft traditions, and community conservation.',
      description:
        'Spend meaningful time with local communities around Bwindi, Lake Bunyonyi, and Karamoja through storytelling, traditional cooking, basketry, and community-led walks.',
      image: 'assets/images/lake-bunyonyi-sunrise.jpg',
      highlights: [
        'Community-led village walks',
        'Traditional craft & culinary visits',
        'Karamojong heritage',
        'Fair local revenue sharing'
      ]
    },
    {
      id: 'exp-6',
      slug: 'mountain-climbing',
      title: 'Mountain Climbing',
      shortDescription:
        'Ascend the mist-crowned Rwenzori Mountains and volcanic Virunga peaks.',
      description:
        'Trek through giant lobelia valleys, alpine lakes, and glacier-fed ridges along the Rwenzori Mountains or challenge Mount Sabinyo, Gahinga, and Muhabura in southwestern Uganda.',
      image: 'assets/images/rwenzori-highlands-trek.jpg',
      highlights: [
        'Rwenzori Mountains',
        'Virunga volcano hikes',
        'Alpine flora valleys',
        'Trained mountain porters'
      ]
    },
    {
      id: 'exp-7',
      slug: 'boat-cruises',
      title: 'Boat Cruises',
      shortDescription:
        'Drift past hippo pods and Nile crocodiles along Kazinga Channel and Murchison Falls.',
      description:
        'Relax on afternoon launch cruises along the Kazinga Channel, the Victoria Nile to the base of Murchison Falls, and peaceful sunset canoe paddles on Lake Bunyonyi.',
      image: 'assets/images/murchison-falls-nile.jpg',
      highlights: [
        'Kazinga Channel cruise',
        'Base of Murchison Falls',
        'Source of the Nile',
        'Lake Bunyonyi dugouts'
      ]
    },
    {
      id: 'exp-8',
      slug: 'nature-walks',
      title: 'Nature Walks',
      shortDescription:
        'Slow down on guided forest trails, crater lake ridges, and savannah walking safaris.',
      description:
        'Step out of the vehicle for unhurried walking safaris in Lake Mburo, guided botanical walks in Bigodi Swamp, and scenic crater lake hikes near Fort Portal.',
      image: 'assets/images/queen-elizabeth-lions.jpg',
      highlights: [
        'Lake Mburo walking safaris',
        'Crater lake ridge walks',
        'Bigodi Wetland boardwalk',
        'Waterfall forest trails'
      ]
    },
    /* ---- Additional experiences. Photos: Wikimedia Commons, see `credit` and CREDITS.md ---- */
    {
      id: 'exp-9',
      slug: 'nile-adventures-jinja',
      title: 'White-Water Rafting & Nile Adventures',
      shortDescription:
        'Ride the Grade 3 to 5 rapids of the Victoria Nile below Jinja, the adventure capital of East Africa.',
      description:
        'Downstream of the Source of the Nile, expert river guides lead full and half-day rafting trips through some of the most celebrated white water in Africa. Calmer days can be spent kayaking, on a sunset boat ride to the source itself, bungee jumping over the river or quad biking through village trails.',
      image: 'assets/images/activities/nile-rafting-jinja.jpg',
      highlights: ['Grade 3 to 5 rapids', 'Boat trip to the Source of the Nile', 'Kayaking & bungee jumping', 'Quad biking trails'],
      credit: { author: 'Owobusingye', license: 'CC BY 4.0', url: 'https://commons.wikimedia.org/wiki/File:River_Nile_rafting_in_Jinja,_Uganda.jpg' }
    },
    {
      id: 'exp-10',
      slug: 'rhino-tracking-ziwa',
      title: 'Rhino Tracking at Ziwa',
      shortDescription:
        'Walk with rangers to find southern white rhinos at Ziwa, the only place in Uganda to see rhinos today.',
      description:
        'Ziwa Rhino & Wildlife Ranch is leading the return of rhinos to Uganda. On a guided walk, rangers follow the day’s tracks to a grazing family, letting you watch these giants on foot. It is a natural stop on the drive north to Murchison Falls.',
      image: 'assets/images/activities/ziwa-white-rhino.jpg',
      highlights: ['On-foot tracking with rangers', 'Rhino reintroduction story', 'Shoebill canoe option', 'Ideal Murchison stopover'],
      credit: { author: 'Yakov Fedorov', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:White_Rhino_in_Ziwa_Reserve.jpg' }
    },
    {
      id: 'exp-11',
      slug: 'golden-monkey-tracking',
      title: 'Golden Monkey Tracking',
      shortDescription:
        'Follow playful golden monkeys through the bamboo forests of Mgahinga, beneath the Virunga volcanoes.',
      description:
        'Mgahinga Gorilla National Park is the only place in Uganda to track the endangered golden monkey. Troops feed and leap through high-altitude bamboo, making for lively, photogenic encounters that pair beautifully with gorilla trekking and volcano hikes.',
      image: 'assets/images/activities/golden-monkey.jpg',
      highlights: ['Mgahinga Gorilla National Park', 'Bamboo forest trails', 'Virunga volcano views', 'Combine with gorilla trekking'],
      credit: { author: 'Marie de Carne', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Golden_monkey.JPG' }
    },
    {
      id: 'exp-12',
      slug: 'sipi-falls-coffee',
      title: 'Sipi Falls & Coffee Trails',
      shortDescription:
        'Hike between three waterfalls on the slopes of Mount Elgon and learn how mountain Arabica coffee is grown.',
      description:
        'Sipi Falls tumbles down the lower slopes of Mount Elgon in a series of three waterfalls. Local guides lead walks to each fall, abseiling for the adventurous, and visits to smallholder farms where you pick, roast and taste Bugisu Arabica coffee.',
      image: 'assets/images/activities/sipi-falls.jpg',
      highlights: ['Three waterfalls of Sipi', 'Mount Elgon foothills', 'Farm-to-cup coffee tour', 'Abseiling option'],
      credit: { author: 'Sandra Aceng', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Sipi_Falls,_Kapchorwa_District,_Eastern_Uganda_04.jpg' }
    },
    {
      id: 'exp-13',
      slug: 'shoebill-canoe-safari',
      title: 'Shoebill Canoe Safari',
      shortDescription:
        'Glide by wooden canoe through Mabamba Swamp in search of the prehistoric-looking shoebill stork.',
      description:
        'Just a short drive from Entebbe, Mabamba Bay Wetland is one of the most rewarding places to find the rare shoebill. Local fishermen paddle you quietly through papyrus channels, an unforgettable first or last morning in Uganda.',
      image: 'assets/images/activities/shoebill.jpg',
      highlights: ['Mabamba Bay Wetland', 'Traditional canoe with local guides', 'Easy add-on near Entebbe', 'Papyrus wetland birds'],
      credit: { author: 'flowcomm', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Shoebill_(Balaeniceps_rex),_Uganda_(52948709877).jpg' }
    },
    {
      id: 'exp-14',
      slug: 'batwa-cultural-trail',
      title: 'Batwa Cultural Trail',
      shortDescription:
        'Learn forest skills, songs and stories from the Batwa, the original forest people of south-west Uganda.',
      description:
        'Guided by Batwa community members, this walk shares how their ancestors lived in the forests around Mgahinga and Bwindi: gathering honey and medicine, making fire, hunting and the music that holds it all together. Fees go directly to the community.',
      image: 'assets/images/activities/batwa-music.jpg',
      highlights: ['Led by Batwa guides', 'Music, dance & storytelling', 'Fire-making & forest skills', 'Community-owned income'],
      credit: { author: 'Owobusingye', license: 'CC BY 4.0', url: 'https://commons.wikimedia.org/wiki/File:Music_performance_by_the_Batwa_people_of_Uganda.jpg' }
    },
    {
      id: 'exp-15',
      slug: 'walking-horseback-safari',
      title: 'Walking & Horseback Safaris',
      shortDescription:
        'Leave the vehicle behind and meet zebra, eland and impala on foot or horseback in Lake Mburo.',
      description:
        'Lake Mburo National Park’s open acacia country is perfect for guided walks and horseback rides among grazing zebra, eland and impala. Morning walks with an armed ranger and gentle rides suit both beginners and experienced riders.',
      image: 'assets/images/activities/lake-mburo-zebras.jpg',
      highlights: ['Lake Mburo National Park', 'Guided ranger walks', 'Horseback rides for all levels', 'Zebra, eland & impala'],
      credit: { author: 'Alvinategyeka', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Zebras_of_Lake_Mburo_National_Park_Uganda_03.jpg' }
    },
    {
      id: 'exp-16',
      slug: 'kampala-heritage-art',
      title: 'Kampala Heritage & Art Tour',
      shortDescription:
        'Discover royal Buganda heritage, barkcloth craft and Kampala’s lively contemporary art scene.',
      description:
        'Visit the Kasubi Tombs, a UNESCO World Heritage Site and burial ground of the Buganda kings, then watch barkcloth being beaten from fig-tree bark, a craft recognised by UNESCO. The day continues through galleries, craft markets and an evening of traditional music and dance.',
      image: 'assets/images/activities/kasubi-tombs.jpg',
      highlights: ['Kasubi Tombs (UNESCO)', 'Barkcloth making', 'Galleries & craft markets', 'Traditional dance evening'],
      credit: { author: 'Samson Ssemakadde', license: 'CC0', url: 'https://commons.wikimedia.org/wiki/File:Royal_Kasubi_tombs_in_Kampala.jpg' }
    },
    {
      id: 'exp-17',
      slug: 'fort-portal-crater-lakes',
      title: 'Crater Lakes of Fort Portal',
      shortDescription:
        'Hike or cycle between emerald crater lakes, tea estates and village viewpoints near Fort Portal.',
      description:
        'The volcanic country around Fort Portal is dotted with dozens of crater lakes. Walk or bike along the rims, swim in the safe lakes, visit tea plantations and climb to viewpoints looking towards the Rwenzori. An easy pairing with Kibale chimpanzee tracking.',
      image: 'assets/images/activities/fort-portal-crater-lake.jpg',
      highlights: ['Crater-rim hikes', 'Cycling village trails', 'Tea estates', 'Pairs with Kibale chimps'],
      credit: { author: 'Fiktube', license: 'CC BY-SA 4.0', url: 'https://commons.wikimedia.org/wiki/File:Crater_Lake_nestled_in_Fort_Portal_02.jpg' }
    },
    {
      id: 'exp-18',
      slug: 'lake-mutanda-canoeing',
      title: 'Lake Mutanda Canoeing',
      shortDescription:
        'Paddle a dugout canoe across island-studded Lake Mutanda with the Virunga volcanoes on the horizon.',
      description:
        'Near Kisoro, Lake Mutanda is one of Uganda’s most scenic lakes, framed by the cones of Muhabura, Gahinga and Sabinyo. A quiet canoe trip between its islands and fishing villages is the perfect way to unwind after gorilla trekking.',
      image: 'assets/images/activities/lake-mutanda.jpg',
      highlights: ['Virunga volcano views', 'Dugout canoe trips', 'Island & village visits', 'Rest day after gorillas'],
      credit: { author: 'Travel Local', license: 'CC BY 2.0', url: 'https://commons.wikimedia.org/wiki/File:Lake_mutanda_1_LTO_-_48264358446.jpg' }
    }
  ],

  destinations: [
    {
      id: 'dest-1',
      slug: 'bwindi-impenetrable-national-park',
      name: 'Bwindi Impenetrable National Park',
      region: 'Southwestern Uganda',
      shortDescription:
        'Ancient UNESCO montane rainforest home to nearly half of the world’s mountain gorillas.',
      description:
        'Steep emerald ridges draped in morning mist make Bwindi one of the most atmospheric forests on Earth. Beyond mountain gorilla trekking across its four sectors: Buhoma, Ruhija, Rushaga, and Nkuringo, Bwindi shelters forest elephants, L’Hoest’s monkeys, and over 350 bird species.',
      heroImage: 'assets/images/bwindi-mountain-gorilla.jpg',
      wildlifeHighlights: [
        'Mountain Gorillas',
        'Forest Elephants',
        'L’Hoest’s Monkeys',
        'African Green Broadbill'
      ],
      activities: [
        'Gorilla Trekking',
        'Gorilla Habituation',
        'Waterfall Forest Walks',
        'Community Visits'
      ],
      bestTimeToVisit: 'June – September & December – February (year-round accessible)',
      latitude: -1.0333,
      longitude: 29.6833
    },
    {
      id: 'dest-2',
      slug: 'murchison-falls-national-park',
      name: 'Murchison Falls National Park',
      region: 'Northwestern Uganda',
      shortDescription:
        'Where the mighty White Nile squeezes through a 7-metre gorge into palm-dotted savannah.',
      description:
        'Uganda’s largest conservation area combines roaring waterfall drama with classic Nile delta wildlife. Pair morning savannah game drives on the northern bank with an unforgettable afternoon boat launch to the foot of the falls and rhino tracking en route at Ziwa.',
      heroImage: 'assets/images/murchison-falls-nile.jpg',
      wildlifeHighlights: [
        'Rothschild’s Giraffes',
        'Lions & Leopards',
        'Nile Hippos & Crocodiles',
        'Shoebill Stork'
      ],
      activities: [
        'Savannah Game Drives',
        'Nile Boat Launch',
        'Top of the Falls Hike',
        'Budongo Chimp Tracking'
      ],
      bestTimeToVisit: 'December – February & June – September',
      latitude: 2.2667,
      longitude: 31.6833
    },
    {
      id: 'dest-3',
      slug: 'queen-elizabeth-national-park',
      name: 'Queen Elizabeth National Park',
      region: 'Western Uganda',
      shortDescription:
        'Crater lakes, the wildlife-rich Kazinga Channel, and Ishasha’s famous tree-climbing lions.',
      description:
        'Set against the backdrop of the Rwenzori Mountains, Queen Elizabeth spans open Kasenyi savannahs, volcanic explosion craters, Kyambura Gorge’s sunken rainforest, and the southern Ishasha sector renowned for lions lounging high in ancient fig trees.',
      heroImage: 'assets/images/queen-elizabeth-lions.jpg',
      wildlifeHighlights: [
        'Tree-Climbing Lions',
        'African Elephants',
        'Uganda Kob & Buffaloes',
        'Hippos & Fish Eagles'
      ],
      activities: [
        'Kazinga Channel Boat Cruise',
        'Ishasha Game Drives',
        'Kyambura Gorge Chimp Trek',
        'Crater Drives'
      ],
      bestTimeToVisit: 'June – September & January – February',
      latitude: -0.2,
      longitude: 30.0
    },
    {
      id: 'dest-4',
      slug: 'kibale-national-park',
      name: 'Kibale National Park',
      region: 'Western Uganda',
      shortDescription:
        'East Africa’s premier tropical rainforest for wild chimpanzee tracking and primate diversity.',
      description:
        'With 13 primate species including vibrant red colobus and grey-cheeked mangabeys, Kibale offers unmatched primate encounters. Combine morning chimpanzee tracking with an afternoon guided walk through the nearby Bigodi Wetland Sanctuary.',
      heroImage: 'assets/images/kibale-chimpanzee-forest.jpg',
      wildlifeHighlights: [
        'Wild Chimpanzees',
        'Red Colobus Monkeys',
        'Great Blue Turaco',
        'Forest Buffaloes'
      ],
      activities: [
        'Chimpanzee Tracking',
        'Chimpanzee Habituation',
        'Bigodi Wetland Walk',
        'Crater Lakes Exploration'
      ],
      bestTimeToVisit: 'June – September & December – February',
      latitude: 0.4833,
      longitude: 30.3667
    },
    {
      id: 'dest-5',
      slug: 'lake-mburo-national-park',
      name: 'Lake Mburo National Park',
      region: 'Western Corridor, Uganda',
      shortDescription:
        'Acacia woodlands and tranquil lakes ideal for walking safaris, cycling, and zebra herds.',
      description:
        'Conveniently situated between Kampala and the southwestern parks, Lake Mburo’s rolling savannahs and acacia valleys host Burchell’s zebras, elands, impalas, and topis. Absence of lions makes guided walking and horseback safaris particularly rewarding.',
      heroImage: 'assets/images/uganda-savannah-elephants.jpg',
      wildlifeHighlights: [
        'Burchell’s Zebras',
        'Elands & Impalas',
        'Rothschild’s Giraffes',
        'Leopards'
      ],
      activities: [
        'Guided Walking Safaris',
        'Lake Boat Trips',
        'Night Game Drives',
        'Cycling Safaris'
      ],
      bestTimeToVisit: 'Year-round (dry seasons June – August & December – February)',
      latitude: -0.6333,
      longitude: 30.95
    },
    {
      id: 'dest-6',
      slug: 'kidepo-valley-national-park',
      name: 'Kidepo Valley National Park',
      region: 'Northeastern Uganda',
      shortDescription:
        'Wild, untouched Karamoja savannahs ringed by dramatic mountains and vast horizons.',
      description:
        'Often celebrated among Africa’s finest wilderness areas, Kidepo rewards travellers who venture to Uganda’s far northeast with sweeping Narus Valley plains, cheetahs, ostriches, massive buffalo herds, and rich Karamojong cultural encounters.',
      heroImage: 'assets/images/kidepo-valley-savannah.jpg',
      wildlifeHighlights: [
        'Cheetahs & Lions',
        'Cape Buffaloes',
        'Common Ostriches',
        'Bat-Eared Foxes'
      ],
      activities: [
        'Narus Valley Game Drives',
        'Kidepo Sand River Walks',
        'Karamojong Community Visits',
        'Scenic Sundowners'
      ],
      bestTimeToVisit: 'September – March & June – August',
      latitude: 3.8833,
      longitude: 33.85
    },
    {
      id: 'dest-7',
      slug: 'rwenzori-mountains',
      name: 'Rwenzori Mountains',
      region: 'Western Border, Uganda',
      shortDescription:
        'The legendary Mountains of the Moon with giant alpine flora and snow-capped Margherita Peak.',
      description:
        'Rising dramatically above the Albertine Rift, the Rwenzori range offers surreal trails through bamboo zones, heather-draped cloud forests, and glacier-carved valleys dotted with giant lobelias and groundsels.',
      heroImage: 'assets/images/rwenzori-highlands-trek.jpg',
      wildlifeHighlights: [
        'Rwenzori Turaco',
        'Three-Horned Chameleons',
        'Hyrax & Duikers',
        'Giant Alpine Flora'
      ],
      activities: [
        'Multi-day Alpine Treks',
        'Foothill Nature Walks',
        'Birding Expeditions',
        'Cultural Bakonzo Trails'
      ],
      bestTimeToVisit: 'June – August & December – February',
      latitude: 0.3833,
      longitude: 29.8833
    },
    {
      id: 'dest-8',
      slug: 'jinja-source-of-the-nile',
      name: 'Jinja & The Source of the Nile',
      region: 'Eastern Uganda',
      shortDescription:
        'Where Lake Victoria feeds the Nile River amid lush islands and exhilarating river rapids.',
      description:
        'East Africa’s adventure capital offers gentle sunset boat rides to the historic Source of the Nile alongside world-class white-water rafting, kayaking, riverside lodge retreats, and Mabira rainforest walks.',
      heroImage: 'assets/images/kazinga-channel-boat-cruise.jpg',
      wildlifeHighlights: [
        'African Fish Eagles',
        'Otters & Monitor Lizards',
        'Kingfishers',
        'Mabira Forest Primates'
      ],
      activities: [
        'Source of the Nile Boat Trip',
        'White-Water Rafting',
        'Sunset River Cruises',
        'Mabira Forest Walks'
      ],
      bestTimeToVisit: 'Year-round',
      latitude: 0.4244,
      longitude: 33.2041
    },
    {
      id: 'dest-9',
      slug: 'lake-bunyonyi',
      name: 'Lake Bunyonyi',
      region: 'Southwestern Highlands, Uganda',
      shortDescription:
        'A serene, island-studded crater lake framed by terraced emerald hills after gorilla trekking.',
      description:
        'With 29 peaceful islands and crisp highland air, Lake Bunyonyi is the ideal sanctuary to unwind after trekking Bwindi’s gorillas. Glide across glassy morning mist by dugout canoe, visit local island communities, and dine overlooking terraced ridges.',
      heroImage: 'assets/images/lake-bunyonyi-sunrise.jpg',
      wildlifeHighlights: [
        'Over 200 Bird Species',
        'Spotted-Necked Otters',
        'Crowned Cranes',
        'Highland Butterflies'
      ],
      activities: [
        'Dugout Canoeing',
        'Island Hopping',
        'Hilltop Hiking',
        'Lodge Relaxation'
      ],
      bestTimeToVisit: 'Year-round',
      latitude: -1.2833,
      longitude: 29.9167
    }
  ],

  packages: [
    {
      id: 'pkg-1',
      slug: '3-day-bwindi-gorilla-trekking-safari',
      title: '3-Day Bwindi Gorilla Trekking Safari',
      durationDays: 3,
      destinationsSummary: 'Bwindi Impenetrable National Park · Lake Bunyonyi Option',
      shortDescription:
        'A focused, deeply rewarding journey into Bwindi’s mist-draped rainforest for an hour with wild mountain gorillas.',
      overview:
        'Designed for travellers seeking a purposeful gorilla encounter without rushing, this 3-day itinerary combines scenic southwestern highlands travel (or optional scheduled domestic flight) with guided forest trekking in Bwindi Impenetrable National Park and stays in handpicked forest lodges.',
      heroImage: 'assets/images/bwindi-mountain-gorilla.jpg',
      priceUsd: 1450,
      priceUgx: 5365000,
      isSamplePrice: true,
      pricingNote:
        'Sample package · Indicative price per person sharing (includes indicative permit framework; confirm quote).',
      accommodationOptions: [
        'Eco-Luxury Forest Lodge',
        'Mid-Range Boutique Camp',
        'Intimate Forest Bandas'
      ],
      inclusions: [
        'Private 4x4 safari Land Cruiser & English-speaking Ugandan driver-guide',
        'Sample UWA gorilla trekking permit allocation (subject to availability)',
        '2 nights full-board accommodation near Bwindi sector',
        'Bottled drinking water & park entry fees',
        'Airport/hotel transfers in Entebbe or Kampala'
      ],
      exclusions: [
        'International flights & Ugandan entry visa',
        'Travel & medical evacuation insurance',
        'Personal porters, tips & alcoholic beverages',
        'Optional Batwa community walk or extra activities'
      ],
      importantInfo: [
        'Minimum age for gorilla trekking in Uganda is 15 years.',
        'Moderate fitness is recommended; sedan chairs and porters are available locally.',
        'Pack sturdy waterproof hiking boots, gardening gloves, and breathable rainwear.'
      ],
      experienceTags: ['Gorilla Trekking', 'Nature Walks', 'Cultural & Community Experiences'],
      days: [
        {
          dayNumber: 1,
          title: 'Journey from Entebbe/Kampala to Bwindi Impenetrable Forest',
          description:
            'Depart early in your private 4x4 Land Cruiser, pausing at the Uganda Equator monument for photos and artisan coffee before continuing through rolling Ankole hills and terraced Kigezi highlands to your Bwindi forest lodge.',
          meals: 'Lunch & Dinner',
          accommodation: 'Selected Bwindi Forest Lodge',
          activities: ['Equator stopover', 'Scenic highland drive', 'Lodge check-in']
        },
        {
          dayNumber: 2,
          title: 'Mountain Gorilla Trekking in Bwindi & Evening Forest Calm',
          description:
            'After an early breakfast and UWA ranger briefing, venture into Bwindi’s emerald canopy to track your assigned gorilla family. Spend one unforgettable hour observing them at close range before returning to celebrate with a hot meal and optional community walk.',
          meals: 'Breakfast, Packed Lunch & Dinner',
          accommodation: 'Selected Bwindi Forest Lodge',
          activities: ['UWA briefing', 'Mountain gorilla trek', 'Optional community walk']
        },
        {
          dayNumber: 3,
          title: 'Return to Entebbe / Kampala (or Optional Kigali / Fly-In Return)',
          description:
            'Enjoy a relaxed morning mist view over the forest before driving back toward Entebbe International Airport for evening departures, or connect via scheduled domestic flight from Kisoro/Kihihi airstrip.',
          meals: 'Breakfast & Lunch',
          accommodation: 'Departure',
          activities: ['Morning forest views', 'Return transfer']
        }
      ]
    },
    {
      id: 'pkg-2',
      slug: '5-day-murchison-falls-wildlife-safari',
      title: '5-Day Murchison Falls Wildlife Safari',
      durationDays: 5,
      destinationsSummary: 'Ziwa Rhino Sanctuary · Murchison Falls · Budongo Forest',
      shortDescription:
        'Track white rhinos on foot, cruise the White Nile to the thundering falls, and explore northern savannahs.',
      overview:
        'Experience Uganda’s flagship savannah wilderness over five balanced days. Begin with on-foot white rhino tracking at Ziwa before entering Murchison Falls National Park for northern-bank game drives, a private or launch boat cruise along the Nile, top-of-the-falls walks, and optional Budongo chimpanzee tracking.',
      heroImage: 'assets/images/murchison-falls-nile.jpg',
      priceUsd: 1850,
      priceUgx: 6845000,
      isSamplePrice: true,
      pricingNote: 'Sample package · Indicative price per person sharing; confirm final seasonal quote.',
      accommodationOptions: [
        'Luxury Nile River Lodge',
        'Mid-Range Savannah Tented Camp',
        'Comfortable Eco-Cottages'
      ],
      inclusions: [
        'Private 4x4 pop-up roof safari vehicle & fuel',
        'Ziwa Rhino Sanctuary walking tracking fee',
        'Murchison Falls park entry fees & Nile boat cruise',
        '4 nights full-board lodge accommodation',
        'Professional Ugandan naturalist guide'
      ],
      exclusions: [
        'International airfare & visas',
        'Optional Budongo chimpanzee permit or hot-air balloon excursion',
        'Personal expenses, laundry & gratuities'
      ],
      importantInfo: [
        'Morning game drives begin around 06:30 for optimal predator sightings.',
        'Light neutral-toned layers and sun protection are ideal for northern savannah warmth.'
      ],
      experienceTags: ['Wildlife Safaris', 'Boat Cruises', 'Bird Watching'],
      days: [
        {
          dayNumber: 1,
          title: 'Entebbe/Kampala to Ziwa Rhino Sanctuary & Murchison Falls',
          description:
            'Drive northwest to Ziwa Rhino Sanctuary for a guided on-foot tracking walk with southern white rhinos. Continue to Murchison Falls National Park and hike to the roaring Top of the Falls.',
          meals: 'Lunch & Dinner',
          accommodation: 'Selected Nile Safari Lodge',
          activities: ['Ziwa rhino tracking on foot', 'Top of the Falls viewpoint']
        },
        {
          dayNumber: 2,
          title: 'Northern Bank Game Drive & Nile Boat Cruise',
          description:
            'Set off at sunrise across Buligi savannahs searching for Rothschild’s giraffes, elephants, lions, and Jackson’s hartebeest. In the afternoon, cruise the Victoria Nile past hippos and crocodiles toward the base of Murchison Falls.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Selected Nile Safari Lodge',
          activities: ['Sunrise game drive', 'Afternoon Nile boat launch']
        },
        {
          dayNumber: 3,
          title: 'Nile Delta Birding Cruise & Evening Savannah Drive',
          description:
            'Morning delta cruise toward Lake Albert shores in search of the iconic Shoebill stork and prolific papyrus birdlife, followed by an unhurried golden-hour game drive.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Selected Nile Safari Lodge',
          activities: ['Nile Delta Shoebill search', 'Golden-hour game drive']
        },
        {
          dayNumber: 4,
          title: 'Budongo Forest Walk or Chimpanzee Tracking',
          description:
            'Explore the ancient mahogany groves of Budongo Forest Reserve in the southern park sector for primate tracking and forest birding before a tranquil riverside dinner.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Selected Nile Safari Lodge',
          activities: ['Budongo forest trail', 'Primate & birding walk']
        },
        {
          dayNumber: 5,
          title: 'Return Journey to Kampala / Entebbe',
          description:
            'Enjoy breakfast overlooking the Nile before a comfortable return drive to Kampala or Entebbe International Airport.',
          meals: 'Breakfast & Lunch',
          accommodation: 'Departure',
          activities: ['Scenic return drive']
        }
      ]
    },
    {
      id: 'pkg-3',
      slug: '4-day-kibale-chimpanzee-tracking-safari',
      title: '4-Day Kibale Chimpanzee Tracking Safari',
      durationDays: 4,
      destinationsSummary: 'Kibale National Park · Bigodi Wetland Sanctuary · Fort Portal Crater Lakes',
      shortDescription:
        'Walk through ancient mahogany canopies to track wild chimpanzees and explore crater-lake highlands.',
      overview:
        'Journey west toward the Rwenzori foothills to Fort Portal’s scenic crater lakes and Kibale National Park, home to the highest density of primates in East Africa. Enjoy guided chimpanzee tracking, a community-run Bigodi Wetland walk, and tranquil lakeside evenings.',
      heroImage: 'assets/images/kibale-chimpanzee-forest.jpg',
      priceUsd: 1390,
      priceUgx: 5143000,
      isSamplePrice: true,
      pricingNote:
        'Sample package · Indicative price per person sharing; upgradeable to full-day Chimpanzee Habituation.',
      accommodationOptions: [
        'Luxury Crater Lake Lodge',
        'Forest Edge Eco-Lodge',
        'Mid-Range Tented Retreat'
      ],
      inclusions: [
        'Private 4x4 safari transport & dedicated guide',
        'Kibale chimpanzee tracking permit framework',
        'Bigodi Wetland Sanctuary community guided walk',
        '3 nights full-board lodge accommodation'
      ],
      exclusions: [
        'International flights & visas',
        'Optional chimpanzee habituation upgrade',
        'Tips & personal items'
      ],
      importantInfo: [
        'Minimum age for chimpanzee tracking in Kibale is 12 years.',
        'Long trousers tucked into socks are helpful against forest ants.'
      ],
      experienceTags: ['Chimpanzee Tracking', 'Bird Watching', 'Nature Walks'],
      days: [
        {
          dayNumber: 1,
          title: 'Travel West to Fort Portal & Crater Lake Highlands',
          description:
            'Travel through lush tea plantations and rural Ugandan countryside to the crater-lake region near Fort Portal, settling into your forest or lakeside sanctuary.',
          meals: 'Lunch & Dinner',
          accommodation: 'Selected Kibale / Crater Lodge',
          activities: ['Crater lake viewpoints', 'Evening relaxation']
        },
        {
          dayNumber: 2,
          title: 'Kibale Chimpanzee Tracking & Bigodi Wetland Sanctuary',
          description:
            'Track wild chimpanzees through Kibale’s towering rainforest canopy in the morning. After lunch, join local community guides along the boardwalks of Bigodi Wetland Sanctuary for monkeys and Great Blue Turacos.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Selected Kibale / Crater Lodge',
          activities: ['Chimpanzee tracking', 'Bigodi Wetland walk']
        },
        {
          dayNumber: 3,
          title: 'Crater Lake Ridge Hike & Cultural Tasting',
          description:
            'Walk the scenic crater rim known as the "Top of the World", visit local vanilla and coffee growers, and enjoy a leisurely afternoon overlooking the Rwenzori foothills.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Selected Kibale / Crater Lodge',
          activities: ['Crater rim walk', 'Local coffee experience']
        },
        {
          dayNumber: 4,
          title: 'Return to Entebbe / Kampala',
          description: 'Morning departure back to Entebbe or Kampala with craft stopovers along the way.',
          meals: 'Breakfast & Lunch',
          accommodation: 'Departure',
          activities: ['Return transfer']
        }
      ]
    },
    {
      id: 'pkg-4',
      slug: '7-day-uganda-wildlife-and-gorilla-safari',
      title: '7-Day Uganda Wildlife and Gorilla Safari',
      durationDays: 7,
      destinationsSummary: 'Kibale · Queen Elizabeth · Ishasha · Bwindi · Lake Mburo',
      shortDescription:
        'Our signature primate and big-game circuit uniting chimpanzees, Kazinga hippos, Ishasha lions, and Bwindi gorillas.',
      overview:
        'An effortless, richly paced week across western Uganda’s finest parks. Track chimpanzees in Kibale, cruise the wildlife-packed Kazinga Channel, search for tree-climbing lions in Ishasha, spend a transformative morning with mountain gorillas in Bwindi, and break the return drive with Lake Mburo’s acacia woodlands.',
      heroImage: 'assets/images/queen-elizabeth-lions.jpg',
      priceUsd: 3150,
      priceUgx: 11655000,
      isSamplePrice: true,
      pricingNote: 'Sample package · Indicative price per person sharing; final quote tailored to lodge tier.',
      accommodationOptions: [
        'Signature Luxury Lodges',
        'Boutique Mid-Range Lodges',
        'Mixed Classic & Luxury'
      ],
      inclusions: [
        'All park entry fees, Kazinga boat cruise & guided game drives',
        'Gorilla & chimpanzee tracking permit frameworks',
        'Private 4x4 Land Cruiser & senior Ugandan guide',
        '6 nights full-board selected safari lodges'
      ],
      exclusions: [
        'International flights & travel insurance',
        'Optional domestic flight return from Kisoro/Kihihi to Entebbe',
        'Drinks, gratuities & personal purchases'
      ],
      importantInfo: [
        'We recommend reserving at least 4–6 months ahead for peak season gorilla permits.',
        'Optional scheduled light aircraft return saves a full day of driving.'
      ],
      experienceTags: ['Gorilla Trekking', 'Wildlife Safaris', 'Chimpanzee Tracking', 'Boat Cruises'],
      days: [
        {
          dayNumber: 1,
          title: 'Entebbe to Kibale Forest',
          description: 'Scenic drive west past tea estates to Kibale’s tropical forest edge.',
          meals: 'Lunch & Dinner',
          accommodation: 'Kibale Forest Lodge',
          activities: ['Scenic drive', 'Crater viewpoint']
        },
        {
          dayNumber: 2,
          title: 'Chimpanzee Tracking & Transfer to Queen Elizabeth',
          description:
            'Track chimpanzees in Kibale before driving south past the Rwenzori Mountains into Queen Elizabeth National Park.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Queen Elizabeth Lodge',
          activities: ['Chimpanzee tracking', 'Evening game viewing']
        },
        {
          dayNumber: 3,
          title: 'Kasenyi Game Drive & Kazinga Channel Cruise',
          description:
            'Sunrise game drive on the Kasenyi plains followed by an afternoon boat safari along the hippo-lined Kazinga Channel.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Queen Elizabeth Lodge',
          activities: ['Kasenyi game drive', 'Kazinga boat cruise']
        },
        {
          dayNumber: 4,
          title: 'Ishasha Tree-Climbing Lions to Bwindi',
          description:
            'Search Ishasha’s ancient fig trees for lounging lions en route to mist-covered Bwindi Impenetrable Forest.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Bwindi Forest Lodge',
          activities: ['Ishasha sector drive', 'Bwindi arrival']
        },
        {
          dayNumber: 5,
          title: 'Bwindi Mountain Gorilla Trekking',
          description:
            'Fulfil the bucket-list encounter walking through Bwindi’s montane rainforest to spend an hour with a wild gorilla family.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Bwindi Forest Lodge',
          activities: ['Gorilla trekking', 'Lodge fireside evening']
        },
        {
          dayNumber: 6,
          title: 'Bwindi to Lake Mburo National Park',
          description:
            'Travel east to Lake Mburo’s acacia savannahs for zebra and eland sightings on an afternoon boat or game drive.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Lake Mburo Lodge',
          activities: ['Acacia savannah drive', 'Zebra & giraffe viewing']
        },
        {
          dayNumber: 7,
          title: 'Guided Morning Walk & Return to Entebbe',
          description:
            'Begin with a guided walking safari at Lake Mburo before returning via the Equator to Entebbe.',
          meals: 'Breakfast & Lunch',
          accommodation: 'Departure',
          activities: ['Walking safari', 'Equator stop']
        }
      ]
    },
    {
      id: 'pkg-5',
      slug: '10-day-ultimate-uganda-safari',
      title: '10-Day Ultimate Uganda Safari',
      durationDays: 10,
      destinationsSummary: 'Ziwa · Murchison Falls · Kibale · Queen Elizabeth · Bwindi · Lake Bunyonyi',
      shortDescription:
        'The complete Pearl of Africa expedition: rhinos, Nile falls, primates, savannah lions, gorillas, and Lake Bunyonyi.',
      overview:
        'Explore the full breadth of Uganda’s ecosystems in ten unhurried days. From tracking white rhinos at Ziwa and cruising Murchison Falls to Kibale’s chimpanzees, Queen Elizabeth’s crater savannahs, Bwindi’s mountain gorillas, and two restorative nights beside misty Lake Bunyonyi.',
      heroImage: 'assets/images/uganda-savannah-elephants.jpg',
      priceUsd: 4650,
      priceUgx: 17205000,
      isSamplePrice: true,
      pricingNote:
        'Sample package · Indicative price per person sharing; customizable for private groups & honeymooners.',
      accommodationOptions: [
        'Premier Luxury Safari Collection',
        'Handpicked Mid-Range Lodges'
      ],
      inclusions: [
        'Comprehensive 10-day private 4x4 expedition & senior guide',
        'Ziwa rhinos, Murchison & Kazinga boat cruises, all park fees',
        'Gorilla & chimpanzee tracking permit frameworks',
        '9 nights full-board luxury or boutique lodge stays',
        'Lake Bunyonyi guided canoe excursion'
      ],
      exclusions: [
        'International flights & visa fees',
        'Domestic fly-in sectors (available as add-on)',
        'Personal beverages, laundry & tips'
      ],
      importantInfo: [
        'Ideal for first-time visitors seeking Uganda’s complete wildlife & landscape diversity.',
        'Dietary needs and pace preferences are tailored prior to arrival.'
      ],
      experienceTags: [
        'Gorilla Trekking',
        'Wildlife Safaris',
        'Chimpanzee Tracking',
        'Boat Cruises',
        'Cultural & Community Experiences'
      ],
      days: [
        {
          dayNumber: 1,
          title: 'Arrival in Entebbe',
          description: 'Warm airport welcome and transfer to your serene Lake Victoria hotel.',
          meals: 'Bed & Breakfast',
          accommodation: 'Entebbe Boutique Hotel',
          activities: ['Airport meet & greet']
        },
        {
          dayNumber: 2,
          title: 'Ziwa Rhinos to Murchison Falls',
          description: 'Track white rhinos on foot at Ziwa and visit the top of Murchison Falls.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Murchison Nile Lodge',
          activities: ['Rhino tracking', 'Top of the Falls']
        },
        {
          dayNumber: 3,
          title: 'Murchison Savannah & Nile Boat Launch',
          description: 'Dawn game drive on the northern bank and afternoon launch cruise to the falls base.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Murchison Nile Lodge',
          activities: ['Game drive', 'Nile boat cruise']
        },
        {
          dayNumber: 4,
          title: 'Albertine Escarpment to Kibale',
          description: 'Scenic Albertine Rift escarpment views continuing south to Fort Portal and Kibale.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Kibale Lodge',
          activities: ['Rift valley views']
        },
        {
          dayNumber: 5,
          title: 'Chimpanzee Tracking & Bigodi Walk',
          description: 'Morning chimpanzee trek and afternoon Bigodi Wetland birding walk.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Kibale Lodge',
          activities: ['Chimpanzee tracking', 'Bigodi walk']
        },
        {
          dayNumber: 6,
          title: 'Queen Elizabeth & Kazinga Channel',
          description: 'Transfer to Queen Elizabeth for an afternoon Kazinga Channel wildlife cruise.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Queen Elizabeth Lodge',
          activities: ['Kazinga boat cruise']
        },
        {
          dayNumber: 7,
          title: 'Ishasha Tree-Climbing Lions to Bwindi',
          description: 'Game drive through Ishasha sector before climbing into Bwindi’s forest ridges.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Bwindi Lodge',
          activities: ['Ishasha lions', 'Bwindi arrival']
        },
        {
          dayNumber: 8,
          title: 'Gorilla Trekking & Lake Bunyonyi',
          description: 'Morning mountain gorilla trek in Bwindi, then unwind beside tranquil Lake Bunyonyi.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Lake Bunyonyi Retreat',
          activities: ['Gorilla trekking', 'Lake Bunyonyi transfer']
        },
        {
          dayNumber: 9,
          title: 'Lake Bunyonyi Islands & Canoeing',
          description: 'Morning dugout canoe paddle across misty islands and peaceful lakeside rest.',
          meals: 'Breakfast, Lunch & Dinner',
          accommodation: 'Lake Bunyonyi Retreat',
          activities: ['Dugout canoeing', 'Island visit']
        },
        {
          dayNumber: 10,
          title: 'Return to Entebbe via Equator',
          description: 'Return drive (or optional scheduled flight) to Entebbe for outbound connections.',
          meals: 'Breakfast & Lunch',
          accommodation: 'Departure',
          activities: ['Equator stopover', 'Airport transfer']
        }
      ]
    },
    {
      id: 'pkg-6',
      slug: 'custom-uganda-safari',
      title: 'Custom Uganda Safari',
      durationDays: 7,
      destinationsSummary: 'Tailor-Made Across Uganda (Kidepo, Rwenzori, Bwindi, Jinja & More)',
      shortDescription:
        'Design your own private itinerary around your travel dates, preferred pace, lodge style, and wildlife priorities.',
      overview:
        'Whether you dream of fly-in luxury to remote Kidepo Valley, a family-friendly wildlife and Jinja adventure, specialist birding across Albertine wetlands, or a multi-park photography expedition, we craft every detail from scratch.',
      heroImage: 'assets/images/kidepo-valley-savannah.jpg',
      priceUsd: 0,
      priceUgx: 0,
      isSamplePrice: true,
      pricingNote: 'Request a Quote · Custom pricing calculated from your chosen parks, dates & lodge tier.',
      accommodationOptions: [
        'Ultra-Luxury Fly-In Lodges',
        'Boutique Mid-Range',
        'Adventure Tented Camps'
      ],
      inclusions: [
        '1-on-1 itinerary design with our Uganda travel specialists',
        'Flexible duration (3 to 21+ days)',
        'Choice of road 4x4 safari or scheduled/charter domestic flights'
      ],
      exclusions: ['Quoted individually based on your bespoke inclusions'],
      importantInfo: [
        'Tell us your group size, preferred travel window, and must-see species.',
        'We respond promptly with a detailed route map and transparent pricing.'
      ],
      experienceTags: ['Gorilla Trekking', 'Wildlife Safaris', 'Mountain Climbing', 'Bird Watching'],
      days: [
        {
          dayNumber: 1,
          title: 'Flexible Arrival & Custom Route Start',
          description: 'Tailored airport reception in Entebbe or Kigali with bespoke pacing.',
          meals: 'Customised',
          accommodation: 'Your Preferred Tier',
          activities: ['Private briefing', 'Bespoke transfer']
        },
        {
          dayNumber: 2,
          title: 'Selected Park & Wildlife Immersion',
          description:
            'Every day is designed around your chosen parks: Kidepo, Bwindi, Kibale, Murchison, Rwenzori, or Jinja.',
          meals: 'Customised',
          accommodation: 'Handpicked Lodges',
          activities: ['Tailored game drives or treks']
        }
      ]
    }
  ],

  gallery: [
    {
      id: 'gal-1',
      title: 'Bwindi Silverback in Morning Mist',
      category: 'Gorilla Trekking',
      mediaUrl: 'assets/images/bwindi-mountain-gorilla.jpg',
      caption: 'A mountain gorilla silverback resting amid ancient ferns in Bwindi Impenetrable National Park.',
      location: 'Bwindi Impenetrable National Park'
    },
    {
      id: 'gal-2',
      title: 'Sunrise Herd Across the Savannah',
      category: 'Wildlife',
      mediaUrl: 'assets/images/uganda-savannah-elephants.jpg',
      caption: 'Elephants crossing golden grasslands beneath acacia trees at daybreak.',
      location: 'Queen Elizabeth & Murchison Plains'
    },
    {
      id: 'gal-3',
      title: 'Thunder of Murchison Gorge',
      category: 'Landscapes',
      mediaUrl: 'assets/images/murchison-falls-nile.jpg',
      caption: 'The White Nile surging through a narrow cleft into rainbow mist.',
      location: 'Murchison Falls National Park'
    },
    {
      id: 'gal-4',
      title: 'Ishasha Fig-Tree Lioness',
      category: 'Wildlife',
      mediaUrl: 'assets/images/queen-elizabeth-lions.jpg',
      caption: 'Famous tree-climbing lions resting in sycamore fig branches in southern Queen Elizabeth.',
      location: 'Ishasha Sector, Queen Elizabeth NP'
    },
    {
      id: 'gal-5',
      title: 'Kibale Forest Canopy Chimpanzee',
      category: 'Wildlife',
      mediaUrl: 'assets/images/kibale-chimpanzee-forest.jpg',
      caption: 'Wild chimpanzee bathed in golden sunbeams inside Kibale rainforest.',
      location: 'Kibale National Park'
    },
    {
      id: 'gal-6',
      title: 'Dawn Canoe on Lake Bunyonyi',
      category: 'Cultural Experiences',
      mediaUrl: 'assets/images/lake-bunyonyi-sunrise.jpg',
      caption: 'Traditional dugout canoe gliding through silver mist on Lake Bunyonyi.',
      location: 'Lake Bunyonyi, Kabale'
    },
    {
      id: 'gal-7',
      title: 'Kidepo Valley 4x4 Expedition',
      category: 'Safari Adventures',
      mediaUrl: 'assets/images/kidepo-valley-savannah.jpg',
      caption: 'Custom pop-up roof safari cruiser overlooking Kidepo’s vast golden plains at sunset.',
      location: 'Kidepo Valley National Park'
    },
    {
      id: 'gal-8',
      title: 'Lantern-Lit Forest Eco-Suite',
      category: 'Accommodation',
      mediaUrl: 'assets/images/luxury-safari-lodge.jpg',
      caption: 'Handcrafted timber deck overlooking misty Ugandan hills at dusk.',
      location: 'Bwindi Highlands'
    },
    {
      id: 'gal-9',
      title: 'Kazinga Channel Golden Hour Cruise',
      category: 'Safari Adventures',
      mediaUrl: 'assets/images/kazinga-channel-boat-cruise.jpg',
      caption: 'Afternoon safari boat launch passing hippo pods and African fish eagles.',
      location: 'Kazinga Channel'
    },
    {
      id: 'gal-10',
      title: 'Rwenzori Alpine Lobelia Valley',
      category: 'Landscapes',
      mediaUrl: 'assets/images/rwenzori-highlands-trek.jpg',
      caption: 'Trekkers ascending beneath dramatic sunlit clouds in the Mountains of the Moon.',
      location: 'Rwenzori Mountains'
    }
  ],

  blogPosts: [
    {
      id: 'blog-1',
      slug: 'ultimate-guide-to-gorilla-trekking-in-uganda',
      title: 'The Ultimate Guide to Gorilla Trekking in Uganda',
      category: 'Gorilla Trekking',
      excerpt:
        'Everything international and local travellers need to know about Bwindi sectors, permits, fitness preparation, packing, and ethical viewing etiquette.',
      content:
        'Walking through the emerald undergrowth of Bwindi Impenetrable National Park to meet a wild mountain gorilla family is one of wildlife travel’s most profound hours.\n\nChoosing Your Bwindi Sector:\nBwindi is divided into four trekking hubs, Buhoma in the north, Ruhija in the east, and Rushaga and Nkuringo in the south. Selecting accommodation inside the exact sector of your permit ensures a calm, short morning transfer to the ranger briefing.\n\nPermits & Planning Ahead:\nUganda Wildlife Authority limits each habituated gorilla family to eight visitors per day. Booking four to six months ahead is strongly advised for the peak dry windows of June–September and December–February.\n\nWhat to Bring on the Trail:\nSturdy waterproof hiking boots, gaiters or long socks, lightweight rain shell, gardening gloves for gripping trailing vines, and at least two litres of drinking water. Hiring a local porter at the trailhead both supports village livelihoods and eases steep slopes.',
      featuredImage: 'assets/images/bwindi-mountain-gorilla.jpg',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 6
    },
    {
      id: 'blog-2',
      slug: 'best-national-parks-to-visit-in-uganda',
      title: 'Best National Parks to Visit in Uganda',
      category: 'Destinations',
      excerpt:
        'From misty rainforests and thundering Nile gorges to remote Kidepo plains, compare Uganda’s signature national parks.',
      content:
        'Few countries pack as much ecological drama into a compact footprint as Uganda. Whether you have four days or two weeks, combining contrasting habitats creates a richer safari.\n\n1. Bwindi Impenetrable National Park: Unmatched for mountain gorilla trekking and Albertine Rift birding.\n2. Murchison Falls National Park: Dramatic Nile waterfalls, boat launches, and northern savannah big game.\n3. Queen Elizabeth National Park: Kazinga Channel hippos, volcanic crater lakes, and Ishasha’s tree-climbing lions.\n4. Kibale National Park: East Africa’s richest primate forest for chimpanzee tracking.\n5. Kidepo Valley National Park: Remote, cinematic wilderness in northeastern Karamoja.',
      featuredImage: 'assets/images/murchison-falls-nile.jpg',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 5
    },
    {
      id: 'blog-3',
      slug: 'what-to-pack-for-an-african-safari',
      title: 'What to Pack for an African Safari in Uganda',
      category: 'Travel Preparation',
      excerpt:
        'Practical packing tips balancing cool misty rainforest mornings in Bwindi with warm golden savannah drives.',
      content:
        'Because a classic Ugandan safari travels from equatorial savannahs up to cool montane rainforests above 2,000 metres, smart layering makes every day comfortable.\n\nSavannah Essentials:\nChoose breathable neutral khakis, olive, and stone tones for game drives, paired with a wide-brimmed hat, polarized sunglasses, binoculars, and dust-protective camera pouches.\n\nRainforest Trekking Gear:\nAdd waterproof hiking boots already broken in at home, wool socks, a packable rain jacket, long-sleeved moisture-wicking shirts, and a warm fleece for crisp Bwindi and Lake Bunyonyi evenings.',
      featuredImage: 'assets/images/kidepo-valley-savannah.jpg',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 4
    },
    {
      id: 'blog-4',
      slug: 'best-time-to-visit-uganda',
      title: 'Best Time to Visit Uganda for Wildlife & Gorillas',
      category: 'Planning & Seasons',
      excerpt:
        'Understand Uganda’s two dry seasons, emerald green months, migratory birding windows, and year-round gorilla trekking.',
      content:
        'Situated astride the Equator, Uganda is a year-round destination with temperate highland climates and welcoming sunshine.\n\nDry Seasons (June–August & December–February):\nForest trails in Bwindi and Kibale are firmer underfoot, and savannah wildlife gathers predictably around rivers and waterholes, making these the most popular months for gorilla trekking and photography.\n\nEmerald Green Seasons (March–May & September–November):\nLush landscapes, dramatic skies, migratory bird species, and quieter parks create rewarding journeys for unhurried travellers and birders.',
      featuredImage: 'assets/images/uganda-savannah-elephants.jpg',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 4
    },
    {
      id: 'blog-5',
      slug: 'chimpanzee-tracking-in-kibale-forest',
      title: 'Chimpanzee Tracking in Kibale Forest: What to Expect',
      category: 'Primate Safaris',
      excerpt:
        'Go inside East Africa’s primate capital: how tracking works, morning vs afternoon sessions, and pairing with Bigodi Wetland.',
      content:
        'Before you even glimpse a silhouette in the high fig canopy, you hear Kibale’s chimpanzees: pant-hoots echoing through sunlit mist.\n\nStandard Tracking vs Habituation:\nStandard morning or afternoon tracking offers one magical hour once a troop is located. For deeper photography or behavioural study, the full-day Chimpanzee Habituation Experience follows researchers from nest to nest.\n\nDon’t Miss Bigodi Wetland:\nJust outside the park gate, Bigodi Wetland Sanctuary protects papyrus swamps where local guides spot red-tailed monkeys, black-and-white colobus, and dazzling Great Blue Turacos.',
      featuredImage: 'assets/images/kibale-chimpanzee-forest.jpg',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 5
    },
    {
      id: 'blog-6',
      slug: 'exploring-murchison-falls-national-park',
      title: 'Exploring Murchison Falls National Park & the River Nile',
      category: 'Destinations',
      excerpt:
        'Discover why combining northern-bank game drives, Nile boat launches, and Ziwa rhino walks makes Murchison unforgettable.',
      content:
        'Watching the entire volume of the Victoria Nile compress through a rocky seven-metre cleft and plunge forty-three metres into Devil’s Cauldron is unforgettable.\n\nBeyond the Falls:\nCross to the northern savannah sector for dawn drives beneath borassus palms, spot elephants, giraffes, lions, leopards, and Uganda kob, then relax aboard an afternoon river boat watching hippos and Nile crocodiles line the banks.',
      featuredImage: 'assets/images/kazinga-channel-boat-cruise.jpg',
      authorName: 'Trek Uganda Editorial Desk',
      readTimeMinutes: 5
    }
  ],

  whyChoose: [
    {
      icon: 'compass',
      title: 'Personalised Safari Experiences',
      description:
        'Every itinerary is shaped around your pace, interests, and preferred Ugandan parks rather than rigid group schedules.'
    },
    {
      icon: 'binoculars',
      title: 'Knowledgeable Local Guides',
      description:
        'Travel alongside experienced Ugandan driver-guides who bring wildlife behaviour, bird calls, and local heritage to life.'
    },
    {
      icon: 'car',
      title: 'Comfortable Safari Transport',
      description:
        'Purpose-built 4x4 safari Land Cruisers with pop-up viewing roofs, window seating, and reliable suspension for park roads.'
    },
    {
      icon: 'home',
      title: 'Carefully Selected Accommodation',
      description:
        'From intimate forest eco-lodges near Bwindi trailheads to scenic savannah camps overlooking the Nile and Kazinga Channel.'
    },
    {
      icon: 'heart',
      title: 'Authentic Ugandan Experiences',
      description:
        'Thoughtful community encounters that honour local traditions and direct fair tourism support into rural host communities.'
    },
    {
      icon: 'shield',
      title: 'Responsible Tourism',
      description:
        'Strict adherence to Uganda Wildlife Authority trekking distances, conservation guidelines, and low-footprint park practices.'
    },
    {
      icon: 'calendar',
      title: 'Flexible Travel Arrangements',
      description:
        'Adaptable dates, road or scheduled fly-in transfers, and responsive support for international and Ugandan travellers.'
    }
  ],

  galleryCategories: [
    'All',
    'Wildlife',
    'Gorilla Trekking',
    'Landscapes',
    'Safari Adventures',
    'Cultural Experiences',
    'Accommodation'
  ],

  bookingOptions: {
    tiers: [
      'Luxury / Premier Safari Lodges',
      'Boutique Mid-Range Lodges',
      'Comfortable Eco-Camps / Bandas'
    ],
    addons: [
      { label: 'Airport VIP Meet & Greet', usd: 65 },
      { label: 'Domestic Fly-In Charter / Scheduled Flight', usd: 480 },
      { label: 'Private Photographer / Birding Guide', usd: 180 },
      { label: 'Extra Night in Entebbe', usd: 160 },
      { label: 'Gorilla Habituation Permit Upgrade', usd: 700 }
    ]
  }
};
