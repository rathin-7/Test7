import pg from 'pg';
import 'dotenv/config';

const migrations = [
  `CREATE TABLE IF NOT EXISTS hcp (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    hospital VARCHAR(255),
    specialty VARCHAR(255),
    email VARCHAR(255),
    phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS interactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hcp_id UUID REFERENCES hcp(id),
    hcp_name VARCHAR(255) NOT NULL,
    hospital VARCHAR(255),
    interaction_type VARCHAR(50) NOT NULL,
    date VARCHAR(50),
    time VARCHAR(50),
    topics_discussed JSONB DEFAULT '[]',
    materials_shared JSONB DEFAULT '[]',
    samples_distributed JSONB DEFAULT '[]',
    sentiment VARCHAR(50),
    outcome TEXT,
    followup_actions TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS attendees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interaction_id UUID REFERENCES interactions(id),
    name VARCHAR(255) NOT NULL,
    role VARCHAR(100)
  )`,
  `CREATE TABLE IF NOT EXISTS materials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(100),
    description TEXT
  )`,
  `CREATE TABLE IF NOT EXISTS followups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    interaction_id UUID REFERENCES interactions(id),
    outcome TEXT,
    next_action TEXT,
    reminder_date VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMP DEFAULT NOW()
  )`,
  `CREATE TABLE IF NOT EXISTS chat_history (
    id SERIAL PRIMARY KEY,
    session_id VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL,
    content TEXT NOT NULL,
    tool_used VARCHAR(100),
    structured_data JSONB,
    created_at TIMESTAMP DEFAULT NOW()
  )`,
];

async function runMigrations() {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  try {
    await client.connect();
    for (const sql of migrations) {
      await client.query(sql);
      console.log('Migration executed successfully');
    }
    console.log('All migrations completed');
  } catch (err) {
    console.error('Migration failed:', err);
  } finally {
    await client.end();
  }
}

runMigrations();
