import { auth } from "./firebase-config.js";
import { redirectToLogin } from "./auth-redirect.js";

(function () {
  "use strict";
  const trips = {
    lakshadweep: createTrip({
      name: "Lakshadweep Escape",
      location: "Lakshadweep, India",
      duration: "4 Days / 3 Nights",
      shortDuration: "4D / 3N",
      rating: "4.8",
      startPrice: "Rs. 18,999",
      image: "Places/Lakshadweep/Lakshadweep-1.jpg",
      images: [
        "Places/Lakshadweep/Lakshadweep-1.jpg",
        "Places/Lakshadweep/Lakshadweep-2.jpg",
        "Places/Lakshadweep/Lakshadweep-3.jpg",
        "Places/Lakshadweep/Lakshadweep-4.jpg",
        "Places/Lakshadweep/Lakshadweep-5.jpg",
      ],
      overview:
        "A calm island escape with lagoon views, coral beaches, water activities, and slow evenings by the sea. Perfect for travelers who want tropical beauty without a crowded itinerary.",
      basePrice: 18999,
      packages: [
        {
          name: "Lagoon Lite",
          price: "Rs. 18,999",
          duration: "4 Days / 3 Nights",
          features: ["Beachside guesthouse stay", "Daily breakfast", "Shared island transfers", "Lagoon walk and beach time"],
        },
        {
          name: "Coral Comfort",
          price: "Rs. 25,999",
          duration: "4 Days / 3 Nights",
          popular: true,
          features: ["Premium beach resort", "Breakfast and dinner", "Snorkeling assistance", "Glass-bottom boat ride"],
        },
        {
          name: "Island Luxe",
          price: "Rs. 36,999",
          duration: "4 Days / 3 Nights",
          features: ["Sea-view resort room", "All meals included", "Private transfers", "Kayaking, snorkeling, and sunset cruise"],
        },
      ],
      included: [
        "Beach stay accommodation",
        "Daily breakfast",
        "Island transfer support",
        "Lagoon sightseeing",
        "Snorkeling assistance",
        "Glass-bottom boat coordination",
        "Kayaking activity support",
        "Sunset beach visit",
        "Local travel coordinator",
        "24/7 travel support",
      ],
      itinerary: [
        {
          title: "Day 1 - Arrival and Lagoon Evening",
          text: "Arrive in Lakshadweep, check in near the beach, and spend the evening walking along the lagoon with a relaxed sunset view.",
        },
        {
          title: "Day 2 - Snorkeling and Coral Views",
          text: "Enjoy snorkeling assistance, a glass-bottom boat experience, and easy beach time around clear coral waters.",
        },
        {
          title: "Day 3 - Kayaking and Island Leisure",
          text: "Start with kayaking support, continue with local island sightseeing, and close the day with a quiet seaside dinner.",
        },
        {
          title: "Day 4 - Beach Morning and Departure",
          text: "Have breakfast, enjoy a final beach morning, complete checkout, and depart with transfer assistance.",
        },
      ],
      reviews: [
        {
          name: "Meera Iyer",
          rating: "4.9",
          text: "The lagoon views were unreal, and the snorkeling plan was simple, calm, and beautifully managed.",
        },
        {
          name: "Aditya Nair",
          rating: "4.8",
          text: "Loved the pace of the trip. It gave us enough island time without making the schedule feel packed.",
        },
        {
          name: "Sana Qureshi",
          rating: "5.0",
          text: "The beach stay and sunset cruise made this feel like a proper tropical escape.",
        },
      ],
    }),
    manali: createTrip({
      name: "Manali Mountain Retreat",
      location: "Himachal Pradesh, India",
      duration: "5 Days / 4 Nights",
      shortDuration: "5D / 4N",
      rating: "4.7",
      startPrice: "Rs. 14,999",
      image: "Places/Manali/Manali-1.jpg",
      images: [
        "Places/Manali/Manali-1.jpg",
        "Places/Manali/Manali-2.jpg",
        "Places/Manali/Manali-3.jpg",
        "Places/Manali/Manali-4.jpg",
        "Places/Manali/Manali-5.jpg",
      ],
      overview:
        "A refreshing Himalayan getaway with pine forests, snow views, local cafes, and adventure stops. Ideal for couples, friends, and families who love mountain air.",
      basePrice: 14999,
      packages: [
        {
          name: "Pine Trail",
          price: "Rs. 14,999",
          duration: "5 Days / 4 Nights",
          features: ["Cozy hotel stay", "Daily breakfast", "Shared Volvo transfers", "Mall Road and Hadimba visit"],
        },
        {
          name: "Snowline Escape",
          price: "Rs. 21,999",
          duration: "5 Days / 4 Nights",
          popular: true,
          features: ["Mountain-view hotel", "Breakfast and dinner", "Solang Valley excursion", "Cafe trail and local sightseeing"],
        },
        {
          name: "Himalayan Luxe",
          price: "Rs. 32,999",
          duration: "5 Days / 4 Nights",
          features: ["Boutique resort stay", "All meals included", "Private cab transfers", "Solang, Atal Tunnel, and premium activities"],
        },
      ],
      included: [
        "Hotel or resort stay",
        "Daily breakfast",
        "Volvo or cab transfer assistance",
        "Hadimba Temple visit",
        "Mall Road exploration",
        "Solang Valley sightseeing",
        "Cafe and market trail",
        "Atal Tunnel assistance",
        "Adventure activity coordination",
        "24/7 travel support",
      ],
      itinerary: [
        {
          title: "Day 1 - Arrival and Mall Road",
          text: "Arrive in Manali, check in, rest after the journey, and spend the evening exploring Mall Road and nearby cafes.",
        },
        {
          title: "Day 2 - Hadimba, Old Manali, and Cafes",
          text: "Visit Hadimba Temple, Van Vihar, Old Manali lanes, and spend the evening at relaxed mountain cafes.",
        },
        {
          title: "Day 3 - Solang Valley Adventure",
          text: "Head to Solang Valley for snow views and optional adventure activities such as ropeway, ATV rides, or paragliding assistance.",
        },
        {
          title: "Day 4 - Atal Tunnel and Scenic Drive",
          text: "Take a scenic drive toward Atal Tunnel and nearby viewpoints, then return for shopping and leisure time.",
        },
        {
          title: "Day 5 - Departure",
          text: "Have breakfast, complete checkout, and depart with transfer support after a refreshing mountain break.",
        },
      ],
      reviews: [
        {
          name: "Ritika Sood",
          rating: "4.8",
          text: "The hotel view was lovely, and Solang Valley was planned at the right time to avoid most of the rush.",
        },
        {
          name: "Devansh Kapoor",
          rating: "4.7",
          text: "Good mix of cafes, temples, and snow points. It felt relaxed but never boring.",
        },
        {
          name: "Tanya Mehta",
          rating: "4.9",
          text: "The private cab upgrade made the trip super comfortable for my family.",
        },
      ],
    }),
    goa: createTrip({
      name: "Goa Beach Break",
      location: "Goa, India",
      duration: "4 Days / 3 Nights",
      shortDuration: "4D / 3N",
      rating: "4.6",
      startPrice: "Rs. 12,999",
      image: "Places/Goa/Goa-1.jpeg",
      images: [
        "Places/Goa/Goa-1.jpeg",
        "Places/Goa/Goa-2.jpg",
        "Places/Goa/Goa-3.jpg",
        "Places/Goa/Goa-4.jpeg",
        "Places/Goa/Goa-5.jpg",
      ],
      overview:
        "A bright coastal holiday with beach time, heritage lanes, local food, sunset cruises, and relaxed nightlife. Built for travelers who want an easy, energetic escape.",
      basePrice: 12999,
      packages: [
        {
          name: "Beach Basic",
          price: "Rs. 12,999",
          duration: "4 Days / 3 Nights",
          features: ["Comfort hotel stay", "Daily breakfast", "Shared airport transfers", "North Goa beach tour"],
        },
        {
          name: "Coastal Classic",
          price: "Rs. 19,999",
          duration: "4 Days / 3 Nights",
          popular: true,
          features: ["Boutique beach hotel", "Breakfast and one dinner", "North and South Goa sightseeing", "Sunset cruise assistance"],
        },
        {
          name: "Villa Vibe",
          price: "Rs. 30,999",
          duration: "4 Days / 3 Nights",
          features: ["Private villa or premium resort", "All meals included", "Private transfers", "Water sports and nightlife assistance"],
        },
      ],
      included: [
        "Hotel or villa stay",
        "Daily breakfast",
        "Airport transfer support",
        "North Goa beach tour",
        "South Goa heritage visit",
        "Sunset cruise assistance",
        "Water sports coordination",
        "Local market exploration",
        "Nightlife recommendation support",
        "24/7 travel support",
      ],
      itinerary: [
        {
          title: "Day 1 - Arrival and Beach Evening",
          text: "Arrive in Goa, check in, and spend the evening at a nearby beach with sunset time and relaxed dining.",
        },
        {
          title: "Day 2 - North Goa Beaches and Forts",
          text: "Explore Calangute, Baga, Anjuna, and Fort Aguada with time for cafes, markets, and optional water sports.",
        },
        {
          title: "Day 3 - South Goa and Sunset Cruise",
          text: "Visit Old Goa churches, Dona Paula, Miramar, and enjoy sunset cruise assistance in the evening.",
        },
        {
          title: "Day 4 - Leisure and Departure",
          text: "Enjoy a slow breakfast, shop for local finds, complete checkout, and depart with transfer support.",
        },
      ],
      reviews: [
        {
          name: "Priyanka Das",
          rating: "4.7",
          text: "The beach choices were perfect, and the sunset cruise was the highlight of our Goa break.",
        },
        {
          name: "Armaan Gill",
          rating: "4.8",
          text: "Everything was easy from airport pickup to water sports coordination. Great value for a short trip.",
        },
        {
          name: "Leah Fernandes",
          rating: "4.9",
          text: "Loved that the plan balanced party spots with peaceful South Goa sightseeing.",
        },
      ],
    }),
    bali: createTrip({
      name: "Bali Island Journey",
      location: "Bali, Indonesia",
      duration: "6 Days / 5 Nights",
      shortDuration: "6D / 5N",
      rating: "4.9",
      startPrice: "Rs. 42,999",
      image: "Places/Bali/Bali-1.jpg",
      images: [
        "Places/Bali/Bali-1.jpg",
        "Places/Bali/Bali-2.jpg",
        "Places/Bali/Bali-3.jpg",
        "Places/Bali/Bali-4.jpg",
        "Places/Bali/Bali-5.jpg",
      ],
      overview:
        "A tropical international trip with temples, rice terraces, beach clubs, waterfalls, and scenic stays. A balanced mix of culture, comfort, and island adventure.",
      basePrice: 42999,
      packages: [
        {
          name: "Ubud Starter",
          price: "Rs. 42,999",
          duration: "6 Days / 5 Nights",
          features: ["Comfort hotel stay", "Daily breakfast", "Shared transfers", "Ubud temples and rice terrace visit"],
        },
        {
          name: "Island Signature",
          price: "Rs. 55,999",
          duration: "6 Days / 5 Nights",
          popular: true,
          features: ["Private pool villa stay", "Breakfast and selected dinners", "Nusa Penida day trip", "Waterfall and beach club visit"],
        },
        {
          name: "Bali Luxe",
          price: "Rs. 72,999",
          duration: "6 Days / 5 Nights",
          features: ["Luxury villa stay", "All meals included", "Private transfers", "Nusa Penida, spa, temples, and premium beach club"],
        },
      ],
      included: [
        "Hotel or villa accommodation",
        "Daily breakfast",
        "Airport transfer support",
        "Ubud rice terrace visit",
        "Temple sightseeing",
        "Waterfall excursion",
        "Nusa Penida assistance",
        "Beach club reservation support",
        "Balinese spa coordination",
        "24/7 travel support",
      ],
      itinerary: [
        {
          title: "Day 1 - Arrival in Bali",
          text: "Arrive in Bali, complete airport pickup, check in, and enjoy a relaxed evening near your stay.",
        },
        {
          title: "Day 2 - Ubud Temples and Rice Terraces",
          text: "Visit Ubud highlights, rice terraces, local markets, and scenic temple spots with guided transfer support.",
        },
        {
          title: "Day 3 - Waterfalls and Spa Evening",
          text: "Explore Bali's waterfall route, enjoy cafe time, and add a calming Balinese spa session in the evening.",
        },
        {
          title: "Day 4 - Nusa Penida Island Trip",
          text: "Take a full-day Nusa Penida excursion with beach viewpoints, photo stops, and ferry coordination.",
        },
        {
          title: "Day 5 - Beach Club and Sunset",
          text: "Spend the day around coastal Bali, visit a beach club, and enjoy a sunset dinner by the sea.",
        },
        {
          title: "Day 6 - Departure",
          text: "Have breakfast, checkout, and depart with airport transfer assistance.",
        },
      ],
      reviews: [
        {
          name: "Ishaan Khanna",
          rating: "4.9",
          text: "Nusa Penida and the villa stay were exactly what we imagined for Bali.",
        },
        {
          name: "Maya Sen",
          rating: "5.0",
          text: "The itinerary had temples, beaches, and cafes without feeling rushed. Very polished experience.",
        },
        {
          name: "Zoya Mirza",
          rating: "4.8",
          text: "Private transfers made the international trip feel smooth from day one.",
        },
      ],
    }),
    paris: createTrip({
      name: "Paris City Romance",
      location: "Paris, France",
      duration: "5 Days / 4 Nights",
      shortDuration: "5D / 4N",
      rating: "4.8",
      startPrice: "Rs. 79,999",
      image: "Places/Paris/Paris-1.jpg",
      images: [
        "Places/Paris/Paris-1.jpg",
        "Places/Paris/Paris-2.jpg",
        "Places/Paris/Paris-3.jpg",
        "Places/Paris/Paris-4.jpg",
        "Places/Paris/Paris-5.jpg",
      ],
      overview:
        "A polished city escape through Parisian landmarks, museums, river views, cafes, and charming neighborhoods. Designed for art lovers and first-time Europe travelers.",
      basePrice: 79999,
      packages: [
        {
          name: "Paris Essentials",
          price: "Rs. 79,999",
          duration: "5 Days / 4 Nights",
          features: ["Central hotel stay", "Daily breakfast", "Airport transfer assistance", "Eiffel Tower and Seine walk"],
        },
        {
          name: "Museum and River",
          price: "Rs. 94,999",
          duration: "5 Days / 4 Nights",
          popular: true,
          features: ["Boutique hotel stay", "Breakfast included", "Louvre and Montmartre visit", "Seine cruise assistance"],
        },
        {
          name: "Paris Luxe",
          price: "Rs. 1,18,999",
          duration: "5 Days / 4 Nights",
          features: ["Premium city hotel", "Breakfast and fine dining support", "Private transfers", "Versailles, Louvre, and river cruise"],
        },
      ],
      included: [
        "City hotel accommodation",
        "Daily breakfast",
        "Airport transfer assistance",
        "Eiffel Tower visit support",
        "Seine river cruise coordination",
        "Louvre Museum assistance",
        "Montmartre walking route",
        "Versailles day trip support",
        "Cafe and shopping recommendations",
        "24/7 travel support",
      ],
      itinerary: [
        {
          title: "Day 1 - Arrival and Seine Evening",
          text: "Arrive in Paris, check in, and spend the evening around the Seine with Eiffel Tower views.",
        },
        {
          title: "Day 2 - Eiffel Tower and City Icons",
          text: "Visit the Eiffel Tower area, Champs-Elysees, Arc de Triomphe, and classic Paris viewpoints.",
        },
        {
          title: "Day 3 - Louvre and Montmartre",
          text: "Explore Louvre Museum assistance, stroll through Montmartre, and enjoy cafe time in artistic lanes.",
        },
        {
          title: "Day 4 - Versailles and River Cruise",
          text: "Take a Versailles excursion and return for Seine cruise assistance in the evening.",
        },
        {
          title: "Day 5 - Shopping and Departure",
          text: "Enjoy breakfast, shop around local streets, complete checkout, and depart with airport transfer support.",
        },
      ],
      reviews: [
        {
          name: "Kiara Malhotra",
          rating: "4.8",
          text: "The Seine evening and Montmartre walk were beautifully timed. Paris felt effortless.",
        },
        {
          name: "Neil Chatterjee",
          rating: "4.9",
          text: "Great hotel location and a strong itinerary for a first Europe trip.",
        },
        {
          name: "Aisha Thomas",
          rating: "5.0",
          text: "Loved the museum day and the cruise. The support made everything easy.",
        },
      ],
    }),
    maldives: createTrip({
      name: "Maldives Water Villa Escape",
      location: "Maldives",
      duration: "5 Days / 4 Nights",
      shortDuration: "5D / 4N",
      rating: "4.9",
      startPrice: "Rs. 64,999",
      image: "Places/Maldives/Maldives-1.jpg",
      images: [
        "Places/Maldives/Maldives-1.jpg",
        "Places/Maldives/Maldives-2.jpg",
        "Places/Maldives/Maldives-3.jpg",
        "Places/Maldives/Maldives-4.jpg",
        "Places/Maldives/Maldives-5.jpg",
      ],
      overview:
        "A dreamy island stay with turquoise lagoons, resort comfort, snorkeling, and uninterrupted ocean views. Best for honeymoons, celebrations, and luxury relaxation.",
      basePrice: 64999,
      packages: [
        {
          name: "Lagoon Stay",
          price: "Rs. 64,999",
          duration: "5 Days / 4 Nights",
          features: ["Beach villa stay", "Daily breakfast", "Speedboat transfer support", "Snorkeling assistance"],
        },
        {
          name: "Water Villa Bliss",
          price: "Rs. 82,999",
          duration: "5 Days / 4 Nights",
          popular: true,
          features: ["Water villa stay", "Breakfast and dinner", "Shared speedboat transfers", "Dolphin cruise assistance"],
        },
        {
          name: "Honeymoon Luxe",
          price: "Rs. 1,08,999",
          duration: "5 Days / 4 Nights",
          features: ["Premium water villa", "All meals included", "Private transfer support", "Snorkeling, spa, and candlelight dinner"],
        },
      ],
      included: [
        "Beach or water villa stay",
        "Daily breakfast",
        "Speedboat transfer assistance",
        "Snorkeling activity support",
        "Dolphin cruise coordination",
        "Resort activity guidance",
        "Candlelight dinner assistance",
        "Spa booking support",
        "Beach leisure time",
        "24/7 travel support",
      ],
      itinerary: [
        {
          title: "Day 1 - Arrival and Resort Check-in",
          text: "Arrive in Maldives, take assisted resort transfer, check in, and enjoy a relaxed beach evening.",
        },
        {
          title: "Day 2 - Snorkeling and Lagoon Time",
          text: "Enjoy snorkeling assistance, lagoon views, resort activities, and a peaceful sunset by the water.",
        },
        {
          title: "Day 3 - Dolphin Cruise and Spa",
          text: "Spend the day at leisure with dolphin cruise coordination and optional spa booking support.",
        },
        {
          title: "Day 4 - Water Villa Leisure",
          text: "Enjoy your villa, beach walks, water activities, and a romantic dinner setup if selected.",
        },
        {
          title: "Day 5 - Departure",
          text: "Have breakfast, checkout, and depart with speedboat or resort transfer assistance.",
        },
      ],
      reviews: [
        {
          name: "Shruti Bansal",
          rating: "5.0",
          text: "The water villa package felt premium from start to finish. The dolphin cruise was magical.",
        },
        {
          name: "Raghav Jain",
          rating: "4.9",
          text: "Transfers and resort coordination were smooth, which mattered a lot for Maldives.",
        },
        {
          name: "Elena Roy",
          rating: "4.8",
          text: "Perfect honeymoon pace. Beautiful stay, great meals, and lots of quiet beach time.",
        },
      ],
    }),
    ladakh: createTrip({
      name: "Ladakh High Pass Adventure",
      location: "Ladakh, India",
      duration: "6 Days / 5 Nights",
      shortDuration: "6D / 5N",
      rating: "4.7",
      startPrice: "Rs. 24,999",
      image: "Places/Ladakh/Ladakh-1.jpg",
      images: [
        "Places/Ladakh/Ladakh-1.jpg",
        "Places/Ladakh/Ladakh-2.jpg",
        "Places/Ladakh/Ladakh-3.jpg",
        "Places/Ladakh/Ladakh-4.jpeg",
        "Places/Ladakh/Ladakh-5.jpg",
      ],
      overview:
        "A dramatic Himalayan route through monasteries, high passes, cold deserts, and blue lakes. Made for travelers who want raw landscapes and meaningful adventure.",
      basePrice: 24999,
      packages: [
        {
          name: "Leh Explorer",
          price: "Rs. 24,999",
          duration: "6 Days / 5 Nights",
          features: ["Comfort hotel stay", "Daily breakfast", "Shared local transfers", "Leh Palace and monastery visit"],
        },
        {
          name: "Passes and Lakes",
          price: "Rs. 34,999",
          duration: "6 Days / 5 Nights",
          popular: true,
          features: ["Premium hotels and camps", "Breakfast and dinner", "Nubra Valley and Pangong Lake", "Inner-line permit assistance"],
        },
        {
          name: "Ladakh Expedition",
          price: "Rs. 48,999",
          duration: "6 Days / 5 Nights",
          features: ["Best available stays", "All meals included", "Private SUV transfers", "Khardung La, Nubra, Pangong, and stargazing"],
        },
      ],
      included: [
        "Hotel and camp accommodation",
        "Daily breakfast",
        "Local transfer assistance",
        "Inner-line permit support",
        "Leh Palace visit",
        "Monastery sightseeing",
        "Khardung La excursion",
        "Nubra Valley stay",
        "Pangong Lake visit",
        "24/7 travel support",
      ],
      itinerary: [
        {
          title: "Day 1 - Arrival and Acclimatization",
          text: "Arrive in Leh, check in, rest for acclimatization, and take a gentle evening walk if comfortable.",
        },
        {
          title: "Day 2 - Leh Local Sightseeing",
          text: "Visit Leh Palace, Shanti Stupa, local markets, and nearby monasteries with a relaxed high-altitude pace.",
        },
        {
          title: "Day 3 - Khardung La and Nubra Valley",
          text: "Drive through Khardung La toward Nubra Valley, visit sand dunes, and settle into your camp or hotel.",
        },
        {
          title: "Day 4 - Nubra to Pangong Lake",
          text: "Continue through dramatic landscapes toward Pangong Lake and enjoy the evening by the blue water.",
        },
        {
          title: "Day 5 - Pangong to Leh",
          text: "Return to Leh with scenic stops, cafe time, and a final market evening.",
        },
        {
          title: "Day 6 - Departure",
          text: "Have breakfast, checkout, and depart with transfer assistance from Leh.",
        },
      ],
      reviews: [
        {
          name: "Karan Oberoi",
          rating: "4.8",
          text: "The acclimatization day was very useful, and Pangong was worth every hour of the drive.",
        },
        {
          name: "Simran Kaur",
          rating: "4.9",
          text: "Loved the Nubra camp and the private SUV option. Ladakh felt intense but well managed.",
        },
        {
          name: "Arjun Menon",
          rating: "4.7",
          text: "The route, permits, and stays were handled smoothly. Great trip for adventure lovers.",
        },
      ],
    }),
    rishikesh: createTrip({
      name: "Haridwar and Rishikesh Adventure Retreat",
      location: "Haridwar and Rishikesh, Uttarakhand, India",
      duration: "4 Days / 3 Nights",
      shortDuration: "4D / 3N",
      rating: "4.8",
      startPrice: "Rs. 12,999",
      image: "Places/Rishikesh/Rishikesh-1.jpg",
      images: [
        "Places/Rishikesh/Rishikesh-1.jpg",
        "Places/Rishikesh/Rishikesh-2.jpeg",
        "Places/Rishikesh/Rishikesh-3.jpg",
        "Places/Rishikesh/Rishikesh-4.jpeg",
        "Places/Rishikesh/Rishikesh-5.jpg",
      ],
      overview:
        "Begin with Haridwar temple visits and evening Ganga aarti, then continue to Rishikesh for river rafting, bungee jumping, paragliding, yoga cafes, suspension bridges, and peaceful riverside views.",
      basePrice: 12999,
      packages: [
        {
          name: "Basic",
          price: "Rs. 12,999",
          duration: "4 Days / 3 Nights",
          features: ["3-star hotel stay", "Daily breakfast", "Shared transfers", "Haridwar temple and aarti visit"],
        },
        {
          name: "Standard",
          price: "Rs. 18,999",
          duration: "4 Days / 3 Nights",
          popular: true,
          features: ["4-star riverside stay", "Breakfast and dinner", "Haridwar to Rishikesh transfer", "Rafting and bungee assistance"],
        },
        {
          name: "Premium",
          price: "Rs. 27,999",
          duration: "4 Days / 3 Nights",
          features: ["Boutique riverside resort", "All meals included", "Private transfers", "Haridwar temples, rafting, bungee, paragliding, and yoga"],
        },
      ],
      included: [
        "Hotel or riverside resort stay",
        "Daily breakfast",
        "Haridwar temple visit",
        "Evening Ganga aarti at Haridwar",
        "Haridwar to Rishikesh transfer",
        "River rafting assistance",
        "Bungee jumping coordination",
        "Paragliding activity assistance",
        "Waterfall trail and local sightseeing",
        "24/7 travel support",
      ],
      itinerary: [
        {
          title: "Day 1 - Arrival in Haridwar, Temples, and Ganga Aarti",
          text: "Arrive in Haridwar, visit key temples and ghats, attend the evening Ganga aarti at Har Ki Pauri, then move to Rishikesh for check-in.",
        },
        {
          title: "Day 2 - Rishikesh Adventure Activities",
          text: "Begin with river rafting, continue with bungee jumping coordination, visit Ram Jhula and Lakshman Jhula viewpoints, then enjoy cafes and riverside leisure.",
        },
        {
          title: "Day 3 - Paragliding, Yoga, and Waterfall Trail",
          text: "Enjoy paragliding activity assistance, a calm yoga session, a short waterfall trail, and a relaxed evening beside the Ganga.",
        },
        {
          title: "Day 4 - Local Exploration and Departure",
          text: "Explore riverside cafes, ashrams, ghats, and local markets before checkout and departure with transfer assistance.",
        },
      ],
      reviews: [
        {
          name: "Nisha Verma",
          rating: "4.9",
          text: "Starting with Haridwar aarti and then moving into Rishikesh adventure made the trip feel complete.",
        },
        {
          name: "Kabir Malhotra",
          rating: "4.8",
          text: "Great hotels, smooth transfers, and the paragliding assistance made the adventure part very easy.",
        },
        {
          name: "Ananya Rao",
          rating: "5.0",
          text: "Loved the yoga morning and waterfall trail. It was exactly the break I needed.",
        },
      ],
    }),
  };

  let activeTrip;
  let activeTripKey;
  let currentSlide = 0;
  let slideTimer;

  document.addEventListener("DOMContentLoaded", () => {
    const destination = new URLSearchParams(window.location.search).get("destination") || "lakshadweep";
    activeTripKey = normalizeKey(destination);
    activeTrip = trips[activeTripKey] || trips.lakshadweep;
    if (!trips[activeTripKey]) activeTripKey = "lakshadweep";

    renderTrip(activeTrip);
    initCarousel(activeTrip.images);
    initAccordion();
    initBookingButtons();
  });

  function createTrip(config) {
    return {
      ...config,
      images: config.images || [config.image],
      packages: config.packages || buildPackages(config.basePrice, config.duration),
      included: config.included || [
        "Comfort hotel stay",
        "Daily breakfast",
        "Local transfers",
        "Guided sightseeing",
        "Activity assistance",
        "Travel support",
      ],
      itinerary: config.itinerary || [
        {
          title: "Day 1 - Arrival",
          text: "Arrive at the destination, meet your travel coordinator, check in, and enjoy a relaxed evening at leisure.",
        },
        {
          title: "Day 2 - Exploration",
          text: "Visit the most loved local attractions, scenic viewpoints, markets, and cultural highlights with guided support.",
        },
        {
          title: "Day 3 - Activities",
          text: "Enjoy curated activities, optional adventure experiences, cafe time, beach time, or nature trails based on the destination.",
        },
        {
          title: "Day 4 - Departure",
          text: "Have breakfast, complete checkout, and depart with smooth transfer assistance and plenty of trip memories.",
        },
      ],
      reviews: config.reviews || [
        {
          name: "Aarav Sharma",
          rating: "5.0",
          text: "The trip was planned beautifully. Hotels, transfers, and sightseeing were smooth from start to finish.",
        },
        {
          name: "Emily Johnson",
          rating: "4.8",
          text: "Loved how simple the package choices were. The itinerary had enough structure without feeling rushed.",
        },
        {
          name: "Rohan Mehta",
          rating: "4.9",
          text: "Great value and a very polished experience. I would book my next vacation through Odyvia again.",
        },
      ],
    };
  }

  function buildPackages(basePrice, duration) {
    return [
      {
        name: "Basic",
        price: formatPrice(basePrice),
        duration,
        features: ["3-star hotel stay", "Breakfast included", "Shared transfers", "2 sightseeing stops"],
      },
      {
        name: "Standard",
        price: formatPrice(basePrice + 7000),
        duration,
        popular: true,
        features: ["4-star hotel stay", "Breakfast and dinner", "Private transfers", "Guided activities"],
      },
      {
        name: "Premium",
        price: formatPrice(basePrice + 18000),
        duration,
        features: ["Luxury hotel stay", "All meals included", "Flights assistance", "Premium activities"],
      },
    ];
  }

  function renderTrip(trip) {
    document.title = `Odyvia | ${trip.name}`;
    setText("tripTitle", trip.name);
    setText("tripDuration", trip.duration);
    setText("tripRating", `${trip.rating} / 5`);
    setText("tripLocation", trip.location);
    setText("infoDuration", trip.shortDuration);
    setText("startingPrice", trip.startPrice);
    setText("overviewHeading", trip.name);
    setText("tripOverview", trip.overview);
    setText("ctaText", `Reserve your ${trip.name} package today and let Odyvia handle the details.`);

    renderPackages(trip);
    renderIncluded(trip);
    renderItinerary(trip);
    renderReviews(trip);
  }

  function renderPackages(trip) {
    const grid = document.getElementById("packageGrid");
    const packageKeys = ["basic", "standard", "premium"];
    grid.innerHTML = trip.packages
      .map(
        (pack, index) => `
          <article class="package-card ${pack.popular ? "popular" : ""}">
            ${pack.popular ? '<span class="popular-badge">Most Popular</span>' : ""}
            <h3>${escapeHtml(pack.name)}</h3>
            <div class="price">${escapeHtml(pack.price)}</div>
            <p class="package-duration">${escapeHtml(pack.duration)}</p>
            <ul class="feature-list">
              ${pack.features.map((feature) => `<li><span class="check">&#10003;</span>${escapeHtml(feature)}</li>`).join("")}
            </ul>
            <button class="package-btn" type="button" data-package="${escapeHtml(pack.name)}" data-package-key="${packageKeys[index] || "premium"}">Book Now</button>
          </article>
        `
      )
      .join("");
  }

  function renderIncluded(trip) {
    document.getElementById("includedGrid").innerHTML = trip.included
      .map((item) => `<article class="included-item"><span class="check">&#10003;</span><span>${escapeHtml(item)}</span></article>`)
      .join("");
  }

  function renderItinerary(trip) {
    document.getElementById("itineraryAccordion").innerHTML = trip.itinerary
      .map(
        (day, index) => `
          <article class="accordion-item ${index === 0 ? "active" : ""}">
            <button class="accordion-trigger" type="button" aria-expanded="${index === 0 ? "true" : "false"}">
              ${escapeHtml(day.title)}
              <span>${index === 0 ? "-" : "+"}</span>
            </button>
            <div class="accordion-panel">
              <p>${escapeHtml(day.text)}</p>
            </div>
          </article>
        `
      )
      .join("");
  }

  function renderReviews(trip) {
    document.getElementById("reviewGrid").innerHTML = trip.reviews
      .map(
        (review) => `
          <article class="review-card">
            <h3>${escapeHtml(review.name)}</h3>
            <div class="review-stars">&#9733; &#9733; &#9733; &#9733; &#9733; <span>${escapeHtml(review.rating)}</span></div>
            <p>"${escapeHtml(review.text)}"</p>
          </article>
        `
      )
      .join("");
  }

  function initCarousel(images) {
    const track = document.getElementById("carouselTrack");
    const dots = document.getElementById("carouselDots");
    track.innerHTML = images
      .map((image, index) => `<div class="carousel-slide ${index === 0 ? "active" : ""}" style="background-image: url('${image}')"></div>`)
      .join("");
    dots.innerHTML = images
      .map((_, index) => `<button class="carousel-dot ${index === 0 ? "active" : ""}" type="button" data-slide="${index}" aria-label="Go to slide ${index + 1}"></button>`)
      .join("");

    document.getElementById("prevSlide").addEventListener("click", () => showSlide(currentSlide - 1));
    document.getElementById("nextSlide").addEventListener("click", () => showSlide(currentSlide + 1));
    dots.addEventListener("click", (event) => {
      const button = event.target.closest(".carousel-dot");
      if (!button) return;
      showSlide(Number(button.dataset.slide));
    });

    startCarousel();
  }

  function showSlide(index) {
    const slides = Array.from(document.querySelectorAll(".carousel-slide"));
    const dots = Array.from(document.querySelectorAll(".carousel-dot"));
    const nextIndex = (index + slides.length) % slides.length;

    slides.forEach((slide, slideIndex) => {
      slide.classList.toggle("active", slideIndex === nextIndex);
      slide.classList.toggle("previous", slideIndex < nextIndex);
    });

    dots.forEach((dot, dotIndex) => dot.classList.toggle("active", dotIndex === nextIndex));
    currentSlide = nextIndex;
    startCarousel();
  }

  function startCarousel() {
    window.clearInterval(slideTimer);
    slideTimer = window.setInterval(() => showSlide(currentSlide + 1), 4500);
  }

  function initAccordion() {
    document.getElementById("itineraryAccordion").addEventListener("click", (event) => {
      const trigger = event.target.closest(".accordion-trigger");
      if (!trigger) return;

      const item = trigger.closest(".accordion-item");
      const isActive = item.classList.contains("active");

      document.querySelectorAll(".accordion-item").forEach((accordionItem) => {
        accordionItem.classList.remove("active");
        accordionItem.querySelector(".accordion-trigger").setAttribute("aria-expanded", "false");
        accordionItem.querySelector(".accordion-trigger span").textContent = "+";
      });

      if (!isActive) {
        item.classList.add("active");
        trigger.setAttribute("aria-expanded", "true");
        trigger.querySelector("span").textContent = "-";
      }
    });
  }

  function initBookingButtons() {
    document.addEventListener("click", (event) => {
      const packageButton = event.target.closest(".package-btn");
      if (packageButton) {
        saveBooking(packageButton.dataset.package || "Selected", packageButton.dataset.packageKey || "premium");
        return;
      }

      if (event.target.closest("#finalBookBtn")) {
        document.getElementById("packages").scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  function saveBooking(packageName, packageKey) {
    localStorage.setItem(
      "odyviaBookingIntent",
      JSON.stringify({
        destination: activeTrip.name,
        package: packageName,
        packageKey,
        savedAt: new Date().toISOString(),
      })
    );

    const bookingRoute = `booking-form.html?destination=${encodeURIComponent(activeTripKey)}&package=${encodeURIComponent(packageKey)}`;
    const currentUser = auth.currentUser || readJson("odyviaCurrentUser", null);
    if (!currentUser) {
      redirectToLogin(bookingRoute);
      return;
    }

    window.location.href = bookingRoute;
  }

  function showToast(message) {
    document.querySelector(".toast")?.remove();

    const toast = document.createElement("div");
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);

    requestAnimationFrame(() => toast.classList.add("show"));
    window.setTimeout(() => {
      toast.classList.remove("show");
      window.setTimeout(() => toast.remove(), 250);
    }, 3000);
  }

  function setText(id, value) {
    document.getElementById(id).textContent = value;
  }

  function normalizeKey(value) {
    return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
  }

  function readJson(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function formatPrice(value) {
    return `Rs. ${value.toLocaleString("en-IN")}`;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => {
      const entities = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      };

      return entities[char];
    });
  }
})();




