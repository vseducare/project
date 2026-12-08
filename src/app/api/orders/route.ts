import { NextRequest } from 'next/server';
import { listOrders, createOrder, findOrderById, submitOrderUtr } from '@/lib/db';
import { getSessionUserFromRequest, getAdminSessionFromRequest } from '@/lib/auth-server';

export async function GET(request: NextRequest) {
  try {
    const admin = getAdminSessionFromRequest(request);
    const user = getSessionUserFromRequest(request);
    if (!admin && !user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 });
    }

    const phone = request.nextUrl.searchParams.get('phone');
    const orderId = request.nextUrl.searchParams.get('orderId');
    if (orderId) {
      const order = await findOrderById(orderId);
      if (!order) return Response.json({ error: 'Order not found.' }, { status: 404 });
      if (!admin && order.customerPhone !== user?.phone && order.studentUserId !== user?.userId) {
        return Response.json({ error: 'Forbidden.' }, { status: 403 });
      }
      return Response.json({ order });
    }
    const orders = await listOrders();
    const scoped = admin
      ? phone
        ? orders.filter((o) => o.customerPhone === phone)
        : orders
      : orders.filter(
          (o) =>
            (user?.userId && o.studentUserId === user.userId) ||
            (user?.phone && o.customerPhone.slice(-10) === user.phone.slice(-10))
        );
    return Response.json({ orders: scoped, count: scoped.length });
  } catch {
    return Response.json({ error: 'Failed to load orders.' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = getSessionUserFromRequest(request);
    if (!user) {
      return Response.json(
        { error: 'Please sign in via OTP before creating a checkout order.' },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      itemType?: 'course' | 'notes' | 'class_booking';
      customerName?: string;
      customerPhone?: string;
      parentPhone?: string;
      customerEmail?: string;
      courseId?: string;
      bookingId?: string;
      title?: string;
      details?: Record<string, unknown>;
      totalAmount?: number;
      utr?: string;
    };

    const customerName = (body.customerName || user.studentName || user.name || '').trim();
    const customerPhone = (body.customerPhone || user.phone || '').replace(/\D/g, '').slice(-10);
    const parentPhone = (body.parentPhone || user.parentPhone || '').replace(/\D/g, '').slice(-10);
    const itemType =
      body.itemType === 'course' || body.itemType === 'class_booking'
        ? body.itemType
        : 'notes';

    if (!customerName || customerPhone.length < 10) {
      return Response.json(
        { error: 'Student name and valid 10-digit student phone number are required.' },
        { status: 400 }
      );
    }

    if (itemType === 'course' && parentPhone.length < 10) {
      return Response.json(
        { error: 'Parent phone number (10 digits) is required before course checkout.' },
        { status: 400 }
      );
    }

    const order = await createOrder({
      itemType,
      customerName,
      customerPhone,
      parentPhone: parentPhone || undefined,
      customerEmail: body.customerEmail || user.email || user.identifier,
      courseId: body.courseId,
      bookingId: body.bookingId,
      title: body.title || 'VS Educare Enrollment',
      details: body.details || {},
      totalAmount: Number(body.totalAmount || 0),
      utr: body.utr || '',
    });

    return Response.json({ order }, { status: 201 });
  } catch {
    return Response.json({ error: 'Failed to record order.' }, { status: 400 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const user = getSessionUserFromRequest(request);
    if (!user) {
      return Response.json({ error: 'Authentication required.' }, { status: 401 });
    }
    const body = (await request.json()) as { orderId?: string; utr?: string };
    if (!body.orderId || !body.utr?.trim()) {
      return Response.json({ error: 'Order ID and UTR reference are required.' }, { status: 400 });
    }
    const updated = await submitOrderUtr(body.orderId, body.utr);
    if (!updated) {
      return Response.json({ error: 'Order not found.' }, { status: 404 });
    }
    return Response.json({ order: updated });
  } catch {
    return Response.json({ error: 'Failed to update payment reference.' }, { status: 400 });
  }
}
