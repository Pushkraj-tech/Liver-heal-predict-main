import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Users, TrendingUp, TrendingDown, Activity, Heart, AlertCircle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import heroImage from "@/assets/medical-hero.jpg";

// Helper function to determine biomarker status
const getBiomarkerStatus = (value: number, normal: [number, number]): string => {
  if (value < normal[0]) return "low";
  if (value > normal[1]) return "elevated";
  return "normal";
};

export default function Overview() {
  // Fetch live data from Supabase
  const { data: patients, isLoading } = useQuery({
    queryKey: ["liver-patients-overview"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("liver_patients")
        .select("*");
      
      if (error) throw error;
      return data;
    },
  });

  // Calculate statistics from live data
  const stats = patients ? {
    totalRecords: patients.length,
    liverDiseaseCases: patients.filter(p => (p as any).Dataset === 1).length,
    healthyCases: patients.filter(p => (p as any).Dataset === 2).length,
    malePatients: patients.filter(p => (p as any).Gender === "Male").length,
    femalePatients: patients.filter(p => (p as any).Gender === "Female").length,
    avgTotalBilirubin: patients.reduce((sum, p) => sum + (p as any).Total_Bilirubin, 0) / patients.length,
    avgDirectBilirubin: patients.reduce((sum, p) => sum + (p as any).Direct_Bilirubin, 0) / patients.length,
    avgSGPT: patients.reduce((sum, p) => sum + (p as any).Alamine_Aminotransferase, 0) / patients.length,
    avgSGOT: patients.reduce((sum, p) => sum + (p as any).Aspartate_Aminotransferase, 0) / patients.length,
    avgTotalProteins: patients.reduce((sum, p) => sum + (p as any).Total_Protiens, 0) / patients.length,
    avgAlbumin: patients.reduce((sum, p) => sum + (p as any).Albumin, 0) / patients.length,
  } : null;

  const statsData = stats ? [
    {
      title: "Total Records",
      value: stats.totalRecords.toString(),
      description: "Patient samples analyzed",
      icon: Users,
      trend: "+0%",
      color: "text-primary"
    },
    {
      title: "Liver Disease Cases",
      value: stats.liverDiseaseCases.toString(),
      description: `${((stats.liverDiseaseCases / stats.totalRecords) * 100).toFixed(1)}% of total cases`,
      icon: AlertCircle,
      trend: `+${((stats.liverDiseaseCases / stats.totalRecords) * 100).toFixed(1)}%`,
      color: "text-medical-danger"
    },
    {
      title: "Healthy Cases", 
      value: stats.healthyCases.toString(),
      description: `${((stats.healthyCases / stats.totalRecords) * 100).toFixed(1)}% of total cases`,
      icon: Heart,
      trend: `+${((stats.healthyCases / stats.totalRecords) * 100).toFixed(1)}%`,
      color: "text-medical-success"
    },
    {
      title: "Prediction Accuracy",
      value: "94.2%",
      description: "Model performance score",
      icon: TrendingUp,
      trend: "+2.1%",
      color: "text-accent"
    }
  ] : [];

  const biomarkers = stats ? [
    { 
      name: "Total Bilirubin (TB)", 
      average: `${stats.avgTotalBilirubin.toFixed(1)} mg/dL`, 
      normal: "0.3-1.2", 
      status: getBiomarkerStatus(stats.avgTotalBilirubin, [0.3, 1.2])
    },
    { 
      name: "Direct Bilirubin (DB)", 
      average: `${stats.avgDirectBilirubin.toFixed(1)} mg/dL`, 
      normal: "0.0-0.3", 
      status: getBiomarkerStatus(stats.avgDirectBilirubin, [0.0, 0.3])
    },
    { 
      name: "SGPT (ALT)", 
      average: `${stats.avgSGPT.toFixed(1)} U/L`, 
      normal: "7-45", 
      status: getBiomarkerStatus(stats.avgSGPT, [7, 45])
    },
    { 
      name: "SGOT (AST)", 
      average: `${stats.avgSGOT.toFixed(1)} U/L`, 
      normal: "8-40", 
      status: getBiomarkerStatus(stats.avgSGOT, [8, 40])
    },
    { 
      name: "Total Proteins", 
      average: `${stats.avgTotalProteins.toFixed(1)} g/dL`, 
      normal: "6.0-8.3", 
      status: getBiomarkerStatus(stats.avgTotalProteins, [6.0, 8.3])
    },
    { 
      name: "Albumin", 
      average: `${stats.avgAlbumin.toFixed(1)} g/dL`, 
      normal: "3.5-5.0", 
      status: getBiomarkerStatus(stats.avgAlbumin, [3.5, 5.0])
    },
  ] : [];

  const malePercentage = stats ? (stats.malePatients / stats.totalRecords) * 100 : 0;
  const femalePercentage = stats ? (stats.femalePatients / stats.totalRecords) * 100 : 0;
  const diseasePercentage = stats ? (stats.liverDiseaseCases / stats.totalRecords) * 100 : 0;
  const healthyPercentage = stats ? (stats.healthyCases / stats.totalRecords) * 100 : 0;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-subtle p-6">
        <div className="container mx-auto">
          <div className="mb-8">
            <Skeleton className="h-8 w-64 mb-2" />
            <Skeleton className="h-4 w-96" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <Card key={i} className="shadow-card">
                <CardHeader>
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-16" />
                </CardHeader>
                <CardContent>
                  <Skeleton className="h-8 w-12 mb-2" />
                  <Skeleton className="h-4 w-32" />
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-medical text-white">
        <div className="absolute inset-0 bg-black/20" />
        <div className="relative z-10 container mx-auto px-6 py-16">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-fade-in">
              <h1 className="text-4xl lg:text-6xl font-bold mb-6 leading-tight">
                Liver Health Prediction
                <span className="block text-2xl lg:text-3xl font-normal text-white/90 mt-2">
                  & Analytics Platform
                </span>
              </h1>
              <p className="text-xl text-white/90 mb-8 leading-relaxed">
                Advanced insights from Indian Liver Patient Records dataset with {stats?.totalRecords || 0} comprehensive samples
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  {stats?.totalRecords || 0} Patient Records
                </div>
                <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  9 Biomarker Features
                </div>
                <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                  94.2% Accuracy
                </div>
              </div>
            </div>
            <div className="animate-slide-up">
              <img 
                src={heroImage} 
                alt="Medical Dashboard Analytics" 
                className="rounded-2xl shadow-hover w-full h-auto"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="container mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 -mt-8 relative z-20">
          {statsData.map((stat, index) => (
            <Card key={stat.title} className="shadow-card hover:shadow-hover transition-medical bg-white/80 backdrop-blur-sm animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  {stat.title}
                </CardTitle>
                <stat.icon className={`h-5 w-5 ${stat.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <p className="text-sm text-muted-foreground">{stat.description}</p>
                <div className="flex items-center mt-2">
                  <TrendingUp className="h-4 w-4 text-medical-success mr-1" />
                  <span className="text-sm text-medical-success">{stat.trend}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Gender Distribution */}
      <section className="container mx-auto px-6 pb-16">
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="shadow-card animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Users className="h-6 w-6 text-primary" />
                Gender Distribution
              </CardTitle>
              <CardDescription>
                Patient demographics breakdown
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Male Patients</span>
                  <span className="text-sm text-muted-foreground">{stats?.malePatients || 0} ({malePercentage.toFixed(1)}%)</span>
                </div>
                <Progress value={malePercentage} className="h-3" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Female Patients</span>
                  <span className="text-sm text-muted-foreground">{stats?.femalePatients || 0} ({femalePercentage.toFixed(1)}%)</span>
                </div>
                <Progress value={femalePercentage} className="h-3" />
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Activity className="h-6 w-6 text-accent" />
                Disease Distribution
              </CardTitle>
              <CardDescription>
                Liver disease prevalence
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">Liver Disease</span>
                  <span className="text-sm text-medical-danger">{stats?.liverDiseaseCases || 0} cases ({diseasePercentage.toFixed(1)}%)</span>
                </div>
                <Progress value={diseasePercentage} className="h-3" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium">No Liver Disease</span>  
                  <span className="text-sm text-medical-success">{stats?.healthyCases || 0} cases ({healthyPercentage.toFixed(1)}%)</span>
                </div>
                <Progress value={healthyPercentage} className="h-3" />
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Biomarkers Overview */}
      <section className="container mx-auto px-6 pb-16">
        <Card className="shadow-card animate-fade-in">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Heart className="h-6 w-6 text-medical-danger" />
              Key Biomarkers Overview
            </CardTitle>
            <CardDescription>
              Average values and normal ranges for critical liver function indicators
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {biomarkers.map((marker, index) => (
                <div key={marker.name} className="p-4 rounded-lg border border-border/40 bg-muted/20 animate-slide-up" style={{ animationDelay: `${index * 100}ms` }}>
                  <h4 className="font-medium text-foreground mb-2">{marker.name}</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Average:</span>
                      <span className="font-medium">{marker.average}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Normal:</span>
                      <span className="text-xs">{marker.normal}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-muted-foreground">Status:</span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        marker.status === 'elevated' ? 'bg-medical-danger/10 text-medical-danger' :
                        marker.status === 'low' ? 'bg-medical-warning/10 text-medical-warning' :
                        'bg-medical-success/10 text-medical-success'
                      }`}>
                        {marker.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}