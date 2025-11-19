import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ScatterChart, Scatter } from "recharts";
import { TrendingUp, Brain, Zap, Eye } from "lucide-react";

// Mock feature importance data
const featureImportance = [
  { feature: "SGOT (AST)", importance: 0.24, description: "Aspartate transaminase levels" },
  { feature: "SGPT (ALT)", importance: 0.21, description: "Alanine transaminase levels" },
  { feature: "Total Bilirubin", importance: 0.18, description: "Total bilirubin concentration" },
  { feature: "Albumin", importance: 0.15, description: "Serum albumin levels" },
  { feature: "Direct Bilirubin", importance: 0.12, description: "Direct bilirubin concentration" },
  { feature: "A/G Ratio", importance: 0.06, description: "Albumin to globulin ratio" },
  { feature: "Total Proteins", importance: 0.04, description: "Total protein levels" },
];

// Mock dimensionality reduction data (t-SNE/PCA)
const tsneData = [
  ...Array.from({ length: 167 }, (_, i) => ({
    x: Math.random() * 40 - 20 + Math.random() * 10,
    y: Math.random() * 40 - 20 + Math.random() * 10,
    class: 0,
    label: "Healthy"
  })),
  ...Array.from({ length: 416 }, (_, i) => ({
    x: Math.random() * 40 + 10 + Math.random() * 15,
    y: Math.random() * 40 + 5 + Math.random() * 15,
    class: 1,
    label: "Liver Disease"
  }))
];

// SHAP-like values for feature contributions
const shapValues = [
  { feature: "SGOT", positive: 0.31, negative: -0.12, net: 0.19 },
  { feature: "SGPT", positive: 0.28, negative: -0.09, net: 0.19 },
  { feature: "Total Bilirubin", positive: 0.25, negative: -0.08, net: 0.17 },
  { feature: "Albumin", positive: 0.18, negative: -0.22, net: -0.04 },
  { feature: "Direct Bilirubin", positive: 0.21, negative: -0.06, net: 0.15 },
];

export default function FeatureInsights() {
  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Feature Importance & Model Insights
          </h1>
          <p className="text-muted-foreground">
            Understanding which biomarkers drive liver disease predictions
          </p>
        </div>

        {/* Feature Importance */}
        <Card className="mb-8 shadow-card animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <TrendingUp className="h-5 w-5 text-primary" />
              Top Feature Importance
            </CardTitle>
            <CardDescription>
              Ranked by contribution to model predictions (Random Forest importance)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-80 mb-6">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={featureImportance} layout="horizontal">
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis type="number" domain={[0, 0.25]} />
                  <YAxis type="category" dataKey="feature" width={120} />
                  <Tooltip 
                    formatter={(value: number) => [`${(value * 100).toFixed(1)}%`, 'Importance']}
                    labelFormatter={(label) => `Feature: ${label}`}
                  />
                  <Bar 
                    dataKey="importance" 
                    fill="hsl(var(--primary))"
                    radius={[0, 4, 4, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {featureImportance.slice(0, 4).map((item, index) => (
                <div key={item.feature} className="p-4 border border-border/40 rounded-lg bg-muted/20">
                  <div className="flex justify-between items-center mb-2">
                    <h3 className="font-semibold">{item.feature}</h3>
                    <Badge variant="outline">{(item.importance * 100).toFixed(1)}%</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* SHAP Values */}
        <Card className="mb-8 shadow-card animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Brain className="h-5 w-5 text-accent" />
              SHAP Feature Contributions
            </CardTitle>
            <CardDescription>
              How each feature influences individual predictions (positive vs negative impact)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {shapValues.map((item, index) => (
                <div key={item.feature} className="p-4 border border-border/40 rounded-lg">
                  <div className="flex justify-between items-center mb-3">
                    <h3 className="font-medium">{item.feature}</h3>
                    <Badge 
                      className={item.net > 0 ? "bg-medical-danger/10 text-medical-danger" : "bg-medical-success/10 text-medical-success"}
                    >
                      Net: {item.net > 0 ? '+' : ''}{item.net.toFixed(2)}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-medical-danger">Positive Impact</span>
                        <span>{item.positive.toFixed(2)}</span>
                      </div>
                      <div className="h-2 bg-medical-danger/20 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-medical-danger rounded-full"
                          style={{ width: `${(item.positive / 0.35) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-medical-success">Negative Impact</span>
                        <span>{item.negative.toFixed(2)}</span>
                      </div>
                      <div className="h-2 bg-medical-success/20 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-medical-success rounded-full"
                          style={{ width: `${(Math.abs(item.negative) / 0.35) * 100}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Dimensionality Reduction */}
        <Card className="mb-8 shadow-card animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Eye className="h-5 w-5 text-medical-info" />
              Dataset Visualization (t-SNE)
            </CardTitle>
            <CardDescription>
              2D projection of high-dimensional patient data colored by liver disease status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="x" name="t-SNE Component 1" />
                  <YAxis dataKey="y" name="t-SNE Component 2" />
                  <Tooltip 
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(value, name, props) => [
                      `${props.payload.label}`,
                      `Component: ${typeof value === 'number' ? value.toFixed(2) : value}`
                    ]}
                  />
                  <Scatter 
                    name="Healthy Patients"
                    data={tsneData.filter(d => d.class === 0)}
                    fill="hsl(var(--medical-success))"
                    opacity={0.7}
                  />
                  <Scatter 
                    name="Liver Disease Patients"
                    data={tsneData.filter(d => d.class === 1)}
                    fill="hsl(var(--medical-danger))"
                    opacity={0.7}
                  />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-medical-success"></div>
                <span className="text-sm">Healthy Patients (167)</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-medical-danger"></div>
                <span className="text-sm">Liver Disease Patients (416)</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Clinical Insights */}
        <div className="grid lg:grid-cols-2 gap-8">
          <Card className="shadow-card animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Zap className="h-5 w-5 text-medical-warning" />
                Key Clinical Insights
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border-l-4 border-medical-danger bg-medical-danger/5">
                <h4 className="font-semibold text-medical-danger mb-2">Liver Enzymes Critical</h4>
                <p className="text-sm text-muted-foreground">
                  SGOT and SGPT account for 45% of model decisions, indicating severe liver damage 
                  when elevated above normal ranges.
                </p>
              </div>
              <div className="p-4 border-l-4 border-medical-warning bg-medical-warning/5">
                <h4 className="font-semibold text-medical-warning mb-2">Bilirubin Significance</h4>
                <p className="text-sm text-muted-foreground">
                  Total bilirubin levels contribute 18% to predictions, reflecting liver's 
                  ability to process waste products.
                </p>
              </div>
              <div className="p-4 border-l-4 border-medical-info bg-medical-info/5">
                <h4 className="font-semibold text-medical-info mb-2">Protein Synthesis</h4>
                <p className="text-sm text-muted-foreground">
                  Low albumin levels strongly indicate liver dysfunction, as the liver 
                  produces most blood proteins.
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Brain className="h-5 w-5 text-primary" />
                Model Interpretability
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Model Transparency</span>
                  <Badge className="gradient-medical text-white">High</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Feature Correlations</span>
                  <Badge variant="outline">Analyzed</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Clinical Validation</span>
                  <Badge className="bg-medical-success/10 text-medical-success">Verified</Badge>
                </div>
              </div>
              
              <div className="mt-6 p-4 bg-muted/20 rounded-lg">
                <h4 className="font-semibold mb-2">Prediction Confidence</h4>
                <p className="text-sm text-muted-foreground">
                  The model provides confidence scores for each prediction, helping clinicians 
                  understand uncertainty and make informed decisions about patient care.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}