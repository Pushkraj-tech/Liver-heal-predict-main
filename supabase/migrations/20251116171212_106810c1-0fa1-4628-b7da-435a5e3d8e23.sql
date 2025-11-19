-- Update function to handle all metadata fields properly
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Insert profile with all available metadata
  INSERT INTO public.profiles (
    id, 
    full_name,
    medical_license,
    hospital_clinic,
    specialization,
    age,
    emergency_contact
  )
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    NEW.raw_user_meta_data->>'medical_license',
    NEW.raw_user_meta_data->>'hospital_clinic',
    NEW.raw_user_meta_data->>'specialization',
    CASE 
      WHEN NEW.raw_user_meta_data->>'age' IS NOT NULL 
      THEN (NEW.raw_user_meta_data->>'age')::integer 
      ELSE NULL 
    END,
    NEW.raw_user_meta_data->>'emergency_contact'
  );
  
  -- Insert role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    COALESCE((NEW.raw_user_meta_data->>'role')::app_role, 'doctor'::app_role)
  );
  
  RETURN NEW;
END;
$$;