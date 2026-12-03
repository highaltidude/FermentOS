import { asc, desc, eq, ne } from "drizzle-orm";
import { db, equipmentProfilesTable, type EquipmentProfile } from "@workspace/db";

type ProfileFields = Omit<typeof equipmentProfilesTable.$inferInsert, "id" | "createdAt" | "updatedAt">;

/** Every profile, the default first, then by name. */
export function listEquipmentProfiles(): Promise<EquipmentProfile[]> {
  return db
    .select()
    .from(equipmentProfilesTable)
    .orderBy(desc(equipmentProfilesTable.isDefault), asc(equipmentProfilesTable.name));
}

/**
 * Adds a profile. The first one is always the default, so new recipes have
 * something to start from; asking for isDefault moves the default to it.
 */
export function createEquipmentProfile(fields: ProfileFields): Promise<EquipmentProfile> {
  return db.transaction(async (tx) => {
    const [existing] = await tx.select({ id: equipmentProfilesTable.id }).from(equipmentProfilesTable).limit(1);
    const isDefault = !existing || fields.isDefault === true;
    if (isDefault) await tx.update(equipmentProfilesTable).set({ isDefault: false });
    const [created] = await tx.insert(equipmentProfilesTable).values({ ...fields, isDefault }).returning();
    return created!;
  });
}

/**
 * Updates a profile. Setting isDefault moves the default here. Clearing it
 * is ignored: the default only moves by picking another profile, so there is
 * never a moment with none.
 */
export function updateEquipmentProfile(id: number, fields: Partial<ProfileFields>): Promise<EquipmentProfile | undefined> {
  return db.transaction(async (tx) => {
    const { isDefault, ...rest } = fields;
    if (isDefault === true) {
      await tx.update(equipmentProfilesTable).set({ isDefault: false }).where(ne(equipmentProfilesTable.id, id));
    }
    const [updated] = await tx
      .update(equipmentProfilesTable)
      .set({ ...rest, ...(isDefault === true ? { isDefault: true } : {}), updatedAt: new Date() })
      .where(eq(equipmentProfilesTable.id, id))
      .returning();
    return updated;
  });
}

/**
 * Deletes a profile. Recipes that used it keep their batch size and
 * efficiency and lose only the link (the foreign key sets it to null). If it
 * was the default, the oldest remaining profile takes over.
 */
export function deleteEquipmentProfile(id: number): Promise<void> {
  return db.transaction(async (tx) => {
    const [gone] = await tx.delete(equipmentProfilesTable).where(eq(equipmentProfilesTable.id, id)).returning();
    if (!gone?.isDefault) return;
    const [next] = await tx
      .select({ id: equipmentProfilesTable.id })
      .from(equipmentProfilesTable)
      .orderBy(asc(equipmentProfilesTable.createdAt), asc(equipmentProfilesTable.id))
      .limit(1);
    if (next) await tx.update(equipmentProfilesTable).set({ isDefault: true }).where(eq(equipmentProfilesTable.id, next.id));
  });
}
