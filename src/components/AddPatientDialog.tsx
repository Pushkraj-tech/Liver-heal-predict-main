import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Plus, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const patientSchema = z.object({
  age: z.number().min(1).max(120, "Age must be between 1 and 120"),
  gender: z.enum(["Male", "Female"], {
    required_error: "Please select a gender",
  }),
  totalBilirubin: z.number().min(0, "Must be a positive number"),
  directBilirubin: z.number().min(0, "Must be a positive number"),
  alkalinePhosphotase: z.number().min(0, "Must be a positive number"),
  alamineAminotransferase: z.number().min(0, "Must be a positive number"),
  aspartateAminotransferase: z.number().min(0, "Must be a positive number"),
  totalProteins: z.number().min(0, "Must be a positive number"),
  albumin: z.number().min(0, "Must be a positive number"),
  albuminGlobulinRatio: z.number().min(0, "Must be a positive number"),
  dataset: z.enum(["1", "2"], {
    required_error: "Please select disease status",
  }),
});

type PatientFormData = z.infer<typeof patientSchema>;

export function AddPatientDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<PatientFormData>({
    resolver: zodResolver(patientSchema),
    defaultValues: {
      age: undefined,
      gender: undefined,
      totalBilirubin: undefined,
      directBilirubin: undefined,
      alkalinePhosphotase: undefined,
      alamineAminotransferase: undefined,
      aspartateAminotransferase: undefined,
      totalProteins: undefined,
      albumin: undefined,
      albuminGlobulinRatio: undefined,
      dataset: undefined,
    },
  });

  const addPatientMutation = useMutation({
    mutationFn: async (data: PatientFormData) => {
      const { error } = await supabase.from("liver_patients").insert({
        Age: data.age,
        Gender: data.gender,
        Total_Bilirubin: data.totalBilirubin,
        Direct_Bilirubin: data.directBilirubin,
        Alkaline_Phosphotase: data.alkalinePhosphotase,
        Alamine_Aminotransferase: data.alamineAminotransferase,
        Aspartate_Aminotransferase: data.aspartateAminotransferase,
        Total_Protiens: data.totalProteins,
        Albumin: data.albumin,
        Albumin_and_Globulin_Ratio: data.albuminGlobulinRatio,
        Dataset: parseInt(data.dataset),
      });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["liver-patients"] });
      toast({
        title: "Patient Added Successfully",
        description: "New patient record has been added to the database.",
      });
      form.reset();
      setOpen(false);
    },
    onError: (error) => {
      console.error("Error adding patient:", error);
      toast({
        title: "Error Adding Patient",
        description: "Failed to add new patient record. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: PatientFormData) => {
    addPatientMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Add New Patient
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add New Patient Record</DialogTitle>
          <DialogDescription>
            Enter the patient's medical information to add a new record to the database.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Age */}
              <FormField
                control={form.control}
                name="age"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Age</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="Enter age"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Gender */}
              <FormField
                control={form.control}
                name="gender"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Gender</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Total Bilirubin */}
              <FormField
                control={form.control}
                name="totalBilirubin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Bilirubin</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="0.0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormDescription>mg/dL</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Direct Bilirubin */}
              <FormField
                control={form.control}
                name="directBilirubin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Direct Bilirubin</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="0.0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormDescription>mg/dL</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Alkaline Phosphotase */}
              <FormField
                control={form.control}
                name="alkalinePhosphotase"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alkaline Phosphotase</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormDescription>IU/L</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Alamine Aminotransferase */}
              <FormField
                control={form.control}
                name="alamineAminotransferase"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Alamine Aminotransferase (SGPT)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormDescription>IU/L</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Aspartate Aminotransferase */}
              <FormField
                control={form.control}
                name="aspartateAminotransferase"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Aspartate Aminotransferase (SGOT)</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseInt(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormDescription>IU/L</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Total Proteins */}
              <FormField
                control={form.control}
                name="totalProteins"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Proteins</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="0.0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormDescription>g/dL</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Albumin */}
              <FormField
                control={form.control}
                name="albumin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Albumin</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="0.0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormDescription>g/dL</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Albumin Globulin Ratio */}
              <FormField
                control={form.control}
                name="albuminGlobulinRatio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Albumin/Globulin Ratio</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        step="0.1"
                        placeholder="0.0"
                        {...field}
                        onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Disease Status */}
            <FormField
              control={form.control}
              name="dataset"
              render={({ field }) => (
                <FormItem className="space-y-3">
                  <FormLabel>Disease Status</FormLabel>
                  <FormControl>
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="flex flex-col space-y-1"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="1" id="disease" />
                        <Label htmlFor="disease">Liver Disease (1)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="2" id="no-disease" />
                        <Label htmlFor="no-disease">No Disease (2)</Label>
                      </div>
                    </RadioGroup>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={addPatientMutation.isPending}
                className="gap-2"
              >
                {addPatientMutation.isPending && (
                  <Loader2 className="h-4 w-4 animate-spin" />
                )}
                Add Patient
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}