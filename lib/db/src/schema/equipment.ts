import { pgTable, serial, text, date, timestamp, real, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const equipmentConditionEnum = ["new", "good", "fair", "poor"] as const;
export type EquipmentCondition = typeof equipmentConditionEnum[number];

export const equipmentTable = pgTable("equipment", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  brand: text("brand"),
  model: text("model"),
  category: text("category").notNull(),
  purchasedDate: date("purchased_date"),
  purchasePrice: text("purchase_price"),
  condition: text("condition", { enum: equipmentConditionEnum }),
  serialNumber: text("serial_number"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertEquipmentSchema = createInsertSchema(equipmentTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertEquipment = z.infer<typeof insertEquipmentSchema>;
export type Equipment = typeof equipmentTable.$inferSelect;

/**
 * A brewhouse setup: the numbers that turn a batch size into the volumes to
 * boil and collect. Volumes are in gallons, like a recipe's batch size, and
 * the batch volume is what goes into the fermenter. At most one profile is
 * the default; new recipes start from it.
 */
export const equipmentProfilesTable = pgTable("equipment_profiles", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  batchSizeGallons: real("batch_size_gallons").notNull(),
  efficiencyPercent: real("efficiency_percent").notNull(),
  boilOffGallonsPerHour: real("boil_off_gallons_per_hour").notNull(),
  // Wort left behind in the kettle with the trub and in the chiller.
  trubLossGallons: real("trub_loss_gallons").notNull(),
  boilTimeMinutes: integer("boil_time_minutes").notNull().default(60),
  isDefault: boolean("is_default").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type EquipmentProfile = typeof equipmentProfilesTable.$inferSelect;
