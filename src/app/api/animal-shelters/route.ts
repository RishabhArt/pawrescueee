import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { animalShelters } from '@/db/schema';
import { eq, like, or, gt, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      if (!id || isNaN(parseInt(id))) {
        return NextResponse.json({ 
          error: "Valid ID is required",
          code: "INVALID_ID" 
        }, { status: 400 });
      }

      const shelter = await db.select()
        .from(animalShelters)
        .where(eq(animalShelters.id, parseInt(id)))
        .limit(1);

      if (shelter.length === 0) {
        return NextResponse.json({ 
          error: 'Shelter not found',
          code: 'SHELTER_NOT_FOUND' 
        }, { status: 404 });
      }

      return NextResponse.json(shelter[0], { status: 200 });
    }

    const limit = Math.min(parseInt(searchParams.get('limit') ?? '10'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');
    const search = searchParams.get('search');
    const city = searchParams.get('city');
    const availableOnly = searchParams.get('available') === 'true';
    const verified = searchParams.get('verified');

    let query = db.select().from(animalShelters);
    const conditions = [];

    if (search) {
      conditions.push(
        or(
          like(animalShelters.name, `%${search}%`),
          like(animalShelters.city, `%${search}%`),
          like(animalShelters.description, `%${search}%`)
        )
      );
    }

    if (city) {
      conditions.push(eq(animalShelters.city, city));
    }

    if (availableOnly) {
      conditions.push(gt(animalShelters.capacity, animalShelters.currentAnimals));
    }

    if (verified !== null && verified !== undefined) {
      conditions.push(eq(animalShelters.verified, verified === 'true'));
    }

    if (conditions.length > 0) {
      query = query.where(conditions.length === 1 ? conditions[0] : and(...conditions));
    }

    const results = await query.orderBy(desc(animalShelters.rating)).limit(limit).offset(offset);

    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
      return NextResponse.json({ 
        error: "Name is required",
        code: "MISSING_NAME" 
      }, { status: 400 });
    }

    if (!body.phone || typeof body.phone !== 'string' || body.phone.trim() === '') {
      return NextResponse.json({ 
        error: "Phone is required",
        code: "MISSING_PHONE" 
      }, { status: 400 });
    }

    if (!body.email || typeof body.email !== 'string' || body.email.trim() === '') {
      return NextResponse.json({ 
        error: "Email is required",
        code: "MISSING_EMAIL" 
      }, { status: 400 });
    }

    if (!body.address || typeof body.address !== 'string' || body.address.trim() === '') {
      return NextResponse.json({ 
        error: "Address is required",
        code: "MISSING_ADDRESS" 
      }, { status: 400 });
    }

    if (!body.city || typeof body.city !== 'string' || body.city.trim() === '') {
      return NextResponse.json({ 
        error: "City is required",
        code: "MISSING_CITY" 
      }, { status: 400 });
    }

    if (!body.state || typeof body.state !== 'string' || body.state.trim() === '') {
      return NextResponse.json({ 
        error: "State is required",
        code: "MISSING_STATE" 
      }, { status: 400 });
    }

    const shelterData = {
      name: body.name.trim(),
      phone: body.phone.trim(),
      email: body.email.trim().toLowerCase(),
      address: body.address.trim(),
      city: body.city.trim(),
      state: body.state.trim(),
      description: body.description?.trim() || null,
      capacity: body.capacity ? parseInt(body.capacity) : null,
      currentAnimals: body.currentAnimals ? parseInt(body.currentAnimals) : 0,
      facilities: body.facilities || null,
      website: body.website?.trim() || null,
      verified: body.verified !== undefined ? body.verified : false,
      rating: body.rating !== undefined ? parseFloat(body.rating) : 0.0,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const newShelter = await db.insert(animalShelters)
      .values(shelterData)
      .returning();

    return NextResponse.json(newShelter[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ 
        error: "Valid ID is required",
        code: "INVALID_ID" 
      }, { status: 400 });
    }

    const existing = await db.select()
      .from(animalShelters)
      .where(eq(animalShelters.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ 
        error: 'Shelter not found',
        code: 'SHELTER_NOT_FOUND' 
      }, { status: 404 });
    }

    const body = await request.json();
    const updates: any = {
      updatedAt: new Date(),
    };

    if (body.name !== undefined) {
      if (typeof body.name !== 'string' || body.name.trim() === '') {
        return NextResponse.json({ 
          error: "Name cannot be empty",
          code: "INVALID_NAME" 
        }, { status: 400 });
      }
      updates.name = body.name.trim();
    }

    if (body.phone !== undefined) {
      updates.phone = body.phone?.trim() || null;
    }

    if (body.email !== undefined) {
      updates.email = body.email?.trim().toLowerCase() || null;
    }

    if (body.address !== undefined) {
      updates.address = body.address?.trim() || null;
    }

    if (body.city !== undefined) {
      updates.city = body.city?.trim() || null;
    }

    if (body.state !== undefined) {
      updates.state = body.state?.trim() || null;
    }

    if (body.description !== undefined) {
      updates.description = body.description?.trim() || null;
    }

    if (body.capacity !== undefined) {
      updates.capacity = body.capacity ? parseInt(body.capacity) : null;
    }

    if (body.currentAnimals !== undefined) {
      updates.currentAnimals = parseInt(body.currentAnimals) || 0;
    }

    if (body.facilities !== undefined) {
      updates.facilities = body.facilities || null;
    }

    if (body.website !== undefined) {
      updates.website = body.website?.trim() || null;
    }

    if (body.verified !== undefined) {
      updates.verified = body.verified;
    }

    if (body.rating !== undefined) {
      updates.rating = parseFloat(body.rating);
    }

    const updated = await db.update(animalShelters)
      .set(updates)
      .where(eq(animalShelters.id, parseInt(id)))
      .returning();

    return NextResponse.json(updated[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ 
        error: "Valid ID is required",
        code: "INVALID_ID" 
      }, { status: 400 });
    }

    const existing = await db.select()
      .from(animalShelters)
      .where(eq(animalShelters.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ 
        error: 'Shelter not found',
        code: 'SHELTER_NOT_FOUND' 
      }, { status: 404 });
    }

    const deleted = await db.delete(animalShelters)
      .where(eq(animalShelters.id, parseInt(id)))
      .returning();

    return NextResponse.json({ 
      message: 'Shelter deleted successfully',
      shelter: deleted[0]
    }, { status: 200 });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error instanceof Error ? error.message : 'Unknown error')
    }, { status: 500 });
  }
}