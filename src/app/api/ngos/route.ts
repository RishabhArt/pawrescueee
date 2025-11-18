import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { ngos } from '@/db/schema';
import { eq, like, or, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      if (!id || isNaN(parseInt(id))) {
        return NextResponse.json(
          { error: 'Valid ID is required', code: 'INVALID_ID' },
          { status: 400 }
        );
      }

      const ngo = await db
        .select()
        .from(ngos)
        .where(eq(ngos.id, parseInt(id)))
        .limit(1);

      if (ngo.length === 0) {
        return NextResponse.json(
          { error: 'NGO not found', code: 'NGO_NOT_FOUND' },
          { status: 404 }
        );
      }

      return NextResponse.json(ngo[0], { status: 200 });
    }

    const limit = Math.min(parseInt(searchParams.get('limit') ?? '10'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');
    const search = searchParams.get('search');
    const cityFilter = searchParams.get('city');
    const verified = searchParams.get('verified');

    let query = db.select().from(ngos);

    const conditions = [];

    if (search) {
      conditions.push(
        or(
          like(ngos.name, `%${search}%`),
          like(ngos.city, `%${search}%`),
          like(ngos.description, `%${search}%`)
        )
      );
    }

    if (cityFilter) {
      conditions.push(eq(ngos.city, cityFilter));
    }

    if (verified !== null && verified !== undefined) {
      conditions.push(eq(ngos.verified, verified === 'true'));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query.orderBy(desc(ngos.rating)).limit(limit).offset(offset);

    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
      return NextResponse.json(
        { error: 'Name is required', code: 'MISSING_NAME' },
        { status: 400 }
      );
    }

    if (!body.phone || typeof body.phone !== 'string' || body.phone.trim() === '') {
      return NextResponse.json(
        { error: 'Phone is required', code: 'MISSING_PHONE' },
        { status: 400 }
      );
    }

    if (!body.email || typeof body.email !== 'string' || body.email.trim() === '') {
      return NextResponse.json(
        { error: 'Email is required', code: 'MISSING_EMAIL' },
        { status: 400 }
      );
    }

    if (!body.address || typeof body.address !== 'string' || body.address.trim() === '') {
      return NextResponse.json(
        { error: 'Address is required', code: 'MISSING_ADDRESS' },
        { status: 400 }
      );
    }

    if (!body.city || typeof body.city !== 'string' || body.city.trim() === '') {
      return NextResponse.json(
        { error: 'City is required', code: 'MISSING_CITY' },
        { status: 400 }
      );
    }

    if (!body.state || typeof body.state !== 'string' || body.state.trim() === '') {
      return NextResponse.json(
        { error: 'State is required', code: 'MISSING_STATE' },
        { status: 400 }
      );
    }

    const insertData = {
      name: body.name.trim(),
      phone: body.phone.trim(),
      email: body.email.trim().toLowerCase(),
      address: body.address.trim(),
      city: body.city.trim(),
      state: body.state.trim(),
      description: body.description?.trim() || null,
      website: body.website?.trim() || null,
      workingHours: body.workingHours?.trim() || null,
      specialization: body.specialization || null,
      verified: body.verified !== undefined ? body.verified : false,
      rating: body.rating !== undefined ? parseFloat(body.rating) : 0.0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const newNgo = await db.insert(ngos).values(insertData).returning();

    return NextResponse.json(newNgo[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const existing = await db
      .select()
      .from(ngos)
      .where(eq(ngos.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: 'NGO not found', code: 'NGO_NOT_FOUND' },
        { status: 404 }
      );
    }

    const body = await request.json();

    const updateData: any = {
      updatedAt: new Date(),
    };

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim() === '') {
        return NextResponse.json(
          { error: 'Name cannot be empty', code: 'INVALID_NAME' },
          { status: 400 }
        );
      }
      updateData.name = body.name.trim();
    }

    if (body.phone !== undefined) {
      updateData.phone = body.phone?.trim() || null;
    }

    if (body.email !== undefined) {
      updateData.email = body.email?.trim().toLowerCase() || null;
    }

    if (body.address !== undefined) {
      updateData.address = body.address?.trim() || null;
    }

    if (body.city !== undefined) {
      updateData.city = body.city?.trim() || null;
    }

    if (body.state !== undefined) {
      updateData.state = body.state?.trim() || null;
    }

    if (body.description !== undefined) {
      updateData.description = body.description?.trim() || null;
    }

    if (body.website !== undefined) {
      updateData.website = body.website?.trim() || null;
    }

    if (body.workingHours !== undefined) {
      updateData.workingHours = body.workingHours?.trim() || null;
    }

    if (body.specialization !== undefined) {
      updateData.specialization = body.specialization || null;
    }

    if (body.verified !== undefined) {
      updateData.verified = body.verified;
    }

    if (body.rating !== undefined) {
      updateData.rating = parseFloat(body.rating);
    }

    const updated = await db
      .update(ngos)
      .set(updateData)
      .where(eq(ngos.id, parseInt(id)))
      .returning();

    return NextResponse.json(updated[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const existing = await db
      .select()
      .from(ngos)
      .where(eq(ngos.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: 'NGO not found', code: 'NGO_NOT_FOUND' },
        { status: 404 }
      );
    }

    const deleted = await db
      .delete(ngos)
      .where(eq(ngos.id, parseInt(id)))
      .returning();

    return NextResponse.json(
      {
        message: 'NGO deleted successfully',
        deleted: deleted[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + (error as Error).message },
      { status: 500 }
    );
  }
}