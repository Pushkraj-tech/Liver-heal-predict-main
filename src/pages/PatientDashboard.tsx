import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Activity, AlertCircle, Heart, Shield, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export default function PatientDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [prediction, setPrediction] = useState<any>(null);
  const [formData, setFormData] = useState({
    Age: "",
    Gender: "Male",
    Total_Bilirubin: "",
    Direct_Bilirubin: "",
    Alkaline_Phosphotase: "",
    Alamine_Aminotransferase: "",
    Aspartate_Aminotransferase: "",
    Total_Protiens: "",
    Albumin: "",
    Albumin_and_Globulin_Ratio: ""
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handlePredict = async () => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('liver-disease-prediction', {
        body: formData
      });

      if (error) throw error;

      setPrediction(data);
      
      toast({
        title: "Analysis Complete",
        description: "Your liver health assessment is ready.",
      });
    } catch (error) {
      console.error('Prediction error:', error);
      toast({
        title: "Analysis Failed",
        description: "Please check your inputs and try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isFormValid = Object.entries(formData).every(([key, value]) => {
    if (key === 'Gender') return value;
    return value && !isNaN(Number(value));
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Activity className="h-8 w-8 text-primary" />
              <div>
                <h1 className="text-2xl font-bold">Patient Portal</h1>
                <p className="text-sm text-muted-foreground">Personal Health Assessment</p>
              </div>
            </div>
            <Badge variant="secondary" className="flex items-center space-x-1">
              <Shield className="h-4 w-4" />
              <span>Secure & Private</span>
            </Badge>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <Card className="border-0 bg-gradient-to-r from-primary/10 to-secondary/10">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4">
                <Heart className="h-12 w-12 text-primary" />
                <div>
                  <h2 className="text-2xl font-bold">Welcome to Your Health Dashboard</h2>
                  <p className="text-muted-foreground">
                    Get personalized liver health insights based on your lab results
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5" />
                <span>Enter Your Lab Results</span>
              </CardTitle>
              <CardDescription>
                Input your recent blood test results for personalized health analysis
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Important:</strong> This tool is for educational purposes only and should not replace 
                  professional medical advice. Always consult your healthcare provider for medical decisions.
                </AlertDescription>
              </Alert>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Age (years)</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.Age}
                    onChange={(e) => handleInputChange('Age', e.target.value)}
                    placeholder="Enter your age"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <select
                    id="gender"
                    className="w-full p-2 border rounded-md bg-background"
                    value={formData.Gender}
                    onChange={(e) => handleInputChange('Gender', e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="total_bilirubin">Total Bilirubin (mg/dL)</Label>
                  <Input
                    id="total_bilirubin"
                    type="number"
                    step="0.1"
                    value={formData.Total_Bilirubin}
                    onChange={(e) => handleInputChange('Total_Bilirubin', e.target.value)}
                    placeholder="0.0 - 2.0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="direct_bilirubin">Direct Bilirubin (mg/dL)</Label>
                  <Input
                    id="direct_bilirubin"
                    type="number"
                    step="0.1"
                    value={formData.Direct_Bilirubin}
                    onChange={(e) => handleInputChange('Direct_Bilirubin', e.target.value)}
                    placeholder="0.0 - 0.5"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="alkaline">Alkaline Phosphatase (U/L)</Label>
                  <Input
                    id="alkaline"
                    type="number"
                    value={formData.Alkaline_Phosphotase}
                    onChange={(e) => handleInputChange('Alkaline_Phosphotase', e.target.value)}
                    placeholder="40 - 150"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="alamine">ALT (U/L)</Label>
                  <Input
                    id="alamine"
                    type="number"
                    value={formData.Alamine_Aminotransferase}
                    onChange={(e) => handleInputChange('Alamine_Aminotransferase', e.target.value)}
                    placeholder="7 - 56"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="aspartate">AST (U/L)</Label>
                  <Input
                    id="aspartate"
                    type="number"
                    value={formData.Aspartate_Aminotransferase}
                    onChange={(e) => handleInputChange('Aspartate_Aminotransferase', e.target.value)}
                    placeholder="10 - 40"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="proteins">Total Proteins (g/dL)</Label>
                  <Input
                    id="proteins"
                    type="number"
                    step="0.1"
                    value={formData.Total_Protiens}
                    onChange={(e) => handleInputChange('Total_Protiens', e.target.value)}
                    placeholder="6.0 - 8.3"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="albumin">Albumin (g/dL)</Label>
                  <Input
                    id="albumin"
                    type="number"
                    step="0.1"
                    value={formData.Albumin}
                    onChange={(e) => handleInputChange('Albumin', e.target.value)}
                    placeholder="3.5 - 5.0"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="ratio">A/G Ratio</Label>
                  <Input
                    id="ratio"
                    type="number"
                    step="0.1"
                    value={formData.Albumin_and_Globulin_Ratio}
                    onChange={(e) => handleInputChange('Albumin_and_Globulin_Ratio', e.target.value)}
                    placeholder="1.0 - 2.5"
                  />
                </div>
              </div>

              <Button 
                onClick={handlePredict}
                disabled={!isFormValid || isLoading}
                className="w-full"
                size="lg"
              >
                {isLoading ? "Analyzing..." : "Get Health Analysis"}
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          <Card>
            <CardHeader>
              <CardTitle>Your Health Analysis</CardTitle>
              <CardDescription>
                AI-powered insights based on your lab results
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!prediction ? (
                <div className="text-center py-12 text-muted-foreground">
                  <Activity className="h-16 w-16 mx-auto mb-4 opacity-50" />
                  <p>Enter your lab results to get personalized health insights</p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">Risk Assessment</h3>
                    <Badge 
                      variant={prediction.prediction === 1 ? "destructive" : "secondary"}
                      className="px-3 py-1"
                    >
                      {prediction.prediction === 1 ? "Higher Risk" : "Lower Risk"}
                    </Badge>
                  </div>

                  {prediction.aiAnalysis && (
                    <div className="space-y-4">
                      <div>
                        <h4 className="font-medium mb-2">Analysis Summary</h4>
                        <p className="text-muted-foreground leading-relaxed">
                          {prediction.aiAnalysis.summary}
                        </p>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Key Biomarkers</h4>
                        <div className="space-y-2">
                          {prediction.aiAnalysis.biomarkers?.map((biomarker: any, index: number) => (
                            <div key={index} className="flex justify-between items-center p-2 bg-muted rounded">
                              <span className="text-sm">{biomarker.name}</span>
                              <Badge variant={biomarker.status === 'normal' ? 'secondary' : 'outline'}>
                                {biomarker.status}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-medium mb-2">Recommendations</h4>
                        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                          {prediction.aiAnalysis.recommendations?.map((rec: string, index: number) => (
                            <li key={index}>{rec}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Next Steps:</strong> Please discuss these results with your healthcare provider 
                      for proper interpretation and medical guidance.
                    </AlertDescription>
                  </Alert>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}