import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, Filter, Users, Database } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { AddPatientDialog } from "@/components/AddPatientDialog";
import { ExportPdfButton } from "@/components/ExportPdfButton";

type LiverPatient = any;

interface Filters {
  gender: string;
  dataset: string;
  ageSearch: string;
  idSearch: string;
}

export default function Records() {
  const [filters, setFilters] = useState<Filters>({
    gender: "all",
    dataset: "all", 
    ageSearch: "",
    idSearch: ""
  });
  const { toast } = useToast();

  const { data: patients, isLoading, error } = useQuery({
    queryKey: ["liver-patients", filters],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("liver_patients")
        .select("*")
        .order("ID");
      
      if (error) throw error;
      
      // Apply client-side filtering
      let filteredData = data || [];
      
      if (filters.gender !== "all") {
        filteredData = filteredData.filter((p: any) => p.Gender === filters.gender);
      }
      if (filters.dataset !== "all") {
        filteredData = filteredData.filter((p: any) => p.Dataset === parseInt(filters.dataset));
      }
      if (filters.ageSearch) {
        const age = parseInt(filters.ageSearch);
        if (!isNaN(age)) {
          filteredData = filteredData.filter((p: any) => p.Age === age);
        }
      }
      if (filters.idSearch) {
        const id = parseInt(filters.idSearch);
        if (!isNaN(id)) {
          filteredData = filteredData.filter((p: any) => p.ID === id);
        }
      }
      
      return filteredData;
    },
  });

  useEffect(() => {
    if (error) {
      toast({
        title: "Error loading data",
        description: "Failed to fetch patient records. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const resetFilters = () => {
    setFilters({
      gender: "all",
      dataset: "all",
      ageSearch: "",
      idSearch: ""
    });
  };

  const getDatasetBadge = (dataset: number) => {
    return dataset === 1 ? (
      <Badge variant="destructive" className="animate-fade-in">
        Liver Disease
      </Badge>
    ) : (
      <Badge variant="secondary" className="bg-medical-success/10 text-medical-success animate-fade-in">
        No Disease
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      <div className="container mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">
                Patient Records Database
              </h1>
              <p className="text-muted-foreground">
                Browse and analyze liver patient records from the Indian Liver Patient Records dataset
              </p>
            </div>
            <div className="flex gap-3">
              <ExportPdfButton patients={patients || []} filters={filters} />
              <AddPatientDialog />
            </div>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="shadow-card hover:shadow-hover transition-medical animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Records</CardTitle>
              <Database className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {patients ? patients.length : "---"}
              </div>
              <p className="text-xs text-muted-foreground">
                {filters.gender !== "all" || filters.dataset !== "all" || filters.ageSearch || filters.idSearch
                  ? "Filtered results" : "All patient records"}
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-medical animate-fade-in" style={{ animationDelay: "100ms" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Disease Cases</CardTitle>
              <Users className="h-4 w-4 text-medical-danger" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-medical-danger">
                {patients ? patients.filter((p: any) => p.Dataset === 1).length : "---"}
              </div>
              <p className="text-xs text-muted-foreground">
                Patients with liver disease
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-medical animate-fade-in" style={{ animationDelay: "200ms" }}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Healthy Cases</CardTitle>
              <Users className="h-4 w-4 text-medical-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-medical-success">
                {patients ? patients.filter((p: any) => p.Dataset === 2).length : "---"}
              </div>
              <p className="text-xs text-muted-foreground">
                Patients without liver disease
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="shadow-card mb-8 animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filters & Search
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Gender</label>
                <Select value={filters.gender} onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, gender: value }))
                }>
                  <SelectTrigger className="hover:scale-105 transition-medical">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Genders</SelectItem>
                    <SelectItem value="Male">Male</SelectItem>
                    <SelectItem value="Female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Disease Status</label>
                <Select value={filters.dataset} onValueChange={(value) => 
                  setFilters(prev => ({ ...prev, dataset: value }))
                }>
                  <SelectTrigger className="hover:scale-105 transition-medical">
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Patients</SelectItem>
                    <SelectItem value="1">Liver Disease</SelectItem>
                    <SelectItem value="2">No Disease</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">ID Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="Enter ID..."
                    value={filters.idSearch}
                    onChange={(e) => setFilters(prev => ({ ...prev, idSearch: e.target.value }))}
                    className="pl-10 hover:scale-105 transition-medical"
                  />
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Age Search</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    type="number"
                    placeholder="Enter age..."
                    value={filters.ageSearch}
                    onChange={(e) => setFilters(prev => ({ ...prev, ageSearch: e.target.value }))}
                    className="pl-10 hover:scale-105 transition-medical"
                  />
                </div>
              </div>

              <div className="flex items-end">
                <Button 
                  onClick={resetFilters}
                  variant="outline"
                  className="w-full hover:scale-105 transition-medical active:scale-95"
                >
                  Reset Filters
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card className="shadow-card animate-slide-up">
          <CardHeader>
            <CardTitle>Patient Records</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex space-x-4">
                    {Array.from({ length: 6 }).map((_, j) => (
                      <Skeleton key={j} className="h-12 flex-1" />
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">ID</TableHead>
                      <TableHead>Age</TableHead>
                      <TableHead>Gender</TableHead>
                      <TableHead>Total Bilirubin</TableHead>
                      <TableHead>Direct Bilirubin</TableHead>
                      <TableHead>Albumin</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                   <TableBody>
                     {patients && patients.length > 0 ? (
                       patients.map((patient: any, index: number) => (
                         <TableRow 
                           key={patient.ID} 
                           className="animate-fade-in hover:bg-muted/50 transition-medical"
                           style={{ animationDelay: `${index * 50}ms` }}
                         >
                           <TableCell className="font-medium">{patient.ID}</TableCell>
                           <TableCell>{patient.Age}</TableCell>
                           <TableCell>{patient.Gender}</TableCell>
                           <TableCell>{patient.Total_Bilirubin?.toFixed(1)}</TableCell>
                           <TableCell>{patient.Direct_Bilirubin?.toFixed(1)}</TableCell>
                           <TableCell>{patient.Albumin?.toFixed(1)}</TableCell>
                           <TableCell>{getDatasetBadge(patient.Dataset)}</TableCell>
                         </TableRow>
                       ))
                     ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="text-center text-muted-foreground py-8">
                          {error ? "Failed to load data" : "No records found matching your filters"}
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}