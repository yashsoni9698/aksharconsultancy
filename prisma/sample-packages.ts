/**
 * Temporary packages so the site can be reviewed with real layouts.
 * Prices, inclusions and itineraries are examples, not Akshar Consultancy offers.
 * Each is marked isSample, which shows a "Sample" label until it is edited.
 */
const photo = (id: string) => `https://images.unsplash.com/photo-${id}`;

type Sample = {
  name: string;
  destination: string;
  country: string;
  price: number;
  featured?: boolean;
  short: string;
  overview: string;
  highlights: string[];
  photos: [id: string, alt: string][];
  days: [title: string, description: string, photo: number][];
};

const inclusions = [
  "Hotel stay on twin sharing",
  "Daily breakfast",
  "Airport and sightseeing transfers",
  "Entry tickets named in the itinerary",
  "Support by phone and WhatsApp during the trip",
];
const exclusions = [
  "International flights",
  "Visa fees and travel insurance",
  "Lunches and dinners unless mentioned",
  "Personal expenses and tips",
];
const importantInfo =
  "Prices are per person and depend on travel dates, hotel category and availability.\nYour passport should be valid for at least six months from the date of return.\nHotel check-in is usually from 2 pm and check-out is before 11 am.\nWe confirm the final itinerary, price and cancellation terms in writing before you book.";

const samples: Sample[] = [
  {
    name: "Swiss Alps and Lakes",
    destination: "Lucerne and Interlaken",
    country: "Switzerland",
    price: 184900,
    featured: true,
    short: "Lakeside towns, valley waterfalls and a day among the high peaks.",
    overview:
      "A relaxed route through central Switzerland by train and boat. You stay in two bases, Lucerne and Interlaken, so there is little packing and plenty of time outdoors. The days mix one planned outing with free hours for a lakeside walk or a slow lunch.",
    highlights: [
      "Boat ride on Lake Lucerne",
      "Lauterbrunnen valley and its waterfalls",
      "A full day at a high Alpine viewpoint",
      "Scenic train journeys between towns",
      "Free time in Interlaken",
    ],
    photos: [
      ["1530122037265-a5f1f91d3b99", "Wooden houses and a waterfall in the Lauterbrunnen valley"],
      ["1517079810336-d39e72287591", "House beside a lake below the mountains"],
      ["1507039102241-5ec61d624406", "Village houses and a road below the Alps"],
      ["1586752488885-6ce47fdfd874", "Snow-covered mountain under a blue sky"],
      ["1521292270410-a8c4d716d518", "Forested mountain slopes in daylight"],
    ],
    days: [
      ["Arrive in Zurich, travel to Lucerne", "Meet your transfer at the airport and ride to Lucerne. The evening is free for a first walk along the lake and the old town bridges.", 1],
      ["Lake Lucerne by boat", "A morning cruise past lakeside villages, then an afternoon at your own pace in the old town.", 4],
      ["Scenic train to Interlaken", "Travel by panoramic route between the lakes and settle into Interlaken, your base for the next nights.", 2],
      ["A day in the high Alps", "Go up by mountain railway to a snow viewpoint. Bring a warm layer, sunglasses and sunscreen, even in summer.", 3],
      ["Lauterbrunnen valley", "Walk the valley floor between cliffs and waterfalls, with time for a cafe lunch in the village.", 0],
      ["Return to Zurich and fly home", "Breakfast, then a train back to Zurich airport for your flight.", 1],
    ],
  },
  {
    name: "Dubai City and Desert",
    destination: "Dubai",
    country: "United Arab Emirates",
    price: 64900,
    featured: true,
    short: "Skyline views, old Dubai by the creek and an evening in the dunes.",
    overview:
      "Five days that balance the famous towers with the older city around the creek. One evening is kept for the desert, and one full day is yours for shopping, a theme park or the beach.",
    highlights: [
      "Observation deck visit at the Burj Khalifa",
      "Old Dubai, the creek and the souks",
      "Desert safari with dinner",
      "Dubai Marina in the evening",
      "One free day",
    ],
    photos: [
      ["1512453979798-5ea266f8880c", "Burj Khalifa above a highway interchange at dusk"],
      ["1518684079-3c830dcef090", "Burj Al Arab in Dubai"],
      ["1628859017536-c2f1d69f3c84", "The Dubai Frame with the skyline behind it"],
      ["1580674684081-7617fbf3d745", "High-rise buildings beside the water"],
      ["1634007626524-f47fa37810a7", "Burj Khalifa and lit roads at night"],
    ],
    days: [
      ["Arrive in Dubai", "Airport pick-up and hotel check-in. In the evening, walk the waterfront at Dubai Marina.", 3],
      ["Modern Dubai", "See the Dubai Frame and the coast, then go up the Burj Khalifa in the late afternoon.", 0],
      ["Old Dubai and the desert", "Cross the creek and explore the souks in the morning. After lunch, head to the dunes for a safari and dinner.", 2],
      ["A free day", "Shop, visit a theme park or stay by the beach. We can book tickets for you in advance.", 1],
      ["Fly home", "Breakfast and a transfer to the airport.", 4],
    ],
  },
  {
    name: "Singapore Family Break",
    destination: "Singapore",
    country: "Singapore",
    price: 72900,
    featured: true,
    short: "Gardens, Sentosa and the bay, planned at a pace that suits children.",
    overview:
      "An easy first trip abroad for families. Distances are short, transport is simple and each day has one main outing with time to rest. Evenings are for the light shows and food around Marina Bay.",
    highlights: [
      "Gardens by the Bay and the Supertrees",
      "A full day on Sentosa",
      "Marina Bay in the evening",
      "City tour with a local guide",
      "Hotel close to an MRT station",
    ],
    photos: [
      ["1525625293386-3f8f99389edd", "Marina Bay Sands and the ArtScience Museum from above"],
      ["1508964942454-1a56651d54ac", "Walkway between the Supertrees at Gardens by the Bay"],
      ["1542114740389-9b46fb1e5be7", "Singapore skyline across the water at dusk"],
      ["1496939376851-89342e90adcd", "Marina Bay in Singapore"],
      ["1600664356348-10686526af4f", "Merlion statue near the city buildings"],
    ],
    days: [
      ["Arrive in Singapore", "Transfer to your hotel. In the evening, watch the light show at Marina Bay.", 2],
      ["City tour and the Merlion", "A half-day guided tour of the main districts, with a free afternoon.", 4],
      ["A day on Sentosa", "Beaches, the cable car and a choice of attractions for all ages.", 3],
      ["Gardens by the Bay", "Visit the cooled conservatories, then see the Supertrees light up after sunset.", 1],
      ["Fly home", "Last-minute shopping before your airport transfer.", 0],
    ],
  },
  {
    name: "Thailand: Bangkok and Phuket",
    destination: "Bangkok and Phuket",
    country: "Thailand",
    price: 54900,
    short: "Golden temples in the capital, then island days on the Andaman coast.",
    overview:
      "Start with two nights in Bangkok for temples, markets and street food. Then fly south to Phuket for slower days, a boat trip to the islands and time on the beach.",
    highlights: [
      "Temple tour in Bangkok",
      "Boat trip to the Phi Phi Islands",
      "Beach stay in Phuket",
      "Local food and night markets",
    ],
    photos: [
      ["1528181304800-259b08848526", "Golden temple buildings under a blue sky"],
      ["1552465011-b4e21bf6e79a", "Five long-tail boats moored at the beach"],
      ["1506665531195-3566af2b4dfa", "Boats in the bay at Phi Phi Island"],
      ["1519451241324-20b4ea2c4220", "White boat between limestone cliffs"],
      ["1563492065599-3520f775eeed", "Thai temple rooftops in daylight"],
    ],
    days: [
      ["Arrive in Bangkok", "Transfer to your hotel and visit a night market for dinner.", 4],
      ["Temples of Bangkok", "A guided morning at the main temples. Shoulders and knees should be covered.", 0],
      ["Fly to Phuket", "A short domestic flight, then the rest of the day by the sea.", 1],
      ["Phi Phi Islands by boat", "A full day of bays, viewpoints and swimming stops, with lunch on board.", 2],
      ["Free day in Phuket", "Stay on the beach, book a spa visit or explore the old town.", 3],
      ["Fly home", "Breakfast and an airport transfer.", 1],
    ],
  },
  {
    name: "Bali Temples and Beaches",
    destination: "Ubud and Seminyak",
    country: "Indonesia",
    price: 59900,
    featured: true,
    short: "Rice terraces and lake temples, then sunsets by the sea.",
    overview:
      "Split between the green centre of the island and its west coast. Ubud is for temples, terraces and craft villages. Seminyak is for the beach, cafes and long evenings.",
    highlights: [
      "Ulun Danu temple on Lake Bratan",
      "Tegalalang rice terraces",
      "Day trip to Nusa Penida",
      "Sunset at a sea temple",
      "Private car with a driver",
    ],
    photos: [
      ["1537996194471-e657df975ab4", "Ulun Danu temple reflected in the lake"],
      ["1555400038-63f5ba517a47", "Rice terraces and palm trees in Tegalalang"],
      ["1577717903315-1691ae25ab3f", "Turquoise water below the cliffs of Nusa Penida"],
      ["1539367628448-4bc5c9d171c8", "Cliff and shore from the air"],
      ["1604999333679-b86d54738315", "Temple beside the lake under a cloudy sky"],
    ],
    days: [
      ["Arrive in Bali", "Meet your driver and travel to Ubud, with a quiet evening at the hotel.", 1],
      ["Ubud and the rice terraces", "Walk the terraces early, then visit craft villages and the town market.", 1],
      ["Lake temples of the north", "Drive into the hills to Ulun Danu on Lake Bratan. It is cooler here, so carry a light jacket.", 0],
      ["Nusa Penida by boat", "A full day of cliff viewpoints and beaches. The sea can be rough, and the trip depends on the weather.", 2],
      ["Move to Seminyak", "Travel to the coast, with sunset at a sea temple on the way.", 4],
      ["Fly home", "A last beach walk before your airport transfer.", 3],
    ],
  },
  {
    name: "Classic Europe",
    destination: "Paris, Rothenburg and Venice",
    country: "Europe",
    price: 214900,
    short: "Paris, a medieval German town and the canals of Venice in one route.",
    overview:
      "A first look at Europe across three countries. Travel is mainly by train, with two or more nights at most stops. Most Indian passport holders need a Schengen visa for this route, and our team can guide you through the application.",
    highlights: [
      "Seine cruise in Paris",
      "Eiffel Tower visit",
      "Old town walk in Rothenburg",
      "Grand Canal and Rialto Bridge in Venice",
      "Train travel between countries",
    ],
    photos: [
      ["1502602898657-3e91760cbb34", "Eiffel Tower and the Seine at sunset"],
      ["1467269204594-9661b134dd2b", "Half-timbered houses and a tower in Germany"],
      ["1523906834658-6e24ef2386f9", "Rialto Bridge over the Grand Canal in Venice"],
      ["1503917988258-f87a78e3c995", "Paris rooftops and the Seine with the Eiffel Tower beyond"],
      ["1507039102241-5ec61d624406", "Village houses and a road below the Alps"],
    ],
    days: [
      ["Arrive in Paris", "Transfer to your hotel and take an evening cruise on the Seine.", 0],
      ["Paris at your pace", "Visit the Eiffel Tower in the morning, then explore the museums or the Left Bank.", 3],
      ["Train to Germany", "Cross into Germany and spend the evening in a walled old town.", 1],
      ["Rothenburg old town", "Walk the ramparts, half-timbered lanes and small museums.", 1],
      ["Through the Alps to Venice", "A long but scenic travel day, arriving in Venice by evening.", 4],
      ["Venice by foot and boat", "See the Rialto Bridge and the Grand Canal, with a free afternoon.", 2],
      ["Fly home", "Water transfer to the airport.", 2],
    ],
  },
  {
    name: "Maldives Island Stay",
    destination: "Noonu Atoll",
    country: "Maldives",
    price: 139900,
    featured: true,
    short: "Four nights over a clear lagoon, with nothing you have to do.",
    overview:
      "One island, one resort and no moving around. The plan is kept light on purpose: a reef trip, a sunset cruise and long free hours by the water. It suits couples and anyone who needs a proper rest.",
    highlights: [
      "Overwater or beach villa stay",
      "Snorkelling trip to a nearby reef",
      "Sunset cruise",
      "Seaplane or speedboat transfer",
    ],
    photos: [
      ["1514282401047-d79a71a590e8", "Overwater villas along a winding walkway"],
      ["1573843981267-be1999ff37cd", "Resort island and lagoon from the air"],
      ["1512100356356-de1b84283e18", "Seaplane beside a palm-lined beach"],
      ["1586495985096-787fb4a54ac0", "Wooden dock over blue sea"],
      ["1590523277543-a94d2e4eb00b", "Wooden villa standing over the water"],
    ],
    days: [
      ["Arrive and transfer to the island", "Meet the resort team at Male airport and travel on by seaplane or speedboat.", 2],
      ["Reef and lagoon", "A guided snorkelling trip in the morning and a free afternoon.", 1],
      ["Your own day", "Rest, visit the spa or take a kayak out over the lagoon.", 4],
      ["Sunset cruise", "A slow boat ride in the late afternoon, then dinner by the beach.", 3],
      ["Fly home", "Transfer back to Male for your flight.", 0],
    ],
  },
  {
    name: "Australia: Sydney and the Red Centre",
    destination: "Sydney and Uluru",
    country: "Australia",
    price: 229900,
    short: "Harbour ferries and coastal walks, then sunrise at Uluru.",
    overview:
      "Two very different sides of the country. Sydney gives you the harbour, beaches and food. A short flight inland brings you to Uluru, where the light changes by the minute at dawn and dusk.",
    highlights: [
      "Sydney Harbour by ferry",
      "Opera House and The Rocks",
      "Coastal walk at Bondi",
      "Sunrise and sunset at Uluru",
    ],
    photos: [
      ["1506973035872-a4ec16b8e8d9", "Sydney Opera House, ferries and the city skyline"],
      ["1624138784614-87fd1b6528f8", "Sydney Opera House beside the water"],
      ["1529108190281-9a4f620bc2d8", "Uluru under a blue sky with thin clouds"],
      ["1523482580672-f109ba8cb9be", "Sydney Opera House and harbour"],
      ["1759479592479-62b10454e706", "Uluru at sunset over the desert"],
    ],
    days: [
      ["Arrive in Sydney", "Transfer to your hotel and take an easy first walk around the harbour.", 0],
      ["Harbour and Opera House", "Tour the Opera House, then cross the harbour by ferry.", 1],
      ["Bondi and the coast", "Walk the cliff path in the morning and spend the afternoon at the beach.", 3],
      ["Fly to Uluru", "A flight inland, arriving in time for sunset at the rock.", 4],
      ["Sunrise at Uluru", "An early start for sunrise, then a guided walk around the base.", 2],
      ["Fly home via Sydney", "Connect through Sydney for your international flight.", 0],
    ],
  },
];

export const samplePackages = samples.map((s, order) => ({
  data: {
    name: s.name,
    destination: s.destination,
    country: s.country,
    days: s.days.length,
    nights: s.days.length - 1,
    priceFrom: s.price,
    shortDescription: s.short,
    overview: s.overview,
    importantInfo,
    coverImageUrl: photo(s.photos[0][0]),
    highlights: s.highlights,
    inclusions,
    exclusions,
    isFeatured: s.featured ?? false,
    isSample: true,
    order,
  },
  images: s.photos.map(([id, alt], i) => ({ url: photo(id), alt, order: i })),
  itinerary: s.days.map(([title, description, i], n) => ({
    dayNumber: n + 1,
    title,
    description,
    imageUrl: photo(s.photos[i][0]),
  })),
}));

export const sampleStories = [
  ["1581553673739-c4906b5d0de8", "An open passport with visa stamps"],
  ["1553697388-94e804e2f0f6", "A traveller holding passports"],
  ["1454496406107-dc34337da8d6", "A passport resting on paper"],
  ["1655722725332-9925c96dd627", "Passport pages filled with ink stamps"],
  ["1537996194471-e657df975ab4", "A lake temple in Bali"],
  ["1506973035872-a4ec16b8e8d9", "Sydney harbour"],
  ["1502602898657-3e91760cbb34", "Paris at sunset"],
  ["1525625293386-3f8f99389edd", "Marina Bay, Singapore"],
].map(([id, description], order) => ({
  title: "Sample image",
  description,
  imageUrl: photo(id),
  isSample: true,
  order,
}));
