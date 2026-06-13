-- ============================================================
-- MiQ TECH — Migration 002: Admin helper functions
-- Run this AFTER 001_initial_schema.sql
-- ============================================================

-- Helper: look up a profile by the auth user's email
-- Used by the Admin panel to find customers before awarding points
CREATE OR REPLACE FUNCTION get_profile_by_email(p_email TEXT)
RETURNS TABLE (id UUID, full_name TEXT, role TEXT) AS $$
BEGIN
  RETURN QUERY
    SELECT p.id, p.full_name, p.role
    FROM profiles p
    JOIN auth.users u ON u.id = p.id
    WHERE LOWER(u.email) = LOWER(p_email)
    LIMIT 1;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Allow admins to call add_points via RPC
GRANT EXECUTE ON FUNCTION add_points(UUID, INTEGER, TEXT, TEXT, TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION get_profile_by_email(TEXT) TO authenticated;

-- Allow admins to read all profiles (needed for admin panel user lookup)
-- Note: the RLS policy on profiles already handles this check via role column
GRANT SELECT ON auth.users TO authenticated;
