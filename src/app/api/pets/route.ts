import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { pets, animalShelters, ngos } from '@/db/schema';
import { eq, like, and, or, desc } from 'drizzle-orm';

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

      const pet = await db.select()
        .from(pets)
        .where(eq(pets.id, parseInt(id)))
        .limit(1);

      if (pet.length === 0) {
        return NextResponse.json({ 
          error: 'Pet not found',
          code: 'PET_NOT_FOUND' 
        }, { status: 404 });
      }

      return NextResponse.json(pet[0], { status: 200 });
    }

    const limit = Math.min(parseInt(searchParams.get('limit') ?? '10'), 100);
    const offset = parseInt(searchParams.get('offset') ?? '0');
    const search = searchParams.get('search');
    const species = searchParams.get('species');
    const adoptionStatus = searchParams.get('adoptionStatus');
    const shelterId = searchParams.get('shelterId');
    const ngoId = searchParams.get('ngoId');
    const gender = searchParams.get('gender');
    const size = searchParams.get('size');

    let query = db.select().from(pets);
    const conditions = [];

    if (search) {
      const searchTerm = `%${search}%`;
      conditions.push(
        or(
          like(pets.name, searchTerm),
          like(pets.species, searchTerm),
          like(pets.breed, searchTerm),
          like(pets.description, searchTerm)
        )
      );
    }

    if (species) {
      conditions.push(eq(pets.species, species));
    }

    if (adoptionStatus) {
      conditions.push(eq(pets.adoptionStatus, adoptionStatus));
    }

    if (shelterId) {
      if (isNaN(parseInt(shelterId))) {
        return NextResponse.json({ 
          error: "Valid shelter ID is required",
          code: "INVALID_SHELTER_ID" 
        }, { status: 400 });
      }
      conditions.push(eq(pets.shelterId, parseInt(shelterId)));
    }

    if (ngoId) {
      if (isNaN(parseInt(ngoId))) {
        return NextResponse.json({ 
          error: "Valid NGO ID is required",
          code: "INVALID_NGO_ID" 
        }, { status: 400 });
      }
      conditions.push(eq(pets.ngoId, parseInt(ngoId)));
    }

    if (gender) {
      conditions.push(eq(pets.gender, gender));
    }

    if (size) {
      conditions.push(eq(pets.size, size));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query
      .orderBy(desc(pets.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { 
      name, 
      species, 
      breed, 
      age, 
      gender, 
      size,
      color,
      description, 
      healthStatus,
      vaccinationStatus, 
      neutered,
      adoptionStatus, 
      shelterId,
      ngoId,
      images
    } = body;

    if (!name || !name.trim()) {
      return NextResponse.json({ 
        error: "Name is required",
        code: "MISSING_NAME" 
      }, { status: 400 });
    }

    if (!species || !species.trim()) {
      return NextResponse.json({ 
        error: "Species is required",
        code: "MISSING_SPECIES" 
      }, { status: 400 });
    }

    if (shelterId) {
      if (isNaN(parseInt(shelterId))) {
        return NextResponse.json({ 
          error: "Valid shelter ID is required",
          code: "INVALID_SHELTER_ID" 
        }, { status: 400 });
      }

      const shelter = await db.select()
        .from(animalShelters)
        .where(eq(animalShelters.id, parseInt(shelterId)))
        .limit(1);

      if (shelter.length === 0) {
        return NextResponse.json({ 
          error: "Shelter not found",
          code: "SHELTER_NOT_FOUND" 
        }, { status: 404 });
      }
    }

    if (ngoId) {
      if (isNaN(parseInt(ngoId))) {
        return NextResponse.json({ 
          error: "Valid NGO ID is required",
          code: "INVALID_NGO_ID" 
        }, { status: 400 });
      }

      const ngo = await db.select()
        .from(ngos)
        .where(eq(ngos.id, parseInt(ngoId)))
        .limit(1);

      if (ngo.length === 0) {
        return NextResponse.json({ 
          error: "NGO not found",
          code: "NGO_NOT_FOUND" 
        }, { status: 404 });
      }
    }

    const insertData: any = {
      name: name.trim(),
      species: species.trim(),
      adoptionStatus: adoptionStatus?.trim() || 'available',
      neutered: neutered !== undefined ? neutered : false,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (breed) insertData.breed = breed.trim();
    if (age) insertData.age = age.trim();
    if (gender) insertData.gender = gender.trim();
    if (size) insertData.size = size.trim();
    if (color) insertData.color = color.trim();
    if (description) insertData.description = description.trim();
    if (healthStatus) insertData.healthStatus = healthStatus.trim();
    if (vaccinationStatus) insertData.vaccinationStatus = vaccinationStatus.trim();
    if (shelterId) insertData.shelterId = parseInt(shelterId);
    if (ngoId) insertData.ngoId = parseInt(ngoId);
    if (images) insertData.images = images;

    const newPet = await db.insert(pets)
      .values(insertData)
      .returning();

    return NextResponse.json(newPet[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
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

    const existingPet = await db.select()
      .from(pets)
      .where(eq(pets.id, parseInt(id)))
      .limit(1);

    if (existingPet.length === 0) {
      return NextResponse.json({ 
        error: 'Pet not found',
        code: 'PET_NOT_FOUND' 
      }, { status: 404 });
    }

    const body = await request.json();
    const updateData: any = {
      updatedAt: new Date(),
    };

    if (body.name !== undefined) {
      if (!body.name.trim()) {
        return NextResponse.json({ 
          error: "Name cannot be empty",
          code: "INVALID_NAME" 
        }, { status: 400 });
      }
      updateData.name = body.name.trim();
    }

    if (body.species !== undefined) {
      if (!body.species.trim()) {
        return NextResponse.json({ 
          error: "Species cannot be empty",
          code: "INVALID_SPECIES" 
        }, { status: 400 });
      }
      updateData.species = body.species.trim();
    }

    if (body.breed !== undefined) updateData.breed = body.breed?.trim() || null;
    if (body.age !== undefined) updateData.age = body.age?.trim() || null;
    if (body.gender !== undefined) updateData.gender = body.gender?.trim() || null;
    if (body.size !== undefined) updateData.size = body.size?.trim() || null;
    if (body.color !== undefined) updateData.color = body.color?.trim() || null;
    if (body.description !== undefined) updateData.description = body.description?.trim() || null;
    if (body.healthStatus !== undefined) updateData.healthStatus = body.healthStatus?.trim() || null;
    if (body.vaccinationStatus !== undefined) updateData.vaccinationStatus = body.vaccinationStatus?.trim() || null;
    if (body.adoptionStatus !== undefined) updateData.adoptionStatus = body.adoptionStatus?.trim() || 'available';
    if (body.neutered !== undefined) updateData.neutered = body.neutered;
    if (body.images !== undefined) updateData.images = body.images || null;

    if (body.shelterId !== undefined) {
      if (body.shelterId === null) {
        updateData.shelterId = null;
      } else {
        if (isNaN(parseInt(body.shelterId))) {
          return NextResponse.json({ 
            error: "Valid shelter ID is required",
            code: "INVALID_SHELTER_ID" 
          }, { status: 400 });
        }

        const shelter = await db.select()
          .from(animalShelters)
          .where(eq(animalShelters.id, parseInt(body.shelterId)))
          .limit(1);

        if (shelter.length === 0) {
          return NextResponse.json({ 
            error: "Shelter not found",
            code: "SHELTER_NOT_FOUND" 
          }, { status: 404 });
        }

        updateData.shelterId = parseInt(body.shelterId);
      }
    }

    if (body.ngoId !== undefined) {
      if (body.ngoId === null) {
        updateData.ngoId = null;
      } else {
        if (isNaN(parseInt(body.ngoId))) {
          return NextResponse.json({ 
            error: "Valid NGO ID is required",
            code: "INVALID_NGO_ID" 
          }, { status: 400 });
        }

        const ngo = await db.select()
          .from(ngos)
          .where(eq(ngos.id, parseInt(body.ngoId)))
          .limit(1);

        if (ngo.length === 0) {
          return NextResponse.json({ 
            error: "NGO not found",
            code: "NGO_NOT_FOUND" 
          }, { status: 404 });
        }

        updateData.ngoId = parseInt(body.ngoId);
      }
    }

    const updatedPet = await db.update(pets)
      .set(updateData)
      .where(eq(pets.id, parseInt(id)))
      .returning();

    return NextResponse.json(updatedPet[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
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

    const existingPet = await db.select()
      .from(pets)
      .where(eq(pets.id, parseInt(id)))
      .limit(1);

    if (existingPet.length === 0) {
      return NextResponse.json({ 
        error: 'Pet not found',
        code: 'PET_NOT_FOUND' 
      }, { status: 404 });
    }

    const deleted = await db.delete(pets)
      .where(eq(pets.id, parseInt(id)))
      .returning();

    return NextResponse.json({ 
      message: 'Pet deleted successfully',
      pet: deleted[0]
    }, { status: 200 });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + (error as Error).message 
    }, { status: 500 });
  }
}