/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import { 
  User, Product, Category, Brand, Review, Coupon, Order, 
  SupportTicket, AuditLog, AppNotification, Blog 
} from './src/types';

// Standard DB structures inside a file or memory
const DB_FILE = path.join(process.cwd(), 'server-db.json');

interface LocalDB {
  users: User[];
  products: Product[];
  categories: Category[];
  brands: Brand[];
  reviews: Review[];
  coupons: Coupon[];
  orders: Order[];
  tickets: SupportTicket[];
  auditLogs: AuditLog[];
  notifications: AppNotification[];
  blogs: Blog[];
}

// Default Seed Data
const DEFAULT_CATEGORIES: Category[] = [
  { id: 'electronics', name: 'Electronics', description: 'Premium computers, smartphones, and audio gear', slug: 'electronics', image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80' },
  { id: 'apparel', name: 'Apparel & Fashion', description: 'Designer apparel, premium shoes and performance wear', slug: 'apparel', image: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=500&auto=format&fit=crop&q=80' },
  { id: 'accessories', name: 'Premium Accessories', description: 'Luxury watches, leather goods, and tech companions', slug: 'accessories', image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=80' },
  { id: 'home', name: 'Home & Living', description: 'Modern household appliances and designer workspace tools', slug: 'home', image: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=500&auto=format&fit=crop&q=80' }
];

const DEFAULT_BRANDS: Brand[] = [
  { id: 'apple', name: 'Apple', description: 'Think different. Premium design meets peak hardware.', slug: 'apple', logo: 'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=300&auto=format&fit=crop&q=80' },
  { id: 'nike', name: 'Nike', description: 'Just do it. Iconic sneakers and performance apparel.', slug: 'nike', logo: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&auto=format&fit=crop&q=80' },
  { id: 'sony', name: 'Sony', description: 'Premium audio systems and high-end entertainment tech.', slug: 'sony', logo: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300&auto=format&fit=crop&q=80' },
  { id: 'keychron', name: 'Keychron', description: 'Exceptional customizable mechanical keyboards for typing bliss.', slug: 'keychron', logo: 'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=300&auto=format&fit=crop&q=80' }
];

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Apple iPhone 15 Pro Max',
    description: 'Forged in titanium and featuring the groundbreaking A17 Pro chip, a customizable Action button, and the most powerful iPhone camera system ever.',
    categoryId: 'electronics',
    brandId: 'apple',
    price: 1199.00,
    oldPrice: 1299.00,
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=800&auto=format&fit=crop&q=80'
    ],
    rating: 4.8,
    ratingCount: 142,
    specs: [
      { name: 'Processor', value: 'A17 Pro Chip with 6-core GPU' },
      { name: 'Camera', value: '48MP Main, Ultra Wide, and 5x Telephoto' },
      { name: 'Material', value: 'Aerospace-grade Titanium design' },
      { name: 'Display', value: '6.7-inch Super Retina XDR OLED' }
    ],
    sku: 'AAPL-IP15PM-256-TI',
    stock: 24,
    sizes: ['128GB', '256GB', '512GB', '1TB'],
    colors: ['Natural Titanium', 'Blue Titanium', 'White Titanium', 'Black Titanium'],
    tags: ['smartphone', 'mobile', 'ios', 'ios17', 'titanium'],
    isFeatured: true,
    hasVariants: true,
    faqs: [
      { question: 'Is the charger included in the box?', answer: 'No, Apple only includes a USB-C charging cable in the box to support environmental goals. Adapters are sold separately.' },
      { question: 'What is the titanium build advantage?', answer: 'Titanium is lighter and stronger than previous stainless steel designs, making this the lightest Pro model iPhone ever while maintaining excellent structural integrity.' }
    ]
  },
  {
    id: 'prod-2',
    name: 'Apple MacBook Pro 14" M3',
    description: 'The ultimate portable powerhouse. Powered by the next-generation M3 chip, this laptop delivers stunning speed, up to 22 hours of battery life, and a brilliant Liquid Retina XDR display.',
    categoryId: 'electronics',
    brandId: 'apple',
    price: 1599.00,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?w=800&auto=format&fit=crop&q=80'
    ],
    rating: 4.9,
    ratingCount: 88,
    specs: [
      { name: 'Processor', value: 'Apple M3 Chip with 8-core CPU' },
      { name: 'Memory', value: '8GB / 16GB / 24GB Unified Memory' },
      { name: 'Storage', value: '512GB / 1TB SSD' },
      { name: 'Display', value: '14.2-inch Liquid Retina XDR' }
    ],
    sku: 'AAPL-MBP14M3-512',
    stock: 12,
    sizes: ['512GB SSD', '1TB SSD'],
    colors: ['Space Gray', 'Silver'],
    tags: ['laptop', 'computer', 'macos', 'm3', 'creative'],
    isFeatured: true,
    hasVariants: true,
    faqs: [
      { question: 'What is the battery life of this MacBook Pro?', answer: 'This MacBook Pro offers up to 22 hours of Apple TV app movie playback or up to 15 hours of wireless web browsing.' }
    ]
  },
  {
    id: 'prod-3',
    name: 'Nike Air Max Pulse Premium',
    description: 'The Air Max Pulse pulls inspiration from the London music scene, bringing an underground touch to the iconic Air Max line. Texturised leather wraps above a point-loaded Air unit for top-tier comfort.',
    categoryId: 'apparel',
    brandId: 'nike',
    price: 150.00,
    oldPrice: 180.00,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&auto=format&fit=crop&q=80'
    ],
    rating: 4.6,
    ratingCount: 310,
    specs: [
      { name: 'Cushioning', value: 'Point-loaded Nike Air system' },
      { name: 'Upper Material', value: 'Breathable textile with leather overlays' },
      { name: 'Style', value: 'London Underground / Streetwear' }
    ],
    sku: 'NIKE-AMP-BLK-10',
    stock: 45,
    sizes: ['8', '9', '10', '11', '12'],
    colors: ['Anthracite Black', 'Sonic Silver', 'Crimson Red'],
    tags: ['shoes', 'sneakers', 'streetwear', 'comfort'],
    isFeatured: true,
    hasVariants: true,
    faqs: [
      { question: 'Do these sneakers run true to size?', answer: 'Yes, most customers find the Air Max Pulse runs perfectly true to Nike size specifications.' }
    ]
  },
  {
    id: 'prod-4',
    name: 'Nike Tech Fleece Windrunner Hoody',
    description: 'Combining two of our most iconic apparel designs, this full-zip hoodie is crafted from premium, lightweight Tech Fleece, offering warmth without adding unnecessary bulk.',
    categoryId: 'apparel',
    brandId: 'nike',
    price: 140.00,
    images: [
      'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=800&auto=format&fit=crop&q=80'
    ],
    rating: 4.5,
    ratingCount: 195,
    specs: [
      { name: 'Fabric', value: '66% Cotton, 34% Polyester Tech Fleece' },
      { name: 'Pockets', value: 'Zippered sleeve pocket and split kangaroo' },
      { name: 'Hood', value: 'Adjustable, deep multi-panel hood' }
    ],
    sku: 'NIKE-TFW-GY-L',
    stock: 60,
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['Heather Gray', 'Obsidian Blue', 'Core Black'],
    tags: ['hoodie', 'apparel', 'sportswear', 'fleece', 'premium-apparel'],
    isFeatured: false,
    hasVariants: true,
    faqs: [
      { question: 'Is Tech Fleece machine washable?', answer: 'Yes, wash cold on a gentle cycle, and lay flat to dry or tumble dry low for maximum fleece longevity.' }
    ]
  },
  {
    id: 'prod-5',
    name: 'Sony WH-1000XM5 Premium ANC Headphones',
    description: 'With industry-leading noise cancellation, exceptional sound quality, and crystal-clear hands-free calling, the WH-1000XM5 completely rewrites the rules for distraction-free listening.',
    categoryId: 'electronics',
    brandId: 'sony',
    price: 399.00,
    oldPrice: 429.00,
    images: [
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80'
    ],
    rating: 4.7,
    ratingCount: 520,
    specs: [
      { name: 'ANC', value: 'Auto NC Optimizer with 8 microphones' },
      { name: 'Driver', value: '30mm specially designed unit' },
      { name: 'Battery Life', value: 'Up to 30 hours with ANC enabled' },
      { name: 'Connection', value: 'Bluetooth 5.2 multipoint pairing' }
    ],
    sku: 'SONY-WH1000XM5-BLK',
    stock: 5, // Low stock to trigger alert in admin!
    sizes: ['Standard'],
    colors: ['Midnight Black', 'Platinum Silver', 'Navy Blue'],
    tags: ['audio', 'headphones', 'anc', 'wireless', 'music'],
    isFeatured: true,
    hasVariants: true,
    faqs: [
      { question: 'Does it support wired listening if the battery dies?', answer: 'Yes, a premium 3.5mm stereo connector cable is included in the box for high-res wired listening.' }
    ]
  },
  {
    id: 'prod-6',
    name: 'Keychron Q1 Max Mechanical Keyboard',
    description: 'A fully customizable mechanical keyboard with premium double-gasket design, full CNC aluminum body, hot-swappable switches, south-facing RGB, and ultra-smooth typing acoustics.',
    categoryId: 'electronics',
    brandId: 'keychron',
    price: 199.00,
    images: [
      'https://images.unsplash.com/photo-1618384887929-16ec33fab9ef?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=80'
    ],
    rating: 4.8,
    ratingCount: 64,
    specs: [
      { name: 'Layout', value: '75% Compact layout' },
      { name: 'Material', value: 'Full CNC anodized aluminum body' },
      { name: 'Switches', value: 'Hot-swappable Gateron Jupiter Brown' },
      { name: 'Acoustics', value: 'Double-gasket silicone shock pads' }
    ],
    sku: 'KEYC-Q1M-BRN',
    stock: 15,
    sizes: ['Barebone', 'Fully Assembled'],
    colors: ['Carbon Black', 'Retro Shell', 'Navy Space'],
    tags: ['keyboard', 'custom', 'desksetup', 'mechanical', 'rgb'],
    isFeatured: false,
    hasVariants: true,
    faqs: [
      { question: 'Is it compatible with both macOS and Windows?', answer: 'Yes, it has a dedicated physical toggle switch on the back and comes with keycaps for both Mac and Windows layouts.' }
    ]
  },
  {
    id: 'prod-7',
    name: 'Apple Watch Ultra 2 Titanium',
    description: 'The ultimate rugged and capable sports watch, featuring a stunning aerospace titanium chassis, double tap gesture, brightest ever Always-On Retina display, and 36-hour athletic battery life.',
    categoryId: 'accessories',
    brandId: 'apple',
    price: 799.00,
    images: [
      'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1517502884422-41eaaced0168?w=800&auto=format&fit=crop&q=80'
    ],
    rating: 4.9,
    ratingCount: 38,
    specs: [
      { name: 'Chassis', value: '49mm Aerospace-grade Titanium' },
      { name: 'Battery', value: 'Up to 36 hours (72 hours on Low Power)' },
      { name: 'Brightness', value: '3,000 nits peak display' },
      { name: 'GPS', value: 'Precision dual-frequency GPS' }
    ],
    sku: 'AAPL-WATCHU2-TI',
    stock: 18,
    sizes: ['Standard 49mm'],
    colors: ['Indigo Loop', 'Trail Loop Black', 'Ocean Band Orange'],
    tags: ['smartwatch', 'apple-watch', 'sports', 'titanium', 'outdoor'],
    isFeatured: true,
    hasVariants: true,
    faqs: [
      { question: 'What is the diving depth rating?', answer: 'It is water-resistant up to 100 meters, and certified for recreational scuba diving down to 40 meters with the Depth app.' }
    ]
  },
  {
    id: 'prod-8',
    name: 'Rolex Oyster Perpetual Submariner',
    description: 'An archetype of the diver watch, featuring a robust Oystersteel construction, customizable unidirectional rotatable Cerachrom bezel, and a highly precise calibre 3235 automatic chronometer movement.',
    categoryId: 'accessories',
    brandId: 'apple', // We map under accessory or a general brand
    price: 9400.00,
    oldPrice: 9900.00,
    images: [
      'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=800&auto=format&fit=crop&q=80',
      'https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=800&auto=format&fit=crop&q=80'
    ],
    rating: 4.9,
    ratingCount: 15,
    specs: [
      { name: 'Material', value: 'Oystersteel (904L stainless alloy)' },
      { name: 'Movement', value: 'Perpetual mechanical automatic calibre 3235' },
      { name: 'Power Reserve', value: 'Approximately 70 hours' },
      { name: 'Water Resistance', value: 'Waterproof to 300 meters (1,000 feet)' }
    ],
    sku: 'RLX-OP-SUB-OYS',
    stock: 2, // Rare, ultra low stock!
    sizes: ['41mm Case'],
    colors: ['Oystersteel Black', 'Green Starbucks'],
    tags: ['watch', 'luxury', 'automatic', 'swiss', 'premium'],
    isFeatured: true,
    hasVariants: true,
    faqs: [
      { question: 'Is a certificate of authenticity provided?', answer: 'Yes, every luxury Swiss watch includes an official chronometer certification card, warranty manual, and branded leather box.' }
    ]
  }
];

const DEFAULT_REVIEWS: Review[] = [
  { id: 'rev-1', productId: 'prod-1', userName: 'Alexander Mitchell', rating: 5, title: 'Incredible Titanium Build', comment: 'The weight difference between this and my old 13 Pro is massive! The natural titanium is gorgeous, and the battery life has been outstanding so far.', verifiedPurchase: true, createdAt: '2026-06-28T14:20:00Z' },
  { id: 'rev-2', productId: 'prod-1', userName: 'Sophia Patel', rating: 4, title: 'Outstanding Camera, Expensive', comment: 'The 5x zoom works flawlessly for travel. My only complaint is the lack of a charging brick at this steep price tag.', verifiedPurchase: true, createdAt: '2026-06-15T09:30:00Z' },
  { id: 'rev-3', productId: 'prod-3', userName: 'Jordan K.', rating: 5, title: 'Like Walking on Clouds', comment: 'I wear these for everyday urban commuting and walking around London. They look sleek, feel great, and the point-loaded cushion is bouncy!', verifiedPurchase: true, createdAt: '2026-07-01T18:45:00Z' },
  { id: 'rev-4', productId: 'prod-5', userName: 'Emma Watson', rating: 5, title: 'Silent Bliss', comment: 'Best noise cancelling headphones on the market. Perfect for office environments, study sessions, and airport terminal noise.', verifiedPurchase: true, createdAt: '2026-06-20T11:00:00Z' }
];

const DEFAULT_COUPONS: Coupon[] = [
  { code: 'NEXWELCOME', discountType: 'percentage', value: 10, minCartAmount: 50, expiryDate: '2027-12-31', active: true },
  { code: 'SAVEMORE50', discountType: 'fixed', value: 50, minCartAmount: 300, maxDiscount: 50, expiryDate: '2027-12-31', active: true },
  { code: 'VIPAPPLE', discountType: 'percentage', value: 5, minCartAmount: 700, expiryDate: '2027-12-31', active: true }
];

const DEFAULT_BLOGS: Blog[] = [
  {
    id: 'blog-1',
    title: 'The Titanium Era: Inside the Craftsmanship of Modern Flagships',
    excerpt: 'Why smartphone makers are shifting away from stainless steel towards aerospace titanium alloys, and what it means for your daily tech usage.',
    content: 'For years, smartphone manufacturers have relied on aluminum and stainless steel for chassis design. But with recent announcements, the industry is entering the Titanium Era. In this post, we explore how aerospace alloys are treated, machined, and optimized. Titanium offers double the strength-to-weight ratio compared to stainless steel. However, crafting it requires high-precision vacuum smelting and nano-coating layers. The result is a lighter, more tactile device that feels incredibly premium in the palm of your hand, while easily absorbing shock drops.',
    author: 'Marcus Vance',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=800&auto=format&fit=crop&q=80',
    category: 'Tech Insights',
    createdAt: '2026-06-29',
    readTime: '4 min'
  },
  {
    id: 'blog-2',
    title: 'Sneaker Science: Cushioning Innovations Transforming Modern Footwear',
    excerpt: 'From pressurized air pockets to complex custom foams, we analyze how the latest urban and athletic footwear is designed for long-term comfort.',
    content: 'Footwear tech is advancing faster than ever. What makes modern sneakers like the Air Max Pulse so comfortable for long walks on hard pavement? It is a blend of mechanical point-loading and chemical foam synthesis. When your heel impacts the ground, the mechanical point-loaded capsule absorbs the initial force, transferring it gracefully into a micro-cellular carrier foam that returns kinetic energy back into your step. In this in-depth guide, we interview foot biomechanics experts to unpack how materials science is reshaping the daily commute.',
    author: 'Elena Rostova',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
    category: 'Lifestyle',
    createdAt: '2026-07-01',
    readTime: '5 min'
  }
];

// Seed Admin Credentials
const ADMIN_USER: User = {
  id: 'admin-1',
  name: 'Vlog Life Admin',
  email: 'vloglife643@gmail.com', // Bootstrapped Admin from user runtime
  role: 'Admin',
  addresses: [
    { id: 'addr-admin', title: 'Corporate Headquarters', fullName: 'Vlog Life Corp', street: '100 Infinite Loop, Building 3', city: 'Cupertino', state: 'CA', postalCode: '95014', country: 'United States', phone: '+14085550190', isDefault: true }
  ],
  wishlist: [],
  compareList: [],
  createdAt: '2026-01-01T00:00:00Z'
};

const DEFAULT_USERS: User[] = [
  ADMIN_USER,
  {
    id: 'cust-1',
    name: 'John Customer',
    email: 'customer@nexcart.com',
    role: 'Customer',
    addresses: [
      { id: 'addr-1', title: 'Home Sweet Home', fullName: 'John Customer', street: '123 Meadow Lane', city: 'New York', state: 'NY', postalCode: '10001', country: 'United States', phone: '+15551234567', isDefault: true }
    ],
    wishlist: ['prod-1', 'prod-5'],
    compareList: [],
    createdAt: '2026-06-01T12:00:00Z'
  }
];

const DEFAULT_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    userId: 'cust-1',
    customerName: 'John Customer',
    customerEmail: 'customer@nexcart.com',
    items: [
      { productId: 'prod-1', name: 'Apple iPhone 15 Pro Max', image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=300&auto=format&fit=crop&q=80', price: 1199.00, quantity: 1, selectedColor: 'Natural Titanium', selectedSize: '256GB' },
      { productId: 'prod-3', name: 'Nike Air Max Pulse Premium', image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&auto=format&fit=crop&q=80', price: 150.00, quantity: 1, selectedColor: 'Anthracite Black', selectedSize: '10' }
    ],
    subtotal: 1349.00,
    discount: 10.00,
    tax: 107.12,
    shipping: 15.00,
    total: 1461.12,
    status: 'Delivered',
    paymentDetails: {
      id: 'pay-101',
      method: 'Card',
      transactionId: 'TXN-74819204',
      referenceNumber: 'REF-RolexSub-002',
      status: 'Success',
      log: 'Visa Authorized: Card ending 4111. Auth Code: 83921. Gateway: DummyPaymentService.'
    },
    shippingAddress: { id: 'addr-1', title: 'Home Sweet Home', fullName: 'John Customer', street: '123 Meadow Lane', city: 'New York', state: 'NY', postalCode: '10001', country: 'United States', phone: '+15551234567', isDefault: true },
    createdAt: '2026-06-20T10:14:00Z',
    trackingNumber: 'TRK-938104829',
    timeline: [
      { title: 'Order Delivered', description: 'Package handed off directly to resident.', timestamp: '2026-06-23T15:30:00Z' },
      { title: 'Out for Delivery', description: 'Carrier out for delivery in NY postal area.', timestamp: '2026-06-23T08:00:00Z' },
      { title: 'Shipped from Hub', description: 'Transited through logistics center in Elizabeth, NJ.', timestamp: '2026-06-21T11:45:00Z' },
      { title: 'Order Processed', description: 'Warehouse picked, packed, and labeled order.', timestamp: '2026-06-20T14:30:00Z' },
      { title: 'Order Confirmed', description: 'Payment cleared successfully.', timestamp: '2026-06-20T10:15:00Z' }
    ]
  },
  {
    id: 'ord-1002',
    userId: 'cust-1',
    customerName: 'John Customer',
    customerEmail: 'customer@nexcart.com',
    items: [
      { productId: 'prod-5', name: 'Sony WH-1000XM5 Premium ANC Headphones', image: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=300&auto=format&fit=crop&q=80', price: 399.00, quantity: 1, selectedColor: 'Midnight Black', selectedSize: 'Standard' }
    ],
    subtotal: 399.00,
    discount: 0.00,
    tax: 31.92,
    shipping: 0.00,
    total: 430.92,
    status: 'Shipped',
    paymentDetails: {
      id: 'pay-102',
      method: 'UPI',
      transactionId: 'TXN-902847291',
      referenceNumber: 'REF-UPIGate-992',
      status: 'Success',
      log: 'UPI Cleared: VPA: john@okaxis. Transaction Reference: 481903829.'
    },
    shippingAddress: { id: 'addr-1', title: 'Home Sweet Home', fullName: 'John Customer', street: '123 Meadow Lane', city: 'New York', state: 'NY', postalCode: '10001', country: 'United States', phone: '+15551234567', isDefault: true },
    createdAt: '2026-07-02T16:45:00Z',
    trackingNumber: 'TRK-481920491',
    timeline: [
      { title: 'Shipped from Warehouse', description: 'Handed over to carrier for overnight delivery.', timestamp: '2026-07-03T02:30:00Z' },
      { title: 'Order Confirmed', description: 'Payment cleared via instant UPI settlement.', timestamp: '2026-07-02T16:46:00Z' }
    ]
  }
];

const DEFAULT_TICKETS: SupportTicket[] = [
  { id: 'tkt-1', userId: 'cust-1', userName: 'John Customer', subject: 'Tracking status not updating', category: 'Delivery', message: 'Hi support team, my Sony WH-1000XM5 shows as Shipped but the tracking link does not show details yet on FedEx. Can you please check for me?', status: 'In-Progress', createdAt: '2026-07-02T22:00:00Z', replies: [
    { senderName: 'NexCart System Auto-Responder', message: 'Hello John, your ticket has been successfully logged. Our agent is investigating the transit status with the carrier.', createdAt: '2026-07-02T22:01:00Z' }
  ]}
];

const DEFAULT_NOTIFICATIONS: AppNotification[] = [
  { id: 'not-1', title: 'Welcome to NexCart Premium', message: 'Experience high-performance, seamless shopping styled with precision. Check out our New Arrivals!', type: 'success', read: false, createdAt: '2026-07-03T01:00:00Z' }
];

const DEFAULT_AUDIT_LOGS: AuditLog[] = [
  { id: 'log-1', action: 'System Initialized', performedBy: 'System Engine', timestamp: '2026-07-03T00:00:00Z', details: 'Pre-seeded database with electronics, apparel, coupons and initial customer profiles.' }
];

// Load or Initialize DB
function loadDB(): LocalDB {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      if (!parsed.blogs) {
        parsed.blogs = DEFAULT_BLOGS;
      }
      return parsed;
    }
  } catch (err) {
    console.error('Error loading DB, utilizing default seed data instead:', err);
  }
  
  // Create default db
  const initialDB: LocalDB = {
    users: DEFAULT_USERS,
    products: DEFAULT_PRODUCTS,
    categories: DEFAULT_CATEGORIES,
    brands: DEFAULT_BRANDS,
    reviews: DEFAULT_REVIEWS,
    coupons: DEFAULT_COUPONS,
    orders: DEFAULT_ORDERS,
    tickets: DEFAULT_TICKETS,
    auditLogs: DEFAULT_AUDIT_LOGS,
    notifications: DEFAULT_NOTIFICATIONS,
    blogs: DEFAULT_BLOGS
  };
  saveDB(initialDB);
  return initialDB;
}

function saveDB(db: LocalDB) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to DB file:', err);
  }
}

// Instantiate database
const dbStore = loadDB();

// Helper to log administrative audits
function addAuditLog(action: string, performedBy: string, details: string) {
  const newLog: AuditLog = {
    id: `log-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    action,
    performedBy,
    timestamp: new Date().toISOString(),
    details
  };
  dbStore.auditLogs.unshift(newLog);
  saveDB(dbStore);
}

// Express initialization
async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // ==================== AUTH API ====================
  app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required.' });
    }
    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = dbStore.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (existingUser) {
      return res.status(400).json({ message: 'A user with this email address already exists.' });
    }
    
    // Automatically make the bootstrapped email Admin, others are Customer
    const role = normalizedEmail === 'vloglife643@gmail.com' ? 'Admin' : 'Customer';
    
    const newUser: User = {
      id: `usr-${Date.now()}`,
      name,
      email: normalizedEmail,
      role,
      addresses: [],
      wishlist: [],
      compareList: [],
      createdAt: new Date().toISOString()
    };
    
    dbStore.users.push(newUser);
    saveDB(dbStore);
    addAuditLog('User Registered', newUser.name, `New account created for ${newUser.email} with role ${role}.`);
    
    res.status(201).json(newUser);
  });

  app.post('/api/auth/login', (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }
    const normalizedEmail = email.toLowerCase().trim();
    const user = dbStore.users.find(u => u.email.toLowerCase() === normalizedEmail);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials. User not found.' });
    }
    
    // In dummy mode, passwords always clear successfully to give an effortless demo experience
    res.json(user);
  });

  app.post('/api/auth/profile/update', (req, res) => {
    const { userId, name, email } = req.body;
    const user = dbStore.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (name) user.name = name;
    if (email) user.email = email.toLowerCase().trim();
    saveDB(dbStore);
    res.json(user);
  });

  app.post('/api/auth/address/save', (req, res) => {
    const { userId, address } = req.body;
    const user = dbStore.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    
    if (address.id) {
      // Edit existing
      const idx = user.addresses.findIndex(a => a.id === address.id);
      if (idx !== -1) {
        user.addresses[idx] = { ...user.addresses[idx], ...address };
      }
    } else {
      // Add new
      const newAddr = {
        ...address,
        id: `addr-${Date.now()}`,
        isDefault: user.addresses.length === 0 ? true : address.isDefault
      };
      
      if (newAddr.isDefault) {
        user.addresses.forEach(a => a.isDefault = false);
      }
      user.addresses.push(newAddr);
    }
    
    saveDB(dbStore);
    res.json(user);
  });

  app.post('/api/auth/address/delete', (req, res) => {
    const { userId, addressId } = req.body;
    const user = dbStore.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    user.addresses = user.addresses.filter(a => a.id !== addressId);
    if (user.addresses.length > 0 && !user.addresses.some(a => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    saveDB(dbStore);
    res.json(user);
  });

  app.post('/api/auth/wishlist/toggle', (req, res) => {
    const { userId, productId } = req.body;
    const user = dbStore.users.find(u => u.id === userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }
    if (user.wishlist.includes(productId)) {
      user.wishlist = user.wishlist.filter(id => id !== productId);
    } else {
      user.wishlist.push(productId);
    }
    saveDB(dbStore);
    res.json(user);
  });

  // ==================== CATALOG API ====================
  app.get('/api/products', (req, res) => {
    res.json(dbStore.products);
  });

  app.get('/api/categories', (req, res) => {
    res.json(dbStore.categories);
  });

  app.get('/api/brands', (req, res) => {
    res.json(dbStore.brands);
  });

  app.post('/api/admin/products/save', (req, res) => {
    const product = req.body;
    if (!product.name || !product.categoryId || !product.brandId || product.price === undefined) {
      return res.status(400).json({ message: 'Required fields missing: Name, Category, Brand, Price.' });
    }
    
    if (product.id) {
      const idx = dbStore.products.findIndex(p => p.id === product.id);
      if (idx !== -1) {
        dbStore.products[idx] = { ...dbStore.products[idx], ...product };
        addAuditLog('Product Updated', 'Admin Panel', `Product ${product.name} (SKU: ${product.sku}) updated.`);
      } else {
        return res.status(404).json({ message: 'Product to edit was not found.' });
      }
    } else {
      const newProduct: Product = {
        ...product,
        id: `prod-${Date.now()}`,
        rating: 5.0,
        ratingCount: 0,
        faqs: product.faqs || [],
        specs: product.specs || [],
        tags: product.tags || [],
        images: product.images && product.images.length ? product.images : ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80']
      };
      dbStore.products.push(newProduct);
      addAuditLog('Product Created', 'Admin Panel', `New product ${newProduct.name} created.`);
    }
    
    saveDB(dbStore);
    res.json(dbStore.products);
  });

  app.delete('/api/admin/products/:id', (req, res) => {
    const { id } = req.params;
    const p = dbStore.products.find(p => p.id === id);
    if (p) {
      dbStore.products = dbStore.products.filter(item => item.id !== id);
      saveDB(dbStore);
      addAuditLog('Product Deleted', 'Admin Panel', `Product ${p.name} (SKU: ${p.sku}) removed.`);
      res.json({ success: true, message: 'Product deleted.' });
    } else {
      res.status(404).json({ message: 'Product not found.' });
    }
  });

  // ==================== REVIEWS API ====================
  app.post('/api/reviews/submit', (req, res) => {
    const { productId, userName, rating, title, comment } = req.body;
    if (!productId || !userName || !rating || !comment) {
      return res.status(400).json({ message: 'Product ID, name, rating and comments are required.' });
    }
    
    const newReview: Review = {
      id: `rev-${Date.now()}`,
      productId,
      userName,
      rating: Number(rating),
      title: title || 'Recommended',
      comment,
      verifiedPurchase: true,
      createdAt: new Date().toISOString()
    };
    
    dbStore.reviews.push(newReview);
    
    // Re-calculate product ratings average
    const product = dbStore.products.find(p => p.id === productId);
    if (product) {
      const productReviews = dbStore.reviews.filter(r => r.productId === productId);
      const totalRating = productReviews.reduce((sum, r) => sum + r.rating, 0);
      product.ratingCount = productReviews.length;
      product.rating = parseFloat((totalRating / productReviews.length).toFixed(1));
    }
    
    saveDB(dbStore);
    res.json({ reviews: dbStore.reviews.filter(r => r.productId === productId), product });
  });

  app.get('/api/reviews/:productId', (req, res) => {
    const list = dbStore.reviews.filter(r => r.productId === req.params.productId);
    res.json(list);
  });

  // ==================== COUPONS API ====================
  app.get('/api/coupons', (req, res) => {
    res.json(dbStore.coupons);
  });

  app.post('/api/coupons/validate', (req, res) => {
    const { code, cartAmount } = req.body;
    if (!code) return res.status(400).json({ message: 'Code is required.' });
    const coupon = dbStore.coupons.find(c => c.code.toUpperCase() === code.toUpperCase().trim() && c.active);
    if (!coupon) {
      return res.status(400).json({ message: 'Coupon code is invalid or expired.' });
    }
    if (cartAmount < coupon.minCartAmount) {
      return res.status(400).json({ message: `This coupon requires a minimum cart total of $${coupon.minCartAmount}.` });
    }
    res.json(coupon);
  });

  app.post('/api/admin/coupons/save', (req, res) => {
    const cp = req.body;
    if (!cp.code || !cp.discountType || !cp.value) {
      return res.status(400).json({ message: 'Required coupon fields missing.' });
    }
    const existingIdx = dbStore.coupons.findIndex(c => c.code.toUpperCase() === cp.code.toUpperCase().trim());
    if (existingIdx !== -1) {
      dbStore.coupons[existingIdx] = { ...dbStore.coupons[existingIdx], ...cp };
    } else {
      dbStore.coupons.push({
        ...cp,
        active: true
      });
    }
    saveDB(dbStore);
    res.json(dbStore.coupons);
  });

  app.post('/api/admin/coupons/toggle', (req, res) => {
    const { code } = req.body;
    const c = dbStore.coupons.find(coupon => coupon.code === code);
    if (c) {
      c.active = !c.active;
      saveDB(dbStore);
      res.json(dbStore.coupons);
    } else {
      res.status(404).json({ message: 'Coupon not found.' });
    }
  });

  // ==================== ORDERS & GUEST CART MERGING & PAYMENTS ====================
  app.get('/api/orders', (req, res) => {
    res.json(dbStore.orders);
  });

  app.post('/api/orders/create', (req, res) => {
    const orderData = req.body;
    if (!orderData.items || !orderData.items.length || !orderData.shippingAddress) {
      return res.status(400).json({ message: 'Items and shipping address are required to place an order.' });
    }
    
    const newOrder: Order = {
      ...orderData,
      id: `ord-${1000 + dbStore.orders.length + 1}`,
      createdAt: new Date().toISOString(),
      trackingNumber: `TRK-${Math.floor(100000000 + Math.random() * 900000000)}`,
      timeline: [
        { title: 'Order Placed', description: 'Order was successfully recorded in the database.', timestamp: new Date().toISOString() }
      ]
    };

    // Deduct inventory
    newOrder.items.forEach((item: any) => {
      const prod = dbStore.products.find(p => p.id === item.productId);
      if (prod) {
        prod.stock = Math.max(0, prod.stock - item.quantity);
        if (prod.stock <= 5) {
          // Trigger automatic low stock notification for Admins
          dbStore.notifications.unshift({
            id: `not-stock-${Date.now()}`,
            title: 'Low Stock Warning',
            message: `Product "${prod.name}" (SKU: ${prod.sku}) inventory has dropped to ${prod.stock} units!`,
            type: 'warning',
            read: false,
            createdAt: new Date().toISOString()
          });
        }
      }
    });

    dbStore.orders.unshift(newOrder);
    saveDB(dbStore);
    addAuditLog('Order Placed', orderData.customerName, `Order ${newOrder.id} placed for a total of $${newOrder.total.toFixed(2)}.`);
    
    res.status(201).json(newOrder);
  });

  app.post('/api/orders/update-status', (req, res) => {
    const { orderId, status, timelineTitle, timelineDesc } = req.body;
    const order = dbStore.orders.find(o => o.id === orderId);
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }
    
    order.status = status;
    order.timeline.unshift({
      title: timelineTitle || `Status updated to ${status}`,
      description: timelineDesc || `Order state is now marked as ${status}.`,
      timestamp: new Date().toISOString()
    });
    
    saveDB(dbStore);
    res.json(order);
  });

  app.post('/api/payments/charge', (req, res) => {
    const { amount, method, cardNumber, upiId, simulationMode } = req.body;
    // simulationMode: 'Success' | 'Failed' | 'Cancelled'
    
    const transactionId = `TXN-${Math.floor(10000000 + Math.random() * 90000000)}`;
    const referenceNumber = `REF-DUMMYPAY-${Math.floor(100000 + Math.random() * 900000)}`;
    
    // Custom triggers based on typical credit card endings or input strings to meet specific criteria
    let paymentStatus: 'Success' | 'Failed' | 'Cancelled' = 'Success';
    let paymentLog = '';
    
    if (simulationMode) {
      paymentStatus = simulationMode;
    } else if (cardNumber && cardNumber.endsWith('0000')) {
      paymentStatus = 'Success';
    } else if (cardNumber && cardNumber.endsWith('1111')) {
      paymentStatus = 'Failed';
    } else if (cardNumber && cardNumber.endsWith('2222')) {
      paymentStatus = 'Cancelled';
    } else if (upiId && upiId.includes('fail')) {
      paymentStatus = 'Failed';
    } else if (upiId && upiId.includes('cancel')) {
      paymentStatus = 'Cancelled';
    }

    if (paymentStatus === 'Success') {
      paymentLog = `Payment of $${amount} Authorized Successfully via dummy ${method} processing engine. Transaction ID: ${transactionId}. Reference Code: ${referenceNumber}. No credit cards were actually billed.`;
    } else if (paymentStatus === 'Failed') {
      paymentLog = `Dummy Payment Attempt Failed. Decline Code: INS_FUNDS. Gateway message: Card issuer declined transaction or invalid security code.`;
    } else {
      paymentLog = `Transaction cancelled by the client. Session cleared.`;
    }

    res.json({
      status: paymentStatus,
      transactionId,
      referenceNumber,
      log: paymentLog
    });
  });

  // ==================== BLOGS & SUPPORT TICKETS ====================
  app.get('/api/blogs', (req, res) => {
    res.json(dbStore.blogs);
  });

  app.post('/api/tickets/create', (req, res) => {
    const { userId, userName, subject, category, message } = req.body;
    const newTicket: SupportTicket = {
      id: `tkt-${Date.now()}`,
      userId,
      userName,
      subject,
      category,
      message,
      status: 'Open',
      createdAt: new Date().toISOString(),
      replies: []
    };
    dbStore.tickets.unshift(newTicket);
    saveDB(dbStore);
    res.json(newTicket);
  });

  app.get('/api/tickets', (req, res) => {
    res.json(dbStore.tickets);
  });

  app.post('/api/tickets/reply', (req, res) => {
    const { ticketId, senderName, message } = req.body;
    const ticket = dbStore.tickets.find(t => t.id === ticketId);
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found.' });
    }
    ticket.replies.push({
      senderName,
      message,
      createdAt: new Date().toISOString()
    });
    ticket.status = senderName === 'Admin Panel' ? 'Resolved' : 'In-Progress';
    saveDB(dbStore);
    res.json(ticket);
  });

  // ==================== ADMINISTRATIVE ANALYTICS ====================
  app.get('/api/admin/analytics', (req, res) => {
    // Return total metrics, charts data
    const totalOrders = dbStore.orders.length;
    const successfulOrders = dbStore.orders.filter(o => o.paymentDetails.status === 'Success');
    const totalRevenue = successfulOrders.reduce((sum, o) => sum + o.total, 0);
    const avgOrderValue = totalOrders > 0 ? (totalRevenue / totalOrders) : 0;
    
    // Group sales by day (last 7 days)
    const last7Days = Array.from({ length: 7 }).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    const chartSales = last7Days.map(day => {
      const dayOrders = dbStore.orders.filter(o => o.createdAt.startsWith(day));
      const sales = dayOrders.filter(o => o.paymentDetails.status === 'Success').reduce((sum, o) => sum + o.total, 0);
      const count = dayOrders.length;
      return {
        date: day,
        sales: parseFloat(sales.toFixed(2)),
        orders: count
      };
    });

    // Group sales by category
    const categorySales = dbStore.categories.map(cat => {
      const catOrders = dbStore.orders.flatMap(o => o.items).filter(item => {
        const prod = dbStore.products.find(p => p.id === item.productId);
        return prod?.categoryId === cat.id;
      });
      const revenue = catOrders.reduce((sum, item) => sum + (item.price * item.quantity), 0);
      return {
        category: cat.name,
        revenue: parseFloat(revenue.toFixed(2))
      };
    });

    const lowStockAlerts = dbStore.products.filter(p => p.stock <= 5);

    res.json({
      totalRevenue: parseFloat(totalRevenue.toFixed(2)),
      totalOrders,
      avgOrderValue: parseFloat(avgOrderValue.toFixed(2)),
      lowStockCount: lowStockAlerts.length,
      chartSales,
      categorySales,
      lowStockAlerts,
      recentAuditLogs: dbStore.auditLogs.slice(0, 10)
    });
  });

  app.get('/api/admin/audit-logs', (req, res) => {
    res.json(dbStore.auditLogs);
  });

  // ==================== APP SYSTEM NOTIFICATIONS ====================
  app.get('/api/notifications', (req, res) => {
    res.json(dbStore.notifications);
  });

  app.post('/api/notifications/read-all', (req, res) => {
    dbStore.notifications.forEach(n => n.read = true);
    saveDB(dbStore);
    res.json(dbStore.notifications);
  });

  // Serve static files and setup Vite in dev or assets serving in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NexCart Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer();
