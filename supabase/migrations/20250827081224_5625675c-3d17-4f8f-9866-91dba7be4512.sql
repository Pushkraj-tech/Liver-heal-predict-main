-- Enable INSERT operations on liver_patients table
CREATE POLICY "Allow public insert access to liver_patients"
ON public.liver_patients
FOR INSERT
WITH CHECK (true);

-- Enable UPDATE operations on liver_patients table  
CREATE POLICY "Allow public update access to liver_patients"
ON public.liver_patients
FOR UPDATE
USING (true);

-- Enable DELETE operations on liver_patients table
CREATE POLICY "Allow public delete access to liver_patients"
ON public.liver_patients
FOR DELETE
USING (true);