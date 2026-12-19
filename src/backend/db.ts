// ─────────────────────────────────────────────────────────────────────────────
// Abroad Zen · Database Layer (Node.js)
//
// ARCHITECTURE NOTE:
// Node.js handles all I/O-bound operations: DB queries, Razorpay payment
// webhooks, live search, and API routing. This is intentional — Node's
// non-blocking event loop excels at high-concurrency I/O workloads.
//
// TODO (Scale): For CPU-bound AI/OCR workloads (e.g., Passport MRZ extraction,
// PDF gap audits, SOP generation), requests will be routed to a Python
// (FastAPI + Celery) microservice via Redis job queue. Node.js will return a
// 202 Accepted immediately and notify the user via WebSocket on completion.
// See: /docs/TECH_STACK.md for full architecture decision rationale.
// ─────────────────────────────────────────────────────────────────────────────
import pg from 'pg';
import fs from 'fs';
import path from 'path';

let pool: pg.Pool | null = null;
let readPool: pg.Pool | null = null;
let useSSL = true;

function getDatabaseUrl(): string {
  let connStr = (import.meta?.env?.DATABASE_URL as string || process.env.DATABASE_URL || '').trim();

  if (!connStr) {
    try {
      const envPath = path.resolve(process.cwd(), '.env');
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        const match = content.match(/^DATABASE_URL\s*=\s*(.*)$/m);
        if (match) {
          connStr = match[1].trim().replace(/^["']|["']$/g, '');
        }
      }
    } catch (e) {}
  }

  if (connStr && connStr.includes('.neon.tech') && !connStr.includes('-pooler')) {
    connStr = connStr.replace('.neon.tech', '-pooler.neon.tech');
  }
  return connStr;
}

function getReadReplicaUrl(): string {
  let connStr = (import.meta?.env?.READ_REPLICA_URL as string || process.env.READ_REPLICA_URL || '').trim();

  if (!connStr) {
    try {
      const envPath = path.resolve(process.cwd(), '.env');
      if (fs.existsSync(envPath)) {
        const content = fs.readFileSync(envPath, 'utf8');
        const match = content.match(/^READ_REPLICA_URL\s*=\s*(.*)$/m);
        if (match) {
          connStr = match[1].trim().replace(/^["']|["']$/g, '');
        }
      }
    } catch (e) {}
  }

  if (connStr && connStr.includes('.neon.tech') && !connStr.includes('-pooler')) {
    connStr = connStr.replace('.neon.tech', '-pooler.neon.tech');
  }
  return connStr || getDatabaseUrl();
}

function createPoolInstance(forceNoSSL = false) {
  if (pool) {
    try { pool.end(); } catch(e) {}
  }
  let connStr = getDatabaseUrl();
  if (!connStr) {
    console.warn('[DB] Warning: DATABASE_URL is not set in environment or .env file.');
  }
  if (forceNoSSL || !useSSL) {
    connStr = connStr.replace('sslmode=require', 'sslmode=disable');
    pool = new pg.Pool({
      connectionString: connStr,
      ssl: false,
      max: 15,
      idleTimeoutMillis: 60000,
      connectionTimeoutMillis: 12000
    });
  } else {
    pool = new pg.Pool({
      connectionString: connStr,
      ssl: { rejectUnauthorized: false },
      max: 15,
      idleTimeoutMillis: 60000,
      connectionTimeoutMillis: 12000
    });
  }

  // Prevent idle connection drops from crashing the Node.js process
  pool.on('error', (err) => {
    console.warn('[DB Pool Idle Client Error - Handled]:', err.message);
  });
}

function createReadPoolInstance(forceNoSSL = false) {
  if (readPool) {
    try { readPool.end(); } catch(e) {}
  }
  let connStr = getReadReplicaUrl();
  if (forceNoSSL || !useSSL) {
    connStr = connStr.replace('sslmode=require', 'sslmode=disable');
    readPool = new pg.Pool({
      connectionString: connStr,
      ssl: false,
      max: 20,
      idleTimeoutMillis: 60000,
      connectionTimeoutMillis: 12000
    });
  } else {
    readPool = new pg.Pool({
      connectionString: connStr,
      ssl: { rejectUnauthorized: false },
      max: 20,
      idleTimeoutMillis: 60000,
      connectionTimeoutMillis: 12000
    });
  }

  readPool.on('error', (err) => {
    console.warn('[DB Read Replica Pool Idle Client Error - Handled]:', err.message);
  });
}

export function getReadPool() {
  if (!readPool) {
    createReadPoolInstance();
  }
  return {
    query: async (text: string, params?: any[]) => {
      try {
        return await readPool!.query(text, params);
      } catch (err: any) {
        // Transparent fallback to primary pool on replica timeout/error
        console.warn('[Read Replica query fallback to primary]:', err.message);
        const primary = getPool();
        return await primary.query(text, params);
      }
    },
    end: async () => {
      if (readPool) return readPool.end();
    }
  } as unknown as pg.Pool;
}

export function getPool() {
  if (!pool) {
    createPoolInstance();
  }
  
  return {
    query: async (text: string, params?: any[]) => {
      let retries = 3;
      while (true) {
        try {
          return await pool!.query(text, params);
        } catch (err: any) {
          retries--;
          const isTimeoutOrConnError = 
            err.code === 'ETIMEDOUT' || 
            err.code === 'ECONNRESET' || 
            (err.message && (
              err.message.toLowerCase().includes('timeout') || 
              err.message.toLowerCase().includes('connection') ||
              err.message.toLowerCase().includes('connect')
            ));
          
          if (isTimeoutOrConnError && retries > 0) {
            console.warn(`[Neon DB] Connection timed out/lost: ${err.message}. Retrying query in 3 seconds... (${retries} retries left)`);
            await new Promise(resolve => setTimeout(resolve, 3000));
            continue;
          }

          if (err.message && (
            err.message.includes('SSL') || 
            err.message.includes('ssl') || 
            err.message.includes('support SSL') || 
            err.message.includes('SSL connection')
          )) {
            console.warn('Database does not support SSL. Retrying without SSL...');
            useSSL = false;
            createPoolInstance(true);
            return await pool!.query(text, params);
          }
          throw err;
        }
      }
    },
    end: async () => {
      if (pool) return pool.end();
    }
  } as unknown as pg.Pool;
}

let migrationsPromise: Promise<void> | null = null;

export async function runMigrations() {
  if (migrationsPromise) {
    return migrationsPromise;
  }
  
  migrationsPromise = (async () => {
    const p = getPool();
    
    // 1. Seekers Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS seekers (
      id SERIAL PRIMARY KEY,
      first_name VARCHAR(100),
      last_name VARCHAR(100),
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      passport_country VARCHAR(100),
      goals TEXT,
      destinations TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await p.query(`
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS looking_for VARCHAR(100);
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS address TEXT;
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS area VARCHAR(255);
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS city VARCHAR(100);
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS state VARCHAR(100);
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS zip_code VARCHAR(50);
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS current_visa_status VARCHAR(100);
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS date_of_birth VARCHAR(50);
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS vault_password_hash VARCHAR(255);
    ALTER TABLE seekers ADD COLUMN IF NOT EXISTS is_google_verified BOOLEAN DEFAULT FALSE;
  `);
  await p.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_seekers_email_lower ON seekers (LOWER(email));`);

  // 2. Experts Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS experts (
      id SERIAL PRIMARY KEY,
      business_name VARCHAR(150),
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      contact_number VARCHAR(50),
      advisor_type VARCHAR(100),
      about_me TEXT,
      portfolio_link VARCHAR(255),
      office_address TEXT,
      gov_registration_number VARCHAR(150),
      license_document_url VARCHAR(255),
      expertise_tags TEXT,
      countries_expertise TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  // Add profile_photo column if not exists
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS profile_photo TEXT;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS city VARCHAR(150);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS state VARCHAR(150);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS country VARCHAR(150);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS is_verified BOOLEAN DEFAULT FALSE;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS verification_status VARCHAR(50) DEFAULT 'pending';`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS business_type VARCHAR(100);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS year_established VARCHAR(50);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS business_email VARCHAR(255);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS business_phone VARCHAR(50);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS website VARCHAR(255);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS pin_code VARCHAR(50);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS full_name VARCHAR(150);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS experience_years VARCHAR(50);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS experience VARCHAR(50);`);
  await p.query(`UPDATE experts SET experience = experience_years WHERE (experience IS NULL OR experience = '') AND experience_years IS NOT NULL AND experience_years != '';`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS languages_spoken TEXT;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS is_google_verified BOOLEAN DEFAULT FALSE;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS service_category VARCHAR(100);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS license_no VARCHAR(50);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS license_type VARCHAR(50);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS hourly_rate VARCHAR(50);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS response_time_minutes INTEGER DEFAULT 60;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS success_rate INTEGER DEFAULT 90;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS specializations TEXT[];`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS languages TEXT[];`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS location VARCHAR(100);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS escrow_protected BOOLEAN DEFAULT TRUE;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS escrow_accepted BOOLEAN DEFAULT TRUE;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS milestone_payment BOOLEAN DEFAULT TRUE;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN DEFAULT FALSE;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS commission_rate NUMERIC(5,2) DEFAULT 15.00;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS consultation_fee NUMERIC(10,2) DEFAULT 0;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS consultation_currency VARCHAR(10) DEFAULT 'EUR';`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS budget_ranges TEXT;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS is_premium BOOLEAN DEFAULT FALSE;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS rating DECIMAL(2,1) DEFAULT 4.8;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS review_count INTEGER DEFAULT 12;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS referral_code VARCHAR(50);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS channel_partner_id INTEGER REFERENCES channel_partners(id) ON DELETE SET NULL;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS is_claimed BOOLEAN DEFAULT false;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS claimed_by_user_id VARCHAR(100);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS claimed_at TIMESTAMP WITH TIME ZONE;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS claim_status VARCHAR(20) DEFAULT 'unclaimed';`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS claim_token VARCHAR(100);`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS claim_token_expires_at TIMESTAMP WITH TIME ZONE;`);
  await p.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_experts_email_lower ON experts (LOWER(email));`);

  // Expert Claims Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS expert_claims (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      expert_id INTEGER NOT NULL REFERENCES experts(id) ON DELETE CASCADE,
      claimant_email VARCHAR(255) NOT NULL,
      claim_token VARCHAR(100) NOT NULL,
      status VARCHAR(20) DEFAULT 'pending',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
      expires_at TIMESTAMP WITH TIME ZONE,
      approved_at TIMESTAMP WITH TIME ZONE,
      ip_address VARCHAR(45)
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_expert_claims_token ON expert_claims(claim_token);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_expert_claims_expert ON expert_claims(expert_id);`);

  // Reviews table
  await p.query(`
    CREATE TABLE IF NOT EXISTS expert_reviews (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      expert_id INTEGER NOT NULL REFERENCES experts(id) ON DELETE CASCADE,
      user_id VARCHAR(100),
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      title VARCHAR(200),
      content TEXT,
      owner_response TEXT,
      owner_responded_at TIMESTAMP WITH TIME ZONE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_expert_reviews_expert ON expert_reviews(expert_id);`);


  // 3. Sessions Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS sessions (
      token VARCHAR(255) PRIMARY KEY,
      user_id INTEGER NOT NULL,
      user_type VARCHAR(20) NOT NULL, -- 'seeker' or 'expert'
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      expires_at TIMESTAMP NOT NULL
    );
  `);

  // 4. Bookings Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id SERIAL PRIMARY KEY,
      seeker_id INTEGER DEFAULT 0,
      expert_id INTEGER DEFAULT 0,
      seeker_name VARCHAR(100),
      seeker_email VARCHAR(255),
      seeker_phone VARCHAR(50),
      expert_name VARCHAR(100),
      expert_email VARCHAR(255),
      visa_category VARCHAR(100),
      booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'confirmed', 'completed', 'cancelled'
      details TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seeker_name VARCHAR(100);`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seeker_email VARCHAR(255);`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS seeker_phone VARCHAR(50);`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS expert_name VARCHAR(100);`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS expert_email VARCHAR(255);`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS visa_category VARCHAR(100);`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS case_status VARCHAR(50) DEFAULT 'provider_requirements_pending';`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS payment_status VARCHAR(40) DEFAULT 'pending';`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS escrow_status VARCHAR(40) DEFAULT 'pending';`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN DEFAULT FALSE;`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP;`);
  await p.query(`ALTER TABLE bookings ADD COLUMN IF NOT EXISTS commission_rate NUMERIC(5,2) DEFAULT 15.00;`);
  await p.query(`ALTER TABLE bookings ALTER COLUMN seeker_id DROP NOT NULL;`);
  await p.query(`ALTER TABLE bookings ALTER COLUMN expert_id DROP NOT NULL;`);
  await p.query(`ALTER TABLE bookings ALTER COLUMN seeker_id SET DEFAULT 0;`);
  await p.query(`ALTER TABLE bookings ALTER COLUMN expert_id SET DEFAULT 0;`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_bookings_expert_email ON bookings (expert_email);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_bookings_seeker_email ON bookings (seeker_email);`);

  // 5. Documents Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS documents (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      user_type VARCHAR(20) NOT NULL,
      label VARCHAR(255) NOT NULL,
      status VARCHAR(50) DEFAULT 'required', -- 'required', 'uploaded', 'verified'
      file_url VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS document_type VARCHAR(100);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS file_name VARCHAR(255);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS file_size VARCHAR(50);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS notes TEXT;`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS user_email VARCHAR(255);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS ocr_data TEXT;`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS expiry_date VARCHAR(100);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS doc_number VARCHAR(100);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS req_key VARCHAR(100);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS holder_name VARCHAR(150);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS file_data TEXT;`);
  await p.query(`ALTER TABLE documents ALTER COLUMN user_id DROP NOT NULL;`);
  await p.query(`ALTER TABLE documents ALTER COLUMN user_type DROP NOT NULL;`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_documents_user_email ON documents (user_email);`);

  // 6. Email Verifications Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS email_verifications (
      email VARCHAR(255) PRIMARY KEY,
      otp_hash VARCHAR(255) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      attempts INTEGER DEFAULT 0,
      verified BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  // Add resend tracking columns if they don't exist
  await p.query(`ALTER TABLE email_verifications ADD COLUMN IF NOT EXISTS resend_count INTEGER DEFAULT 0;`);
  await p.query(`ALTER TABLE email_verifications ADD COLUMN IF NOT EXISTS last_resend_at TIMESTAMP;`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_email_verifications_email_lower ON email_verifications (LOWER(email));`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_email_verifications_verified ON email_verifications (verified, created_at);`);

  // 7. Email Logs Table — track every email sent for analytics
  await p.query(`
    CREATE TABLE IF NOT EXISTS email_logs (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      type VARCHAR(50) NOT NULL,
      status VARCHAR(20) NOT NULL,
      provider VARCHAR(30) DEFAULT 'resend',
      provider_id VARCHAR(255),
      error_message TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  // Index for fast lookups by email
  await p.query(`CREATE INDEX IF NOT EXISTS idx_email_logs_email ON email_logs (email);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_email_logs_type ON email_logs (type);`);

  // 8. Password Resets Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL,
      token_hash VARCHAR(255) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      used BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_password_resets_email ON password_resets (email);`);

  // 9. Ads Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS ads (
      id SERIAL PRIMARY KEY,
      title VARCHAR(255) NOT NULL,
      company VARCHAR(255) NOT NULL,
      category VARCHAR(100) NOT NULL,
      cover_photo TEXT,
      description TEXT NOT NULL,
      expert_email VARCHAR(255),
      country VARCHAR(100),
      price VARCHAR(100),
      ad_type VARCHAR(50) DEFAULT 'free',
      contact_phone VARCHAR(100),
      hashtags JSONB,
      status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS country VARCHAR(100);`);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS price VARCHAR(100);`);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS ad_type VARCHAR(50) DEFAULT 'free';`);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS contact_phone VARCHAR(100);`);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS hashtags JSONB;`);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS images TEXT;`);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN DEFAULT FALSE;`);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP;`);
  await p.query(`ALTER TABLE ads ADD COLUMN IF NOT EXISTS commission_rate NUMERIC(5,2) DEFAULT 15.00;`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_ads_category ON ads (category);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_ads_expert_email ON ads (expert_email);`);
  await p.query(`DELETE FROM ads WHERE title = '7-Day Spanish Fiesta Tour: Madrid & Barcelona (Schengen Visa Included)' AND LOWER(expert_email) = 'contact.accelerate10x@gmail.com';`);

  // 10. Ad Click Analytics Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS ad_click_analytics (
      id SERIAL PRIMARY KEY,
      ad_id VARCHAR(255),
      ad_title VARCHAR(255) NOT NULL,
      ad_type VARCHAR(50) NOT NULL,
      category VARCHAR(100),
      destination VARCHAR(100),
      target_url TEXT,
      user_email VARCHAR(255),
      user_name VARCHAR(255),
      user_role VARCHAR(50),
      device VARCHAR(50),
      page_url TEXT,
      ip_address VARCHAR(100),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_ad_click_ad_type ON ad_click_analytics (ad_type);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_ad_click_user_email ON ad_click_analytics (user_email);`);

  // 11. Self Applications Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS self_applications (
      id SERIAL PRIMARY KEY,
      visa_type VARCHAR(150),
      destination_country VARCHAR(150),
      travel_date VARCHAR(50),
      first_name VARCHAR(100),
      last_name VARCHAR(100),
      dob VARCHAR(50),
      passport_number VARCHAR(100),
      passport_expiry VARCHAR(50),
      nationality VARCHAR(100),
      email VARCHAR(255),
      mobile_number VARCHAR(50),
      selected_services TEXT,
      total_amount NUMERIC(10,2),
      payment_status VARCHAR(50) DEFAULT 'submitted',
      payment_id VARCHAR(255),
      status VARCHAR(50) DEFAULT 'in_progress',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_self_app_email ON self_applications (email);`);

  // 12. Document & Expert Verification Enhancements (Non-destructive)
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS verification_tier VARCHAR(50) DEFAULT 'email_verified';`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS business_doc_url TEXT;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS identity_doc_url TEXT;`);
  await p.query(`ALTER TABLE experts ADD COLUMN IF NOT EXISTS hourly_rate NUMERIC(10,2) DEFAULT 49.00;`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS document_type VARCHAR(50);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS file_name VARCHAR(255);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS file_size VARCHAR(50);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS mime_type VARCHAR(100);`);
  await p.query(`ALTER TABLE documents ADD COLUMN IF NOT EXISTS notes TEXT;`);

  // 13. Visa Quick Evaluations Table (Dedicated table - never pollutes bookings)
  await p.query(`
    CREATE TABLE IF NOT EXISTS visa_evaluations (
      id SERIAL PRIMARY KEY,
      full_name VARCHAR(150) NOT NULL,
      email VARCHAR(255),
      phone VARCHAR(50) NOT NULL,
      destination_country VARCHAR(100) NOT NULL,
      visa_type VARCHAR(100) NOT NULL,
      age_range VARCHAR(50),
      education_level VARCHAR(100),
      work_experience VARCHAR(50),
      english_test VARCHAR(50),
      english_score VARCHAR(50),
      budget VARCHAR(50),
      status VARCHAR(50) DEFAULT 'new',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_visa_eval_dest ON visa_evaluations (destination_country);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_visa_eval_phone ON visa_evaluations (phone);`);

  // 14. Quotes & Provider Leads Table (Supports matching & routing)
  await p.query(`
    CREATE TABLE IF NOT EXISTS quotes (
      id SERIAL PRIMARY KEY,
      seeker_id INTEGER DEFAULT 0,
      seeker_name VARCHAR(150),
      seeker_email VARCHAR(255) NOT NULL,
      seeker_phone VARCHAR(50),
      expert_id INTEGER DEFAULT 0,
      expert_name VARCHAR(150),
      expert_email VARCHAR(255),
      destination_country VARCHAR(100) NOT NULL,
      visa_category VARCHAR(100) NOT NULL,
      specific_pathway VARCHAR(150),
      budget_range VARCHAR(100),
      preferred_channel VARCHAR(50) DEFAULT 'email',
      preferred_time VARCHAR(100),
      message TEXT NOT NULL,
      status VARCHAR(50) DEFAULT 'new',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_quotes_seeker_email ON quotes (seeker_email);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_quotes_expert_id ON quotes (expert_id);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_quotes_dest_visa ON quotes (destination_country, visa_category);`);

  // 15. Reviews & Ratings Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS reviews (
      id SERIAL PRIMARY KEY,
      expert_id INTEGER NOT NULL,
      expert_name VARCHAR(150),
      seeker_id INTEGER DEFAULT 0,
      seeker_name VARCHAR(150) NOT NULL,
      seeker_email VARCHAR(255) NOT NULL,
      rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
      feedback TEXT NOT NULL,
      tags TEXT,
      is_verified_transaction BOOLEAN DEFAULT FALSE,
      booking_id INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_reviews_expert_id ON reviews (expert_id);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_reviews_seeker_email ON reviews (seeker_email);`);

  // 15b. Traveller Recommendations Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS expert_recommendations (
      id SERIAL PRIMARY KEY,
      expert_id INTEGER NOT NULL,
      traveller_identifier VARCHAR(255) NOT NULL,
      traveller_email VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(expert_id, traveller_identifier)
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_expert_recs_expert_id ON expert_recommendations (expert_id);`);

  // 16. Dispute & Fraud Reports Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS reports (
      id SERIAL PRIMARY KEY,
      reporter_email VARCHAR(255) NOT NULL,
      reporter_name VARCHAR(150),
      reporter_role VARCHAR(50) DEFAULT 'seeker',
      target_type VARCHAR(50) NOT NULL,
      target_id VARCHAR(255),
      target_name VARCHAR(150),
      reason VARCHAR(100) NOT NULL,
      description TEXT NOT NULL,
      evidence_url TEXT,
      status VARCHAR(50) DEFAULT 'Open',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_reports_status ON reports (status);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_reports_reporter_email ON reports (reporter_email);`);

  // 17. Payment Orders Table
  await p.query(`
    CREATE TABLE IF NOT EXISTS payment_orders (
      id SERIAL PRIMARY KEY,
      order_id VARCHAR(255) UNIQUE NOT NULL,
      booking_id INTEGER NOT NULL,
      amount NUMERIC(10,2) NOT NULL,
      currency VARCHAR(10) DEFAULT 'INR',
      provider VARCHAR(50) DEFAULT 'razorpay',
      status VARCHAR(50) DEFAULT 'created',
      payment_id VARCHAR(255),
      signature VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_payment_orders_booking ON payment_orders (booking_id);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_payment_orders_order_id ON payment_orders (order_id);`);
  await p.query(`ALTER TABLE payment_orders ADD COLUMN IF NOT EXISTS terms_accepted BOOLEAN DEFAULT FALSE;`);
  await p.query(`ALTER TABLE payment_orders ADD COLUMN IF NOT EXISTS terms_accepted_at TIMESTAMP;`);
  await p.query(`ALTER TABLE payment_orders ADD COLUMN IF NOT EXISTS commission_rate NUMERIC(5,2);`);

  // 18. User Journey Checklists Table (Flow 1 Parental Security Engine)
  await p.query(`
    CREATE TABLE IF NOT EXISTS user_journey_checklists (
      id SERIAL PRIMARY KEY,
      user_id INTEGER DEFAULT 0,
      user_email VARCHAR(255) NOT NULL,
      passport_country VARCHAR(100),
      destination VARCHAR(100),
      purpose VARCHAR(100),
      visa_type VARCHAR(150),
      visa_grant_date VARCHAR(50),
      visa_expiry_date VARCHAR(50),
      visa_conditions TEXT,
      completed_steps TEXT,
      airport_pickup_flight_no VARCHAR(100),
      airport_pickup_confirmed BOOLEAN DEFAULT FALSE,
      transit_checked BOOLEAN DEFAULT FALSE,
      housing_status VARCHAR(50) DEFAULT 'exploring',
      peer_network_joined BOOLEAN DEFAULT FALSE,
      forex_ordered BOOLEAN DEFAULT FALSE,
      customs_checklist TEXT,
      settlement_checklist TEXT,
      uploaded_documents TEXT,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_user_journey_email ON user_journey_checklists (user_email);`);
  await p.query(`ALTER TABLE user_journey_checklists ADD COLUMN IF NOT EXISTS uploaded_documents TEXT;`);
  await p.query(`ALTER TABLE user_journey_checklists ADD COLUMN IF NOT EXISTS active_applications TEXT;`);
  await p.query(`ALTER TABLE user_journey_checklists ADD COLUMN IF NOT EXISTS readiness_assessment TEXT;`);
  await p.query(`ALTER TABLE user_journey_checklists ADD COLUMN IF NOT EXISTS audit_data TEXT;`);
  await p.query(`ALTER TABLE user_journey_checklists ADD COLUMN IF NOT EXISTS luggage_checklist TEXT;`);

  // 19. AI Features Rate Limiting Table (Max 3 / Hour)
  await p.query(`
    CREATE TABLE IF NOT EXISTS ai_rate_limits (
      id SERIAL PRIMARY KEY,
      identifier VARCHAR(255) NOT NULL,
      accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_ai_rate_limits_id_time ON ai_rate_limits (identifier, accessed_at);`);

  // 20. Email Verifications Table (OTP)
  await p.query(`
    CREATE TABLE IF NOT EXISTS email_verifications (
      id SERIAL PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      otp_hash VARCHAR(255) NOT NULL,
      expires_at TIMESTAMP NOT NULL,
      verified BOOLEAN DEFAULT FALSE,
      attempts INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      resend_count INTEGER DEFAULT 0,
      last_resend_at TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_email_verifications_email ON email_verifications (email);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_email_verifications_expires_at ON email_verifications (expires_at);`);

  // ── CHANNEL PARTNER TABLES ──
  await p.query(`
    CREATE TABLE IF NOT EXISTS channel_partners (
      id SERIAL PRIMARY KEY,
      company_name VARCHAR(200) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash VARCHAR(255) NOT NULL,
      contact_person VARCHAR(150),
      phone VARCHAR(50),
      country VARCHAR(100) DEFAULT 'United States',
      tier VARCHAR(50) DEFAULT 'platinum',
      role VARCHAR(50) DEFAULT 'country_partner',
      status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`
    CREATE TABLE IF NOT EXISTS state_partners (
      id SERIAL PRIMARY KEY,
      country_partner_id INTEGER NOT NULL REFERENCES channel_partners(id) ON DELETE CASCADE,
      partner_name VARCHAR(200) NOT NULL,
      company_name VARCHAR(200),
      operating_state VARCHAR(100) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      status VARCHAR(50) DEFAULT 'pending_hq_approval',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_state_partners_cp ON state_partners (country_partner_id);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_state_partners_status ON state_partners (status);`);
  await p.query(`
    CREATE TABLE IF NOT EXISTS referral_consultants (
      id SERIAL PRIMARY KEY,
      country_partner_id INTEGER NOT NULL REFERENCES channel_partners(id) ON DELETE CASCADE,
      state_partner_id INTEGER REFERENCES state_partners(id) ON DELETE SET NULL,
      consultant_name VARCHAR(200) NOT NULL,
      email VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      region VARCHAR(100),
      speciality VARCHAR(100),
      status VARCHAR(50) DEFAULT 'pending_workflow',
      revenue NUMERIC(10,2) DEFAULT 0,
      commission NUMERIC(10,2) DEFAULT 0,
      leads_count INTEGER DEFAULT 0,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_ref_cons_cp ON referral_consultants (country_partner_id);`);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_ref_cons_status ON referral_consultants (status);`);
  await p.query(`
    CREATE TABLE IF NOT EXISTS partner_sessions (
      token VARCHAR(255) PRIMARY KEY,
      partner_id INTEGER NOT NULL REFERENCES channel_partners(id) ON DELETE CASCADE,
      expires_at TIMESTAMP NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);
  await p.query(`CREATE INDEX IF NOT EXISTS idx_partner_sessions_token ON partner_sessions (token);`);

  await p.query(`
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS tax_id VARCHAR(100);
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS business_address TEXT;
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS logo_url TEXT;
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS invite_code VARCHAR(50) DEFAULT 'CP-USA-001';
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS require_manual_approval BOOLEAN DEFAULT true;
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS bank_name VARCHAR(100);
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS account_number VARCHAR(100);
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS swift_ifsc VARCHAR(50);
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS account_holder VARCHAR(150);
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS payout_frequency VARCHAR(50) DEFAULT 'monthly';
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS notify_email_leads BOOLEAN DEFAULT true;
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS notify_whatsapp_leads BOOLEAN DEFAULT false;
    ALTER TABLE channel_partners ADD COLUMN IF NOT EXISTS notify_payouts BOOLEAN DEFAULT true;

    ALTER TABLE state_partners ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
    ALTER TABLE state_partners ADD COLUMN IF NOT EXISTS contact_person VARCHAR(150);
    ALTER TABLE referral_consultants ADD COLUMN IF NOT EXISTS password_hash VARCHAR(255);
    ALTER TABLE state_partners ALTER COLUMN country_partner_id DROP NOT NULL;
    ALTER TABLE referral_consultants ALTER COLUMN country_partner_id DROP NOT NULL;

    CREATE TABLE IF NOT EXISTS partner_team_members (
      id SERIAL PRIMARY KEY,
      partner_id INTEGER NOT NULL REFERENCES channel_partners(id) ON DELETE CASCADE,
      name VARCHAR(150) NOT NULL,
      email VARCHAR(255) NOT NULL,
      role VARCHAR(50) DEFAULT 'Manager',
      status VARCHAR(50) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_partner_team_pid ON partner_team_members (partner_id);

    -- ── COMMUNITY & CHAT HUB TABLES ──
    CREATE TABLE IF NOT EXISTS community_channels (
      id SERIAL PRIMARY KEY,
      slug VARCHAR(100) UNIQUE NOT NULL,
      name VARCHAR(150) NOT NULL,
      category VARCHAR(100) NOT NULL,
      icon VARCHAR(50) DEFAULT 'hash',
      unread_count INT DEFAULT 0,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS chat_messages (
      id SERIAL PRIMARY KEY,
      channel_slug VARCHAR(100) NOT NULL,
      user_id VARCHAR(100),
      sender_name VARCHAR(150) NOT NULL,
      sender_avatar VARCHAR(255),
      is_verified_senior BOOLEAN DEFAULT false,
      content TEXT NOT NULL,
      reactions JSONB DEFAULT '[]'::jsonb,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_chat_msg_channel ON chat_messages (channel_slug);

    CREATE TABLE IF NOT EXISTS verified_seniors (
      id SERIAL PRIMARY KEY,
      name VARCHAR(150) NOT NULL,
      avatar_url VARCHAR(255),
      university VARCHAR(200) NOT NULL,
      status VARCHAR(50) DEFAULT 'Online',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    DELETE FROM verified_seniors a USING verified_seniors b WHERE a.id > b.id AND a.name = b.name;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_seniors_name ON verified_seniors (name);

    CREATE TABLE IF NOT EXISTS pinned_resources (
      id SERIAL PRIMARY KEY,
      channel_slug VARCHAR(100) DEFAULT 'russia-mbbs-2026',
      title VARCHAR(200) NOT NULL,
      file_size VARCHAR(50) NOT NULL,
      file_type VARCHAR(50) DEFAULT 'pdf',
      download_url VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
    DELETE FROM pinned_resources a USING pinned_resources b WHERE a.id > b.id AND a.title = b.title;
    CREATE UNIQUE INDEX IF NOT EXISTS idx_pinned_resources_title ON pinned_resources (title, channel_slug);

    -- Seed default channels if empty
    INSERT INTO community_channels (slug, name, category, icon, unread_count, description)
    VALUES 
      ('russia-mbbs-2026', 'russia-mbbs-2026', 'MBBS Abroad Guide', 'graduation-cap', 3, 'Official hub for 2026 Russia MBBS Aspirants & Seniors'),
      ('delhi-to-moscow-flights', 'delhi-to-moscow-flights', 'Travel & Accommodation', 'plane', 0, 'Group flights, transit visas, baggage allowance discussions'),
      ('dorm-sharing', 'dorm-sharing', 'Travel & Accommodation', 'home', 0, 'Find flatmates, university hostel room reviews & booking'),
      ('visa-approval-tracker', 'visa-approval-tracker', 'Visa & Documentation', 'file-check', 1, 'Live Embassy queue updates & VFS passport tracking'),
      ('ielts-prep-hub', 'ielts-prep-hub', 'General Announcements', 'book-open', 0, 'Mock tests, speaking partners, and score improvement tips'),
      ('campus-life-moscow', 'campus-life-moscow', 'Student Life', 'coffee', 0, 'Indian mess food, winter clothing guides, and weekend events'),
      ('random-lounge', 'random-lounge', 'Off-Topic', 'smile', 0, 'Casual chats, gaming, memes, and community meetups')
    ON CONFLICT (slug) DO NOTHING;

    -- Seed verified seniors if empty
    INSERT INTO verified_seniors (name, avatar_url, university, status)
    VALUES
      ('Arjun Patel', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', 'Moscow State University (4th Year)', 'Online'),
      ('Neha Reddy', 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80', 'Kazan Federal University (3rd Year)', 'Online'),
      ('Vikram Joshi', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', 'Sechenov First MSMU (5th Year)', 'Online'),
      ('Simran Kaur', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', 'Pavlov First St. Petersburg (2nd Year)', 'Online'),
      ('Aditya Kumar', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', 'Bashkir State Medical University (Intern)', 'Online')
    ON CONFLICT (name) DO NOTHING;

    -- Seed pinned resources if empty
    INSERT INTO pinned_resources (channel_slug, title, file_size, file_type, download_url)
    VALUES
      ('russia-mbbs-2026', 'Russia MBBS Admission Process 2026.pdf', '2.4 MB', 'pdf', '#'),
      ('russia-mbbs-2026', 'Moscow State University Hostel Guide.pdf', '1.8 MB', 'pdf', '#'),
      ('russia-mbbs-2026', 'VFS Russia Student Visa Checklist.pdf', '1.2 MB', 'pdf', '#')
    ON CONFLICT DO NOTHING;

    -- Clean up any dummy or QA test messages so community starts purely with real user chats
    DELETE FROM chat_messages
    WHERE user_id LIKE 'senior-%'
       OR user_id LIKE 'user-arjun'
       OR user_id LIKE 'user-neha'
       OR user_id = 'user-current'
       OR content ILIKE '%qa test%'
       OR sender_name ILIKE 'QA %';

    -- ── VERIFIED TRIP READINESS PAYLOADS CACHE TABLE ──
    CREATE TABLE IF NOT EXISTS verified_readiness_payloads (
      id SERIAL PRIMARY KEY,
      origin VARCHAR(100) NOT NULL DEFAULT 'India',
      destination VARCHAR(100) NOT NULL,
      destination_slug VARCHAR(100),
      route_key VARCHAR(255),
      purpose VARCHAR(100) NOT NULL DEFAULT 'Tourism / Vacation',
      visa_type VARCHAR(255),
      official_channel VARCHAR(255),
      payload_json JSONB NOT NULL,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    ALTER TABLE verified_readiness_payloads ADD COLUMN IF NOT EXISTS route_key VARCHAR(255);
    ALTER TABLE verified_readiness_payloads ADD COLUMN IF NOT EXISTS destination_slug VARCHAR(100);
    CREATE UNIQUE INDEX IF NOT EXISTS idx_vrp_unique_route ON verified_readiness_payloads (origin, destination, purpose);
    CREATE INDEX IF NOT EXISTS idx_vrp_lookup ON verified_readiness_payloads (origin, destination, purpose);
    CREATE INDEX IF NOT EXISTS idx_vrp_route_key ON verified_readiness_payloads (route_key);

    -- ── EVIDENCE-FIRST VISA REQUIREMENTS CACHE ──
    CREATE TABLE IF NOT EXISTS visa_requirements_cache (
      id SERIAL PRIMARY KEY,
      passport_country VARCHAR(100) NOT NULL,
      destination_country VARCHAR(100) NOT NULL,
      purpose VARCHAR(100) NOT NULL,
      route_key VARCHAR(255) NOT NULL,
      verification_status VARCHAR(50) DEFAULT 'unverified',
      source_urls TEXT[],
      source_authorities TEXT[],
      source_hash VARCHAR(64),
      last_verified_at TIMESTAMP WITH TIME ZONE,
      source_checked_at TIMESTAMP WITH TIME ZONE,
      payload_json JSONB NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_vrc_route_key ON visa_requirements_cache (route_key);
    CREATE INDEX IF NOT EXISTS idx_vrc_countries ON visa_requirements_cache (passport_country, destination_country, purpose);

    -- ── V3 PURE LOGIC VERIFIED RECORDS TABLE ──
    CREATE TABLE IF NOT EXISTS visa_verified_records (
      id SERIAL PRIMARY KEY,
      route_key VARCHAR(255) NOT NULL UNIQUE,
      route_hash VARCHAR(64) NOT NULL,
      passport_country VARCHAR(100) NOT NULL,
      destination_country VARCHAR(100) NOT NULL,
      purpose VARCHAR(100) NOT NULL,
      payload_json JSONB NOT NULL,
      field_applicability JSONB NOT NULL,
      verification_status VARCHAR(50) NOT NULL,
      source_urls TEXT[],
      source_authority VARCHAR(100),
      source_content_hash VARCHAR(64) NOT NULL,
      source_snapshot TEXT,
      evidence_anchors JSONB,
      validation_errors TEXT[],
      last_verified_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_vvr_route_key ON visa_verified_records (route_key);
    CREATE INDEX IF NOT EXISTS idx_vvr_route_hash ON visa_verified_records (route_hash);
    CREATE INDEX IF NOT EXISTS idx_vvr_expires_at ON visa_verified_records (expires_at);

    -- ── V3 VISA REVIEW QUEUE TABLE ──
    CREATE TABLE IF NOT EXISTS visa_review_queue (
      id SERIAL PRIMARY KEY,
      route_key VARCHAR(255) NOT NULL,
      passport_country VARCHAR(100) NOT NULL,
      destination_country VARCHAR(100) NOT NULL,
      purpose VARCHAR(100) NOT NULL,
      extracted_data JSONB,
      source_url VARCHAR(500),
      source_content_hash VARCHAR(64),
      source_snapshot TEXT,
      validation_errors TEXT[],
      missing_applicable_fields TEXT[],
      review_reason TEXT,
      priority VARCHAR(20) DEFAULT 'normal',
      status VARCHAR(50) DEFAULT 'pending_review',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_vrq_route_key ON visa_review_queue (route_key);
    CREATE INDEX IF NOT EXISTS idx_vrq_status ON visa_review_queue (status);
    CREATE INDEX IF NOT EXISTS idx_vrq_priority ON visa_review_queue (priority);

    -- ── V3 SOURCE REGISTRY TABLE ──
    CREATE TABLE IF NOT EXISTS source_registry (
      id SERIAL PRIMARY KEY,
      destination_country VARCHAR(100) NOT NULL,
      exact_hostname VARCHAR(150) NOT NULL UNIQUE,
      source_type VARCHAR(50) NOT NULL,
      source_name VARCHAR(200) NOT NULL,
      source_url VARCHAR(500) NOT NULL,
      visa_path VARCHAR(255),
      priority INTEGER DEFAULT 1,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE UNIQUE INDEX IF NOT EXISTS idx_sr_exact_hostname ON source_registry (exact_hostname);
    CREATE INDEX IF NOT EXISTS idx_sr_dest_country ON source_registry (destination_country);

    -- ── WORK PERMIT JOBS TABLE ──
    CREATE TABLE IF NOT EXISTS work_permit_jobs (
      id SERIAL PRIMARY KEY,
      offer_id VARCHAR(100) UNIQUE,
      title VARCHAR(255) NOT NULL,
      company VARCHAR(255) NOT NULL,
      location VARCHAR(255),
      country VARCHAR(100),
      country_code VARCHAR(10),
      category VARCHAR(100) DEFAULT 'Engineering',
      salary VARCHAR(100),
      salary_note VARCHAR(100),
      salary_amount NUMERIC,
      salary_currency VARCHAR(20),
      salary_period VARCHAR(50),
      posted VARCHAR(50) DEFAULT 'Just now',
      employment_type VARCHAR(100),
      slots INTEGER DEFAULT 1,
      sponsorship BOOLEAN DEFAULT TRUE,
      relocation BOOLEAN DEFAULT TRUE,
      featured BOOLEAN DEFAULT TRUE,
      urgent BOOLEAN DEFAULT TRUE,
      logo TEXT,
      hero_img TEXT,
      tags JSONB,
      description TEXT,
      process_steps JSONB,
      benefits JSONB,
      costs JSONB,
      expert_email VARCHAR(255),
      status VARCHAR(50) DEFAULT 'active',
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_wp_jobs_created ON work_permit_jobs (created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_wp_jobs_status ON work_permit_jobs (status);

    -- V3 Column Migrations & Alignment
    ALTER TABLE visa_verified_records ADD COLUMN IF NOT EXISTS field_status JSONB;
    ALTER TABLE visa_verified_records ALTER COLUMN route_hash DROP NOT NULL;
    ALTER TABLE visa_verified_records ALTER COLUMN field_applicability DROP NOT NULL;
    ALTER TABLE visa_verified_records ALTER COLUMN source_content_hash DROP NOT NULL;
    ALTER TABLE visa_review_queue ADD COLUMN IF NOT EXISTS assigned_to VARCHAR(255);

    -- ── DECISION MATRIX RESULTS (Step 11) ──
    CREATE TABLE IF NOT EXISTS decision_matrix_results (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      user_id VARCHAR(255),
      age INTEGER NOT NULL,
      degree VARCHAR(50) NOT NULL,
      experience INTEGER NOT NULL,
      english_level VARCHAR(50) NOT NULL,
      target_country VARCHAR(50) NOT NULL,
      score INTEGER NOT NULL,
      recommended_pathways JSONB NOT NULL,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_dmr_created_at ON decision_matrix_results (created_at DESC);

    -- ── ESCROW MILESTONES (Step 14) ──
    CREATE TABLE IF NOT EXISTS escrow_milestones (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      booking_id VARCHAR(100) NOT NULL,
      step_order INTEGER NOT NULL,
      title VARCHAR(100) NOT NULL,
      percentage INTEGER NOT NULL,
      amount NUMERIC(10, 2) NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'pending',
      released_at TIMESTAMP WITH TIME ZONE,
      proof_url TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_em_booking_id ON escrow_milestones (booking_id);

    -- ── DB ENUM FOR ACCREDITATIONS (Step 26) ──
    DO $$ BEGIN
      IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'accreditation_type') THEN
        CREATE TYPE accreditation_type AS ENUM (
          'MARA',
          'RCIC',
          'SRA_SOLICITOR',
          'BAR_COUNCIL',
          'OISC',
          'UNVERIFIED'
        );
      END IF;
    END $$;

    ALTER TABLE experts ADD COLUMN IF NOT EXISTS license_type accreditation_type DEFAULT 'UNVERIFIED';

    -- ── AES-256 COLUMN ENCRYPTION MIGRATION (Step 27) ──
    ALTER TABLE documents ADD COLUMN IF NOT EXISTS passport_number_encrypted TEXT;
    ALTER TABLE documents ADD COLUMN IF NOT EXISTS bank_account_encrypted TEXT;

    -- ── WHATSAPP AI CONCIERGE TABLES (PRO) ──
    CREATE TABLE IF NOT EXISTS whatsapp_companies (
      id VARCHAR(255) PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      website_url TEXT,
      whatsapp_number VARCHAR(50),
      whatsapp_session_id VARCHAR(100) UNIQUE,
      status VARCHAR(50) DEFAULT 'pending',
      plan_tier VARCHAR(50) DEFAULT 'pro',
      bot_name VARCHAR(100) DEFAULT 'Abroad Zen AI Concierge',
      bot_greeting TEXT,
      bot_instructions TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_wa_companies_session ON whatsapp_companies (whatsapp_session_id);

    CREATE TABLE IF NOT EXISTS whatsapp_leads (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id VARCHAR(255) NOT NULL,
      phone VARCHAR(50),
      name VARCHAR(255),
      requirement TEXT,
      source VARCHAR(50) DEFAULT 'whatsapp',
      status VARCHAR(50) DEFAULT 'new',
      notes TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_wa_leads_company ON whatsapp_leads (company_id);
    CREATE INDEX IF NOT EXISTS idx_wa_leads_created ON whatsapp_leads (created_at DESC);

    CREATE TABLE IF NOT EXISTS whatsapp_appointments (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(50) NOT NULL,
      customer_name VARCHAR(255) NOT NULL,
      customer_email VARCHAR(255),
      service_name VARCHAR(255),
      appointment_date DATE,
      appointment_time VARCHAR(20),
      duration_minutes INTEGER DEFAULT 30,
      status VARCHAR(50) DEFAULT 'confirmed',
      notes TEXT,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_wa_appointments_company ON whatsapp_appointments (company_id);
    CREATE INDEX IF NOT EXISTS idx_wa_appointments_date ON whatsapp_appointments (appointment_date);

    CREATE TABLE IF NOT EXISTS whatsapp_services (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id VARCHAR(255) NOT NULL,
      name VARCHAR(255) NOT NULL,
      duration_minutes INTEGER DEFAULT 30,
      price NUMERIC(10, 2) DEFAULT 0.00,
      description TEXT,
      is_active BOOLEAN DEFAULT TRUE,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_wa_services_company ON whatsapp_services (company_id);

    CREATE TABLE IF NOT EXISTS whatsapp_conversations (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(50) NOT NULL,
      customer_name VARCHAR(255),
      status VARCHAR(50) DEFAULT 'ai',
      last_intent VARCHAR(100),
      last_message_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
      created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS idx_wa_conv_comp_phone ON whatsapp_conversations (company_id, customer_phone);
  `);

  // 24. Service Provider Visa Application Workspace Modules & Notifications
  await p.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id SERIAL PRIMARY KEY,
      recipient_email VARCHAR(255) NOT NULL,
      recipient_role VARCHAR(50) DEFAULT 'applicant',
      recipient_type VARCHAR(30) DEFAULT 'seeker',
      type VARCHAR(80) DEFAULT 'general',
      booking_id INTEGER,
      title VARCHAR(255) NOT NULL,
      message TEXT NOT NULL,
      is_read BOOLEAN DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW()
    );
    ALTER TABLE case_documents ADD COLUMN IF NOT EXISTS file_url TEXT;
    ALTER TABLE case_documents ADD COLUMN IF NOT EXISTS file_size INTEGER;
    ALTER TABLE case_documents ADD COLUMN IF NOT EXISTS mime_type VARCHAR(120);
    ALTER TABLE notifications ADD COLUMN IF NOT EXISTS recipient_id INTEGER DEFAULT 0;
    ALTER TABLE notifications ADD COLUMN IF NOT EXISTS recipient_type VARCHAR(30) DEFAULT 'seeker';
    ALTER TABLE notifications ADD COLUMN IF NOT EXISTS type VARCHAR(80) DEFAULT 'general';
    ALTER TABLE notifications ADD COLUMN IF NOT EXISTS action_url TEXT;
    CREATE INDEX IF NOT EXISTS idx_notifications_recipient_email ON notifications (LOWER(recipient_email));
    CREATE INDEX IF NOT EXISTS idx_notifications_recipient_id ON notifications (recipient_id);

    CREATE TABLE IF NOT EXISTS appointment_requirements (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL UNIQUE,
      provider_id INTEGER NOT NULL,
      title VARCHAR(255) NOT NULL,
      instructions TEXT,
      required_items JSONB DEFAULT '[]',
      estimated_timeline VARCHAR(120),
      status VARCHAR(40) DEFAULT 'pending_user_approval',
      user_note TEXT,
      submitted_at TIMESTAMP DEFAULT NOW(),
      user_responded_at TIMESTAMP,
      updated_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_appt_req_booking_provider ON appointment_requirements (booking_id, provider_id);

    CREATE TABLE IF NOT EXISTS case_workflow_milestones (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL,
      provider_id INTEGER NOT NULL,
      step_order INTEGER NOT NULL,
      name VARCHAR(255) NOT NULL,
      description TEXT,
      owner VARCHAR(50) DEFAULT 'Provider',
      status VARCHAR(30) DEFAULT 'pending',
      completed_date VARCHAR(50),
      note TEXT,
      updated_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_case_wf_booking_provider ON case_workflow_milestones (booking_id, provider_id);

    CREATE TABLE IF NOT EXISTS case_costs (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL,
      provider_id INTEGER NOT NULL,
      name VARCHAR(255) NOT NULL,
      payee VARCHAR(255) DEFAULT 'To be confirmed',
      amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      cost_type VARCHAR(50) DEFAULT 'Provider fee',
      note TEXT,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_case_costs_booking_provider ON case_costs (booking_id, provider_id);

    CREATE TABLE IF NOT EXISTS case_payments (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL,
      provider_id INTEGER NOT NULL,
      name VARCHAR(255) NOT NULL,
      trigger_condition VARCHAR(255),
      amount NUMERIC(12,2) NOT NULL DEFAULT 0,
      due_date VARCHAR(100),
      status VARCHAR(20) DEFAULT 'Pending',
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_case_payments_booking_provider ON case_payments (booking_id, provider_id);

    CREATE TABLE IF NOT EXISTS case_documents (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL,
      provider_id INTEGER NOT NULL,
      name VARCHAR(255) NOT NULL,
      requested_by_date VARCHAR(100),
      availability VARCHAR(50) DEFAULT 'Not available',
      user_comment TEXT,
      provider_comment TEXT,
      status VARCHAR(30) DEFAULT 'Requested',
      file_name VARCHAR(255),
      decision_comment TEXT,
      updated_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_case_docs_booking_provider ON case_documents (booking_id, provider_id);

    CREATE TABLE IF NOT EXISTS case_disputes (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL,
      dispute_code VARCHAR(30) NOT NULL,
      category VARCHAR(100) NOT NULL,
      subject VARCHAR(255) NOT NULL,
      detail TEXT NOT NULL,
      status VARCHAR(30) DEFAULT 'Open',
      raised_by VARCHAR(50) DEFAULT 'Applicant',
      raised_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_case_disputes_booking ON case_disputes (booking_id);

    CREATE TABLE IF NOT EXISTS case_dispute_comments (
      id SERIAL PRIMARY KEY,
      dispute_id INTEGER REFERENCES case_disputes(id) ON DELETE CASCADE,
      author_role VARCHAR(50) NOT NULL,
      comment_text TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_case_dispute_comments_dispute ON case_dispute_comments (dispute_id);

    CREATE TABLE IF NOT EXISTS case_terms_consent (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL UNIQUE,
      applicant_accepted BOOLEAN DEFAULT FALSE,
      applicant_accepted_at TIMESTAMP,
      provider_accepted BOOLEAN DEFAULT FALSE,
      provider_accepted_at TIMESTAMP,
      agreement_version VARCHAR(20) DEFAULT '1.0',
      updated_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS case_activity_logs (
      id SERIAL PRIMARY KEY,
      booking_id INTEGER NOT NULL,
      provider_id INTEGER,
      actor_role VARCHAR(50) NOT NULL,
      action_text TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
    CREATE INDEX IF NOT EXISTS idx_case_activity_booking ON case_activity_logs (booking_id);
  `);
  })();
  return migrationsPromise;
}

