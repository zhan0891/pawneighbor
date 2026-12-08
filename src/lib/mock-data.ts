// SYNTHETIC DEMO DATA — every person, review, price and verification badge below is
// fictional and exists only to make the prototype clickable. Prices are illustrative CAD.
import type { PetKind, Provider, Service, ServiceId, User } from "./types";

export const OWNER: User = {
  id: "maya",
  name: "Maya Chen",
  city: "Ottawa, ON",
  pets: [
    {
      id: "milo",
      name: "Milo",
      kind: "cat",
      breed: "British Shorthair",
      age: "4 yrs",
      notes: "Indoor only — will try to slip out the front door. Dry food, ½ cup at 7 PM.",
    },
    {
      id: "coco",
      name: "Coco",
      kind: "small-dog",
      breed: "Shih Tzu mix",
      age: "6 yrs",
      notes: "Friendly, pulls a little on the leash. Short 10-minute walk is plenty.",
    },
  ],
};

export const SERVICES: Service[] = [
  {
    id: "drop-in",
    name: "Drop-in visit",
    short: "Drop-in",
    durationMin: 30,
    description: "30-min home visit: feeding, litter, fresh water and a quick check-in.",
  },
  {
    id: "dog-walk",
    name: "Dog walking",
    short: "Walk",
    durationMin: 30,
    description: "30-min neighbourhood walk with pick-up and drop-off at home.",
  },
  {
    id: "pet-sitting",
    name: "Pet sitting",
    short: "Sitting",
    durationMin: 180,
    description: "3 hours of in-home company — ideal for long evenings.",
  },
];

export const serviceById = (id: ServiceId) => SERVICES.find((s) => s.id === id)!;

export const PET_KIND_LABEL: Record<PetKind, string> = {
  cat: "Cats",
  "small-dog": "Small dogs",
  "large-dog": "Large dogs",
};

export const PROVIDERS: Provider[] = [
  {
    id: "alex",
    name: "Alex Morgan",
    firstName: "Alex",
    rating: 4.9,
    reviewCount: 48,
    years: 3,
    verified: true,
    verificationNote: "Government ID and selfie match checked (demo). Background check on file (demo).",
    petKinds: ["cat", "small-dog", "large-dog"],
    prices: { "drop-in": 28, "dog-walk": 25, "pet-sitting": 66 },
    availability: { start: "18:00", end: "22:00" },
    distanceKm: 1.2,
    neighbourhood: "The Glebe",
    responseTime: "Usually replies in 10 min",
    repeatClients: 14,
    bio: "Hi! I'm Alex — I've cared for cats and dogs around the Glebe and Centretown for three years. I work evenings and weekends, keep to your routine, and send a photo update after every visit so you're never left wondering.",
    highlights: ["Cat-savvy: door-dash prevention", "Comfortable with multi-pet homes", "Pet first-aid trained (demo claim)"],
    reviews: [
      {
        id: "r1",
        author: "Priyanka D.",
        pets: "2 cats",
        rating: 5,
        when: "2 weeks ago",
        text: "Alex followed every note about my nervous cat and sent photos after each visit. Felt completely at ease leaving my key.",
      },
      {
        id: "r2",
        author: "Marcus L.",
        pets: "Golden retriever",
        rating: 5,
        when: "1 month ago",
        text: "Booked same-day when I got stuck at work. Showed up on time and Biscuit came home happy and tired.",
      },
      {
        id: "r3",
        author: "Hannah W.",
        pets: "Cat + small dog",
        rating: 4,
        when: "2 months ago",
        text: "Great with both pets and quick to reply. Arrived about 10 minutes late once but messaged ahead.",
      },
    ],
    avatar: { skin: "#E8B996", hair: "#3B2A20", hairStyle: "short", bg: "#CCFBF1", shirt: "#0F766E", photo: "people/alex.jpg" },
  },
  {
    id: "jordan",
    name: "Jordan Kim",
    firstName: "Jordan",
    rating: 4.8,
    reviewCount: 31,
    years: 5,
    verified: true,
    verificationNote: "Government ID checked (demo).",
    petKinds: ["cat", "small-dog"],
    prices: { "drop-in": 32, "dog-walk": 27, "pet-sitting": 72 },
    availability: { start: "18:00", end: "21:00" },
    distanceKm: 2.4,
    neighbourhood: "Centretown",
    responseTime: "Usually replies in 30 min",
    repeatClients: 9,
    bio: "Former vet clinic assistant with five years of in-home pet care. Calm with shy cats and senior pets, and happy to give medication.",
    highlights: ["Can give oral medication", "Senior pet experience", "Former vet clinic assistant (demo claim)"],
    reviews: [
      {
        id: "r1",
        author: "Olivia R.",
        pets: "Senior cat",
        rating: 5,
        when: "3 weeks ago",
        text: "Jordan gave my cat her pills without any drama. Very professional and detailed notes.",
      },
      {
        id: "r2",
        author: "Theo B.",
        pets: "Small dog",
        rating: 5,
        when: "2 months ago",
        text: "Reliable and kind. A little pricier, but worth it for the peace of mind.",
      },
    ],
    avatar: { skin: "#F1C9A5", hair: "#121212", hairStyle: "bun", bg: "#FEF3C7", shirt: "#334155" },
  },
  {
    id: "sam",
    name: "Sam Rivera",
    firstName: "Sam",
    rating: 4.7,
    reviewCount: 22,
    years: 2,
    verified: false,
    verificationNote: "ID verification not yet completed.",
    petKinds: ["cat", "small-dog", "large-dog"],
    prices: { "drop-in": 24, "dog-walk": 20 },
    availability: { start: "19:00", end: "22:00" },
    distanceKm: 3.1,
    neighbourhood: "Westboro",
    responseTime: "Usually replies in 1 hr",
    repeatClients: 4,
    bio: "University student and lifelong animal person. Flexible evenings, lots of energy for dogs, and gentle with cats.",
    highlights: ["Budget-friendly", "High-energy dog walks", "Evenings and weekends"],
    reviews: [
      {
        id: "r1",
        author: "Grace T.",
        pets: "Large dog",
        rating: 5,
        when: "1 month ago",
        text: "Sam wore out my husky — that's a first! Friendly and easy to book.",
      },
      {
        id: "r2",
        author: "Dev P.",
        pets: "Cat",
        rating: 4,
        when: "2 months ago",
        text: "Good visit and reasonable price. Update photo came a bit late in the evening.",
      },
    ],
    avatar: { skin: "#C68C63", hair: "#2B1B12", hairStyle: "curly", bg: "#E0E7FF", shirt: "#B45309" },
  },
  {
    id: "priya",
    name: "Priya Shah",
    firstName: "Priya",
    rating: 5.0,
    reviewCount: 17,
    years: 4,
    verified: true,
    verificationNote: "Government ID checked (demo).",
    petKinds: ["cat"],
    prices: { "drop-in": 30, "pet-sitting": 70 },
    availability: { start: "17:00", end: "20:00", unavailableToday: true },
    distanceKm: 0.8,
    neighbourhood: "Golden Triangle",
    responseTime: "Usually replies in 15 min",
    repeatClients: 7,
    bio: "Cat specialist. Litter, feeding schedules, play sessions and lots of patience for shy kitties.",
    highlights: ["Cats only", "Shy-cat specialist"],
    reviews: [
      {
        id: "r1",
        author: "Emma S.",
        pets: "2 cats",
        rating: 5,
        when: "1 month ago",
        text: "My shy cat actually came out to say hi. Priya is wonderful.",
      },
    ],
    avatar: { skin: "#B9825B", hair: "#1C120D", hairStyle: "long", bg: "#FCE7F3", shirt: "#0F766E" },
  },
  {
    id: "ben",
    name: "Ben Okafor",
    firstName: "Ben",
    rating: 4.6,
    reviewCount: 12,
    years: 1,
    verified: false,
    verificationNote: "ID verification not yet completed.",
    petKinds: ["small-dog", "large-dog"],
    prices: { "drop-in": 22, "dog-walk": 18 },
    availability: { start: "16:00", end: "21:00" },
    distanceKm: 4.6,
    neighbourhood: "Vanier",
    responseTime: "Usually replies in 2 hrs",
    repeatClients: 2,
    bio: "Dog walker with a big backyard and bigger enthusiasm. Great with high-energy breeds.",
    highlights: ["Dogs only", "Large-breed friendly"],
    reviews: [
      {
        id: "r1",
        author: "Noah F.",
        pets: "Labrador",
        rating: 5,
        when: "3 weeks ago",
        text: "Ben is great with big dogs. Would book again.",
      },
    ],
    avatar: { skin: "#7A4E33", hair: "#0E0A08", hairStyle: "buzz", bg: "#DCFCE7", shirt: "#1E3A8A" },
  },
];

export const providerById = (id: string) => PROVIDERS.find((p) => p.id === id);

/** Illustrative platform fee (CAD) added to the customer total. */
export const SERVICE_FEE: Record<ServiceId, number> = {
  "drop-in": 3,
  "dog-walk": 3,
  "pet-sitting": 6,
};

/** Illustrative commission kept from the provider's visit price. */
export const PROVIDER_COMMISSION = 0.1;
