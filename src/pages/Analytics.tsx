import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables } from "@/integrations/supabase/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter, Cell, PieChart, Pie } from "recharts";
import { BarChart3, Filter, TrendingUp, Users, Activity } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type LiverPatient = any;

// Helper functions for data processing
const processAgeDistribution = (patients: LiverPatient[]) => {
  const ageGroups = {
    "10-20": { healthy: 0, diseased: 0 },
    "21-30": { healthy: 0, diseased: 0 },
    "31-40": { healthy: 0, diseased: 0 },
    "41-50": { healthy: 0, diseased: 0 },
    "51-60": { healthy: 0, diseased: 0 },
    "60+": { healthy: 0, diseased: 0 },
  };

  patients.forEach(patient => {
    const age = patient.Age;
    let ageGroup: keyof typeof ageGroups;
    
    if (age <= 20) ageGroup = "10-20";
    else if (age <= 30) ageGroup = "21-30";
    else if (age <= 40) ageGroup = "31-40";
    else if (age <= 50) ageGroup = "41-50";
    else if (age <= 60) ageGroup = "51-60";
    else ageGroup = "60+";

    if (patient.Dataset === 1) {
      ageGroups[ageGroup].diseased++;
    } else {
      ageGroups[ageGroup].healthy++;
    }
  });

  return Object.entries(ageGroups).map(([age, counts]) => ({
    age,
    count: counts.healthy + counts.diseased,
    healthy: counts.healthy,
    diseased: counts.diseased,
  }));
};

const processBiomarkerData = (patients: LiverPatient[]) => {
  const healthyPatients = patients.filter(p => p.Dataset === 2);
  const diseasedPatients = patients.filter(p => p.Dataset === 1);

  const avgHealthy = {
    tb: healthyPatients.reduce((sum, p) => sum + p.Total_Bilirubin, 0) / healthyPatients.length,
    db: healthyPatients.reduce((sum, p) => sum + p.Direct_Bilirubin, 0) / healthyPatients.length,
    sgpt: healthyPatients.reduce((sum, p) => sum + p.Alamine_Aminotransferase, 0) / healthyPatients.length,
    sgot: healthyPatients.reduce((sum, p) => sum + p.Aspartate_Aminotransferase, 0) / healthyPatients.length,
    tp: healthyPatients.reduce((sum, p) => sum + p.Total_Protiens, 0) / healthyPatients.length,
    alb: healthyPatients.reduce((sum, p) => sum + p.Albumin, 0) / healthyPatients.length,
  };

  const avgDiseased = {
    tb: diseasedPatients.reduce((sum, p) => sum + p.Total_Bilirubin, 0) / diseasedPatients.length,
    db: diseasedPatients.reduce((sum, p) => sum + p.Direct_Bilirubin, 0) / diseasedPatients.length,
    sgpt: diseasedPatients.reduce((sum, p) => sum + p.Alamine_Aminotransferase, 0) / diseasedPatients.length,
    sgot: diseasedPatients.reduce((sum, p) => sum + p.Aspartate_Aminotransferase, 0) / diseasedPatients.length,
    tp: diseasedPatients.reduce((sum, p) => sum + p.Total_Protiens, 0) / diseasedPatients.length,
    alb: diseasedPatients.reduce((sum, p) => sum + p.Albumin, 0) / diseasedPatients.length,
  };

  return [
    { biomarker: "TB", healthy: avgHealthy.tb, diseased: avgDiseased.tb, normal: 1.2 },
    { biomarker: "DB", healthy: avgHealthy.db, diseased: avgDiseased.db, normal: 0.3 },
    { biomarker: "SGPT", healthy: avgHealthy.sgpt, diseased: avgDiseased.sgpt, normal: 45 },
    { biomarker: "SGOT", healthy: avgHealthy.sgot, diseased: avgDiseased.sgot, normal: 40 },
    { biomarker: "TP", healthy: avgHealthy.tp, diseased: avgDiseased.tp, normal: 7.0 },
    { biomarker: "ALB", healthy: avgHealthy.alb, diseased: avgDiseased.alb, normal: 4.0 },
  ];
};

const processGenderData = (patients: LiverPatient[]) => {
  const genderCounts = patients.reduce(
    (acc, patient) => {
      if (patient.Gender === "Male") acc.male++;
      else acc.female++;
      return acc;
    },
    { male: 0, female: 0 }
  );

  return [
    { name: "Male", value: genderCounts.male, color: "#0891b2" },
    { name: "Female", value: genderCounts.female, color: "#059669" },
  ];
};

const processScatterData = (patients: LiverPatient[]) => {
  const healthyData = patients
    .filter(p => p.Dataset === 2)
    .map(p => ({
      tb: p.Total_Bilirubin,
      sgpt: p.Alamine_Aminotransferase,
    }));

  const diseasedData = patients
    .filter(p => p.Dataset === 1)
    .map(p => ({
      tb: p.Total_Bilirubin,
      sgpt: p.Alamine_Aminotransferase,
    }));

  return { healthyData, diseasedData };
};

export default function Analytics() {
  const [genderFilter, setGenderFilter] = useState("all");
  const [diseaseFilter, setDiseaseFilter] = useState("all");
  const { toast } = useToast();

  // Fetch liver patients data
  const { data: patients, isLoading, error } = useQuery({
    queryKey: ["liver-patients-analytics"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("liver_patients")
        .select("*")
        .order("ID");
      
      if (error) throw error;
      return data || [];
    },
  });

  useEffect(() => {
    if (error) {
      toast({
        title: "Error loading data",
        description: "Failed to fetch patient data for analytics.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  // Filter patients based on selected filters
  const filteredPatients = patients?.filter((patient: any) => {
    if (genderFilter !== "all" && patient.Gender.toLowerCase() !== genderFilter) {
      return false;
    }
    if (diseaseFilter !== "all") {
      if (diseaseFilter === "liver" && patient.Dataset !== 1) return false;
      if (diseaseFilter === "healthy" && patient.Dataset !== 2) return false;
    }
    return true;
  }) || [];

  // Process data for visualizations
  const ageDistribution = patients ? processAgeDistribution(filteredPatients) : [];
  const biomarkerData = patients ? processBiomarkerData(filteredPatients) : [];
  const genderData = patients ? processGenderData(filteredPatients) : [];
  const { healthyData, diseasedData } = patients ? processScatterData(filteredPatients) : { healthyData: [], diseasedData: [] };

  const totalRecords = filteredPatients.length;
  const activeFilters = [genderFilter, diseaseFilter].filter(f => f !== 'all').length;

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Exploratory Data Analytics
          </h1>
          <p className="text-muted-foreground">
            Interactive analysis of liver patient biomarkers and demographics
          </p>
        </div>

        {/* Filters */}
        <Card className="mb-8 shadow-card animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Filter className="h-5 w-5 text-primary" />
              Data Filters
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-4">
              <div className="flex flex-col gap-2 min-w-[200px]">
                <label className="text-sm font-medium">Gender</label>
                <Select value={genderFilter} onValueChange={setGenderFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Genders</SelectItem>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2 min-w-[200px]">
                <label className="text-sm font-medium">Disease Status</label>
                <Select value={diseaseFilter} onValueChange={setDiseaseFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Cases</SelectItem>
                    <SelectItem value="liver">Liver Disease</SelectItem>
                    <SelectItem value="healthy">No Disease</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <div className="flex gap-2">
                  <Badge variant="secondary">
                    {isLoading ? "Loading..." : `${totalRecords} Total Records`}
                  </Badge>
                  <Badge variant="outline">Active Filters: {activeFilters}</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Age Distribution Histogram */}
        <Card className="mb-8 shadow-card animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <BarChart3 className="h-5 w-5 text-primary" />
              Age Distribution by Disease Status
            </CardTitle>
            <CardDescription>
              Patient age groups showing healthy vs diseased cases
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-80 flex items-center justify-center">
                <div className="space-y-4 w-full">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <Skeleton key={i} className="h-16 w-full" />
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={ageDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="age" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="healthy" fill="hsl(var(--medical-success))" name="Healthy" />
                    <Bar dataKey="diseased" fill="hsl(var(--medical-danger))" name="Liver Disease" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Gender and Disease Distribution */}
        <div className="grid lg:grid-cols-2 gap-6 mb-8">
          <Card className="shadow-card animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Users className="h-5 w-5 text-accent" />
                Gender Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <Skeleton className="h-32 w-32 rounded-full" />
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={genderData}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(1)}%`}
                      >
                        {genderData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="shadow-card animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-medical-info" />
                Biomarker Comparison
              </CardTitle>
              <CardDescription>
                Average biomarker levels: Healthy vs Diseased
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="h-64 flex items-center justify-center">
                  <div className="space-y-4 w-full">
                    {Array.from({ length: 4 }).map((_, i) => (
                      <Skeleton key={i} className="h-12 w-full" />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={biomarkerData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="biomarker" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="healthy" fill="hsl(var(--medical-success))" name="Healthy" />
                      <Bar dataKey="diseased" fill="hsl(var(--medical-danger))" name="Diseased" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Scatter Plot */}
        <Card className="mb-8 shadow-card animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-accent" />
              Total Bilirubin vs SGPT Correlation
            </CardTitle>
            <CardDescription>
              Scatter plot showing relationship between TB and SGPT levels, colored by disease status
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="h-80 flex items-center justify-center">
                <div className="space-y-4 w-full">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Skeleton key={i} className="h-12 w-full" />
                  ))}
                </div>
              </div>
            ) : (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="tb" name="Total Bilirubin" />
                    <YAxis dataKey="sgpt" name="SGPT" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter 
                      name="Healthy Patients"
                      data={healthyData}
                      fill="hsl(var(--medical-success))"
                    />
                    <Scatter 
                      name="Liver Disease Patients"
                      data={diseasedData}
                      fill="hsl(var(--medical-danger))"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(var(--medical-success))" }}></div>
                <span className="text-sm">Healthy Patients</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: "hsl(var(--medical-danger))" }}></div>
                <span className="text-sm">Liver Disease Patients</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Stats */}
        <Card className="shadow-card animate-fade-in">
          <CardHeader>
            <CardTitle>Statistical Summary</CardTitle>
            <CardDescription>
              Key insights from the exploratory analysis
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-24 w-full rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 border border-border/40 rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">Age Distribution</h3>
                  <p className="text-sm text-muted-foreground">
                    {ageDistribution.length > 0 && 
                      `Peak incidence in ${ageDistribution.reduce((max, curr) => curr.count > max.count ? curr : max).age} age group`
                    }
                  </p>
                </div>
                <div className="text-center p-4 border border-border/40 rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">Gender Distribution</h3>
                  <p className="text-sm text-muted-foreground">
                    {genderData.length > 0 && 
                      `${genderData[0]?.name} patients represent ${((genderData[0]?.value / totalRecords) * 100).toFixed(1)}% of cases`
                    }
                  </p>
                </div>
                <div className="text-center p-4 border border-border/40 rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">Disease Status</h3>
                  <p className="text-sm text-muted-foreground">
                     {filteredPatients.length > 0 && 
                       `${filteredPatients.filter((p: any) => p.Dataset === 1).length} diseased vs ${filteredPatients.filter((p: any) => p.Dataset === 2).length} healthy cases`
                     }
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}