export type MenuItem = {
  id: string;
  name: string;
  category: 'pizza' | 'pasta' | 'side' | 'beverage' | 'dessert';
  tag?: string;
  veg: boolean;
  price: number;
  desc: string;
  img?: string;
  alt: string;
};

export type PizzaSize = {
  id: '10' | '12' | '14';
  label: string;
  serves: string;
  slices: string;
  basePrice: number;
  visualScale: number;
};

export type PizzaSauce = {
  id: 'red' | 'white' | 'pesto';
  label: string;
  note: string;
  price: number;
};

export type ToppingPiece = {
  x: number; // percentage 0-100 inside circular pie
  y: number; // percentage 0-100 inside circular pie
  rot: number;
  scale?: number;
};

export type PizzaTopping = {
  id: string;
  label: string;
  price: number;
  veg: boolean;
  swatch: string;
  sprite: string;
  sizePct: number;
  isOverlay?: boolean;
  pieces: ToppingPiece[];
};

export const heroBestSellers: {
  id: string;
  badge: string;
  name: string;
  subtitle: string;
  price: number;
  veg: boolean;
  img: string;
  categoryLabel: string;
}[] = [
  {
    id: 'margherita-dop',
    badge: '#1 Most Ordered Pizza',
    name: 'Margherita DOP',
    subtitle: 'San Marzano · Fior di Latte · Basil',
    price: 395,
    veg: true,
    img: '/images/demos/pizza/pizza-margherita.webp',
    categoryLabel: 'Wood-Fired Pizza',
  },
  {
    id: 'diavola-hot-honey',
    badge: 'Fan Favourite',
    name: 'Diavola Hot Honey',
    subtitle: 'Crisp Pepperoni · Chili Honey Drizzle',
    price: 525,
    veg: false,
    img: '/images/demos/pizza/pizza-pepperoni.webp',
    categoryLabel: 'Wood-Fired Pizza',
  },
  {
    id: 'garlic-knots',
    badge: 'Top Picked Side',
    name: 'Rosemary Garlic Knots',
    subtitle: '6 Warm Knots · Marinara Dip',
    price: 215,
    veg: true,
    img: '/images/demos/pizza/side-garlic-knots.webp',
    categoryLabel: 'Oven Side',
  },
  {
    id: 'blood-orange-spritz',
    badge: 'Top Picked Beverage',
    name: 'Blood Orange Spritz',
    subtitle: 'Sparkling Citrus · Fresh Rosemary',
    price: 185,
    veg: true,
    img: '/images/demos/pizza/drink-blood-orange.webp',
    categoryLabel: 'Craft Beverage',
  },
];

export const menuItems: MenuItem[] = [
  // Pizzas (5)
  {
    id: 'margherita-dop',
    name: 'Margherita DOP',
    category: 'pizza',
    tag: 'Bestseller',
    veg: true,
    price: 395,
    desc: '48-hour fermented dough, crushed San Marzano tomatoes, fior di latte mozzarella, fresh basil and cold-pressed EVOO.',
    img: '/images/demos/pizza/pizza-margherita.webp',
    alt: 'Wood-fired Neapolitan Margherita DOP pizza',
  },
  {
    id: 'diavola-hot-honey',
    name: 'Diavola Hot Honey',
    category: 'pizza',
    tag: 'Spicy · Top Pick',
    veg: false,
    price: 525,
    desc: 'Crispy cupped smoked pepperoni, melted fior di latte, Calabrian chili flakes and warm wildflower hot honey.',
    img: '/images/demos/pizza/pizza-pepperoni.webp',
    alt: 'Diavola Hot Honey pepperoni Neapolitan pizza',
  },
  {
    id: 'truffle-funghi',
    name: 'Truffle Wild Funghi',
    category: 'pizza',
    tag: 'Chef Special',
    veg: true,
    price: 545,
    desc: 'Roasted cremini and shiitake mushrooms over roasted garlic ricotta cream, fresh thyme and black truffle oil.',
    img: '/images/demos/pizza/pizza-truffle.webp',
    alt: 'Truffle wild mushroom Neapolitan pizza',
  },
  {
    id: 'burrata-pesto',
    name: 'Burrata & Basil Pesto',
    category: 'pizza',
    tag: 'Signature',
    veg: true,
    price: 565,
    desc: 'Whole creamy burrata placed fresh out of the oven with emerald basil pesto swirls and blistered cherry tomatoes.',
    img: '/images/demos/pizza/pizza-burrata.webp',
    alt: 'Burrata and basil pesto Neapolitan pizza',
  },
  {
    id: 'quattro-formaggi',
    name: 'Quattro Formaggi & Onion',
    category: 'pizza',
    veg: true,
    price: 495,
    desc: 'Mozzarella, aged parmesan, gorgonzola and fontina balanced with sweet balsamic caramelized red onions.',
    img: '/images/demos/pizza/pizza-quattro.webp',
    alt: 'Four cheese and caramelized onion Neapolitan pizza',
  },

  // Pasta (4)
  {
    id: 'penne-arrabbiata',
    name: 'Skillet Penne Arrabbiata',
    category: 'pasta',
    tag: 'Baked Pasta',
    veg: true,
    price: 365,
    desc: 'Al dente penne finished in spicy garlic San Marzano sauce under a bubbly mozzarella crust in cast iron.',
    img: '/images/demos/pizza/side-penne.webp',
    alt: 'Baked penne arrabbiata pasta in cast iron skillet',
  },
  {
    id: 'truffle-rigatoni',
    name: 'Truffle Cream Rigatoni',
    category: 'pasta',
    tag: 'Chef Special',
    veg: true,
    price: 415,
    desc: 'Velvety parmesan-garlic cream, sautéed wild mushrooms, shaved Grana Padano and crispy sage.',
    img: '/images/demos/pizza/side-rigatoni.webp',
    alt: 'Creamy truffle mushroom rigatoni pasta',
  },
  {
    id: 'pesto-burrata-spaghetti',
    name: 'Emerald Pesto Spaghetti',
    category: 'pasta',
    tag: 'Fresh Burrata',
    veg: true,
    price: 445,
    desc: 'Fresh spaghetti tossed in sweet basil walnut pesto, crowned with torn creamy burrata and toasted pine nuts.',
    img: '/images/demos/pizza/pasta-pesto.webp',
    alt: 'Emerald basil pesto spaghetti with burrata',
  },
  {
    id: 'lasagna-al-forno',
    name: 'Wood-Fired Lasagna al Forno',
    category: 'pasta',
    tag: 'Brick-Oven Baked',
    veg: true,
    price: 465,
    desc: 'Slow-layered pasta sheets, roasted vegetable ragu, four Italian cheeses and golden charred mozzarella edges.',
    img: '/images/demos/pizza/pasta-lasagna.webp',
    alt: 'Bubbling wood-fired lasagna al forno in cast iron dish',
  },

  // Oven Sides (2)
  {
    id: 'garlic-bread',
    name: 'Pull-Apart Garlic Bread',
    category: 'side',
    tag: 'Oven Fresh',
    veg: true,
    price: 235,
    desc: 'Charred sourdough loaf brushed with confit garlic herb butter, melted mozzarella and sea salt flakes.',
    img: '/images/demos/pizza/side-garlic-bread.webp',
    alt: 'Cheesy wood-fired pull-apart garlic bread',
  },
  {
    id: 'garlic-knots',
    name: 'Rosemary Garlic Knots',
    category: 'side',
    tag: 'Most Sold',
    veg: true,
    price: 215,
    desc: 'Six hand-tied dough knots baked golden, tossed in rosemary parmesan oil and served with warm marinara.',
    img: '/images/demos/pizza/side-garlic-knots.webp',
    alt: 'Rosemary parmesan garlic knots with marinara dip',
  },

  // Desserts (4)
  {
    id: 'classic-tiramisu',
    name: 'Classic Espresso Tiramisu',
    category: 'dessert',
    tag: 'Eggless Available',
    veg: true,
    price: 295,
    desc: 'Espresso-soaked savoiardi layered with whipped mascarpone cream and generous bitter Dutch cocoa.',
    img: '/images/demos/pizza/dessert-tiramisu.webp',
    alt: 'Classic Italian espresso tiramisu slice dusted with cocoa',
  },
  {
    id: 'nutella-calzone',
    name: 'Wood-Fired Nutella Calzone',
    category: 'dessert',
    tag: 'Warm & Melted',
    veg: true,
    price: 345,
    desc: 'Blistered Neapolitan fold stuffed with molten Nutella, roasted Piedmont hazelnuts and icing sugar dust.',
    img: '/images/demos/pizza/dessert-nutella-calzone.webp',
    alt: 'Wood-fired Nutella and hazelnut dessert pizza calzone',
  },
  {
    id: 'salted-caramel-panna-cotta',
    name: 'Salted Caramel Panna Cotta',
    category: 'dessert',
    veg: true,
    price: 265,
    desc: 'Silky vanilla-bean custard set light, finished with warm salted caramel drip and crushed roasted pistachios.',
    img: '/images/demos/pizza/dessert-panna-cotta.webp',
    alt: 'Italian vanilla bean panna cotta with salted caramel',
  },
  {
    id: 'molten-chocolate-tart',
    name: 'Molten Dark Chocolate Tart',
    category: 'dessert',
    tag: 'With Gelato',
    veg: true,
    price: 325,
    desc: 'Warm 70% dark chocolate ganache tart with flaky sea salt served alongside Madagascar vanilla bean gelato.',
    img: '/images/demos/pizza/dessert-chocolate-tart.webp',
    alt: 'Warm molten dark chocolate tart with vanilla gelato',
  },

  // Beverages (4)
  {
    id: 'blood-orange-spritz',
    name: 'Sicilian Blood Orange Spritz',
    category: 'beverage',
    tag: 'Top Pick',
    veg: true,
    price: 185,
    desc: 'Bright bittersweet Sicilian blood orange fizz over crystal ice with a charred orange wheel and rosemary.',
    img: '/images/demos/pizza/drink-blood-orange.webp',
    alt: 'Sparkling Sicilian blood orange spritz',
  },
  {
    id: 'lemon-mint-soda',
    name: 'Fresh Mint & Lime Fizz',
    category: 'beverage',
    veg: true,
    price: 155,
    desc: 'Hand-pressed lime, crushed garden mint, sea salt pinch and crisp sparkling soda.',
    img: '/images/demos/pizza/drink-lemon-mint.webp',
    alt: 'Chilled lemon mint Italian soda',
  },
  {
    id: 'peach-basil-tea',
    name: 'Peach & Basil Iced Tea',
    category: 'beverage',
    veg: true,
    price: 175,
    desc: 'Cold-steeped Assam black tea shaken with ripe peach nectar and sweet basil leaves.',
    alt: 'Iced peach basil craft tea',
  },
  {
    id: 'tiramisu-espresso',
    name: 'Tiramisu Iced Espresso',
    category: 'beverage',
    tag: 'House Bar',
    veg: true,
    price: 225,
    desc: 'Double espresso poured over chilled milk, topped with cocoa-dusted mascarpone cold foam.',
    alt: 'Tiramisu iced espresso latte',
  },
];

export const pizzaSizes: PizzaSize[] = [
  { id: '10', label: 'Personal (10")', serves: 'Good for 1', slices: '4 slices', basePrice: 295, visualScale: 0.72 },
  { id: '12', label: 'Medium (12")', serves: '1–2 people', slices: '6 slices', basePrice: 375, visualScale: 0.86 },
  { id: '14', label: 'Large (14")', serves: '2–3 people', slices: '8 slices', basePrice: 465, visualScale: 1.02 },
];

export const pizzaSauces: PizzaSauce[] = [
  { id: 'red', label: 'San Marzano Red', note: 'Crushed Italian tomato', price: 0 },
  { id: 'white', label: 'Garlic Ricotta', note: 'Creamy bianca base', price: 40 },
  { id: 'pesto', label: 'Basil Pesto', note: 'Fresh herb emulsion', price: 50 },
];

export const customToppings: PizzaTopping[] = [
  {
    id: 'mozzarella',
    label: 'Fior di Latte',
    price: 65,
    veg: true,
    swatch: '#f6eedc',
    sprite: '/images/demos/pizza/toppings/mozzarella.webp',
    sizePct: 16,
    pieces: [
      { x: 35, y: 32, rot: -12, scale: 1.05 },
      { x: 62, y: 30, rot: 18, scale: 0.95 },
      { x: 50, y: 48, rot: 6, scale: 1.12 },
      { x: 31, y: 58, rot: 25, scale: 0.95 },
      { x: 66, y: 56, rot: -20, scale: 1.0 },
      { x: 48, y: 70, rot: 12, scale: 0.92 },
    ],
  },
  {
    id: 'basil',
    label: 'Fresh Basil',
    price: 35,
    veg: true,
    swatch: '#3a7d34',
    sprite: '/images/demos/pizza/toppings/basil.webp',
    sizePct: 11,
    pieces: [
      { x: 42, y: 34, rot: -28, scale: 1 },
      { x: 61, y: 40, rot: 35, scale: 0.95 },
      { x: 46, y: 54, rot: -8, scale: 1.05 },
      { x: 34, y: 63, rot: 48, scale: 0.9 },
      { x: 62, y: 65, rot: -42, scale: 0.95 },
    ],
  },
  {
    id: 'mushrooms',
    label: 'Roasted Mushrooms',
    price: 55,
    veg: true,
    swatch: '#9c7b5c',
    sprite: '/images/demos/pizza/toppings/mushroom.webp',
    sizePct: 11,
    pieces: [
      { x: 38, y: 28, rot: 15, scale: 1 },
      { x: 56, y: 33, rot: -35, scale: 0.95 },
      { x: 29, y: 45, rot: 40, scale: 1 },
      { x: 69, y: 44, rot: -22, scale: 1.05 },
      { x: 41, y: 63, rot: 28, scale: 0.95 },
      { x: 58, y: 67, rot: -15, scale: 1 },
    ],
  },
  {
    id: 'olives',
    label: 'Black Olives',
    price: 45,
    veg: true,
    swatch: '#262328',
    sprite: '/images/demos/pizza/toppings/olive.webp',
    sizePct: 6.2,
    pieces: [
      { x: 47, y: 27, rot: 0, scale: 1 },
      { x: 32, y: 39, rot: 12, scale: 0.95 },
      { x: 66, y: 36, rot: 25, scale: 1 },
      { x: 54, y: 51, rot: -15, scale: 1 },
      { x: 36, y: 55, rot: 8, scale: 0.95 },
      { x: 64, y: 61, rot: 19, scale: 1 },
      { x: 49, y: 72, rot: -5, scale: 0.95 },
    ],
  },
  {
    id: 'cherry-tomato',
    label: 'Cherry Tomatoes',
    price: 50,
    veg: true,
    swatch: '#d94528',
    sprite: '/images/demos/pizza/toppings/tomato.webp',
    sizePct: 8.2,
    pieces: [
      { x: 40, y: 30, rot: -20, scale: 1 },
      { x: 60, y: 31, rot: 24, scale: 0.95 },
      { x: 29, y: 51, rot: 12, scale: 1 },
      { x: 69, y: 50, rot: -30, scale: 1 },
      { x: 45, y: 66, rot: 18, scale: 0.95 },
    ],
  },
  {
    id: 'onions',
    label: 'Caramelized Onions',
    price: 45,
    veg: true,
    swatch: '#9b5a7a',
    sprite: '/images/demos/pizza/toppings/onion.webp',
    sizePct: 11.5,
    pieces: [
      { x: 44, y: 36, rot: 22, scale: 1 },
      { x: 58, y: 42, rot: -48, scale: 0.95 },
      { x: 34, y: 48, rot: 75, scale: 1 },
      { x: 52, y: 60, rot: -18, scale: 1.05 },
      { x: 65, y: 53, rot: 38, scale: 0.9 },
    ],
  },
  {
    id: 'jalapeno',
    label: 'Jalapeños',
    price: 40,
    veg: true,
    swatch: '#4a8c38',
    sprite: '/images/demos/pizza/toppings/jalapeno.webp',
    sizePct: 6.8,
    pieces: [
      { x: 51, y: 32, rot: 12, scale: 1 },
      { x: 36, y: 42, rot: -24, scale: 0.95 },
      { x: 64, y: 45, rot: 35, scale: 1 },
      { x: 43, y: 58, rot: 15, scale: 0.95 },
      { x: 59, y: 67, rot: -18, scale: 1 },
    ],
  },
  {
    id: 'corn',
    label: 'Roasted Corn',
    price: 40,
    veg: true,
    swatch: '#f0b832',
    sprite: '/images/demos/pizza/toppings/corn.webp',
    sizePct: 4.5,
    pieces: [
      { x: 45, y: 29, rot: 18, scale: 1 },
      { x: 33, y: 44, rot: -25, scale: 1 },
      { x: 57, y: 40, rot: 45, scale: 0.95 },
      { x: 66, y: 56, rot: -12, scale: 1 },
      { x: 38, y: 66, rot: 32, scale: 0.95 },
      { x: 53, y: 71, rot: -40, scale: 1 },
    ],
  },
  {
    id: 'pepperoni',
    label: 'Smoked Pepperoni',
    price: 95,
    veg: false,
    swatch: '#b83227',
    sprite: '/images/demos/pizza/toppings/pepperoni.webp',
    sizePct: 10.2,
    pieces: [
      { x: 38, y: 33, rot: 12, scale: 1 },
      { x: 58, y: 31, rot: -15, scale: 0.95 },
      { x: 49, y: 46, rot: 22, scale: 1.05 },
      { x: 31, y: 54, rot: -8, scale: 1 },
      { x: 67, y: 52, rot: 16, scale: 1 },
      { x: 41, y: 67, rot: -20, scale: 0.95 },
      { x: 58, y: 68, rot: 9, scale: 0.95 },
    ],
  },
  {
    id: 'hot-honey',
    label: 'Hot Honey Drizzle',
    price: 45,
    veg: true,
    swatch: '#e08e26',
    sprite: '/images/demos/pizza/toppings/honey-drizzle.webp',
    sizePct: 100,
    isOverlay: true,
    pieces: [{ x: 50, y: 50, rot: 0, scale: 1 }],
  },
];
