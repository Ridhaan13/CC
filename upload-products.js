const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const prisma = new PrismaClient();
const IMAGES_DIR = '/Users/ridhaangogia/CC';
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads', 'products');

const products = [
  { name: 'Organic Cotton Bedsheet Set', slug: 'organic-cotton-bedsheet-set', basePrice: 2499, fabric: '100% Organic Cotton, 300 TC', skuPrefix: 'OCB', images: ['1.png', '1s.png'] },
  { name: 'Linen Blend Bedsheet Set', slug: 'linen-blend-bedsheet-set', basePrice: 2999, fabric: 'Linen-Cotton Blend, 180 GSM', skuPrefix: 'LBB', images: ['2.png', '2s.png'] },
  { name: 'Sateen Weave Bedsheet Set', slug: 'sateen-weave-bedsheet-set', basePrice: 3499, fabric: '100% Cotton Sateen, 400 TC', skuPrefix: 'SWB', images: ['3.png', '3s.png'] },
  { name: 'Percale Cotton Bedsheet Set', slug: 'percale-cotton-bedsheet-set', basePrice: 2799, fabric: '100% Long-Staple Cotton Percale, 250 TC', skuPrefix: 'PCB', images: ['4.png', '4s.png'] },
  { name: 'Bamboo Viscose Bedsheet Set', slug: 'bamboo-viscose-bedsheet-set', basePrice: 3299, fabric: '100% Bamboo Viscose, 320 TC', skuPrefix: 'BVB', images: ['5.png', '5s.png'] },
];

async function main() {
  let category = await prisma.category.findUnique({ where: { slug: 'bedsheets' } });
  if (!category) { category = await prisma.category.create({ data: { name: 'Bedsheets', slug: 'bedsheets', type: 'bedsheets', isVisible: true } }); }
  console.log('Category:', category.id);

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    console.log(`\n--- Creating product ${i+1}: ${p.name} ---`);

    const imageRecords = [];
    for (let j = 0; j < p.images.length; j++) {
      const src = path.join(IMAGES_DIR, p.images[j]);
      if (!fs.existsSync(src)) { console.log(`  Missing: ${src}`); continue; }
      const ext = path.extname(p.images[j]);
      const uniqueName = `${crypto.randomUUID()}${ext}`;
      const dest = path.join(UPLOAD_DIR, uniqueName);
      fs.copyFileSync(src, dest);
      const url = `/uploads/products/${uniqueName}`;
      imageRecords.push({ url, alt: `${p.name} ${j === 0 ? 'Main' : 'Size Guide'}`, sortOrder: j });
      console.log(`  ✓ Copied to ${url}`);
    }

    const sizes = ['Single', 'Double', 'Queen', 'King', 'Super King'];
    const priceOffsets = [0, 500, 1000, 1500, 2000];
    const stocks = [50, 40, 30, 25, 15];
    const dimensions = [
      { width: 90, length: 190, depth: 30 }, { width: 140, length: 190, depth: 30 },
      { width: 160, length: 200, depth: 35 }, { width: 180, length: 200, depth: 35 },
      { width: 200, length: 220, depth: 40 }
    ];
    const weights = [1.2, 1.8, 2.1, 2.4, 2.8];

    const variants = sizes.map((size, idx) => ({
      sku: `${p.skuPrefix}-${size.toUpperCase().replace(' ', '')}-WHT`,
      size, color: 'White', pattern: 'Solid',
      price: p.basePrice + priceOffsets[idx],
      compareAtPrice: Math.round((p.basePrice + priceOffsets[idx]) * 1.2),
      stock: stocks[idx],
      dimensions: JSON.stringify(dimensions[idx]),
      weight: weights[idx],
    }));

    const product = await prisma.product.create({
      data: {
        name: p.name, slug: p.slug,
        description: `Premium ${p.name.toLowerCase()} crafted from the finest materials. Includes fitted sheet, flat sheet, and matching pillowcases.`,
        status: 'PUBLISHED', categoryId: category.id, fabric: p.fabric,
        careInstructions: 'Machine wash cold, tumble dry low, iron warm if needed',
        setContents: '1 Fitted Sheet, 1 Flat Sheet, 2 Pillowcases (1 for Single)',
        variants: { create: variants },
        images: { create: imageRecords }
      },
      include: { variants: true, images: true }
    });
    console.log(`  ✓ Product created: ${product.id} (${product.variants.length} variants, ${product.images.length} images)`);
  }
  console.log('\n✓ All products created!');
}

main().catch(e => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
