import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const passwordHash = await hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@canvasclothing.com' },
    update: {},
    create: {
      email: 'admin@canvasclothing.com',
      passwordHash,
      name: 'Admin',
      role: 'admin',
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create categories
  const bedsheetsCategory = await prisma.category.upsert({
    where: { slug: 'bedsheets' },
    update: {},
    create: {
      name: 'Bedsheets',
      slug: 'bedsheets',
      description: 'Premium bedsheets for a better sleep',
      type: 'bedsheets',
      sortOrder: 1,
      isVisible: true,
    },
  });
  console.log('✅ Category created:', bedsheetsCategory.name);

  const clothingCategory = await prisma.category.upsert({
    where: { slug: 'clothing' },
    update: {},
    create: {
      name: 'Clothing',
      slug: 'clothing',
      description: 'Coming soon',
      type: 'clothing',
      sortOrder: 2,
      isVisible: false, // Hidden until published products exist
    },
  });
  console.log('✅ Category created:', clothingCategory.name);

  // Create default settings
  const settings = [
    { key: 'currency', value: 'INR', type: 'string', group: 'general', label: 'Currency' },
    { key: 'contactEmail', value: 'hello@canvasclothing.com', type: 'string', group: 'general', label: 'Contact Email' },
    { key: 'contactPhone', value: '+91 98765 43210', type: 'string', group: 'general', label: 'Contact Phone' },
    { key: 'address', value: 'Canvas Clothing, Mumbai, India', type: 'string', group: 'general', label: 'Store Address' },
    { key: 'fulfillmentMessage', value: 'Orders typically ship within 2-3 business days.', type: 'string', group: 'general', label: 'Fulfillment Message' },
    { key: 'shippingRate', value: '99', type: 'number', group: 'shipping', label: 'Standard Shipping Rate' },
    { key: 'freeShippingThreshold', value: '1999', type: 'number', group: 'shipping', label: 'Free Shipping Threshold' },
    { key: 'taxRate', value: '0.18', type: 'number', group: 'tax', label: 'Tax Rate (GST)' },
  ];

  for (const setting of settings) {
    await prisma.setting.upsert({
      where: { key: setting.key },
      update: {},
      create: setting,
    });
  }
  console.log('✅ Default settings created');

  console.log('🎉 Seeding complete!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });