const fs = require('fs');
const FormData = require('form-data');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const BASE = 'http://localhost:3000';
const IMAGES_DIR = '/Users/ridhaangogia/CC';

async function uploadImage(filePath, alt) {
  const form = new FormData();
  form.append('file', fs.createReadStream(filePath));
  const res = await fetch(`${BASE}/api/upload`, { method: 'POST', body: form });
  if (!res.ok) throw new Error(`Upload failed: ${await res.text()}`);
  return res.json();
}

async function createProduct(data) {
  const res = await fetch(`${BASE}/api/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) throw new Error(`Create failed: ${await res.text()}`);
  return res.json();
}

const products = [
  { name: 'Organic Cotton Bedsheet Set', slug: 'organic-cotton-bedsheet-set', price: 2499, images: ['1.png', '1s.png'] },
  { name: 'Linen Blend Bedsheet Set', slug: 'linen-blend-bedsheet-set', price: 2999, images: ['2.png', '2s.png'] },
  { name: 'Sateen Weave Bedsheet Set', slug: 'sateen-weave-bedsheet-set', price: 3499, images: ['3.png', '3s.png'] },
  { name: 'Percale Cotton Bedsheet Set', slug: 'percale-cotton-bedsheet-set', price: 2799, images: ['4.png', '4s.png'] },
  { name: 'Bamboo Viscose Bedsheet Set', slug: 'bamboo-viscose-bedsheet-set', price: 3299, images: ['5.png', '5s.png'] },
];

async function main() {
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    console.log(`\n--- Creating product ${i+1}: ${p.name} ---`);
    
    const imageUrls = [];
    for (const img of p.images) {
      const filePath = `${IMAGES_DIR}/${img}`;
      if (!fs.existsSync(filePath)) {
        console.log(`  Missing: ${filePath}`);
        continue;
      }
      console.log(`  Uploading ${img}...`);
      const { url } = await uploadImage(filePath, p.name);
      imageUrls.push(url);
      console.log(`  ✓ ${url}`);
    }

    const variants = [
      { size: 'Single', color: 'White', pattern: 'Solid', price: p.price, compareAtPrice: Math.round(p.price * 1.2), stock: 50, dimensions: { width: 90, length: 190, depth: 30 }, weight: 1.2 },
      { size: 'Double', color: 'White', pattern: 'Solid', price: p.price + 500, compareAtPrice: Math.round((p.price + 500) * 1.2), stock: 40, dimensions: { width: 140, length: 190, depth: 30 }, weight: 1.8 },
      { size: 'Queen', color: 'White', pattern: 'Solid', price: p.price + 1000, compareAtPrice: Math.round((p.price + 1000) * 1.2), stock: 30, dimensions: { width: 160, length: 200, depth: 35 }, weight: 2.1 },
      { size: 'King', color: 'White', pattern: 'Solid', price: p.price + 1500, compareAtPrice: Math.round((p.price + 1500) * 1.2), stock: 25, dimensions: { width: 180, length: 200, depth: 35 }, weight: 2.4 },
      { size: 'Super King', color: 'White', pattern: 'Solid', price: p.price + 2000, compareAtPrice: Math.round((p.price + 2000) * 1.2), stock: 15, dimensions: { width: 200, length: 220, depth: 40 }, weight: 2.8 },
    ];

    const product = await createProduct({
      name: p.name,
      slug: p.slug,
      description: `Premium ${p.name.toLowerCase()} crafted from the finest materials. Includes fitted sheet, flat sheet, and matching pillowcases.`,
      status: 'PUBLISHED',
      categoryId: 'bedsheets', // Will need to get actual category ID
      fabric: p.name.includes('Organic') ? '100% Organic Cotton, 300 TC' : 
              p.name.includes('Linen') ? 'Linen-Cotton Blend, 180 GSM' :
              p.name.includes('Sateen') ? '100% Cotton Sateen, 400 TC' :
              p.name.includes('Percale') ? '100% Long-Staple Cotton Percale, 250 TC' :
              '100% Bamboo Viscose, 320 TC',
      careInstructions: 'Machine wash cold, tumble dry low, iron warm if needed',
      setContents: '1 Fitted Sheet, 1 Flat Sheet, 2 Pillowcases (1 for Single)',
      variants,
      images: imageUrls.map((url, idx) => ({ url, alt: `${p.name} ${idx === 0 ? 'Main' : 'Size Guide'}` }))
    });
    console.log(`  ✓ Product created: ${product.id}`);
  }
  console.log('\n✓ All products created!');
}

main().catch(e => { console.error(e); process.exit(1); });
