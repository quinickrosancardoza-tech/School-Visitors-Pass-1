-- ============================================
-- INITAO COLLEGE PASS MANAGEMENT SYSTEM
-- Database Setup for Edge Function
-- ============================================
-- Run this in Supabase SQL Editor
-- Dashboard → SQL Editor → New Query → Paste & Run
-- ============================================

-- Create KV Store table for Edge Function data storage
CREATE TABLE IF NOT EXISTS kv_store_5f5c8038 (
  key TEXT NOT NULL PRIMARY KEY,
  value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Enable Row Level Security
ALTER TABLE kv_store_5f5c8038 ENABLE ROW LEVEL SECURITY;

-- Drop existing policies if they exist
DROP POLICY IF EXISTS "Service role can do everything" ON kv_store_5f5c8038;
DROP POLICY IF EXISTS "Enable full access for service role" ON kv_store_5f5c8038;

-- Create policy to allow service role full access
CREATE POLICY "Service role can do everything" ON kv_store_5f5c8038
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Create index for faster key lookups
CREATE INDEX IF NOT EXISTS idx_kv_store_key ON kv_store_5f5c8038(key);

-- Create index for prefix searches (used by getByPrefix function)
CREATE INDEX IF NOT EXISTS idx_kv_store_key_prefix ON kv_store_5f5c8038(key text_pattern_ops);

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_kv_store_updated_at ON kv_store_5f5c8038;
CREATE TRIGGER update_kv_store_updated_at
  BEFORE UPDATE ON kv_store_5f5c8038
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Grant permissions
GRANT ALL ON kv_store_5f5c8038 TO service_role;

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify everything is set up correctly

-- Check if table exists
SELECT 
  tablename, 
  schemaname 
FROM pg_tables 
WHERE tablename = 'kv_store_5f5c8038';

-- Check policies
SELECT 
  schemaname,
  tablename,
  policyname,
  roles,
  cmd
FROM pg_policies 
WHERE tablename = 'kv_store_5f5c8038';

-- Check indexes
SELECT 
  indexname,
  indexdef
FROM pg_indexes 
WHERE tablename = 'kv_store_5f5c8038';

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
DO $$
BEGIN
  RAISE NOTICE '✅ Database setup complete!';
  RAISE NOTICE 'Next steps:';
  RAISE NOTICE '1. Deploy Edge Function (see DEPLOYMENT_FIX_GUIDE.md)';
  RAISE NOTICE '2. Set environment variables in Edge Function settings';
  RAISE NOTICE '3. Test the system';
END $$;
