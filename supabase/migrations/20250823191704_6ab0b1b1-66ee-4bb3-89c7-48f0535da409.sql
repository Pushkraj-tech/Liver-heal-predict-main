-- Create liver_patients table
CREATE TABLE public.liver_patients (
  id SERIAL PRIMARY KEY,
  Age INTEGER NOT NULL,
  Gender TEXT NOT NULL CHECK (Gender IN ('Male', 'Female')),
  Total_Bilirubin FLOAT NOT NULL,
  Direct_Bilirubin FLOAT NOT NULL,
  Alkaline_Phosphotase INTEGER NOT NULL,
  Alamine_Aminotransferase INTEGER NOT NULL,
  Aspartate_Aminotransferase INTEGER NOT NULL,
  Total_Protiens FLOAT NOT NULL,
  Albumin FLOAT NOT NULL,
  Albumin_and_Globulin_Ratio FLOAT NOT NULL,
  Dataset INTEGER NOT NULL CHECK (Dataset IN (1, 2)),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.liver_patients ENABLE ROW LEVEL SECURITY;

-- Create policy to allow public read access (for the dashboard)
CREATE POLICY "Allow public read access to liver_patients" 
ON public.liver_patients 
FOR SELECT 
USING (true);

-- Create indexes for better performance
CREATE INDEX idx_liver_patients_gender ON public.liver_patients(Gender);
CREATE INDEX idx_liver_patients_dataset ON public.liver_patients(Dataset);
CREATE INDEX idx_liver_patients_age ON public.liver_patients(Age);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_liver_patients_updated_at
BEFORE UPDATE ON public.liver_patients
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();