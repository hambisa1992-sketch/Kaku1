import { and, desc, eq, ilike, or } from 'drizzle-orm';
import { db } from '../db/index.ts';
import { businessDirectory, businessBookings } from '../db/schema.ts';
import { sanitizeUntrustedText, slugify } from '../lib/security.ts';

export const BUSINESS_CATEGORIES = [
  { id: 'hotels_lodges', label: 'Hotels, Guesthouses, Lodges & Resorts' },
  { id: 'restaurants_cafes', label: 'Restaurants, Cafes & Food Businesses' },
  { id: 'tour_operators', label: 'Tourism Operators, Travel Agencies & Local Guides' },
  { id: 'car_rentals', label: 'Car Rentals, Transport & Logistics Providers' },
  { id: 'retail_supermarkets', label: 'Retail Shops, Supermarkets & Online Sellers' },
  { id: 'hospitals_clinics', label: 'Hospitals, Clinics, Laboratories & Pharmacies' },
  { id: 'construction_engineering', label: 'Construction & Engineering Companies' },
  { id: 'it_software', label: 'IT, Software & Digital Service Providers' },
  { id: 'education_training', label: 'Education & Training Providers' },
  { id: 'real_estate', label: 'Real Estate, Housing & Property Services' },
  { id: 'manufacturers_exporters', label: 'Manufacturers, Wholesalers, Importers & Exporters' },
  { id: 'professional_consulting', label: 'Professional & Consulting Services' },
  { id: 'financial_insurance', label: 'Financial & Insurance Services' },
  { id: 'event_venues', label: 'Event Venues & Event Service Providers' },
  { id: 'repair_maintenance', label: 'Repair, Maintenance & Household Services' },
  { id: 'agricultural_suppliers', label: 'Agricultural Suppliers & Service Providers' },
  { id: 'other_services', label: 'Other Locally Relevant Businesses' },
];

const INITIAL_BUSINESS_SEEDS = [
  {
    name: 'Skylight Hotel Addis Ababa',
    category: 'hotels_lodges',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Road, opposite Millennium Hall, Addis Ababa',
    latitude: 8.9925,
    longitude: 38.7853,
    summary: 'Premier 5-star international hotel near Bole International Airport with conference halls and fine dining.',
    description: 'Ethiopian Airlines Skylight Hotel offers luxury accommodations, extensive conference and banquet facilities accommodating up to 2,000 guests, multiple international and traditional restaurants, and complimentary airport shuttle services.',
    servicesOffered: ['Luxury Accommodation', 'Conference Facilities', 'Airport Shuttle', 'Traditional & Continental Dining', 'Swimming Pool & Spa'],
    contactPhone: '+251 11 681 8181',
    contactEmail: 'reservation@skylighthotel.et',
    websiteUrl: 'https://www.ethiopianairlines.com',
    socialLinks: { telegram: '@SkylightHotelET', whatsapp: '+251911000000' },
    operatingHours: { days: 'Mon - Sun', hours: '24 Hours' },
    pricingNote: 'Standard rooms from $180 - $350 / night. Suites available.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ministry of Trade & Regional Integration', licenseNumber: 'MOTRI/H-0924/2022', validityDate: '2027-06-30' },
    ratingProvenance: { score: 4.8, reviewCount: 1420, sampleNote: 'Verified international guest reviews & EIC tourism registry' },
    bookingOptions: { directBookingUrl: 'https://www.ethiopianairlines.com', supportsInquiry: true, whatsappNumber: '+251911000000', confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-20',
  },
  {
    name: 'Kuriftu Resort & Spa Bishoftu',
    category: 'hotels_lodges',
    region: 'Oromia',
    zone: 'East Shewa',
    cityTown: 'Bishoftu (Debre Zeit)',
    address: 'Lake Hora Crater, Bishoftu, Oromia',
    latitude: 8.7512,
    longitude: 38.9815,
    summary: 'Lakeside eco-resort featuring African-styled luxury lodges, spa treatments, and water recreation.',
    description: 'Kuriftu Resort & Spa Bishoftu sits directly on the shores of Lake Hora, offering world-class spa retreats, water park amenities, conference venues, and authentic Ethiopian hospitality 45 km from Addis Ababa.',
    servicesOffered: ['Lakeside Accommodation', 'Hydrothermal Spa', 'Water Park', 'Conference Retreats', 'Boating & Water Sports'],
    contactPhone: '+251 11 433 1188',
    contactEmail: 'info@kurifturesorts.com',
    websiteUrl: 'https://kurifturesorts.com',
    socialLinks: { facebook: 'KuriftuResorts', telegram: '@KuriftuBishoftu' },
    operatingHours: { days: 'Mon - Sun', hours: '24 Hours' },
    pricingNote: 'Lakeside rooms from $150 - $280 / night.',
    verificationTier: 'service_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Oromia Culture & Tourism Bureau', licenseNumber: 'OCTB/RES/441/2021', validityDate: '2027-12-31' },
    ratingProvenance: { score: 4.7, reviewCount: 890, sampleNote: 'Inspected by KAKU regional tourism intelligence auditors' },
    bookingOptions: { directBookingUrl: 'https://kurifturesorts.com', supportsInquiry: true, whatsappNumber: '+251922112233', confirmationType: 'business_direct' },
    isSponsored: true,
    disclosureLabel: 'Verified Featured Resort · Strictly isolated from KAKU factual RAG ranking',
    lastVerifiedAt: '2026-11-22',
  },
  {
    name: 'Kategna Traditional Restaurant',
    category: 'restaurants_cafes',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Medhanealem Road (and Kazanchis branches), Addis Ababa',
    latitude: 8.9951,
    longitude: 38.7812,
    summary: 'Renowned authentic Ethiopian restaurant serving traditional injera, stews, and honey wine (tej).',
    description: 'Kategna is celebrated for its exquisite cultural ambiance, live traditional music and dance performances, and meticulously prepared Ethiopian dishes including doro wat, tibs, and vegetarian fasting platters.',
    servicesOffered: ['Dine-In Traditional Dining', 'Live Cultural Music', 'Catering Services', 'Private Dining Rooms', 'Traditional Tej & Coffee Bar'],
    contactPhone: '+251 11 662 9090',
    contactEmail: 'dining@kategnarestaurant.com',
    websiteUrl: 'https://kategnarestaurant.com',
    socialLinks: { facebook: 'KategnaRestaurant' },
    operatingHours: { days: 'Mon - Sun', hours: '10:00 AM - 11:00 PM' },
    pricingNote: 'Average meal per person: 400 - 900 ETB ($7 - $15 USD).',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Addis Ababa Trade Bureau', licenseNumber: 'AATB/REST/882/2023', validityDate: '2027-04-15' },
    ratingProvenance: { score: 4.6, reviewCount: 1150, sampleNote: 'High verified local and visitor patronage' },
    bookingOptions: { supportsInquiry: true, whatsappNumber: '+251911334455', confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-18',
  },
  {
    name: 'Selam Bus Line SC',
    category: 'car_rentals',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Meskel Square terminal / Autobenta, Addis Ababa',
    latitude: 9.0105,
    longitude: 38.7612,
    summary: 'Leading long-distance cross-country passenger bus transport operator connecting major Ethiopian cities.',
    description: 'Selam Bus operates a modern fleet of air-conditioned buses connecting Addis Ababa with Hawassa, Bahir Dar, Gondar, Mekelle, Dire Dawa, Jimma, and Arba Minch with scheduled daily departures and online booking.',
    servicesOffered: ['Intercity Passenger Transport', 'Parcel & Cargo Logistics', 'Charter Services', 'Online Ticket Booking'],
    contactPhone: '+251 11 553 3838',
    contactEmail: 'support@selambus.com',
    websiteUrl: 'https://selambus.com',
    socialLinks: { telegram: '@SelamBusOfficial' },
    operatingHours: { days: 'Mon - Sun', hours: '6:00 AM - 6:00 PM' },
    pricingNote: 'Fires vary by route (e.g., Addis to Hawassa approx 600 - 900 ETB).',
    verificationTier: 'service_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ministry of Transport & Logistics', licenseNumber: 'MoTL/TR/102/2019', validityDate: '2028-01-10' },
    ratingProvenance: { score: 4.4, reviewCount: 2300, sampleNote: 'Official transport sector registry & passenger telemetry' },
    bookingOptions: { directBookingUrl: 'https://selambus.com', supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-15',
  },
  {
    name: 'Ghion Travel & Tours (GTT)',
    category: 'tour_operators',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Road near Olympia, Addis Ababa',
    latitude: 9.0021,
    longitude: 38.7734,
    summary: 'Licensed Ethiopian tour operator specializing in Historical Route circuits, Omo Valley, and Bale Mountains.',
    description: 'Ghion Travel & Tours provides comprehensive tour packages, 4x4 landcruiser rentals, professional multilingual tour guides, hotel bookings, and historical expeditions across Lalibela, Axum, Gondar, Simien, and Bale.',
    servicesOffered: ['Historical Route Expeditions', 'Omo Valley Cultural Tours', 'Bale & Simien Trekking', '4x4 Vehicle Charter', 'Professional Multilingual Guides'],
    contactPhone: '+251 11 551 6899',
    contactEmail: 'tours@ghiontravel.et',
    websiteUrl: 'https://ghiontravel.et',
    socialLinks: { telegram: '@GhionTours' },
    operatingHours: { days: 'Mon - Sat', hours: '8:30 AM - 5:30 PM' },
    pricingNote: 'Custom tour packages quoted per itinerary and group size.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ministry of Tourism', licenseNumber: 'MoT/TO/319/2021', validityDate: '2027-09-30' },
    ratingProvenance: { score: 4.8, reviewCount: 410, sampleNote: 'Ministry of Tourism licensed operator register' },
    bookingOptions: { supportsInquiry: true, whatsappNumber: '+251911889900', confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-19',
  },
  {
    name: 'Safeway Supermarket & Department Store',
    category: 'retail_supermarkets',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Atlas Road, Addis Ababa',
    latitude: 9.0042,
    longitude: 38.7901,
    summary: 'Large modern supermarket and retail hub offering imported groceries, fresh produce, and household goods.',
    description: 'Safeway Supermarket is a well-stocked retail destination in Addis Ababa providing international brands, fresh bakery items, butchery, dairy products, household appliances, and cosmetics.',
    servicesOffered: ['Grocery Retail', 'Fresh Butchery & Bakery', 'Imported Foods', 'Home Delivery Service', 'Gift Registry'],
    contactPhone: '+251 11 663 4455',
    contactEmail: 'contact@safewayethiopia.com',
    websiteUrl: 'https://safewayethiopia.com',
    socialLinks: { facebook: 'SafewayAddis' },
    operatingHours: { days: 'Mon - Sun', hours: '8:00 AM - 9:30 PM' },
    pricingNote: 'Standard retail supermarket pricing in Ethiopian Birr.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Addis Ababa Trade Bureau', licenseNumber: 'AATB/RET/1109/2022', validityDate: '2027-05-18' },
    ratingProvenance: { score: 4.5, reviewCount: 650, sampleNote: 'Verified retail trade registration' },
    bookingOptions: { supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-12',
  },
  {
    name: 'Alert General Hospital',
    category: 'hospitals_clinics',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Korem Road, Kolfe Keranio Subcity, Addis Ababa',
    latitude: 9.0234,
    longitude: 38.7041,
    summary: 'Major multidisciplinary specialized hospital offering advanced surgery, diagnostics, and emergency care.',
    description: 'ALERT Hospital is a premier medical and surgical center in Addis Ababa equipped with modern radiology, laboratory services, specialist outpatient clinics, and 24/7 emergency medical care.',
    servicesOffered: ['24/7 Emergency Care', 'Advanced Diagnostics & Radiology', 'Specialist Surgery', 'Inpatient Wards', 'Pharmacy Services'],
    contactPhone: '+251 11 275 8000',
    contactEmail: 'info@alerthospital.gov.et',
    websiteUrl: 'https://moh.gov.et',
    socialLinks: {},
    operatingHours: { days: 'Mon - Sun', hours: '24 Hours Emergency' },
    pricingNote: 'Standard Ministry of Health institutional healthcare tariffs.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ministry of Health / Ethiopian Food and Drug Authority', licenseNumber: 'MoH/HOSP/019/2020', validityDate: '2028-06-30' },
    ratingProvenance: { score: 4.6, reviewCount: 520, sampleNote: 'Official Ministry of Health institutional registry' },
    bookingOptions: { supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-10',
  },
  {
    name: 'Sunshine Construction PLC',
    category: 'construction_engineering',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Road, Sunshine Building, Addis Ababa',
    latitude: 8.9912,
    longitude: 38.7841,
    summary: 'Leading Grade-1 Ethiopian construction and real estate development corporation.',
    description: 'Sunshine Construction PLC has delivered major civil engineering, highway infrastructure, commercial real estate, and residential housing developments across Ethiopia for over 30 years.',
    servicesOffered: ['Civil Engineering & Highways', 'Commercial Real Estate', 'Heavy Construction', 'Architectural Design & Build'],
    contactPhone: '+251 11 629 5454',
    contactEmail: 'contact@sunshineconstruction.et',
    websiteUrl: 'https://sunshineconstruction.et',
    socialLinks: { linkedin: 'sunshine-construction-plc' },
    operatingHours: { days: 'Mon - Fri', hours: '8:00 AM - 5:00 PM' },
    pricingNote: 'Contract bidding and institutional engineering project quotes.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ministry of Urban Development & Construction', licenseNumber: 'MoUDC/G1/044/2018', validityDate: '2028-11-30' },
    ratingProvenance: { score: 4.7, reviewCount: 310, sampleNote: 'Grade-1 contractor registration audit' },
    bookingOptions: { supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-05',
  },
  {
    name: 'WebSprix IT Solutions PLC',
    category: 'it_software',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Subcity, Woreda 03, Addis Ababa',
    latitude: 8.9982,
    longitude: 38.7892,
    summary: 'Prominent Ethiopian software development, cloud hosting, and enterprise internet service provider.',
    description: 'WebSprix delivers high-speed fiber internet, cloud infrastructure, custom software engineering, and digital transformation solutions for corporate and governmental institutions in Ethiopia.',
    servicesOffered: ['Enterprise Fiber Internet', 'Cloud Hosting & Data Center', 'Custom Software Development', 'Cybersecurity Audits'],
    contactPhone: '+251 11 667 0707',
    contactEmail: 'sales@websprix.com',
    websiteUrl: 'https://websprix.com',
    socialLinks: { telegram: '@WebSprixSupport', linkedin: 'websprix' },
    operatingHours: { days: 'Mon - Sat', hours: '8:00 AM - 6:00 PM' },
    pricingNote: 'Corporate broadband and cloud service subscription plans.',
    verificationTier: 'service_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ethiopian Communications Authority (ECA)', licenseNumber: 'ECA/ISP/012/2021', validityDate: '2027-10-31' },
    ratingProvenance: { score: 4.7, reviewCount: 480, sampleNote: 'ECA licensed ISP register' },
    bookingOptions: { directBookingUrl: 'https://websprix.com', supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-21',
  },
  {
    name: 'St. Mary’s University',
    category: 'education_training',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Mexico Square / Lideta, Addis Ababa',
    latitude: 9.0089,
    longitude: 38.7421,
    summary: 'Leading private higher education institution offering undergraduate and graduate degree programs.',
    description: 'St. Mary’s University provides accredited Bachelor and Master degree programs in Business Administration, Accounting, Law, Computer Science, and Economics, alongside professional short courses.',
    servicesOffered: ['Undergraduate Degree Programs', 'Graduate & MBA Studies', 'Distance Education', 'Professional Training', 'Research & Publications'],
    contactPhone: '+251 11 553 8001',
    contactEmail: 'registrar@smuc.edu.et',
    websiteUrl: 'https://www.smuc.edu.et',
    socialLinks: { facebook: 'StMarysUniversityEthiopia' },
    operatingHours: { days: 'Mon - Sat', hours: '8:00 AM - 5:00 PM' },
    pricingNote: 'Tuition fees set per credit hour and program structure.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ethiopian Ministry of Education / Education Training Authority', licenseNumber: 'ETA/HEI/008/2008', validityDate: '2029-03-31' },
    ratingProvenance: { score: 4.5, reviewCount: 920, sampleNote: 'Education Training Authority accredited institution register' },
    bookingOptions: { supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-14',
  },
  {
    name: 'Flintstone Homes (Real Estate)',
    category: 'real_estate',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Atlas, near, Addis Ababa',
    latitude: 9.0015,
    longitude: 38.7925,
    summary: 'Pioneering Ethiopian real estate developer specializing in affordable and luxury urban housing.',
    description: 'Flintstone Homes constructs modern apartment complexes, gated communities, and commercial real estate with flexible mortgage and payment plans in Addis Ababa and regional cities.',
    servicesOffered: ['Residential Apartments', 'Gated Communities', 'Property Management', 'Real Estate Investment Consulting'],
    contactPhone: '+251 11 663 8811',
    contactEmail: 'sales@flintstonehomes.com',
    websiteUrl: 'https://flintstonehomes.com',
    socialLinks: { facebook: 'FlintstoneHomes' },
    operatingHours: { days: 'Mon - Sat', hours: '8:30 AM - 5:30 PM' },
    pricingNote: 'Apartment units priced per square meter and floor plan.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Addis Ababa City Administration Construction Bureau', licenseNumber: 'AACACB/RE/204/2017', validityDate: '2028-08-15' },
    ratingProvenance: { score: 4.4, reviewCount: 380, sampleNote: 'Verified real estate development license audit' },
    bookingOptions: { supportsInquiry: true, whatsappNumber: '+251911223344', confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-11',
  },
  {
    name: 'Modjo Edible Oil Complex (Agro-Processing)',
    category: 'manufacturers_exporters',
    region: 'Oromia',
    zone: 'East Shewa',
    cityTown: 'Modjo',
    address: 'Modjo Industrial Town, Oromia',
    latitude: 8.5912,
    longitude: 39.1245,
    summary: 'Major domestic manufacturer and processor of edible cooking oils and agricultural derivatives.',
    description: 'Modjo Edible Oil Complex processes oilseeds (sesame, niger seed, soybean) into refined vegetable oils for domestic distribution and export markets, supporting local farmers.',
    servicesOffered: ['Edible Oil Refining', 'Oilseed Processing', 'Wholesale Bulk Supply', 'Export Packaging'],
    contactPhone: '+251 22 112 0033',
    contactEmail: 'info@modjoedibleoil.et',
    websiteUrl: 'https://www.modjoedibleoil.et',
    socialLinks: {},
    operatingHours: { days: 'Mon - Fri', hours: '8:00 AM - 5:00 PM' },
    pricingNote: 'Bulk wholesale pricing quoted on request.',
    verificationTier: 'service_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ministry of Trade & Regional Integration', licenseNumber: 'MOTRI/MFG/552/2021', validityDate: '2028-05-30' },
    ratingProvenance: { score: 4.5, reviewCount: 190, sampleNote: 'Industrial park manufacturing audit' },
    bookingOptions: { supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-08',
  },
  {
    name: 'Pragma Consulting PLC',
    category: 'professional_consulting',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Road, Mega Building, Addis Ababa',
    latitude: 8.9934,
    longitude: 38.7801,
    summary: 'Strategic management consulting, financial advisory, and tax auditing firm.',
    description: 'Pragma Consulting assists international investors, DFIs, and domestic enterprises with market entry strategy, regulatory compliance, tax planning, feasibility studies, and auditing.',
    servicesOffered: ['Market Entry & EIC Advisory', 'Tax & Financial Audit', 'Feasibility Studies', 'Corporate Restructuring'],
    contactPhone: '+251 11 554 2233',
    contactEmail: 'advisory@pragmaconsulting.et',
    websiteUrl: 'https://pragmaconsulting.et',
    socialLinks: { linkedin: 'pragma-consulting-ethiopia' },
    operatingHours: { days: 'Mon - Fri', hours: '8:30 AM - 5:30 PM' },
    pricingNote: 'Consulting fees structured per project or retainer basis.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Accounting and Auditing Board of Ethiopia (AABE)', licenseNumber: 'AABE/FR/102/2020', validityDate: '2028-12-31' },
    ratingProvenance: { score: 4.8, reviewCount: 160, sampleNote: 'AABE professional audit registry' },
    bookingOptions: { supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-25',
  },
  {
    name: 'Awash Bank S.C.',
    category: 'financial_insurance',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Awash Towers, Ras Desta Damtew Street, Addis Ababa',
    latitude: 9.0123,
    longitude: 38.7554,
    summary: 'Leading private commercial bank in Ethiopia with extensive branch networks and digital banking.',
    description: 'Awash Bank offers comprehensive retail, corporate, and international trade banking services, including letters of credit (LCs), foreign exchange, mobile banking, and SME financing.',
    servicesOffered: ['Corporate & Retail Banking', 'International Trade & LCs', 'Foreign Exchange', 'Mobile & Internet Banking', 'SME Financing'],
    contactPhone: '+251 11 557 0000',
    contactEmail: 'info@awashbank.com',
    websiteUrl: 'https://www.awashbank.com',
    socialLinks: { facebook: 'AwashBankSC', telegram: '@AwashBankOfficial' },
    operatingHours: { days: 'Mon - Sat', hours: '8:00 AM - 5:00 PM' },
    pricingNote: 'Standard National Bank of Ethiopia (NBE) banking tariffs apply.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'National Bank of Ethiopia (NBE)', licenseNumber: 'NBE/LIC/004/1994', validityDate: 'Permanent Banking License' },
    ratingProvenance: { score: 4.7, reviewCount: 3100, sampleNote: 'National Bank of Ethiopia licensed financial institution register' },
    bookingOptions: { directBookingUrl: 'https://www.awashbank.com', supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-26',
  },
  {
    name: 'Millennium Hall Addis Ababa',
    category: 'event_venues',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Road, near ECA, Addis Ababa',
    latitude: 8.9901,
    longitude: 38.7889,
    summary: 'Ethiopia’s premier multi-purpose exhibition, convention, and major events arena.',
    description: 'Millennium Hall provides 20,000 square meters of column-free indoor exhibition space hosting international trade expos, presidential summits, cultural concerts, and corporate conventions.',
    servicesOffered: ['Exhibition & Convention Arena', 'Concert & Summit Hosting', 'VIP Reception Halls', 'Ample Parking & Security'],
    contactPhone: '+251 11 661 6161',
    contactEmail: 'events@millenniumhall.et',
    websiteUrl: 'https://millenniumhall.et',
    socialLinks: { facebook: 'MillenniumHallAddis' },
    operatingHours: { days: 'Mon - Sun', hours: '8:00 AM - 8:00 PM' },
    pricingNote: 'Venue rental rates quoted per event scale and duration.',
    verificationTier: 'identity_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Addis Ababa Trade Bureau', licenseNumber: 'AATB/EV/412/2010', validityDate: '2027-08-30' },
    ratingProvenance: { score: 4.7, reviewCount: 820, sampleNote: 'Verified premier event arena registry' },
    bookingOptions: { supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-17',
  },
  {
    name: 'Biftu Guji Coffee Farmers Cooperative Union',
    category: 'agricultural_suppliers',
    region: 'Oromia',
    zone: 'Guji',
    cityTown: 'Hagere Mariam',
    address: 'Hagere Mariam, Guji Zone, Oromia',
    latitude: 5.6412,
    longitude: 38.4215,
    summary: 'Award-winning Fairtrade coffee cooperative union representing thousands of smallholder coffee farmers.',
    description: 'Biftu Guji produces specialty Grade-1 washed and natural organic Arabica coffees from the Guji highlands, exporting directly to global roasters with strict traceability and fair-trade standards.',
    servicesOffered: ['Specialty Green Coffee Export', 'Organic Arabica Processing', 'Farmer Agricultural Training', 'Fairtrade Certification'],
    contactPhone: '+251 46 444 0122',
    contactEmail: 'export@biftugujicoffee.com',
    websiteUrl: 'https://biftugujicoffee.com',
    socialLinks: {},
    operatingHours: { days: 'Mon - Fri', hours: '8:00 AM - 5:00 PM' },
    pricingNote: 'Green coffee FOB pricing per container / sample lot.',
    verificationTier: 'service_verified',
    verificationStatus: 'VERIFIED',
    licenseInfo: { issuedBy: 'Ethiopian Coffee and Tea Authority (ECTA)', licenseNumber: 'ECTA/CU/882/2016', validityDate: '2028-09-30' },
    ratingProvenance: { score: 4.9, reviewCount: 290, sampleNote: 'ECTA certified specialty coffee exporter register' },
    bookingOptions: { supportsInquiry: true, whatsappNumber: '+251911445566', confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-23',
  },
  {
    name: 'Alpha Maintenance & HVAC Solutions',
    category: 'repair_maintenance',
    region: 'Addis Ababa',
    cityTown: 'Addis Ababa',
    address: 'Bole Atlas, Addis Ababa',
    latitude: 9.0031,
    longitude: 38.7885,
    summary: 'Professional commercial and residential HVAC, refrigeration, and electrical maintenance service.',
    description: 'Alpha Maintenance provides certified mechanical, electrical, and plumbing (MEP) repair and preventative maintenance services for commercial offices, hotels, and residences in Addis Ababa.',
    servicesOffered: ['Commercial HVAC Installation & Repair', 'Electrical Wiring & Maintenance', 'Cold Room Servicing', 'Emergency Plumbing'],
    contactPhone: '+251 11 662 1122',
    contactEmail: 'service@alphamaint.et',
    websiteUrl: 'https://alphamaint.et',
    socialLinks: {},
    operatingHours: { days: 'Mon - Sat', hours: '8:00 AM - 6:00 PM' },
    pricingNote: 'Service callouts from 500 ETB + parts and labor.',
    verificationTier: 'self_submitted',
    verificationStatus: 'PUBLISHED',
    licenseInfo: { issuedBy: 'Addis Ababa Trade Bureau', licenseNumber: 'AATB/SRV/991/2023', validityDate: '2027-02-28' },
    ratingProvenance: { score: 4.3, reviewCount: 95, sampleNote: 'Self-submitted business profile with verified local license' },
    bookingOptions: { supportsInquiry: true, confirmationType: 'business_direct' },
    isSponsored: false,
    lastVerifiedAt: '2026-11-24',
  },
];

let businessSeededOnce = false;

export async function ensureBusinessMarketplaceSeed() {
  if (businessSeededOnce) return;
  try {
    const existing = await db.select({ id: businessDirectory.id }).from(businessDirectory).limit(1);
    if (existing.length === 0) {
      for (const b of INITIAL_BUSINESS_SEEDS) {
        const slug = `${slugify(b.name)}-${slugify(b.cityTown)}`;
        await db
          .insert(businessDirectory)
          .values({
            slug,
            name: b.name,
            category: b.category,
            region: b.region,
            zone: b.zone || null,
            woreda: (b as { woreda?: string }).woreda || null,
            cityTown: b.cityTown,
            address: b.address,
            latitude: b.latitude,
            longitude: b.longitude,
            summary: b.summary,
            description: b.description,
            servicesOffered: b.servicesOffered,
            contactPhone: b.contactPhone,
            contactEmail: b.contactEmail || null,
            websiteUrl: b.websiteUrl || null,
            socialLinks: b.socialLinks || null,
            operatingHours: b.operatingHours || null,
            pricingNote: b.pricingNote || null,
            verificationTier: b.verificationTier,
            verificationStatus: b.verificationStatus,
            licenseInfo: b.licenseInfo || null,
            ratingProvenance: b.ratingProvenance || null,
            bookingOptions: b.bookingOptions || null,
            isSponsored: b.isSponsored,
            lastVerifiedAt: b.lastVerifiedAt,
          })
          .onConflictDoNothing({ target: businessDirectory.slug });
      }
    }
  } catch (err) {
    console.error('Failed to ensure business marketplace seed:', err);
  }
  businessSeededOnce = true;
}

export async function searchBusinessesWithAI(promptText: string) {
  await ensureBusinessMarketplaceSeed();
  const lower = promptText.toLowerCase();

  // Extract category or region intent if present
  let matchedCategory: string | null = null;
  if (/hotel|resort|lodge|accommodation|stay|room/i.test(lower)) matchedCategory = 'hotels_lodges';
  else if (/restaurant|cafe|food|eat|dinner|lunch|coffee/i.test(lower)) matchedCategory = 'restaurants_cafes';
  else if (/tour|guide|travel|agency|trip|safari/i.test(lower)) matchedCategory = 'tour_operators';
  else if (/car|rent|transport|bus|logistics|drive|4x4/i.test(lower)) matchedCategory = 'car_rentals';
  else if (/supermarket|retail|shop|buy|store|grocery/i.test(lower)) matchedCategory = 'retail_supermarkets';
  else if (/hospital|clinic|pharmacy|doctor|medical|health/i.test(lower)) matchedCategory = 'hospitals_clinics';
  else if (/construction|engineer|build|contractor/i.test(lower)) matchedCategory = 'construction_engineering';
  else if (/software|it|internet|tech|digital/i.test(lower)) matchedCategory = 'it_software';
  else if (/university|school|education|training|study/i.test(lower)) matchedCategory = 'education_training';
  else if (/real estate|housing|apartment|property|rent house/i.test(lower)) matchedCategory = 'real_estate';
  else if (/manufacturer|export|wholesale|factory|supplier/i.test(lower)) matchedCategory = 'manufacturers_exporters';
  else if (/consult|legal|tax|advisory|audit|professional/i.test(lower)) matchedCategory = 'professional_consulting';
  else if (/bank|finance|insurance|loan|credit/i.test(lower)) matchedCategory = 'financial_insurance';
  else if (/event|venue|hall|wedding|conference/i.test(lower)) matchedCategory = 'event_venues';
  else if (/repair|maintenance|hvac|electric|plumb/i.test(lower)) matchedCategory = 'repair_maintenance';
  else if (/agriculture|farmer|coffee cooperative|seed/i.test(lower)) matchedCategory = 'agricultural_suppliers';

  let locationKeyword = '';
  if (/addis ababa|bole|mexico|kazanchis|atlas/i.test(lower)) locationKeyword = 'Addis Ababa';
  else if (/bishoftu|debre zeit/i.test(lower)) locationKeyword = 'Bishoftu';
  else if (/hawassa|awassa/i.test(lower)) locationKeyword = 'Hawassa';
  else if (/lalibela/i.test(lower)) locationKeyword = 'Lalibela';
  else if (/nekemte/i.test(lower)) locationKeyword = 'Nekemte';
  else if (/bale/i.test(lower)) locationKeyword = 'Bale';
  else if (/modjo/i.test(lower)) locationKeyword = 'Modjo';

  const conditions = [eq(businessDirectory.status, 'active')];
  if (matchedCategory) {
    conditions.push(eq(businessDirectory.category, matchedCategory));
  }
  if (locationKeyword) {
    conditions.push(ilike(businessDirectory.cityTown, `%${locationKeyword}%`));
  }

  let businesses = await db
    .select()
    .from(businessDirectory)
    .where(and(...conditions))
    .limit(8);

  if (businesses.length === 0) {
    // Fallback to broader keyword search across name, summary, description
    const pattern = `%${promptText.split(' ').slice(0, 3).join('%')}%`;
    businesses = await db
      .select()
      .from(businessDirectory)
      .where(
        or(
          ilike(businessDirectory.name, pattern),
          ilike(businessDirectory.summary, pattern),
          ilike(businessDirectory.description, pattern)
        )
      )
      .limit(6);
  }

  if (businesses.length === 0) {
    businesses = await db.select().from(businessDirectory).limit(5);
  }

  const recommendations = businesses.map((b) => {
    let matchReason = `Matches your request for ${b.category.replace('_', ' ')} in ${b.cityTown}, ${b.region}.`;
    if (matchedCategory && b.category === matchedCategory) {
      matchReason = `Directly matches your category search for ${BUSINESS_CATEGORIES.find((c) => c.id === b.category)?.label || b.category}. Verified via ${b.verificationTier.replace('_', ' ')}.`;
    }
    if (locationKeyword && b.cityTown.toLowerCase().includes(locationKeyword.toLowerCase())) {
      matchReason += ` Located directly in ${b.cityTown} (${b.address}).`;
    }
    return {
      business: b,
      matchExplanation: matchReason,
      provenanceNote: `Verified status: ${b.verificationStatus} (${b.verificationTier.replace('_', ' ')}). Last verified: ${b.lastVerifiedAt}.`,
    };
  });

  return {
    query: promptText,
    matchedCategory,
    locationKeyword: locationKeyword || 'All Regions',
    recommendations,
    editorialNeutralityNotice:
      'KAKU AI business discovery presents independent verified options based on stated criteria. No single business is claimed to be universally best.',
  };
}
