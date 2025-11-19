import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Brain, Activity, AlertTriangle, CheckCircle, Calculator } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface PredictionForm {
  age: string;
  gender: string;
  totalBilirubin: string;
  directBilirubin: string;
  alkphos: string;
  sgpt: string;
  sgot: string;
  totalProteins: string;
  albumin: string;
  agRatio: string;
}

interface PredictionResult {
  prediction: string;
  confidence: number;
  riskLevel: string;
  explanation: string;
  biomarkerAnalysis?: {
    abnormalValues: string[];
    keyFindings: string;
    riskFactors: string[];
  };
  recommendations?: {
    lifestyle: string[];
    followUp: string;
    monitoring: string[];
  };
}

const initialForm: PredictionForm = {
  age: "",
  gender: "",
  totalBilirubin: "",
  directBilirubin: "",
  alkphos: "",
  sgpt: "",
  sgot: "",
  totalProteins: "",
  albumin: "",
  agRatio: "",
};

export default function Prediction() {
  const [form, setForm] = useState<PredictionForm>(initialForm);
  const [result, setResult] = useState<PredictionResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const handleInputChange = (field: keyof PredictionForm, value: string) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = (): boolean => {
    const requiredFields = Object.entries(form);
    for (const [key, value] of requiredFields) {
      if (!value || (key !== 'gender' && isNaN(Number(value)))) {
        return false;
      }
    }
    return true;
  };

  const predictWithAI = async (formData: PredictionForm): Promise<PredictionResult> => {
    try {
      console.log('Calling AI prediction with data:', formData);
      
      // Prepare data for the edge function
      const requestData = {
        age: parseInt(formData.age),
        gender: formData.gender,
        totalBilirubin: parseFloat(formData.totalBilirubin),
        directBilirubin: parseFloat(formData.directBilirubin),
        alkphos: parseInt(formData.alkphos),
        sgpt: parseInt(formData.sgpt),
        sgot: parseInt(formData.sgot),
        totalProteins: parseFloat(formData.totalProteins),
        albumin: parseFloat(formData.albumin),
        agRatio: parseFloat(formData.agRatio),
      };

      const { data, error } = await supabase.functions.invoke('liver-disease-prediction', {
        body: requestData
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(error.message || 'Prediction service error');
      }

      if (!data) {
        throw new Error('No response from prediction service');
      }

      console.log('AI prediction response:', data);
      return data;
    } catch (error) {
      console.error('Error calling AI prediction:', error);
      throw error;
    }
  };

  const simulatePrediction = (formData: PredictionForm): PredictionResult => {
    // Fallback prediction logic
    const tb = parseFloat(formData.totalBilirubin);
    const sgpt = parseFloat(formData.sgpt);
    const sgot = parseFloat(formData.sgot);
    const albumin = parseFloat(formData.albumin);
    
    let riskScore = 0;
    
    if (tb > 2.0) riskScore += 25;
    if (sgpt > 50) riskScore += 30;
    if (sgot > 50) riskScore += 25;
    if (albumin < 3.5) riskScore += 20;
    
    const confidence = Math.min(95, Math.max(60, 80 + Math.random() * 15));
    const prediction = riskScore > 50 ? "High Risk of Liver Disease" : "Low Risk of Liver Disease";
    const riskLevel = riskScore > 70 ? "High" : riskScore > 40 ? "Moderate" : "Low";
    
    return { 
      prediction, 
      confidence, 
      riskLevel,
      explanation: "Analysis based on biomarker patterns (fallback mode - AI unavailable)."
    };
  };

  const handlePredict = async () => {
    if (!validateForm()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all fields with valid values.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    
    try {
      console.log('Starting AI prediction...');
      const prediction = await predictWithAI(form);
      setResult(prediction);
      
      toast({
        title: "AI Analysis Complete",
        description: `${prediction.prediction} - Risk: ${prediction.riskLevel} (${prediction.confidence.toFixed(1)}% confidence)`,
      });
    } catch (error) {
      console.error('Prediction error:', error);
      
      // Fallback to mock prediction if AI fails
      const fallbackPrediction = simulatePrediction(form);
      setResult(fallbackPrediction);
      
      toast({
        title: "Analysis Complete (Fallback Mode)",
        description: "AI service unavailable, using rule-based analysis",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const fillSampleData = () => {
    setForm({
      age: "45",
      gender: "male",
      totalBilirubin: "2.8",
      directBilirubin: "1.2", 
      alkphos: "280",
      sgpt: "85",
      sgot: "120",
      totalProteins: "6.2",
      albumin: "2.8",
      agRatio: "0.8",
    });
  };

  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Liver Disease Risk Prediction
          </h1>
          <p className="text-muted-foreground">
            Enter patient biomarker data for AI-powered liver disease risk assessment
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Input Form */}
          <Card className="shadow-card animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Calculator className="h-5 w-5 text-primary" />
                Patient Information
              </CardTitle>
              <CardDescription>
                Enter all biomarker values for accurate prediction
              </CardDescription>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={fillSampleData}
                className="w-fit"
              >
                Fill Sample Data
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Demographics */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Age (years)</Label>
                  <Input
                    id="age"
                    type="number"
                    placeholder="e.g., 45"
                    value={form.age}
                    onChange={(e) => handleInputChange("age", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={form.gender} onValueChange={(value) => handleInputChange("gender", value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Bilirubin Tests */}
              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Bilirubin Tests</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tb">Total Bilirubin (mg/dL)</Label>
                    <Input
                      id="tb"
                      type="number"
                      step="0.1"
                      placeholder="0.3-1.2"
                      value={form.totalBilirubin}
                      onChange={(e) => handleInputChange("totalBilirubin", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="db">Direct Bilirubin (mg/dL)</Label>
                    <Input
                      id="db"
                      type="number"
                      step="0.1"
                      placeholder="0.0-0.3"
                      value={form.directBilirubin}
                      onChange={(e) => handleInputChange("directBilirubin", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Liver Enzymes */}
              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Liver Enzymes</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="alkphos">Alkphos (U/L)</Label>
                    <Input
                      id="alkphos"
                      type="number"
                      placeholder="44-147"
                      value={form.alkphos}
                      onChange={(e) => handleInputChange("alkphos", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sgpt">SGPT/ALT (U/L)</Label>
                    <Input
                      id="sgpt"
                      type="number"
                      placeholder="7-45"
                      value={form.sgpt}
                      onChange={(e) => handleInputChange("sgpt", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="sgot">SGOT/AST (U/L)</Label>
                    <Input
                      id="sgot"
                      type="number"
                      placeholder="8-40"
                      value={form.sgot}
                      onChange={(e) => handleInputChange("sgot", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Protein Tests */}
              <div className="space-y-4">
                <h3 className="font-medium text-foreground">Protein Tests</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="tp">Total Proteins (g/dL)</Label>
                    <Input
                      id="tp"
                      type="number"
                      step="0.1"
                      placeholder="6.0-8.3"
                      value={form.totalProteins}
                      onChange={(e) => handleInputChange("totalProteins", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="albumin">Albumin (g/dL)</Label>
                    <Input
                      id="albumin"
                      type="number"
                      step="0.1"
                      placeholder="3.5-5.0"
                      value={form.albumin}
                      onChange={(e) => handleInputChange("albumin", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="ag">A/G Ratio</Label>
                    <Input
                      id="ag"
                      type="number"
                      step="0.1"
                      placeholder="1.0-2.5"
                      value={form.agRatio}
                      onChange={(e) => handleInputChange("agRatio", e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <Button 
                onClick={handlePredict} 
                disabled={loading || !validateForm()}
                className="w-full gradient-medical text-white hover:shadow-hover transition-medical"
                size="lg"
              >
                {loading ? (
                  <>
                    <Activity className="mr-2 h-5 w-5 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="mr-2 h-5 w-5" />
                    Predict Liver Disease Risk
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Results */}
          <Card className="shadow-card animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Activity className="h-5 w-5 text-accent" />
                Prediction Results
              </CardTitle>
              <CardDescription>
                AI-powered risk assessment based on biomarker analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              {!result ? (
                <div className="text-center py-12">
                  <Brain className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
                  <p className="text-muted-foreground">
                    Enter patient data and click "Predict" to see results
                  </p>
                </div>
              ) : (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold">AI Analysis Result</h3>
                    <Badge variant={result.riskLevel === "High" ? "destructive" : result.riskLevel === "Moderate" ? "secondary" : "default"}>
                      {result.riskLevel} Risk
                    </Badge>
                  </div>
                  
                  <div className="p-4 bg-muted rounded-lg">
                    <p className="font-medium text-lg">{result.prediction}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Confidence Level</label>
                    <div className="flex items-center space-x-2">
                      <Progress value={result.confidence} className="flex-1" />
                      <span className="text-sm font-medium">{result.confidence.toFixed(1)}%</span>
                    </div>
                  </div>
                  
                  {result.biomarkerAnalysis && (
                    <div className="space-y-4">
                      <h4 className="font-medium">Biomarker Analysis</h4>
                      
                      {result.biomarkerAnalysis.abnormalValues.length > 0 && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-orange-600">Abnormal Values</label>
                          <div className="flex flex-wrap gap-2">
                            {result.biomarkerAnalysis.abnormalValues.map((value, index) => (
                              <Badge key={index} variant="outline" className="text-orange-600 border-orange-600">
                                {value}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Key Findings</label>
                        <div className="p-3 bg-muted rounded-lg">
                          <p className="text-sm">{result.biomarkerAnalysis.keyFindings}</p>
                        </div>
                      </div>
                      
                      {result.biomarkerAnalysis.riskFactors.length > 0 && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-red-600">Risk Factors</label>
                          <ul className="text-sm space-y-1">
                            {result.biomarkerAnalysis.riskFactors.map((factor, index) => (
                              <li key={index} className="flex items-center space-x-2">
                                <div className="w-1.5 h-1.5 bg-red-500 rounded-full"></div>
                                <span>{factor}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                  
                  {result.recommendations && (
                    <div className="space-y-4">
                      <h4 className="font-medium">AI Recommendations</h4>
                      
                      {result.recommendations.lifestyle.length > 0 && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-green-600">Lifestyle Recommendations</label>
                          <ul className="text-sm space-y-1">
                            {result.recommendations.lifestyle.map((rec, index) => (
                              <li key={index} className="flex items-center space-x-2">
                                <div className="w-1.5 h-1.5 bg-green-500 rounded-full"></div>
                                <span>{rec}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-blue-600">Follow-up</label>
                        <div className="p-3 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                          <p className="text-sm text-blue-800 dark:text-blue-200">{result.recommendations.followUp}</p>
                        </div>
                      </div>
                      
                      {result.recommendations.monitoring.length > 0 && (
                        <div className="space-y-2">
                          <label className="text-sm font-medium text-purple-600">Monitoring Recommendations</label>
                          <ul className="text-sm space-y-1">
                            {result.recommendations.monitoring.map((mon, index) => (
                              <li key={index} className="flex items-center space-x-2">
                                <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                                <span>{mon}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium">AI Explanation</label>
                    <div className="p-3 bg-muted rounded-lg">
                      <p className="text-sm">{result.explanation}</p>
                    </div>
                  </div>
                  
                  <div className="p-4 border-l-4 border-yellow-500 bg-yellow-50 dark:bg-yellow-950/20">
                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                      <strong>Medical Disclaimer:</strong> This AI analysis is for informational purposes only and should not replace professional medical advice. Always consult with a qualified healthcare provider for proper diagnosis and treatment.
                    </p>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}