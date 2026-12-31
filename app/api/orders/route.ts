import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { generateOrderNumber, calculateTotals } from '@/lib/utils';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');

    const where: any = {};
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: {
                    include: { images: { take: 1, orderBy: { sortOrder: 'asc' } } },
                  },
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    return NextResponse.json({
      orders,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return NextResponse.json({ error: 'Failed to fetch orders' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      email,
      phone,
      items,
      shippingAddress,
      billingAddress,
      notes,
      isDemo = false,
    } = body;

    if (!email || !items || items.length === 0) {
      return NextResponse.json({ error: 'Email and items are required' }, { status: 400 });
    }

    if (!shippingAddress) {
      return NextResponse.json({ error: 'Shipping address is required' }, { status: 400 });
    }

    const variantIds = items.map((item: any) => item.variantId);
    const variants = await prisma.productVariant.findMany({
      where: { id: { in: variantIds } },
      include: { product: true },
    });

    const variantMap = new Map(variants.map(v => [v.id, v]));

    for (const item of items) {
      const variant = variantMap.get(item.variantId);
      if (!variant) {
        return NextResponse.json({ error: `Variant ${item.variantId} not found` }, { status: 400 });
      }
      if (!variant.isActive) {
        return NextResponse.json({ error: `${variant.product.name} - ${variant.size}/${variant.color} is not available` }, { status: 400 });
      }
      if (variant.stock < item.quantity) {
        return NextResponse.json({ error: `Only ${variant.stock} units available for ${variant.product.name} - ${variant.size}/${variant.color}` }, { status: 400 });
      }
    }

    const orderItems = items.map((item: any) => {
      const variant = variantMap.get(item.variantId)!;
      return {
        variantId: item.variantId,
        quantity: item.quantity,
        price: Number(variant.price),
        total: Number(variant.price) * item.quantity,
      };
    });

    const settings = await prisma.setting.findMany({
      where: { key: { in: ['shippingRate', 'freeShippingThreshold', 'taxRate', 'currency'] } },
    });
    const settingsMap = new Map(settings.map(s => [s.key, s.value]));
    const shippingRate = Number(settingsMap.get('shippingRate') || '99');
    const freeShippingThreshold = Number(settingsMap.get('freeShippingThreshold') || '1999');
    const taxRate = Number(settingsMap.get('taxRate') || '0.18');
    const currency = settingsMap.get('currency') || 'INR';

    const subtotal = orderItems.reduce((sum: number, item: { total: number }) => sum + item.total, 0);
    const shipping = subtotal >= freeShippingThreshold ? 0 : shippingRate;
    const { tax, total } = calculateTotals(
      orderItems.map((i: { price: number; quantity: number }) => ({ price: i.price, quantity: i.quantity })),
      shipping,
      0,
      taxRate
    );

    const order = await prisma.$transaction(async (tx) => {
      for (const item of items) {
        await tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const orderNumber = generateOrderNumber();

      return tx.order.create({
        data: {
          orderNumber,
          email,
          phone,
          status: isDemo ? 'PENDING' : 'PENDING',
          subtotal,
          tax,
          shipping,
          discount: 0,
          total,
          currency,
          shippingAddress: JSON.stringify(shippingAddress),
          billingAddress: JSON.stringify(billingAddress || shippingAddress),
          notes,
          items: {
            create: orderItems,
          },
        },
        include: {
          items: {
            include: {
              variant: {
                include: {
                  product: {
                    include: { images: { take: 1, orderBy: { sortOrder: 'asc' } } },
                  },
                },
              },
            },
          },
        },
      });
    });

    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    console.error('Error creating order:', error);
    return NextResponse.json({ error: 'Failed to create order' }, { status: 500 });
  }
}