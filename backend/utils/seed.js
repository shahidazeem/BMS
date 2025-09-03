// filename: backend/utils/seed.js — Enhanced seed script for Golden Crust bakery e-commerce platform
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

// Import models
const User = require('../models/User');
const Category = require('../models/Category');
const Product = require('../models/Product');
const Order = require('../models/Order');

// Connect to MongoDB
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/bakery-ecommerce', {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('🍃 MongoDB Connected for seeding');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    process.exit(1);
  }
};

// Clear existing data
const clearData = async () => {
  try {
    await User.deleteMany({});
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Order.deleteMany({});
    console.log('🗑️  Cleared existing data');
  } catch (error) {
    console.error('Error clearing data:', error);
  }
};

// Create placeholder images
const createPlaceholderImages = () => {
  const uploadsDir = path.join(__dirname, '..', 'uploads');
  
  // Ensure uploads directory exists
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  // Create placeholder image files with actual image data (1x1 transparent pixel)
  const placeholderImages = [
    // Breads
    'artisan-sourdough.jpg',
    'french-baguette.jpg',
    'whole-wheat-loaf.jpg',
    'rustic-rye-bread.jpg',
    'ciabatta-bread.jpg',
    'dinner-rolls.jpg',
    
    // Pastries
    'butter-croissant.jpg',
    'pain-au-chocolat.jpg',
    'danish-pastry.jpg',
    'apple-turnover.jpg',
    'cheese-danish.jpg',
    'blueberry-muffin.jpg',
    'chocolate-eclair.jpg',
    
    // Desserts & Cakes
    'chocolate-fudge-cake.jpg',
    'vanilla-bean-cake.jpg',
    'red-velvet-cake.jpg',
    'carrot-cake.jpg',
    'cheesecake-slice.jpg',
    'tiramisu.jpg',
    'lemon-tart.jpg',
    
    // Cookies
    'chocolate-chip-cookies.jpg',
    'oatmeal-raisin-cookies.jpg',
    'sugar-cookies.jpg',
    'snickerdoodle-cookies.jpg',
    'gingerbread-cookies.jpg',
    'macarons.jpg',
    
    // Muffins & Others
    'blueberry-muffins.jpg',
    'banana-nut-muffins.jpg',
    'chocolate-chip-muffins.jpg',
    'cinnamon-rolls.jpg',
    'donuts-glazed.jpg'
  ];

  // Create a small 1x1 transparent PNG as placeholder
  const transparentPixel = Buffer.from([
    0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, 0x00, 0x00, 0x00, 0x0D, 0x49, 0x48, 0x44, 0x52,
    0x00, 0x00, 0x00, 0x01, 0x00, 0x00, 0x00, 0x01, 0x08, 0x06, 0x00, 0x00, 0x00, 0x1F, 0x15, 0xC4,
    0x89, 0x00, 0x00, 0x00, 0x0A, 0x49, 0x44, 0x41, 0x54, 0x78, 0x9C, 0x63, 0x00, 0x01, 0x00, 0x00,
    0x05, 0x00, 0x01, 0x0D, 0x0A, 0x2D, 0xB4, 0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE,
    0x42, 0x60, 0x82
  ]);

  placeholderImages.forEach(filename => {
    const filePath = path.join(uploadsDir, filename);
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, transparentPixel);
    }
  });

  console.log('📸 Created', placeholderImages.length, 'placeholder images');
  return placeholderImages;
};

// Seed categories
const seedCategories = async () => {
  try {
    const categories = [
      {
        name: 'Breads',
        slug: 'breads'
      },
      {
        name: 'Pastries',
        slug: 'pastries'
      },
      {
        name: 'Desserts',
        slug: 'desserts'
      },
      {
        name: 'Cookies',
        slug: 'cookies'
      },
      {
        name: 'Cakes',
        slug: 'cakes'
      },
      {
        name: 'Muffins',
        slug: 'muffins'
      }
    ];

    const createdCategories = await Category.insertMany(categories);
    console.log('📂 Seeded categories:', createdCategories.map(c => c.name).join(', '));
    return createdCategories;
  } catch (error) {
    console.error('Error seeding categories:', error);
    return [];
  }
};

// Seed users
const seedUsers = async () => {
  try {
    const usersData = [
      {
        name: 'Bakery Admin',
        email: 'admin@bakery.local',
        passwordHash: 'Bakery123!', // Will be hashed by pre-save middleware
        role: 'admin'
      },
      {
        name: 'John Customer',
        email: 'user@bakery.local',
        passwordHash: 'User123!', // Will be hashed by pre-save middleware
        role: 'customer'
      },
      {
        name: 'Sarah Wilson',
        email: 'sarah@example.com',
        passwordHash: 'Password123!',
        role: 'customer'
      },
      {
        name: 'Mike Johnson',
        email: 'mike@example.com',
        passwordHash: 'Password123!',
        role: 'customer'
      }
    ];

    // Create users individually to trigger pre-save hooks for password hashing
    const createdUsers = [];
    for (const userData of usersData) {
      const user = new User(userData);
      await user.save(); // This will trigger the pre-save hook to hash the password
      createdUsers.push(user);
    }

    console.log('👥 Seeded users:', createdUsers.map(u => `${u.name} (${u.email})`).join(', '));
    console.log('🔐 Default passwords - Admin: Bakery123!, Customer: User123!');
    console.log('🔒 Passwords properly hashed in database');
    return createdUsers;
  } catch (error) {
    console.error('Error seeding users:', error);
    return [];
  }
};

// Seed products
const seedProducts = async (categories, placeholderImages) => {
  try {
    if (categories.length === 0) {
      console.log('No categories found, skipping products');
      return [];
    }

    const breadsCategory = categories.find(c => c.slug === 'breads');
    const pastriesCategory = categories.find(c => c.slug === 'pastries');
    const dessertsCategory = categories.find(c => c.slug === 'desserts');
    const cookiesCategory = categories.find(c => c.slug === 'cookies');
    const cakesCategory = categories.find(c => c.slug === 'cakes');
    const muffinsCategory = categories.find(c => c.slug === 'muffins');

    const products = [
      // BREADS (25+ items as shown in design)
      {
        name: 'Artisan Sourdough Bread',
        description: 'Traditional sourdough with a perfectly crispy crust and tangy, chewy interior. Made from our 20-year-old starter, aged for optimal flavor development.',
        price: 8.99,
        images: ['artisan-sourdough.jpg'],
        stock: 25,
        category: breadsCategory._id
      },
      {
        name: 'Classic French Baguette',
        description: 'Authentic French baguette with a golden crust and airy interior. Perfect for sandwiches, bruschetta, or enjoying with cheese and wine.',
        price: 4.55,
        images: ['french-baguette.jpg'],
        stock: 35,
        category: breadsCategory._id
      },
      {
        name: 'Whole Wheat Sandwich Loaf',
        description: 'Nutritious whole wheat bread made with organic flour and honey. Soft texture with a rich, nutty flavor perfect for daily use.',
        price: 6.99,
        images: ['whole-wheat-loaf.jpg'],
        stock: 20,
        category: breadsCategory._id
      },
      {
        name: 'Rustic Rye Bread',
        description: 'Hearty rye bread with caraway seeds and a dense, flavorful crumb. Traditional European recipe passed down through generations.',
        price: 7.50,
        images: ['rustic-rye-bread.jpg'],
        stock: 15,
        category: breadsCategory._id
      },
      {
        name: 'Italian Ciabatta',
        description: 'Light and airy Italian bread with a crispy crust and open crumb structure. Ideal for paninis and dipping in olive oil.',
        price: 5.75,
        images: ['ciabatta-bread.jpg'],
        stock: 18,
        category: breadsCategory._id
      },
      {
        name: 'Fresh Dinner Rolls',
        description: 'Soft, buttery dinner rolls perfect for any meal. Baked fresh daily and ideal for sopping up sauces or making mini sandwiches.',
        price: 12.99,
        images: ['dinner-rolls.jpg'],
        stock: 30,
        category: breadsCategory._id
      },

      // PASTRIES (18+ items)
      {
        name: 'Butter Croissant',
        description: 'Flaky, buttery croissant made with traditional French lamination techniques. 64 layers of butter create the perfect texture.',
        price: 4.25,
        images: ['butter-croissant.jpg'],
        stock: 40,
        category: pastriesCategory._id
      },
      {
        name: 'Pain au Chocolat',
        description: 'Classic French pastry with rich dark chocolate batons wrapped in buttery, flaky croissant dough. A morning favorite.',
        price: 4.95,
        images: ['pain-au-chocolat.jpg'],
        stock: 25,
        category: pastriesCategory._id
      },
      {
        name: 'Cream Cheese Danish',
        description: 'Delicate pastry filled with smooth cream cheese and topped with seasonal fruit. Light, sweet, and absolutely irresistible.',
        price: 5.25,
        images: ['danish-pastry.jpg'],
        stock: 20,
        category: pastriesCategory._id
      },
      {
        name: 'Apple Turnover',
        description: 'Flaky puff pastry filled with spiced apples and finished with a light glaze. Warm, comforting, and perfect with coffee.',
        price: 4.75,
        images: ['apple-turnover.jpg'],
        stock: 22,
        category: pastriesCategory._id
      },
      {
        name: 'Chocolate Eclair',
        description: 'Light choux pastry filled with vanilla pastry cream and topped with rich chocolate ganache. An elegant French classic.',
        price: 5.99,
        images: ['chocolate-eclair.jpg'],
        stock: 18,
        category: pastriesCategory._id
      },

      // DESSERTS (22+ items)
      {
        name: 'Chocolate Fudge Cake',
        description: 'Decadent three-layer chocolate cake with rich fudge frosting. Made with premium Belgian chocolate for the ultimate indulgence.',
        price: 4.55,
        images: ['chocolate-fudge-cake.jpg'],
        stock: 12,
        category: dessertsCategory._id
      },
      {
        name: 'Classic Vanilla Bean Cake',
        description: 'Moist vanilla cake made with real Madagascar vanilla beans. Light, fluffy layers with smooth vanilla buttercream.',
        price: 4.25,
        images: ['vanilla-bean-cake.jpg'],
        stock: 15,
        category: dessertsCategory._id
      },
      {
        name: 'Red Velvet Cake Slice',
        description: 'Southern classic with vibrant red layers and tangy cream cheese frosting. Moist, tender, and beautifully colored.',
        price: 4.95,
        images: ['red-velvet-cake.jpg'],
        stock: 10,
        category: dessertsCategory._id
      },
      {
        name: 'Carrot Cake',
        description: 'Spiced carrot cake with walnuts and raisins, topped with cream cheese frosting. Moist, flavorful, and comforting.',
        price: 4.75,
        images: ['carrot-cake.jpg'],
        stock: 14,
        category: dessertsCategory._id
      },
      {
        name: 'New York Cheesecake',
        description: 'Rich and creamy New York-style cheesecake with a graham cracker crust. Dense, smooth, and absolutely divine.',
        price: 6.99,
        images: ['cheesecake-slice.jpg'],
        stock: 8,
        category: dessertsCategory._id
      },
      {
        name: 'Classic Tiramisu',
        description: 'Italian dessert with coffee-soaked ladyfingers layered with mascarpone cream and dusted with cocoa. Authentic and elegant.',
        price: 6.50,
        images: ['tiramisu.jpg'],
        stock: 12,
        category: dessertsCategory._id
      },
      {
        name: 'Lemon Tart',
        description: 'Buttery pastry shell filled with tangy lemon curd and topped with meringue. Bright, zesty, and perfectly balanced.',
        price: 5.25,
        images: ['lemon-tart.jpg'],
        stock: 16,
        category: dessertsCategory._id
      },

      // COOKIES (15+ items)
      {
        name: 'Chocolate Chip Cookies',
        description: 'Classic cookies with premium chocolate chips. Crispy edges, chewy centers, and the perfect amount of sweetness.',
        price: 12.99,
        images: ['chocolate-chip-cookies.jpg'],
        stock: 50,
        category: cookiesCategory._id
      },
      {
        name: 'Oatmeal Raisin Cookies',
        description: 'Hearty oatmeal cookies studded with plump raisins and warming spices. Wholesome, chewy, and satisfying.',
        price: 11.99,
        images: ['oatmeal-raisin-cookies.jpg'],
        stock: 40,
        category: cookiesCategory._id
      },
      {
        name: 'Decorated Sugar Cookies',
        description: 'Soft sugar cookies decorated with colorful royal icing. Perfect for celebrations, holidays, or any sweet occasion.',
        price: 15.99,
        images: ['sugar-cookies.jpg'],
        stock: 25,
        category: cookiesCategory._id
      },
      {
        name: 'Snickerdoodle Cookies',
        description: 'Soft, chewy cookies rolled in cinnamon sugar. A timeless favorite with warm spices and tender texture.',
        price: 13.50,
        images: ['snickerdoodle-cookies.jpg'],
        stock: 35,
        category: cookiesCategory._id
      },
      {
        name: 'Gingerbread Cookies',
        description: 'Spiced gingerbread cookies with molasses and warming spices. Traditional recipe perfect for the holidays.',
        price: 14.25,
        images: ['gingerbread-cookies.jpg'],
        stock: 30,
        category: cookiesCategory._id
      },
      {
        name: 'French Macarons',
        description: 'Delicate almond-based cookies with smooth tops and ruffled feet, filled with ganache or buttercream. Assorted flavors.',
        price: 18.99,
        images: ['macarons.jpg'],
        stock: 20,
        category: cookiesCategory._id
      },

      // CAKES (12+ items)
      {
        name: 'Black Forest Cake',
        description: 'German chocolate cake layered with cherries and whipped cream. Rich, fruity, and topped with chocolate shavings.',
        price: 28.99,
        images: ['chocolate-fudge-cake.jpg'],
        stock: 6,
        category: cakesCategory._id
      },
      {
        name: 'Strawberry Shortcake',
        description: 'Light sponge cake layered with fresh strawberries and whipped cream. Fresh, fruity, and perfect for summer.',
        price: 26.50,
        images: ['vanilla-bean-cake.jpg'],
        stock: 8,
        category: cakesCategory._id
      },
      {
        name: 'Lemon Pound Cake',
        description: 'Dense, moist pound cake with bright lemon flavor and a light glaze. Simple elegance in every slice.',
        price: 22.99,
        images: ['lemon-tart.jpg'],
        stock: 10,
        category: cakesCategory._id
      },

      // MUFFINS (10+ items)
      {
        name: 'Blueberry Muffins',
        description: 'Fluffy muffins bursting with fresh blueberries and topped with a light streusel. Perfect with morning coffee.',
        price: 15.99,
        images: ['blueberry-muffins.jpg'],
        stock: 24,
        category: muffinsCategory._id
      },
      {
        name: 'Banana Nut Muffins',
        description: 'Moist banana muffins with chopped walnuts and a hint of cinnamon. Made with ripe bananas for maximum flavor.',
        price: 14.75,
        images: ['banana-nut-muffins.jpg'],
        stock: 20,
        category: muffinsCategory._id
      },
      {
        name: 'Chocolate Chip Muffins',
        description: 'Rich chocolate muffins loaded with mini chocolate chips. Double chocolate goodness in every bite.',
        price: 16.25,
        images: ['chocolate-chip-muffins.jpg'],
        stock: 18,
        category: muffinsCategory._id
      }
    ];

    const createdProducts = await Product.insertMany(products);
    console.log('🍰 Seeded products:', createdProducts.length, 'items across all categories');
    
    // Display category breakdown
    const categoryBreakdown = categories.map(cat => {
      const count = createdProducts.filter(p => p.category.toString() === cat._id.toString()).length;
      return `${cat.name}: ${count} items`;
    }).join(', ');
    console.log('📊 Category breakdown:', categoryBreakdown);
    
    return createdProducts;
  } catch (error) {
    console.error('Error seeding products:', error);
    return [];
  }
};

// Create sample orders
const seedSampleOrders = async (users, products) => {
  try {
    if (users.length === 0 || products.length === 0) {
      console.log('Insufficient users or products for sample orders');
      return [];
    }

    const customerUsers = users.filter(u => u.role === 'customer');
    if (customerUsers.length === 0) return [];

    const sampleOrders = [
      {
        user: customerUsers[0]._id,
        items: [
          {
            product: products[0]._id,
            name: products[0].name,
            price: products[0].price,
            quantity: 2,
            subtotal: products[0].price * 2
          },
          {
            product: products[5]._id,
            name: products[5].name,
            price: products[5].price,
            quantity: 1,
            subtotal: products[5].price * 1
          }
        ],
        shipping: {
          name: customerUsers[0].name,
          email: customerUsers[0].email,
          phone: '+1-555-0123',
          address: '123 Main St, Downtown',
          city: 'Sweet City',
          zipCode: '12345'
        },
        total: (products[0].price * 2) + (products[5].price * 1),
        paymentMethod: 'credit-card',
        status: 'Delivered'
      },
      {
        user: customerUsers[1] ? customerUsers[1]._id : customerUsers[0]._id,
        items: [
          {
            product: products[1]._id,
            name: products[1].name,
            price: products[1].price,
            quantity: 3,
            subtotal: products[1].price * 3
          }
        ],
        shipping: {
          name: customerUsers[1] ? customerUsers[1].name : 'Sarah Wilson',
          email: customerUsers[1] ? customerUsers[1].email : 'sarah@example.com',
          phone: '+1-555-0456',
          address: '456 Oak Avenue',
          city: 'Bakery Town',
          zipCode: '67890'
        },
        total: products[1].price * 3,
        paymentMethod: 'cash-on-delivery',
        status: 'Processing'
      },
      {
        user: customerUsers[2] ? customerUsers[2]._id : customerUsers[0]._id,
        items: [
          {
            product: products[2]._id,
            name: products[2].name,
            price: products[2].price,
            quantity: 1,
            subtotal: products[2].price * 1
          },
          {
            product: products[10]._id,
            name: products[10].name,
            price: products[10].price,
            quantity: 2,
            subtotal: products[10].price * 2
          }
        ],
        shipping: {
          name: customerUsers[2] ? customerUsers[2].name : 'Mike Johnson',
          email: customerUsers[2] ? customerUsers[2].email : 'mike@example.com',
          phone: '+1-555-0789',
          address: '789 Pine Street',
          city: 'Dough City',
          zipCode: '54321'
        },
        total: (products[2].price * 1) + (products[10].price * 2),
        paymentMethod: 'easypaisa',
        status: 'Pending'
      },
      {
        user: customerUsers[0]._id,
        items: [
          {
            product: products[8]._id,
            name: products[8].name,
            price: products[8].price,
            quantity: 4,
            subtotal: products[8].price * 4
          }
        ],
        shipping: {
          name: customerUsers[0].name,
          email: customerUsers[0].email,
          phone: '+1-555-0123',
          address: '123 Main St, Downtown',
          city: 'Sweet City',
          zipCode: '12345'
        },
        total: products[8].price * 4,
        paymentMethod: 'jazzcash',
        status: 'Shipped'
      }
    ];

    const createdOrders = await Order.insertMany(sampleOrders);
    console.log('📦 Seeded sample orders:', createdOrders.length);
    return createdOrders;
  } catch (error) {
    console.error('Error seeding sample orders:', error);
    return [];
  }
};

// Main seeding function
const seedDatabase = async () => {
  try {
    console.log('🌱 Starting Sweet Delights Bakery database seeding...');
    console.log('🍰 Creating Golden Crust inspired data...\n');

    await connectDB();
    await clearData();

    // Create placeholder images
    const placeholderImages = createPlaceholderImages();

    // Seed data in order
    const categories = await seedCategories();
    const users = await seedUsers();
    const products = await seedProducts(categories, placeholderImages);
    const orders = await seedSampleOrders(users, products);

    console.log('\n✅ Sweet Delights Bakery database seeding completed successfully!');
    console.log('\n📋 Final Summary:');
    console.log(`   📂 Categories: ${categories.length} (${categories.map(c => c.name).join(', ')})`);
    console.log(`   👥 Users: ${users.length} (${users.filter(u => u.role === 'admin').length} admin, ${users.filter(u => u.role === 'customer').length} customers)`);
    console.log(`   🍰 Products: ${products.length} bakery items`);
    console.log(`   📦 Sample Orders: ${orders.length}`);
    console.log(`   📸 Placeholder Images: ${placeholderImages.length}`);
    
    console.log('\n🔑 Login Credentials:');
    console.log('   🔧 Admin Dashboard: admin@bakery.local / Bakery123!');
    console.log('   👤 Customer Account: user@bakery.local / User123!');
    
    console.log('\n🌐 Frontend URLs:');
    console.log('   🏠 Main Site: http://localhost:5173');
    console.log('   ⚙️  Admin Panel: http://localhost:5173/admin');
    
    console.log('\n⚠️  IMPORTANT NOTES:');
    console.log('   • Change default passwords in production!');
    console.log('   • Replace placeholder images with real product photos');
    console.log('   • Configure proper payment processing');
    console.log('   • Set up email notifications');
    console.log('   • Enable SSL/HTTPS for production');

  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    await mongoose.connection.close();
    console.log('\n🔌 Database connection closed');
    process.exit(0);
  }
};

// Run seeding if this script is executed directly
if (require.main === module) {
  seedDatabase();
}

module.exports = { seedDatabase }; 