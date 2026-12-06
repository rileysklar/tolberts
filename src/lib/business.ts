// Single source of truth for the business facts that are reused by the site,
// structured data, and the agent-facing Markdown endpoints (`/llms.txt`,
// `/llms-full.txt`, `/skill.md`, `*.md`). Update this file when hours, menus,
// contact details, or policies change.

export interface WeekHours {
  day: string;
  short: string;
  opens: string;
  closes: string;
}

export interface MenuItem {
  name: string;
  description?: string;
  price?: string;
}

export interface MenuSection {
  name: string;
  note?: string;
  items: MenuItem[];
}

export interface Faq {
  question: string;
  answer: string;
}

export const business = {
  name: "Tolbert's Restaurant & Chili Parlor",
  shortName: "Tolbert's",
  tagline:
    "Frank X. Tolbert's original Texas chili parlor in historic downtown Grapevine",
  description:
    "Family-owned restaurant in Grapevine, Texas serving Frank X. Tolbert's original Texas chili, flame-grilled burgers, steaks, Tex-Mex, and live music since 1976.",
  foundedYear: 1976,
  grapevineSince: 2006,
  address: {
    street: "423 S Main St",
    city: "Grapevine",
    state: "TX",
    zip: "76051",
    country: "US",
  },
  geo: {
    latitude: 32.9341899,
    longitude: -97.0733447,
  },
  phone: "+18174214888",
  phoneDisplay: "(817) 421-4888",
  phoneHref: "tel:+18174214888",
  email: "tolbertsrestaurant@gmail.com",
  url: "https://tolbertsrestaurant.com",
  orderUrl:
    "https://order.spoton.com/rbbt-tolberts-restaurant-and-chili-parlor-15291/grapevine-tx/64e7d0d48137b6003f171eba",
  socials: {
    facebook: "https://www.facebook.com/tolbertsrestaurant",
    instagram: "https://www.instagram.com/tolbertsrestaurant",
  },
  priceRange: "$$",
  cuisine: "Texas chili, burgers, steaks, Tex-Mex",
  paymentAccepted: "Cash, credit cards",
  serviceOptions: ["Dine-in", "Pickup", "Delivery"],
  hoursNote:
    "Open daily at 11:00 AM. Closing times may vary, so call ahead to confirm.",
  happyHourNote: "Happy Hour Monday through Friday.",
  parking:
    "Street parking and public parking lots are available in downtown Grapevine near the restaurant.",
  dietary:
    "A gluten-free menu is available; ask your server. Vegetarian chili and several vegetarian options are on the menu.",
  reservations:
    "Walk-ins are welcome. Reservations and large-group bookings are handled by phone at (817) 421-4888.",
  groupPolicy: "A 20% gratuity is added for parties of 8 or more.",
  privateEvents:
    "Chili to go is available for any size event. Call (817) 421-4888 to plan a group or catering order.",
} as const;

export const weekHours: WeekHours[] = [
  { day: "Monday", short: "Mo", opens: "11:00", closes: "21:00" },
  { day: "Tuesday", short: "Tu", opens: "11:00", closes: "22:00" },
  { day: "Wednesday", short: "We", opens: "11:00", closes: "23:00" },
  { day: "Thursday", short: "Th", opens: "11:00", closes: "23:00" },
  { day: "Friday", short: "Fr", opens: "11:00", closes: "24:00" },
  { day: "Saturday", short: "Sa", opens: "11:00", closes: "24:00" },
  { day: "Sunday", short: "Su", opens: "11:00", closes: "21:00" },
];

// `openingHours` values in the schema.org "Mo 11:00-21:00" shape.
export const schemaOpeningHours = weekHours.map(
  ({ short, opens, closes }) => `${short} ${opens}-${closes}`,
);

export function formatClock(time: string): string {
  if (time === "24:00") return "midnight";
  const [hourPart, minutePart] = time.split(":");
  let hour = Number(hourPart);
  const period = hour >= 12 && hour < 24 ? "PM" : "AM";
  hour = hour % 12 || 12;
  return `${hour}:${minutePart} ${period}`;
}

export function formatHoursRange(opens: string, closes: string): string {
  return `${formatClock(opens)} – ${formatClock(closes)}`;
}

export function formatHoursLine({ day, opens, closes }: WeekHours): string {
  return `${day}: ${formatHoursRange(opens, closes)}`;
}

export const dinnerMenuSections: MenuSection[] = [
  {
    name: "Good Beginnings",
    items: [
      {
        name: "Terlingua Trio",
        description: "Chips with salsa, queso, and guacamole",
        price: "$11.99",
      },
      {
        name: "Donkey Tails",
        description:
          "Two all-beef franks wrapped in a tortilla with cheese and deep fried",
        price: "$11.99",
      },
      {
        name: "Torpedoes",
        description:
          "Spicy chicken and cheese-stuffed, breaded and fried jalapeño peppers",
        price: "$12.99",
      },
      {
        name: "Salsa and Chips",
        description: "With guacamole $8.99",
        price: "$4.99",
      },
      { name: "Queso", price: "Cup $6.99 · Bowl $9.99" },
      {
        name: "Queso Rojo",
        description: "Queso and chili",
        price: "Cup $7.99 · Bowl $10.99",
      },
      {
        name: "Bean and Cheese Nachos",
        description: "Pico, jalapeños, sour cream, and guacamole",
        price: "$11.99",
      },
      {
        name: "Fajita Nachos",
        price: "Chicken $13.99 · Beef $15.99",
      },
      {
        name: "Hand-Breaded Onion Rings",
        description: "Served with honey mustard",
        price: "$9.99",
      },
      {
        name: "Cheese Fries with Jalapeños",
        description: "With chili $13.99",
        price: "$10.99",
      },
      { name: "Fried Pickles", price: "$10.99" },
      { name: "Fried Zucchini", price: "$10.99" },
      {
        name: "Quesadillas",
        price:
          "Cheese $10.99 · Chicken $13.49 · Fajita beef, brisket, or shrimp $15.49",
      },
      {
        name: "Fried Chicken Wings",
        description: "Breaded or naked",
        price: "7 for $12.99 · 14 for $20.99",
      },
      { name: "Fried Buffalo Chicken Bites", price: "$11.99" },
      {
        name: "Jalapeño Corn Bread Muffins",
        description: "Four",
        price: "$4.99",
      },
      {
        name: "Sampler Platter",
        description:
          "Donkey tails, breaded wings, onion rings, torpedoes, and fried zucchini",
        price: "$22.99",
      },
      {
        name: "Tater Tots",
        price: "Basket $5.99 · Loaded $8.99",
      },
    ],
  },
  {
    name: "Frank X. Tolbert's World Famous Chili",
    note: "Cup, bowl, or Super Bowl. Extra hot chili available with 5 Alarm or 10 Alarm.",
    items: [
      {
        name: 'The Original Texas "Bowl of Red"',
        price: "Cup $8.49 · Bowl $11.99 · Super Bowl $14.49",
      },
      {
        name: "North of the Border",
        description: "With pinto beans",
        price: "Cup $8.49 · Bowl $11.99 · Super Bowl $14.49",
      },
      {
        name: "Frank's Frito Pie",
        price: "Cup $8.49 · Bowl $11.99 · Super Bowl $14.49",
      },
      {
        name: "Chili Verde",
        description: "Chicken and roasted green chili",
        price: "Cup $8.49 · Bowl $11.99 · Super Bowl $14.49",
      },
      {
        name: "Vegetarian Chili",
        description: "Tomato based with vegetables",
        price: "Cup $8.49 · Bowl $11.99 · Super Bowl $14.49",
      },
    ],
  },
  {
    name: "Farmers Market Salads",
    note: "Dressings: house, ranch, blue cheese, balsamic, honey mustard, Caesar, avocado ranch. Add chicken or buffalo chicken $4; add steak, salmon, or shrimp (grilled or blackened) $6.",
    items: [
      {
        name: "Teacher's Salad",
        description:
          "Lettuce, mushrooms, tomato, avocado, cheese, and croutons",
        price: "$12.99",
      },
      {
        name: "Caesar Salad",
        description:
          "Lettuce, shredded parmesan, homemade croutons, and Caesar dressing",
        price: "$12.99",
      },
      {
        name: "Cobb Salad",
        description:
          "Lettuce, tomato, avocado, bacon, blue cheese crumbles, and hard-boiled egg",
        price: "$13.99",
      },
      {
        name: "Taco Salad",
        description:
          "Crispy taco shell with Monterey Jack and cheddar, fresh guacamole, sour cream, and salsa, with chicken breast or spicy taco meat",
        price: "$16.99",
      },
    ],
  },
  {
    name: "Homemade Soup",
    items: [
      { name: "Broccoli Cheese Soup", price: "Cup $6.99 · Bowl $9.99" },
      { name: "Cream of Jalapeño Soup", price: "Cup $6.99 · Bowl $9.99" },
      { name: "Chicken Tortilla", price: "Cup $7.99 · Bowl $10.99" },
    ],
  },
  {
    name: "Flame-Grilled Angus Steaks",
    note: "Served with two sides. Add three grilled shrimp $6.",
    items: [
      { name: "Sirloin, 6-ounce", price: "$20.99" },
      { name: "Ribeye, 10-ounce", price: "$28.99" },
      { name: "New York Strip, 12-ounce", price: "$32.99" },
    ],
  },
  {
    name: "Platters",
    note: "Served with choice of two sides. Add Texas Toast for $1.00.",
    items: [
      {
        name: "Fried Shrimp Platter",
        price: "Eight pieces $17.99 · Twelve pieces $22.99",
      },
      {
        name: "Paris Texas Fried Catfish",
        description: "With hush puppies, tartar, and cocktail sauce",
        price: "$17.99",
      },
      {
        name: "Chicken Fried Steak",
        description: "With cream gravy",
        price: "$18.99",
      },
      {
        name: "Chicken Fried Chicken",
        description: "With cream gravy",
        price: "$17.99",
      },
      {
        name: "Lajitas Grilled Chicken Breast",
        description:
          "Mushrooms, Monterey Jack cheese, poblano peppers, and diced tomatoes",
        price: "$17.99",
      },
      {
        name: "Salmon Filet",
        description: "Grilled or blackened",
        price: "$21.99",
      },
    ],
  },
  {
    name: "Sides",
    note: "Mac and Cheese, French Fries, Sweet Potato Fries, Mashed Potatoes, Homemade Potato Chips, Fried Okra, Onion Rings, Broccoli, Green Beans, Asparagus, Tater Tots, Side Salad, Cole Slaw, Pinto Beans, Baked Potato. Loaded sides are an additional charge. Substitute one side with a cup of soup or chili for $3.99.",
    items: [],
  },
  {
    name: "Burgers and Sandwiches",
    note: "All served with fries or a choice of side.",
    items: [
      {
        name: "Henderson County Burger",
        description:
          "Grilled certified Angus burger on a brioche bun with lettuce, tomato, pickles, and onion",
        price: "$14.99",
      },
      {
        name: "Frank's Flat Burger",
        description:
          "Two smashed patties, American cheese, grilled onion, and chipotle mayo",
        price: "$15.99",
      },
      {
        name: "Terlingua Burger",
        description:
          "Flame-grilled burger on a brioche bun topped with Texas Red Chili and two onion rings",
        price: "$17.99",
      },
      {
        name: "Cod Sandwich",
        description:
          "Fried, on a brioche bun with coleslaw, tartar sauce, lettuce, tomato, pickle, and onion",
        price: "$15.99",
      },
      {
        name: "Red Dog",
        description: "Large beef hot dog on a bun topped with famous chili",
        price: "$15.99",
      },
      {
        name: "Fish & Chips",
        description: "Deep-fried cod with coleslaw and choice of side",
        price: "$15.99",
      },
      {
        name: "Cheeseburger or Fried Chicken Sliders",
        description:
          "Three sliders with chipotle mayo, lettuce, tomato, pickles, and onion",
        price: "$14.99",
      },
      {
        name: "Chicken Fried Steak Fingers",
        description: "With a side of gravy",
        price: "$14.99",
      },
      {
        name: "Fried or Grilled Chicken Breast Sandwich",
        description:
          "On a brioche bun with lettuce, tomato, pickles, and onion",
        price: "$12.99",
      },
      {
        name: "Jalapeño Jam Brisket Sandwich",
        description: "With fried onion crisps and pickle slices",
        price: "$15.49",
      },
      {
        name: "BLT",
        description:
          "On sourdough bread with bacon, lettuce, tomato, and mayo on the side",
        price: "$11.99",
      },
      {
        name: "Arturo's Grilled Cheese",
        description: "Cheddar, tomato, and bacon on sourdough bread",
        price: "$13.99",
      },
    ],
  },
  {
    name: "Viva Terlingua, Viva Tacos!",
    note: "All served with rice and beans.",
    items: [
      {
        name: "Fajitas",
        price:
          "Grilled chicken $20.99 · Steak or shrimp $23.99 · Combo (any two) $25.99",
      },
      {
        name: "Carne Asada",
        description:
          "Outside skirt steak with pico, guacamole, sour cream, and choice of tortillas",
        price: "$22.99",
      },
      {
        name: "Sour Cream Chicken Enchiladas",
        description: "With tomatillo sauce on top",
        price: "$14.99",
      },
      {
        name: "Poblano Chicken Enchiladas",
        description: "With cheese, poblano pepper, and cream sauce",
        price: "$14.99",
      },
      {
        name: "Shrimp Enchiladas",
        description: "In chipotle cream sauce",
        price: "$16.99",
      },
      {
        name: "Street Tacos",
        description:
          "Three tacos on corn tortillas with sautéed onions and jalapeños on the side",
        price: "Chicken $14.99 · Steak $15.99",
      },
      {
        name: "Brisket Tacos",
        description: "With sour cream and pico de gallo on the side",
        price: "$15.99",
      },
      {
        name: "Fish Tacos",
        description:
          "Fried or grilled on corn tortillas with cabbage, pico de gallo, and chipotle tartar sauce",
        price: "$15.99",
      },
      {
        name: "Chili Tacos",
        description: "With cheese, onion, lettuce, and tomato",
        price: "$14.99",
      },
    ],
  },
  {
    name: "Children's Menu",
    items: [
      {
        name: "Children's Meal",
        description:
          "Choice of donkey tail, grilled cheese sandwich, cheeseburger, chicken strips, hot dog, or cheese quesadilla, with fries and a drink",
        price: "$8.99",
      },
    ],
  },
  {
    name: "Desserts",
    items: [
      { name: "Key Lime Pie", price: "$8.99" },
      { name: "Irish Cream Cheesecake", price: "$9.99" },
      {
        name: "Seasonal Cobbler a la Mode",
        description: "Beth Marie's",
        price: "$8.99",
      },
    ],
  },
  {
    name: "Drinks",
    note: "Coke, Diet Coke, Coke Zero, Dr. Pepper, Diet Dr. Pepper, Sprite, lemonade, tea, coffee, sparkling water, bottled spring water, Mexican Coke, and root beer. Ask your server for the current beer, wine, and cocktail list.",
    items: [],
  },
];

export const brunchMenuSections: MenuSection[] = [
  {
    name: "Brunch",
    note: "Saturdays and Sundays, 11:00 AM–3:00 PM.",
    items: [
      {
        name: "Tolbert's Breakfast Platter",
        description:
          "Two pancakes, two eggs your way, and choice of sausage or bacon",
        price: "$11.99",
      },
      {
        name: "2 Breakfast Tacos",
        description:
          "Scrambled eggs, choice of bacon, brisket, or chorizo, and cheese, wrapped in corn or flour tortillas and served with potatoes",
        price: "$10.99",
      },
      {
        name: "Chilaquiles",
        description:
          "Two fried eggs over easy with salsa verde and corn tortillas, served with potatoes",
        price: "$11.99",
      },
      {
        name: "Mexicali Farmers Omelet",
        description:
          "Three-egg omelet filled with mushroom, onion, avocado, bacon, pepper Jack, and cheddar, topped with pico and sour cream, and served with fried potatoes and onions",
        price: "$11.99",
      },
      {
        name: "Huevos Ranchero",
        description:
          "Corn tortillas, fried eggs over easy, black beans, ranchero sauce, fried potatoes, and a side of pico de gallo",
        price: "$11.99",
      },
      {
        name: "BLT with Fried Egg",
        description:
          "Bacon, lettuce, tomato, and fried egg sandwich on Texas toast",
        price: "$10.99",
      },
      {
        name: "French Toast",
        description:
          "Three pieces tossed in cinnamon and sugar, topped with fresh strawberries, with maple syrup on the side",
        price: "$10.99",
      },
      {
        name: "Breakfast Burger",
        description:
          "Hashbrowns, hamburger patty, cheese, bacon, and egg on a bun with chipotle mayo, served with potatoes",
        price: "$12.99",
      },
    ],
  },
  {
    name: "Brunch Drinks",
    items: [
      {
        name: "Prosecco Mimosa",
        description: "With strawberry garnish",
        price: "$6",
      },
      {
        name: "Mexican Mimosa",
        description: "Prosecco mimosa with a shot of Republic Plata Tequila",
        price: "$8",
      },
      {
        name: "Zing Zang Bloody Mary",
        description: "Made with Dripping Springs Vodka",
        price: "$7",
      },
    ],
  },
];

export const faqs: Faq[] = [
  {
    question: "What is the history behind Tolbert's Chili Parlor?",
    answer:
      'Tolbert\'s Chili Parlor was founded by Frank X. Tolbert in 1976 in Dallas. Frank X. Tolbert is known as "The Grandfather of Chili" and co-founded the Terlingua Chili Cookoff in 1967. The restaurant is now located in a historic 1911 building in downtown Grapevine, Texas.',
  },
  {
    question: "What is unique about the Terlingua burger at Tolbert's?",
    answer:
      "The Terlingua burger features the famous Terlingua chili. It is served on a grilled brioche bun with cheese, diced onions, and Terlingua chili salt. The beef patty gets an abundance of flame, making the burger notably juicy and flavorful.",
  },
  {
    question: "Is Tolbert's Chili Parlor suitable for children?",
    answer:
      "Yes, Tolbert's Chili Parlor is family-friendly. The menu has a children's menu with several options for younger guests.",
  },
  {
    question: "Does Tolbert's Chili Parlor have vegetarian options?",
    answer:
      "Yes. Vegetarian chili is on the menu, and the kitchen offers a selection of vegetarian dishes. Ask the staff about current vegetarian options.",
  },
  {
    question: "Do you need a reservation to dine at Tolbert's?",
    answer:
      "Walk-ins are welcome. During busy times or for large groups, call (817) 421-4888 to reserve seating.",
  },
  {
    question: "What are the operating hours of Tolbert's Chili Parlor?",
    answer:
      "Tolbert's opens daily at 11:00 AM. Closing times may vary, so call first to verify. Happy Hour is Monday through Friday.",
  },
  {
    question: "Is there parking available at Tolbert's Chili Parlor?",
    answer:
      "Yes. Street parking and public parking lots are available in downtown Grapevine near the restaurant.",
  },
  {
    question: "Does Tolbert's have live music?",
    answer:
      "Yes. Tolbert's hosts live music regularly. See the events calendar on the website for the current schedule, and call to confirm show times.",
  },
  {
    question: "Are gluten-free options available?",
    answer: "Yes. A gluten-free menu is available; ask your server.",
  },
  {
    question: "Can you order takeout or delivery?",
    answer:
      "Yes. Pickup and delivery are available through the online ordering link on tolbertsrestaurant.com.",
  },
];
