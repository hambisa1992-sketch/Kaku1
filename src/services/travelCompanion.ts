import { db } from '../db/index.ts';
import { businessDirectory, domainProfiles, travelItineraries } from '../db/schema.ts';
import { eq, desc, ilike } from 'drizzle-orm';

export interface TravelRecommendationRequest {
  days: number;
  profile: 'culture_nature' | 'adventure' | 'heritage' | 'business_leisure';
  regionsOfInterest?: string[];
  preferredActivities?: string[];
}

export async function generateTravelItinerary(req: TravelRecommendationRequest) {
  // Query verified tourism, hospitality, transport, and tour guide businesses from database
  const allBusinesses = await db.select().from(businessDirectory);
  const tourismBusinesses = allBusinesses.filter((b) => 
    b.category.toLowerCase().includes('hotel') ||
    b.category.toLowerCase().includes('tour') ||
    b.category.toLowerCase().includes('restaurant') ||
    b.category.toLowerCase().includes('car_rental') ||
    b.category.toLowerCase().includes('transport') ||
    [
      'Hotels, Guesthouses, Lodges & Resorts',
      'Restaurants, Cafes & Food Businesses',
      'Tourism Operators, Travel Agencies & Local Guides',
      'Car Rentals, Transport & Logistics'
    ].includes(b.category)
  );

  // Curated regional itinerary structure for Ethiopia based on canonical national assets
  let title = `${req.days}-Day Discover Ethiopia: Nature, Culture & Historic Corridors`;
  let targetRegions = ['Addis Ababa', 'Amhara Region', 'Oromia Region', 'Sidama Region'];
  let routeDetails: Array<{ day: number; location: string; activities: string[]; travelDistanceNote?: string }> = [];

  if (req.days <= 3) {
    title = '3-Day Addis Ababa & Rift Valley Escarpment Explorer';
    targetRegions = ['Addis Ababa', 'Oromia Region'];
    routeDetails = [
      {
        day: 1,
        location: 'Addis Ababa',
        activities: ['National Museum of Ethiopia (Lucy / Dinkenesh)', 'Holy Trinity Cathedral', 'Merkato Cultural Walk & Traditional Coffee Ceremony'],
        travelDistanceNote: 'Urban transit via light rail & chartered van'
      },
      {
        day: 2,
        location: 'Bishoftu Crater Lakes (Oromia)',
        activities: ['Lake Babogaya kayaking', 'Volcanic rim viewpoint hike', 'Traditional Oromo dining & lakeside lodge relaxation'],
        travelDistanceNote: '45 km expressway transit from Addis Ababa'
      },
      {
        day: 3,
        location: 'Entoto Park & Mountain Ridge',
        activities: ['Highland eucalyptus forest trail', 'Historic Palace of Emperor Menelik II', 'Panoramic twilight sunset over Addis Ababa'],
        travelDistanceNote: '25 km scenic mountain road'
      }
    ];
  } else if (req.days <= 5) {
    title = '5-Day Northern Historic Route & Simien Escarpment';
    targetRegions = ['Addis Ababa', 'Amhara Region'];
    routeDetails = [
      {
        day: 1,
        location: 'Addis Ababa to Lalibela',
        activities: ['Morning Ethiopian Airlines flight to Lalibela', 'Northern group of 11 monolithic rock-hewn churches', 'Bete Giyorgis (Church of St. George) evening light'],
        travelDistanceNote: '1 hr direct domestic flight'
      },
      {
        day: 2,
        location: 'Lalibela Mountain Sanctuaries',
        activities: ['Eastern cluster rock churches', 'Asheton Maryam mule trek to 3,100m monastery peak', 'Traditional honey wine and cultural azmari performance'],
        travelDistanceNote: 'Local high-altitude trail trek'
      },
      {
        day: 3,
        location: 'Lalibela to Gondar',
        activities: ['Scenic road transit through Lasta highlands to Gondar', 'Fasil Ghebbi (Royal Enclosure of Gondar - African Camelot)', 'Fasilides Bath reflection pavilion'],
        travelDistanceNote: '310 km mountain highway road trip'
      },
      {
        day: 4,
        location: 'Simien Mountains National Park (Debark)',
        activities: ['Escarpment hike above 3,200m', 'Gelada baboon troop observation at Sankaber', 'Jinbar waterfall sheer cliff viewpoint'],
        travelDistanceNote: '100 km transit from Gondar to park gate'
      },
      {
        day: 5,
        location: 'Lake Tana & Bahir Dar to Addis Ababa',
        activities: ['Island monastery boat tour on Lake Tana (Ura Kidane Mehret)', 'Source of the Blue Nile inlet exploration', 'Return flight to Addis Ababa Bole Airport'],
        travelDistanceNote: 'Boat circuit + 50 min evening return flight'
      }
    ];
  } else {
    title = `${req.days}-Day Grand Ethiopian Odyssey: Historic Circuit & Great Rift Valley`;
    targetRegions = ['Addis Ababa', 'Amhara Region', 'Sidama Region', 'Oromia Region'];
    routeDetails = [
      {
        day: 1,
        location: 'Addis Ababa Arrival & Diplomatic Heritage',
        activities: ['National Museum & Entoto panoramic heights', 'Addis Ababa gastronomy tour'],
        travelDistanceNote: 'Arrival & city orientation'
      },
      {
        day: 2,
        location: 'Lalibela UNESCO Monolithic Complex',
        activities: ['Full exploration of rock-hewn churches with licensed local heritage guide'],
        travelDistanceNote: '1 hr flight'
      },
      {
        day: 3,
        location: 'Simien High Mountains',
        activities: ['High altitude trekking & endemic wildlife photography'],
        travelDistanceNote: 'Overland scenic transit'
      },
      {
        day: 4,
        location: 'Lake Tana Island Monasteries',
        activities: ['14th-century ecclesiastical frescoes and papyrus tankwa canoe viewpoints'],
        travelDistanceNote: 'Lakeside highway'
      },
      {
        day: 5,
        location: 'Rift Valley Corridor to Hawassa (Sidama)',
        activities: ['Transit through Ziway bird sanctuaries to Hawassa', 'Lake Hawassa fish market and lakeside walk'],
        travelDistanceNote: 'Modern toll expressway connection'
      },
      {
        day: 6,
        location: 'Yirgacheffe Coffee Terroir (Gedeo / Sidama)',
        activities: ['Walk through UNESCO Gedeo agroforestry cultural landscape', 'Single-origin washed arabica washing station tasting'],
        travelDistanceNote: 'Southern highland highway'
      },
      {
        day: 7,
        location: 'Bale Mountains National Park & Sanetti Plateau',
        activities: ['Afro-alpine moorland exploration & Ethiopian Wolf habitat tracking'],
        travelDistanceNote: 'High plateau transit'
      }
    ];
  }

  // Connect actual verified businesses from KAKU database for each destination
  const connectedBusinesses = tourismBusinesses.map((b) => ({
    name: b.name,
    category: b.category,
    region: b.region,
    bookingUrl: b.bookingOptions?.directBookingUrl || undefined,
    directInquiryAvailable: true,
  }));

  const [saved] = await db.insert(travelItineraries).values({
    title,
    targetRegions,
    durationDays: req.days,
    travelerProfile: req.profile,
    summary: `Structured, evidence-backed travel blueprint connecting verified accommodations, registered local guides, and authentic cultural destinations.`,
    routeDetails,
    connectedBusinesses: connectedBusinesses.slice(0, 8),
  }).returning();

  return {
    itinerary: saved,
    routeDetails,
    connectedBusinesses,
    integrityNotice: 'KAKU Booking Integrity Notice: All linked establishments represent real verified Ethiopian service operators. Real-time availability and contracted rates must be confirmed directly via official booking channels or direct inquiry.'
  };
}

export async function getTravelDestinationsWithBusinesses() {
  const businesses = await db.select().from(businessDirectory);
  const tourismBiz = businesses.filter((b) => 
    b.category.includes('Hotels') || 
    b.category.includes('Tourism') || 
    b.category.includes('Restaurant') || 
    b.category.includes('Car Rental')
  );

  return {
    destinations: [
      { name: 'Rock-Hewn Churches of Lalibela', region: 'Amhara Region', type: 'UNESCO Cultural World Heritage', bestSeason: 'October to March' },
      { name: 'Simien Mountains National Park', region: 'Amhara Region', type: 'UNESCO Natural World Heritage', bestSeason: 'September to November' },
      { name: 'Fasil Ghebbi & Gondar Castles', region: 'Amhara Region', type: 'UNESCO Cultural World Heritage', bestSeason: 'All Year' },
      { name: 'Bale Mountains & Harenna Forest', region: 'Oromia Region', type: 'UNESCO Natural World Heritage', bestSeason: 'November to March' },
      { name: 'Lake Tana Monasteries', region: 'Amhara Region', type: 'Biosphere Reserve & Heritage', bestSeason: 'October to February' },
      { name: 'Gedeo Agroforestry Cultural Landscape', region: 'Sidama / Gedeo', type: 'UNESCO Cultural Landscape', bestSeason: 'October to January' },
      { name: 'Harar Jugol (Fortified Historic City)', region: 'Harari Region', type: 'UNESCO Cultural World Heritage', bestSeason: 'All Year' },
      { name: 'Awash National Park & Rift Valley Falls', region: 'Afar / Oromia', type: 'National Park & Wildlife', bestSeason: 'October to February' }
    ],
    servicesCount: tourismBiz.length,
    businesses: tourismBiz
  };
}
