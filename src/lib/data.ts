export type Category = 'all' | 'coffee' | 'mains' | 'pastry' | 'dessert' | 'drinks';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: Exclude<Category, 'all'>;
  image: string;
  badge?: string;
  popular?: boolean;
  prepMinutes: number;
}

export interface Review {
  id: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  avatar: string;
}

export interface OrderStatus {
  id: string;
  items: string;
  status: 'preparing' | 'ready' | 'served' | 'completed';
  eta: string;
  total: number;
  table?: string;
}

export const formatIDR = (n: number) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);

export const menuItems: MenuItem[] = [
  {
    id: 'butterscotch',
    name: 'Butterscotch Brew',
    description: 'House espresso, silky steamed milk, and buttery caramel notes.',
    price: 42000,
    category: 'coffee',
    image: '/images/butterscotch.jpg',
    badge: 'Best Seller',
    popular: true,
    prepMinutes: 6,
  },
  {
    id: 'latte',
    name: 'Single Origin Latte',
    description: 'Seasonal beans, microfoam, and balanced sweetness.',
    price: 38000,
    category: 'coffee',
    image: '/images/latte.jpg',
    popular: true,
    prepMinutes: 5,
  },
  {
    id: 'cappuccino',
    name: 'Classic Cappuccino',
    description: 'Equal parts espresso, steamed milk, and airy foam.',
    price: 36000,
    category: 'coffee',
    image: '/images/cappuccino.jpg',
    prepMinutes: 5,
  },
  {
    id: 'matcha',
    name: 'Ceremonial Matcha',
    description: 'Stone-ground matcha whisked with oat milk.',
    price: 45000,
    category: 'coffee',
    image: '/images/matcha.jpg',
    prepMinutes: 7,
  },
  {
    id: 'iced-coffee',
    name: 'Cold Brew Tonic',
    description: 'Slow-steeped cold brew over ice with citrus tonic.',
    price: 40000,
    category: 'coffee',
    image: '/images/iced-coffee.jpg',
    badge: 'Refreshing',
    prepMinutes: 4,
  },
  {
    id: 'omurice',
    name: 'Signature Omurice',
    description: 'Fluffy omelette over savory fried rice with house demi-glace.',
    price: 68000,
    category: 'mains',
    image: '/images/hero-food.jpg',
    badge: 'Chef Pick',
    popular: true,
    prepMinutes: 18,
  },
  {
    id: 'avocado',
    name: 'Garden Avocado Toast',
    description: 'Sourdough, smashed avocado, chili flakes, soft egg.',
    price: 55000,
    category: 'mains',
    image: '/images/avocado-toast.jpg',
    prepMinutes: 12,
  },
  {
    id: 'pancakes',
    name: 'Buttermilk Pancakes',
    description: 'Stack of fluffy pancakes, maple butter, seasonal berries.',
    price: 58000,
    category: 'mains',
    image: '/images/pancakes.jpg',
    badge: 'Brunch',
    prepMinutes: 15,
  },
  {
    id: 'pasta',
    name: 'Creamy Carbonara',
    description: 'Spaghetti, guanciale, pecorino, cracked black pepper.',
    price: 72000,
    category: 'mains',
    image: '/images/pasta.jpg',
    prepMinutes: 16,
  },
  {
    id: 'sandwich',
    name: 'Clubhouse Sandwich',
    description: 'Triple-decker turkey, bacon, egg, fries on the side.',
    price: 65000,
    category: 'mains',
    image: '/images/sandwich.jpg',
    prepMinutes: 14,
  },
  {
    id: 'salad',
    name: 'Garden Caesar Bowl',
    description: 'Crisp romaine, parmesan, croutons, house anchovy dressing.',
    price: 52000,
    category: 'mains',
    image: '/images/salad.jpg',
    prepMinutes: 10,
  },
  {
    id: 'croissant',
    name: 'Butter Croissant',
    description: 'Laminated layers, baked fresh every morning.',
    price: 28000,
    category: 'pastry',
    image: '/images/croissant.jpg',
    badge: 'Morning',
    prepMinutes: 2,
  },
  {
    id: 'cake',
    name: 'Dark Chocolate Slice',
    description: '70% cacao ganache with sea salt crumble.',
    price: 48000,
    category: 'dessert',
    image: '/images/cake.jpg',
    prepMinutes: 3,
  },
  {
    id: 'tiramisu',
    name: 'Classic Tiramisu',
    description: 'Espresso-soaked ladyfingers, mascarpone, cocoa dust.',
    price: 52000,
    category: 'dessert',
    image: '/images/tiramisu.jpg',
    badge: 'Sweet',
    popular: true,
    prepMinutes: 3,
  },
  {
    id: 'juice',
    name: 'Fresh Orange Press',
    description: 'Cold-pressed Valencia oranges, no added sugar.',
    price: 32000,
    category: 'drinks',
    image: '/images/juice.jpg',
    prepMinutes: 3,
  },
];

export const reviews: Review[] = [
  {
    id: '1',
    name: 'Alya Putri',
    role: 'Regular · Table 12',
    rating: 5,
    text: 'Scan QR, order, and the Butterscotch arrives before I finish my emails. The omurice is unreal.',
    avatar: 'AP',
  },
  {
    id: '2',
    name: 'Raka Wijaya',
    role: 'Remote worker',
    rating: 5,
    text: 'Quiet corners, fast QR ordering, and baristas who actually care about extraction. My third-place office.',
    avatar: 'RW',
  },
  {
    id: '3',
    name: 'Sinta Dewi',
    role: 'Weekend brunch',
    rating: 4,
    text: 'Love tracking the order live. Food comes hot, presentation is always Instagram-ready.',
    avatar: 'SD',
  },
];

export const sampleOrders: OrderStatus[] = [
  {
    id: 'TO-2841',
    items: 'Butterscotch Brew ×2, Omurice',
    status: 'preparing',
    eta: '8 min',
    total: 152000,
    table: 'A7',
  },
  {
    id: 'TO-2836',
    items: 'Matcha, Croissant',
    status: 'ready',
    eta: 'Ready',
    total: 73000,
    table: 'B2',
  },
  {
    id: 'TO-2820',
    items: 'Latte ×3',
    status: 'completed',
    eta: 'Done',
    total: 114000,
  },
];

export const categories: { id: Category; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'coffee', label: 'Coffee' },
  { id: 'mains', label: 'Mains' },
  { id: 'pastry', label: 'Pastry' },
  { id: 'dessert', label: 'Dessert' },
  { id: 'drinks', label: 'Drinks' },
];
