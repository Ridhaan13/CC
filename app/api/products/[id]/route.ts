import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const includeDraft = searchParams.get('includeDraft') === 'true';

    const where: any = { id };
    if (!includeDraft) {
      where.status = 'PUBLISHED';
    }

    const product = await prisma.product.findFirst({
      where,
      include: {
        category: true,
        variants: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' },
        },
        images: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    return NextResponse.json({ error: 'Failed to fetch product' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    const {
      name,
      slug,
      description,
      status,
      categoryId,
      fabric,
      careInstructions,
      setContents,
      variants,
      images,
    } = body;

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    if (slug && slug !== product.slug) {
      const existing = await prisma.product.findUnique({ where: { slug } });
      if (existing) {
        return NextResponse.json({ error: 'Product with this slug already exists' }, { status: 400 });
      }
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        name,
        slug,
        description,
        status,
        categoryId,
        fabric,
        careInstructions,
        setContents,
      },
      include: {
        category: true,
        variants: true,
        images: true,
      },
    });

    if (variants) {
      const newVariantIds = variants.filter((v: any) => v.id).map((v: any) => v.id);
      await prisma.productVariant.deleteMany({
        where: {
          productId: id,
          id: { notIn: newVariantIds },
        },
      });

      for (let i = 0; i < variants.length; i++) {
        const v = variants[i];
        if (v.id) {
          await prisma.productVariant.update({
            where: { id: v.id },
            data: {
              sku: v.sku,
              size: v.size,
              color: v.color,
              pattern: v.pattern,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              stock: v.stock,
              dimensions: v.dimensions,
              weight: v.weight,
              isActive: v.isActive,
              sortOrder: i,
            },
          });
        } else {
          await prisma.productVariant.create({
            data: {
              productId: id,
              sku: v.sku,
              size: v.size,
              color: v.color,
              pattern: v.pattern,
              price: v.price,
              compareAtPrice: v.compareAtPrice,
              stock: v.stock || 0,
              dimensions: v.dimensions,
              weight: v.weight,
              isActive: v.isActive !== false,
              sortOrder: i,
            },
          });
        }
      }
    }

    if (images) {
      const newImageIds = images.filter((img: any) => img.id).map((img: any) => img.id);
      await prisma.productImage.deleteMany({
        where: {
          productId: id,
          id: { notIn: newImageIds },
        },
      });

      for (let i = 0; i < images.length; i++) {
        const img = images[i];
        if (img.id) {
          await prisma.productImage.update({
            where: { id: img.id },
            data: {
              url: img.url,
              alt: img.alt,
              sortOrder: i,
            },
          });
        } else {
          await prisma.productImage.create({
            data: {
              productId: id,
              url: img.url,
              alt: img.alt,
              sortOrder: i,
            },
          });
        }
      }
    }

    const finalProduct = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: { orderBy: { sortOrder: 'asc' } },
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });

    return NextResponse.json(finalProduct);
  } catch (error) {
    console.error('Error updating product:', error);
    return NextResponse.json({ error: 'Failed to update product' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { id } = await params;

    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    await prisma.product.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting product:', error);
    return NextResponse.json({ error: 'Failed to delete product' }, { status: 500 });
  }
}