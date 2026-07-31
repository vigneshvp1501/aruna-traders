import { prisma } from '../src/config/prisma';
async function main() {
  console.log('Seeding initial data...');

  // 1. Create Brands
  const arunaBrand = await prisma.brand.upsert({
    where: { slug: 'aruna-traders' },
    update: {},
    create: {
      name: 'Aruna Traders',
      slug: 'aruna-traders',
      description: 'In-house brand of Aruna Traders',
    },
  });

  const impexBrand = await prisma.brand.upsert({
    where: { slug: 'impex' },
    update: {},
    create: {
      name: 'Impex',
      slug: 'impex',
      description: 'Professional Welding Equipment',
    },
  });

  const zoomBrand = await prisma.brand.upsert({
    where: { slug: 'zoom-plus' },
    update: {},
    create: {
      name: 'Zoom+',
      slug: 'zoom-plus',
      description: 'High Quality Safety Spectacles',
    },
  });

  // 2. Create Categories
  const safetyCategory = await prisma.category.upsert({
    where: { slug: 'safety-products' },
    update: {},
    create: {
      name: 'Safety Products',
      slug: 'safety-products',
      description: 'Industrial safety and protective gear',
    },
  });

  const boltsCategory = await prisma.category.upsert({
    where: { slug: 'bolts-nuts' },
    update: {},
    create: {
      name: 'Bolts & Nuts',
      slug: 'bolts-nuts',
      description: 'High quality nuts, bolts and fastening solutions.',
    },
  });

  // Clear existing bolts to ensure clean variants update
  await prisma.product.deleteMany({
    where: { category_id: boltsCategory.id }
  });

  // 3. Create Products, Variants, and Images
  
  // 1. Allen Cap Bolt
  const allen3mmLengths = [10];
  const allen4mmLengths = [10];
  const allen5mmLengths = [10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90];
  const allen6mmLengths = [10, 12, 16, 20, 30, 35, 40, 45, 55, 60, 65, 70, 75, 90, 100, 110, 120, 130, 140, 150];
  const allen8mmLengths = [10, 12, 16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100, 110, 120, 140, 150];
  const allen10mmLengths = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100, 110, 120, 130, 140, 150, 170, 200];
  const allen12mmLengths = [16, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 90, 100, 110, 120, 130, 140, 150, 160, 170, 200];
  const allen14mmLengths = [20];
  const allen16mmLengths = [20];
  const allen20mmLengths = [20];

  const allenCapVariants = [
    ...allen3mmLengths.map(len => ({
      sku: `ALN-3-${len}`, price: 10.00, stock: 100, attributes: { diameter: '3mm', length: `${len}mm` }
    })),
    ...allen4mmLengths.map(len => ({
      sku: `ALN-4-${len}`, price: 10.00, stock: 100, attributes: { diameter: '4mm', length: `${len}mm` }
    })),
    ...allen5mmLengths.map(len => ({
      sku: `ALN-5-${len}`, price: 10.00, stock: 100, attributes: { diameter: '5mm', length: `${len}mm` }
    })),
    ...allen6mmLengths.map(len => ({
      sku: `ALN-6-${len}`, price: 10.00, stock: 100, attributes: { diameter: '6mm', length: `${len}mm` }
    })),
    ...allen8mmLengths.map(len => ({
      sku: `ALN-8-${len}`, price: 10.00, stock: 100, attributes: { diameter: '8mm', length: `${len}mm` }
    })),
    ...allen10mmLengths.map(len => ({
      sku: `ALN-10-${len}`, price: 10.00, stock: 100, attributes: { diameter: '10mm', length: `${len}mm` }
    })),
    ...allen12mmLengths.map(len => ({
      sku: `ALN-12-${len}`, price: 10.00, stock: 100, attributes: { diameter: '12mm', length: `${len}mm` }
    })),
    ...allen14mmLengths.map(len => ({
      sku: `ALN-14-${len}`, price: 10.00, stock: 100, attributes: { diameter: '14mm', length: `${len}mm` }
    })),
    ...allen16mmLengths.map(len => ({
      sku: `ALN-16-${len}`, price: 10.00, stock: 100, attributes: { diameter: '16mm', length: `${len}mm` }
    })),
    ...allen20mmLengths.map(len => ({
      sku: `ALN-20-${len}`, price: 10.00, stock: 100, attributes: { diameter: '20mm', length: `${len}mm` }
    }))
  ];

  const allenBolt = await prisma.product.upsert({
    where: { slug: 'allen-cap-bolt' },
    update: {},
    create: {
      name: 'Allen Cap Bolt',
      slug: 'allen-cap-bolt',
      description: 'High tensile 12.9 grade Allen Cap Bolt.',
      category_id: boltsCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: allenCapVariants
      },
      images: {
        create: { url: '/uploads/products/allen-cap-bolt.webp', alt: 'Allen Cap Bolt' }
      }
    }
  });

  // 2. Anchor Bolt
  const anchorBolt = await prisma.product.upsert({
    where: { slug: 'anchor-bolt' },
    update: {},
    create: {
      name: 'Anchor Bolt',
      slug: 'anchor-bolt',
      description: 'Heavy duty expansion anchor bolt for concrete.',
      category_id: boltsCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: [
          { sku: 'ANC-8-75', price: 20.00, stock: 500, attributes: { diameter: '8mm', length: '75mm' } },
          { sku: 'ANC-10-100', price: 35.00, stock: 500, attributes: { diameter: '10mm', length: '100mm' } },
        ]
      },
      images: {
        create: { url: '/uploads/products/anchor-bolt.webp', alt: 'Anchor Bolt' }
      }
    }
  });

  // 3. CSK Allen Bolt
  const cskAllenBolt = await prisma.product.upsert({
    where: { slug: 'csk-allen-bolt' },
    update: {},
    create: {
      name: 'CSK Allen Bolt',
      slug: 'csk-allen-bolt',
      description: 'Countersunk head Allen bolt for flush surface finishing.',
      category_id: boltsCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: [
          { sku: 'CSK-6-20', price: 8.00, stock: 2000, attributes: { diameter: '6mm', length: '20mm' } },
          { sku: 'CSK-8-30', price: 12.00, stock: 2000, attributes: { diameter: '8mm', length: '30mm' } },
        ]
      },
      images: {
        create: { url: '/uploads/products/csk-allen-bolt.webp', alt: 'CSK Allen Bolt' }
      }
    }
  });

  // 4. SS Hex Bolt
  const hexBolt = await prisma.product.upsert({
    where: { slug: 'hex-bolt' },
    update: {
      name: 'SS Hex Bolt'
    },
    create: {
      name: 'SS Hex Bolt',
      slug: 'hex-bolt',
      description: 'Standard Hexagon Head Bolt for general purpose fastening.',
      category_id: boltsCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: [
          { sku: 'HEX-8-40', price: 10.00, stock: 2000, attributes: { diameter: '8mm', length: '40mm' } },
          { sku: 'HEX-8-50', price: 12.00, stock: 2000, attributes: { diameter: '8mm', length: '50mm' } },
          { sku: 'HEX-10-50', price: 16.00, stock: 2000, attributes: { diameter: '10mm', length: '50mm' } },
        ]
      },
      images: {
        create: { url: '/uploads/products/hex-bolt.webp', alt: 'Hex Bolt' }
      }
    }
  });

  const ssAllenVariants = [
    ...allen3mmLengths.map(len => ({ sku: `SSALN-3-${len}`, price: 15.00, stock: 100, attributes: { diameter: '3mm', length: `${len}mm` } })),
    ...allen4mmLengths.map(len => ({ sku: `SSALN-4-${len}`, price: 15.00, stock: 100, attributes: { diameter: '4mm', length: `${len}mm` } })),
    ...allen5mmLengths.map(len => ({ sku: `SSALN-5-${len}`, price: 15.00, stock: 100, attributes: { diameter: '5mm', length: `${len}mm` } })),
    ...allen6mmLengths.map(len => ({ sku: `SSALN-6-${len}`, price: 18.00, stock: 100, attributes: { diameter: '6mm', length: `${len}mm` } })),
    ...allen8mmLengths.map(len => ({ sku: `SSALN-8-${len}`, price: 26.00, stock: 100, attributes: { diameter: '8mm', length: `${len}mm` } })),
    ...allen10mmLengths.map(len => ({ sku: `SSALN-10-${len}`, price: 35.00, stock: 100, attributes: { diameter: '10mm', length: `${len}mm` } })),
    ...allen12mmLengths.map(len => ({ sku: `SSALN-12-${len}`, price: 45.00, stock: 100, attributes: { diameter: '12mm', length: `${len}mm` } })),
    ...allen14mmLengths.map(len => ({ sku: `SSALN-14-${len}`, price: 55.00, stock: 100, attributes: { diameter: '14mm', length: `${len}mm` } })),
    ...allen16mmLengths.map(len => ({ sku: `SSALN-16-${len}`, price: 65.00, stock: 100, attributes: { diameter: '16mm', length: `${len}mm` } })),
    ...allen20mmLengths.map(len => ({ sku: `SSALN-20-${len}`, price: 80.00, stock: 100, attributes: { diameter: '20mm', length: `${len}mm` } }))
  ];

  // 5. SS Allen Bolt
  const ssAllenBolt = await prisma.product.upsert({
    where: { slug: 'ss-allen-bolt' },
    update: {},
    create: {
      name: 'SS Allen Bolt',
      slug: 'ss-allen-bolt',
      description: 'Stainless Steel Allen Bolt for corrosion resistance.',
      category_id: boltsCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: ssAllenVariants
      },
      images: {
        create: { url: '/uploads/products/ss-allen-bolt.webp', alt: 'SS Allen Bolt' }
      }
    }
  });

  // 6. TVS Hex Bolt
  const tvsBolt = await prisma.product.upsert({
    where: { slug: 'tvs-bolt' },
    update: {
      name: 'TVS Hex Bolt'
    },
    create: {
      name: 'TVS Hex Bolt',
      slug: 'tvs-bolt',
      description: 'Premium TVS grade high tensile bolt.',
      category_id: boltsCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: [
          { sku: 'TVS-10-40', price: 22.00, stock: 1000, attributes: { diameter: '10mm', length: '40mm' } },
          { sku: 'TVS-10-60', price: 28.00, stock: 1000, attributes: { diameter: '10mm', length: '60mm' } },
        ]
      },
      images: {
        create: { url: '/uploads/products/tvs-bolt.webp', alt: 'TVS Bolt' }
      }
    }
  });

  // 7. Hex Nut
  const hexNut = await prisma.product.upsert({
    where: { slug: 'hex-nut' },
    update: {},
    create: {
      name: 'Hex Nut',
      slug: 'hex-nut',
      description: 'High tensile Hex Nut.',
      category_id: boltsCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: [
          { sku: 'NUT-M8', price: 4.00, stock: 5000, attributes: { size: 'M8' } },
          { sku: 'NUT-M10', price: 6.00, stock: 5000, attributes: { size: 'M10' } },
          { sku: 'NUT-M12', price: 8.00, stock: 5000, attributes: { size: 'M12' } },
        ]
      },
      images: {
        create: { url: '/uploads/products/hex-nut.webp', alt: 'Hex Nut' }
      }
    }
  });

  // Product 1: Blue Cotton Knitted Safety Gloves
  const blueGloves = await prisma.product.upsert({
    where: { slug: 'blue-cotton-knitted-safety-gloves' },
    update: {},
    create: {
      name: 'Blue Cotton Knitted Safety Gloves (General Purpose Work Gloves)',
      slug: 'blue-cotton-knitted-safety-gloves',
      description: 'Buy premium blue cotton knitted safety gloves for industrial work, warehouse handling, construction, assembly, packaging, maintenance, and general-purpose hand protection. Comfortable, reusable, and breathable.',
      category_id: safetyCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: {
          sku: 'GLV-CTN-BLU-01',
          price: 10.00,
          stock: 100,
          attributes: { size: 'Free Size', color: 'Blue' },
        },
      },
      images: {
        create: {
          url: '/uploads/products/cotton-gloves.webp',
          alt: 'Blue Cotton Knitted Safety Gloves',
        }
      }
    },
  });

  // Product 2: Grey Cotton Knitted Safety Gloves
  const greyGloves = await prisma.product.upsert({
    where: { slug: 'grey-cotton-knitted-safety-gloves' },
    update: {},
    create: {
      name: 'Grey Cotton Knitted Safety Gloves (General Purpose Work Gloves)',
      slug: 'grey-cotton-knitted-safety-gloves',
      description: 'Buy premium grey cotton knitted safety gloves for industrial work, warehouse handling, construction, assembly, packaging, maintenance, and general-purpose hand protection. Comfortable, reusable, and breathable.',
      category_id: safetyCategory.id,
      brand_id: arunaBrand.id,
      variants: {
        create: {
          sku: 'GLV-CTN-GRY-02',
          price: 15.00,
          stock: 150,
          attributes: { size: 'Free Size', color: 'Grey' },
        },
      },
      images: {
        create: {
          url: '/uploads/products/grey-gloves.webp',
          alt: 'Grey Cotton Knitted Safety Gloves',
        }
      }
    },
  });

  // Product 3: Impex Welding Helmet
  const weldingHelmet = await prisma.product.upsert({
    where: { slug: 'impex-welding-helmet' },
    update: {},
    create: {
      name: 'Impex Welding Helmet (Professional Protective Gear)',
      slug: 'impex-welding-helmet',
      description: 'Professional Impex brand welding helmet designed for maximum protection during MMA, TIG, and MIG welding. Features a durable construction, clear visor, and ergonomic design for all-day comfort and safety.',
      category_id: safetyCategory.id,
      brand_id: impexBrand.id,
      variants: {
        create: {
          sku: 'HLM-WLD-IMP-01',
          price: 450.00,
          stock: 20,
          attributes: { color: 'Black' },
        },
      },
      images: {
        create: {
          url: '/uploads/products/impex-welding-helmet.webp',
          alt: 'Impex Welding Helmet',
        }
      }
    },
  });

  // Product 4: Zoom Safety Glasses Clear
  const zoomClear = await prisma.product.upsert({
    where: { slug: 'zoom-clear-safety-goggles' },
    update: {},
    create: {
      name: 'Zoom Safety Glasses Clear (1 Piece)',
      slug: 'zoom-clear-safety-goggles',
      description: 'High-quality New Zoom+ clear safety spectacles designed for maximum eye protection. Features clear visibility, comfortable fit, and durable construction suitable for various industrial and DIY applications.',
      category_id: safetyCategory.id,
      brand_id: zoomBrand.id,
      variants: {
        create: {
          sku: 'SFT-GOG-ZOM-01',
          price: 100.00,
          stock: 50,
          attributes: { color: 'Clear / Black Frame' },
        },
      },
      images: {
        create: {
          url: '/uploads/products/zoom-safety-goggles.webp',
          alt: 'Zoom Safety Glasses Clear',
        }
      }
    },
  });

  // Product 5: Zoom Safety Glasses Black
  const zoomBlack = await prisma.product.upsert({
    where: { slug: 'zoom-black-safety-goggles' },
    update: {},
    create: {
      name: 'Zoom Safety Glasses Black (1 Piece)',
      slug: 'zoom-black-safety-goggles',
      description: 'High-quality New Zoom+ black tinted safety spectacles designed for maximum eye protection. Features tinted visibility for outdoor and high-glare environments, comfortable fit, and durable construction suitable for various industrial and DIY applications.',
      category_id: safetyCategory.id,
      brand_id: zoomBrand.id,
      variants: {
        create: {
          sku: 'SFT-GOG-ZOM-02',
          price: 100.00,
          stock: 45,
          attributes: { color: 'Black Tinted / Black Frame' },
        },
      },
      images: {
        create: {
          url: '/uploads/products/zoom-safety-goggles-black.webp',
          alt: 'Zoom Safety Glasses Black',
        }
      }
    },
  });

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
