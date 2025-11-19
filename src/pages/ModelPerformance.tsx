import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from "recharts";
import { Target, TrendingUp, Award, AlertCircle } from "lucide-react";

// Mock model performance data
const rocData = [
  { fpr: 0, tpr: 0 },
  { fpr: 0.1, tpr: 0.45 },
  { fpr: 0.2, tpr: 0.68 },
  { fpr: 0.3, tpr: 0.78 },
  { fpr: 0.4, tpr: 0.85 },
  { fpr: 0.5, tpr: 0.91 },
  { fpr: 0.6, tpr: 0.94 },
  { fpr: 0.7, tpr: 0.96 },
  { fpr: 0.8, tpr: 0.98 },
  { fpr: 0.9, tpr: 0.99 },
  { fpr: 1, tpr: 1 },
];

const confusionMatrix = [
  { label: "True Negative", value: 142, color: "#059669" },
  { label: "False Positive", value: 15, color: "#f59e0b" },
  { label: "False Negative", value: 21, color: "#ef4444" },
  { label: "True Positive", value: 405, color: "#0891b2" },
];

const classificationMetrics = [
  { metric: "Precision", healthy: 90.4, diseased: 96.4, overall: 94.2 },
  { metric: "Recall", healthy: 86.8, diseased: 95.1, overall: 92.4 },
  { metric: "F1-Score", healthy: 88.5, diseased: 95.7, overall: 93.1 },
  { metric: "Support", healthy: 167, diseased: 416, overall: 583 },
];

export default function ModelPerformance() {
  return (
    <div className="min-h-screen bg-gradient-subtle p-6">
      <div className="container mx-auto">
        {/* Header */}
        <div className="mb-8 animate-fade-in">
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Model Performance Analysis
          </h1>
          <p className="text-muted-foreground">
            Comprehensive evaluation metrics for liver disease prediction model
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-card hover:shadow-hover transition-medical animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Accuracy</CardTitle>
              <Award className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">94.2%</div>
              <p className="text-xs text-muted-foreground">
                Overall prediction accuracy
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-medical animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">AUC Score</CardTitle>
              <TrendingUp className="h-4 w-4 text-accent" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-accent">0.962</div>
              <p className="text-xs text-muted-foreground">
                Area under ROC curve
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-medical animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Sensitivity</CardTitle>
              <Target className="h-4 w-4 text-medical-success" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-medical-success">95.1%</div>
              <p className="text-xs text-muted-foreground">
                True positive rate
              </p>
            </CardContent>
          </Card>

          <Card className="shadow-card hover:shadow-hover transition-medical animate-fade-in">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Specificity</CardTitle>
              <AlertCircle className="h-4 w-4 text-medical-info" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-medical-info">86.8%</div>
              <p className="text-xs text-muted-foreground">
                True negative rate
              </p>
            </CardContent>
          </Card>
        </div>

        {/* ROC Curve and Confusion Matrix */}
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-card animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-accent" />
                ROC Curve
              </CardTitle>
              <CardDescription>
                Receiver Operating Characteristic curve showing model performance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={rocData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="fpr" 
                      name="False Positive Rate"
                      domain={[0, 1]}
                    />
                    <YAxis 
                      dataKey="tpr" 
                      name="True Positive Rate"
                      domain={[0, 1]}
                    />
                    <Tooltip 
                      formatter={(value, name) => [
                        `${(value as number).toFixed(3)}`,
                        name === 'tpr' ? 'True Positive Rate' : 'False Positive Rate'
                      ]}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="tpr" 
                      stroke="hsl(var(--primary))" 
                      strokeWidth={3}
                      dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                    />
                    {/* Diagonal reference line */}
                    <Line 
                      type="monotone" 
                      dataKey="fpr" 
                      stroke="hsl(var(--muted-foreground))" 
                      strokeWidth={1}
                      strokeDasharray="5 5"
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex justify-center mt-4">
                <Badge variant="secondary" className="text-sm">
                  AUC = 0.962 (Excellent Performance)
                </Badge>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-card animate-slide-up">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Target className="h-5 w-5 text-primary" />
                Confusion Matrix
              </CardTitle>
              <CardDescription>
                Classification results breakdown
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-sm text-muted-foreground mb-2">Predicted</div>
                  <div className="text-xs text-muted-foreground">Healthy | Disease</div>
                </div>
                <div></div>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-center">
                <div className="text-sm font-medium text-muted-foreground">Actual</div>
                <div className="text-sm font-medium">Healthy</div>
                <div className="text-sm font-medium">Disease</div>
                
                <div className="text-sm font-medium">Healthy</div>
                <div className="p-4 bg-medical-success/10 rounded-lg border border-medical-success/20">
                  <div className="text-2xl font-bold text-medical-success">142</div>
                  <div className="text-xs text-muted-foreground">True Negative</div>
                </div>
                <div className="p-4 bg-medical-warning/10 rounded-lg border border-medical-warning/20">
                  <div className="text-2xl font-bold text-medical-warning">15</div>
                  <div className="text-xs text-muted-foreground">False Positive</div>
                </div>
                
                <div className="text-sm font-medium">Disease</div>
                <div className="p-4 bg-medical-danger/10 rounded-lg border border-medical-danger/20">
                  <div className="text-2xl font-bold text-medical-danger">21</div>
                  <div className="text-xs text-muted-foreground">False Negative</div>
                </div>
                <div className="p-4 bg-primary/10 rounded-lg border border-primary/20">
                  <div className="text-2xl font-bold text-primary">405</div>
                  <div className="text-xs text-muted-foreground">True Positive</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Classification Report */}
        <Card className="shadow-card animate-slide-up">
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Award className="h-5 w-5 text-accent" />
              Classification Report
            </CardTitle>
            <CardDescription>
              Detailed performance metrics for each class
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border/40">
                    <th className="text-left p-4 font-medium">Metric</th>
                    <th className="text-center p-4 font-medium">Healthy</th>
                    <th className="text-center p-4 font-medium">Liver Disease</th>
                    <th className="text-center p-4 font-medium">Overall</th>
                  </tr>
                </thead>
                <tbody>
                  {classificationMetrics.map((row, index) => (
                    <tr key={row.metric} className="border-b border-border/20 hover:bg-muted/20 transition-colors">
                      <td className="p-4 font-medium">{row.metric}</td>
                      <td className="text-center p-4">
                        {row.metric === 'Support' ? (
                          <Badge variant="outline">{row.healthy}</Badge>
                        ) : (
                          <div className="space-y-1">
                            <div className="font-semibold">{row.healthy}%</div>
                            <Progress value={row.healthy} className="h-2" />
                          </div>
                        )}
                      </td>
                      <td className="text-center p-4">
                        {row.metric === 'Support' ? (
                          <Badge variant="outline">{row.diseased}</Badge>
                        ) : (
                          <div className="space-y-1">
                            <div className="font-semibold">{row.diseased}%</div>
                            <Progress value={row.diseased} className="h-2" />
                          </div>
                        )}
                      </td>
                      <td className="text-center p-4">
                        {row.metric === 'Support' ? (
                          <Badge className="gradient-medical text-white">{row.overall}</Badge>
                        ) : (
                          <div className="space-y-1">
                            <div className="font-bold text-primary">{row.overall}%</div>
                            <Progress value={row.overall} className="h-2" />
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Model Insights */}
        <Card className="mt-8 shadow-card animate-fade-in">
          <CardHeader>
            <CardTitle>Model Performance Insights</CardTitle>
            <CardDescription>
              Key takeaways from the evaluation metrics
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="p-4 border border-border/40 rounded-lg bg-medical-success/5">
                <h3 className="font-semibold text-medical-success mb-2">High Sensitivity</h3>
                <p className="text-sm text-muted-foreground">
                  Model correctly identifies 95.1% of liver disease cases, minimizing false negatives.
                </p>
              </div>
              <div className="p-4 border border-border/40 rounded-lg bg-primary/5">
                <h3 className="font-semibold text-primary mb-2">Excellent AUC</h3>
                <p className="text-sm text-muted-foreground">
                  AUC of 0.962 indicates excellent discriminative ability between classes.
                </p>
              </div>
              <div className="p-4 border border-border/40 rounded-lg bg-medical-warning/5">
                <h3 className="font-semibold text-medical-warning mb-2">Good Specificity</h3>
                <p className="text-sm text-muted-foreground">
                  86.8% specificity shows good ability to correctly identify healthy patients.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}