-- =====================================================
-- CRITICAL SECURITY FIX: Medical Records & Role-Based Access
-- =====================================================

-- Step 1: Drop all public access policies on liver_patients
DROP POLICY IF EXISTS "Allow public read access to liver_patients" ON liver_patients;
DROP POLICY IF EXISTS "Allow public insert access to liver_patients" ON liver_patients;
DROP POLICY IF EXISTS "Allow public update access to liver_patients" ON liver_patients;
DROP POLICY IF EXISTS "Allow public delete access to liver_patients" ON liver_patients;

-- Step 2: Create secure doctor-only policies for liver_patients
-- Doctors can view all patient records
CREATE POLICY "Doctors can view all patient records"
ON liver_patients
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'doctor'));

-- Doctors can insert new patient records
CREATE POLICY "Doctors can insert patient records"
ON liver_patients
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'doctor'));

-- Doctors can update patient records
CREATE POLICY "Doctors can update patient records"
ON liver_patients
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'doctor'));

-- Doctors can delete patient records
CREATE POLICY "Doctors can delete patient records"
ON liver_patients
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'doctor'));

-- Step 3: Remove role column from profiles table (move to user_roles only)
-- First drop the trigger that depends on the function
DROP TRIGGER IF EXISTS on_profile_created ON profiles;
DROP FUNCTION IF EXISTS handle_profile_role_insert();

-- Now safe to remove the role column
ALTER TABLE profiles DROP COLUMN IF EXISTS role;

-- Step 4: Make user_id NOT NULL in user_roles for data integrity
ALTER TABLE user_roles ALTER COLUMN user_id SET NOT NULL;