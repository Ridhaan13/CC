import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { generateOrderNumber } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'PUBLISHED';
    const category = searchParams.get('category');
    const search = searchParams.get('search');
    const size = searchParams.get('size');
    const color = searchParams.get('color');
    const pattern = searchParams.get('pattern');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const sort = searchParams.get('sort') || 'newest';

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (category) {
      where.category = { slug: category };
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (size || color || pattern) {
      where.variants = {
        some: {
          isActive: true,
          stock: { gt: 0 },
          ...(size && { size }),
          ...(color && { color }),
          ...(pattern && { pattern }),
        },
      };
    }

    const orderBy: any = {};
    switch (sort) {
      case 'price-asc':
        orderBy.variants = { _count: 'asc' };
        break;
      case 'price-desc':
        orderBy.variants = { _count: 'desc' };
        break;
      case 'name-asc':
        orderBy.name = 'asc';
        break;
      case 'name-desc':
        orderBy.name = 'desc';
        break;
      case 'newest':
      default:
        orderBy.createdAt = 'desc';
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          variants: {
            where: { isActive: true },
            orderBy: { sortOrder: 'asc' },
          },
          images: {
            orderBy: { sortOrder: 'asc' },
            take: 1,
          },
        },
        orderBy,
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    return NextResponse.json({ error: 'Failed to fetch products' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const {
      name,
      slug,
      description,
      status = 'DRAFT',
      categoryId,
      fabric,
      careInstructions,
      setContents,
      variants = [],
      images = [],
    } = body;

    if (!name || !categoryId) {
      return NextResponse.json({ error: 'Name and category are required' }, { status: 400 });
    }

    const finalSlug = slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const existingProduct = await prisma.product.findUnique({ where: { slug: finalSlug } });
    if (existingProduct) {
      return NextResponse.json({ error: 'Product with this slug already exists' }, { status: 400 });
    }

    const product = await prisma.product.create({
      data: {
        name,
        slug: finalSlug,
        description,
        status,
        categoryId,
        fabric,
        careInstructions,
        setContents,
        variants: {
          create: variants.map((v: any, index: number) => ({
            sku: v.sku || generateOrderNumber().replace('CC', 'SKU'),
            size: v.size,
            color: v.color,
            pattern: v.pattern,
            price: v.price,
            compareAtPrice: v.compareAtPrice,
            stock: v.stock || 0,
            dimensions: v.dimensions,
            weight: v.weight,
            isActive: v.isActive !== false,
            sortOrder: index,
          })),
        },
        images: {
          create: images.map((img: any, index: number) => ({
            url: img.url,
            alt: img.alt,
            sortOrder: index,
          })),
        },
      },
      include: {
        category: true,
        variants: true,
        images: true,
      },
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error) {
    console.error('Error creating product:', error);
    return NextResponse.json({ error: 'Failed to create product' }, { status: 500 });
  }
}