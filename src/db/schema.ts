import { sqliteTable, integer, text, real } from 'drizzle-orm/sqlite-core';



// Auth tables for better-auth
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" })
    .$defaultFn(() => false)
    .notNull(),
  image: text("image"),
  createdAt: integer("created_at", { mode: "timestamp" })
    .$defaultFn(() => new Date())
    .notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" })
    .$defaultFn(() => new Date())
    .notNull(),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  token: text("token").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: integer("access_token_expires_at", {
    mode: "timestamp",
  }),
  refreshTokenExpiresAt: integer("refresh_token_expires_at", {
    mode: "timestamp",
  }),
  scope: text("scope"),
  password: text("password"),
  createdAt: integer("created_at", { mode: "timestamp" }).notNull(),
  updatedAt: integer("updated_at", { mode: "timestamp" }).notNull(),
});

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: integer("expires_at", { mode: "timestamp" }).notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(
    () => new Date(),
  ),
});

// WhatsApp messages table
export const whatsappMessages = sqliteTable('whatsapp_messages', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  senderPhone: text('sender_phone').notNull(),
  receiverPhone: text('receiver_phone').notNull(),
  senderName: text('sender_name'),
  receiverName: text('receiver_name'),
  messageText: text('message_text').notNull(),
  timestamp: integer('timestamp', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  read: integer('read', { mode: 'boolean' }).default(false).notNull(),
  chatRoomId: text('chat_room_id').notNull(),
  messageType: text('message_type').default('text').notNull(),
  userId: text('user_id').references(() => user.id),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// NGOs table
export const ngos = sqliteTable('ngos', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  address: text('address').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  website: text('website'),
  workingHours: text('working_hours'),
  specialization: text('specialization', { mode: 'json' }),
  operatingHours: text('operating_hours'),
  servicesOffered: text('services_offered'),
  latitude: real('latitude'),
  longitude: real('longitude'),
  verified: integer('verified', { mode: 'boolean' }).default(true).notNull(),
  rating: real('rating').default(0.0),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Partnerships table - NGO programs and collaborations
export const partnerships = sqliteTable('partnerships', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ngoId: integer('ngo_id').references(() => ngos.id),
  title: text('title').notNull(),
  description: text('description'),
  programType: text('program_type'),
  geographicFocus: text('geographic_focus'),
  beneficiaries: text('beneficiaries'),
  fundingSources: text('funding_sources'),
  startDate: integer('start_date', { mode: 'timestamp' }),
  endDate: integer('end_date', { mode: 'timestamp' }),
  contactName: text('contact_name'),
  contactEmail: text('contact_email'),
  contactPhone: text('contact_phone'),
  website: text('website'),
  status: text('status').default('active'), // active, paused, ended
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// NGO reviews
export const ngoReviews = sqliteTable('ngo_reviews', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ngoId: integer('ngo_id').references(() => ngos.id).notNull(),
  userId: integer('user_id').references(() => appUsers.id),
  rating: integer('rating').notNull(), // 1-5
  title: text('title'),
  body: text('body'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Animal shelters table
export const animalShelters = sqliteTable('animal_shelters', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  description: text('description'),
  address: text('address').notNull(),
  city: text('city').notNull(),
  state: text('state').notNull(),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  website: text('website'),
  capacity: integer('capacity').notNull(),
  currentAnimals: integer('current_animals').default(0).notNull(),
  facilities: text('facilities', { mode: 'json' }),
  operatingHours: text('operating_hours'),
  latitude: real('latitude'),
  longitude: real('longitude'),
  verified: integer('verified', { mode: 'boolean' }).default(true).notNull(),
  rating: real('rating').default(0.0),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Pets table
export const pets = sqliteTable('pets', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  species: text('species').notNull(),
  breed: text('breed'),
  age: integer('age'),
  gender: text('gender'),
  size: text('size'),
  color: text('color'),
  description: text('description'),
  healthStatus: text('health_status'),
  vaccinationStatus: text('vaccination_status'),
  neutered: integer('neutered', { mode: 'boolean' }).default(false),
  shelterId: integer('shelter_id').references(() => animalShelters.id),
  ngoId: integer('ngo_id').references(() => ngos.id),
  adoptionStatus: text('adoption_status').default('available').notNull(),
  images: text('images', { mode: 'json' }),
  imageUrl: text('image_url'),
  specialNeeds: text('special_needs'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Adoption guides table
export const adoptionGuides = sqliteTable('adoption_guides', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  content: text('content').notNull(),
  category: text('category').notNull(),
  shelterId: integer('shelter_id').references(() => animalShelters.id),
  ngoId: integer('ngo_id').references(() => ngos.id),
  petSpecies: text('pet_species'),
  requirements: text('requirements', { mode: 'json' }),
  procedures: text('procedures', { mode: 'json' }),
  documentsNeeded: text('documents_needed', { mode: 'json' }),
  fees: text('fees'),
  timeline: text('timeline'),
  species: text('species'),
  orderIndex: integer('order_index'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Email notifications table
export const emailNotifications = sqliteTable('email_notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  recipientEmail: text('recipient_email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  notificationType: text('notification_type').notNull(),
  sent: integer('sent', { mode: 'boolean' }).default(false).notNull(),
  sentAt: integer('sent_at', { mode: 'timestamp' }),
  userId: text('user_id').references(() => user.id),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// SMS notifications table (mock/storage)
export const smsNotifications = sqliteTable('sms_notifications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  phoneNumber: text('phone_number').notNull(),
  message: text('message').notNull(),
  notificationType: text('notification_type').notNull(),
  status: text('status').notNull().default('queued'), // queued, sent, failed
  sentAt: integer('sent_at', { mode: 'timestamp' }),
  userId: text('user_id').references(() => user.id),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Notification settings per user
export const notificationSettings = sqliteTable('notification_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').references(() => user.id).notNull(),
  emailUpdates: integer('email_updates', { mode: 'boolean' }).default(true).notNull(),
  pushNotifications: integer('push_notifications', { mode: 'boolean' }).default(true).notNull(),
  smsAlerts: integer('sms_alerts', { mode: 'boolean' }).default(false).notNull(),
  adoptionMatches: integer('adoption_matches', { mode: 'boolean' }).default(true).notNull(),
  rescueUpdates: integer('rescue_updates', { mode: 'boolean' }).default(true).notNull(),
  newsletter: integer('newsletter', { mode: 'boolean' }).default(false).notNull(),
  marketingEmails: integer('marketing_emails', { mode: 'boolean' }).default(false).notNull(),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Add new tables for rescue reports, animals, team members, adoption applications, and whatsapp messages

export const rescueReports = sqliteTable('rescue_reports', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').references(() => user.id),
  animalType: text('animal_type').notNull(),
  description: text('description').notNull(),
  location: text('location').notNull(),
  urgency: text('urgency').notNull(), // 'low', 'medium', 'high', 'critical'
  contactInfo: text('contact_info').notNull(),
  status: text('status').notNull().default('new'), // 'new', 'pending', 'in-progress', 'resolved'
  assignedTo: text('assigned_to'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

export const animals = sqliteTable('animals', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ngoId: text('ngo_id').references(() => user.id),
  name: text('name').notNull(),
  species: text('species').notNull(),
  breed: text('breed').notNull(),
  age: text('age').notNull(),
  size: text('size').notNull(),
  healthStatus: text('health_status').notNull(),
  adoptionStatus: text('adoption_status').notNull().default('available'), // 'available', 'pending', 'adopted'
  description: text('description'),
  imageUrl: text('image_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

export const teamMembers = sqliteTable('team_members', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  ngoId: text('ngo_id').references(() => user.id).notNull(),
  name: text('name').notNull(),
  role: text('role').notNull(),
  email: text('email').notNull(),
  phone: text('phone'),
  specialization: text('specialization'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

export const adoptionApplications = sqliteTable('adoption_applications', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  animalId: integer('animal_id').references(() => animals.id).notNull(),
  applicantName: text('applicant_name').notNull(),
  applicantEmail: text('applicant_email').notNull(),
  applicantPhone: text('applicant_phone').notNull(),
  status: text('status').notNull().default('pending'), // 'pending', 'approved', 'rejected'
  message: text('message'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

export const whatsappMessagesNew = sqliteTable('whatsapp_messages_new', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: text('user_id').references(() => user.id),
  phoneNumber: text('phone_number').notNull(),
  message: text('message').notNull(),
  direction: text('direction').notNull(), // 'sent', 'received'
  status: text('status').notNull().default('pending'), // 'pending', 'delivered', 'failed'
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Add new users table for application users (separate from auth user table)
export const appUsers = sqliteTable('app_users', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  phone: text('phone'),
  role: text('role').notNull().default('user'),
  avatarUrl: text('avatar_url'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Update rescue_reports to use new schema
export const rescueReportsNew = sqliteTable('rescue_reports_new', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => appUsers.id),
  animalType: text('animal_type').notNull(),
  location: text('location').notNull(),
  latitude: real('latitude'),
  longitude: real('longitude'),
  description: text('description').notNull(),
  urgency: text('urgency').notNull().default('medium'),
  status: text('status').notNull().default('pending'),
  imageUrl: text('image_url'),
  phone: text('phone').notNull(),
  email: text('email').notNull(),
  assignedNgoId: integer('assigned_ngo_id').references(() => ngos.id),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  updatedAt: integer('updated_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Update whatsapp_messages to use new schema
export const whatsappMessagesApp = sqliteTable('whatsapp_messages_app', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  senderId: integer('sender_id').references(() => appUsers.id),
  receiverId: integer('receiver_id').references(() => appUsers.id),
  message: text('message').notNull(),
  phoneNumber: text('phone_number'),
  senderPhone: text('sender_phone'),
  receiverPhone: text('receiver_phone'),
  timestamp: integer('timestamp', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  read: integer('read', { mode: 'boolean' }).default(false).notNull(),
  messageType: text('message_type').default('text').notNull(),
});

// Update adoption_applications to use new schema
export const adoptionApplicationsNew = sqliteTable('adoption_applications_new', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => appUsers.id).notNull(),
  petId: integer('pet_id').references(() => pets.id).notNull(),
  status: text('status').notNull().default('pending'),
  applicationDate: integer('application_date', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
  notes: text('notes'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Update adoption_guides to use new schema
export const adoptionGuidesNew = sqliteTable('adoption_guides_new', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  title: text('title').notNull(),
  category: text('category').notNull(),
  content: text('content').notNull(),
  steps: text('steps', { mode: 'json' }),
  requirements: text('requirements', { mode: 'json' }),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});

// Update email_notifications to use new schema
export const emailNotificationsNew = sqliteTable('email_notifications_new', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  userId: integer('user_id').references(() => appUsers.id),
  recipientEmail: text('recipient_email').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  notificationType: text('notification_type').notNull(),
  sentAt: integer('sent_at', { mode: 'timestamp' }),
  status: text('status').notNull().default('pending'),
});

// Update team_members to use new schema
export const teamMembersNew = sqliteTable('team_members_new', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  role: text('role').notNull(),
  specialty: text('specialty'),
  bio: text('bio'),
  imageUrl: text('image_url'),
  phone: text('phone'),
  email: text('email').notNull(),
  experienceYears: integer('experience_years'),
  createdAt: integer('created_at', { mode: 'timestamp' }).$defaultFn(() => new Date()).notNull(),
});