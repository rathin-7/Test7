import { pgTable, serial, text, varchar, timestamp, jsonb, integer, uuid } from 'drizzle-orm/pg-core';

export const hcp = pgTable('hcp', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  hospital: varchar('hospital', { length: 255 }),
  specialty: varchar('specialty', { length: 255 }),
  email: varchar('email', { length: 255 }),
  phone: varchar('phone', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const interactions = pgTable('interactions', {
  id: uuid('id').defaultRandom().primaryKey(),
  hcpId: uuid('hcp_id').references(() => hcp.id),
  hcpName: varchar('hcp_name', { length: 255 }).notNull(),
  hospital: varchar('hospital', { length: 255 }),
  interactionType: varchar('interaction_type', { length: 50 }).notNull(),
  date: varchar('date', { length: 50 }),
  time: varchar('time', { length: 50 }),
  topicsDiscussed: jsonb('topics_discussed').$type(),
  materialsShared: jsonb('materials_shared').$type(),
  samplesDistributed: jsonb('samples_distributed').$type(),
  sentiment: varchar('sentiment', { length: 50 }),
  outcome: text('outcome'),
  followupActions: text('followup_actions'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const attendees = pgTable('attendees', {
  id: uuid('id').defaultRandom().primaryKey(),
  interactionId: uuid('interaction_id').references(() => interactions.id),
  name: varchar('name', { length: 255 }).notNull(),
  role: varchar('role', { length: 100 }),
});

export const materials = pgTable('materials', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  type: varchar('type', { length: 100 }),
  description: text('description'),
});

export const followups = pgTable('followups', {
  id: uuid('id').defaultRandom().primaryKey(),
  interactionId: uuid('interaction_id').references(() => interactions.id),
  outcome: text('outcome'),
  nextAction: text('next_action'),
  reminderDate: varchar('reminder_date', { length: 50 }),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const chatHistory = pgTable('chat_history', {
  id: serial('id').primaryKey(),
  sessionId: varchar('session_id', { length: 255 }).notNull(),
  role: varchar('role', { length: 50 }).notNull(),
  content: text('content').notNull(),
  toolUsed: varchar('tool_used', { length: 100 }),
  structuredData: jsonb('structured_data'),
  createdAt: timestamp('created_at').defaultNow(),
});
