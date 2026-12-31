import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import prisma from '@/lib/prisma';

const SETTING_KEYS = [
  'currency',
  'contactEmail',
  'contactPhone',
  'address',
  'fulfillmentMessage',
  'shippingRate',
  'freeShippingThreshold',
  'taxRate',
];

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const isAdmin = !!session?.user;

    const settings = await prisma.setting.findMany({
      where: { key: { in: SETTING_KEYS } },
    });

    const settingsMap = Object.fromEntries(settings.map(s => [s.key, s.value]));

    if (!isAdmin) {
      const publicKeys = ['currency', 'contactEmail', 'contactPhone', 'address', 'fulfillmentMessage', 'shippingRate', 'freeShippingThreshold'];
      const publicSettings = Object.fromEntries(
        Object.entries(settingsMap).filter(([k]) => publicKeys.includes(k))
      );
      return NextResponse.json(publicSettings);
    }

    return NextResponse.json(settingsMap);
  } catch (error) {
    console.error('Error fetching settings:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();

    const updates = await Promise.all(
      Object.entries(body).map(async ([key, value]) => {
        if (!SETTING_KEYS.includes(key)) return null;
        return prisma.setting.upsert({
          where: { key },
          update: { value: String(value) },
          create: { key, value: String(value), type: typeof value === 'number' ? 'number' : 'string' },
        });
      })
    );

    const settings = await prisma.setting.findMany({
      where: { key: { in: SETTING_KEYS } },
    });

    return NextResponse.json(Object.fromEntries(settings.map(s => [s.key, s.value])));
  } catch (error) {
    console.error('Error updating settings:', error);
    return NextResponse.json({ error: 'Failed to update settings' }, { status: 500 });
  }
}