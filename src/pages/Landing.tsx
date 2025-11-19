import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, BarChart3, Brain, Shield, Stethoscope, Users } from "lucide-react";
import medicalHero from "@/assets/medical-hero.jpg";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Activity className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">LiverAI</span>
          </div>
          <Link to="/auth">
            <Button>Get Started</Button>
          </Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <Badge variant="secondary" className="mb-4">
                  AI-Powered Medical Analytics
                </Badge>
                <h1 className="text-5xl font-bold leading-tight">
                  Advanced Liver Disease
                  <span className="text-primary"> Prediction System</span>
                </h1>
                <p className="text-xl text-muted-foreground leading-relaxed">
                  Harness the power of artificial intelligence to predict liver disease risk with 
                  unprecedented accuracy. Our platform combines cutting-edge ML algorithms with 
                  comprehensive medical data analysis.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Link to="/auth?role=doctor">
                  <Button size="lg" className="w-full sm:w-auto">
                    <Stethoscope className="mr-2 h-5 w-5" />
                    For Medical Professionals
                  </Button>
                </Link>
                <Link to="/auth?role=patient">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    <Users className="mr-2 h-5 w-5" />
                    For Patients
                  </Button>
                </Link>
              </div>
            </div>
            
            <div className="relative">
              <img 
                src={medicalHero} 
                alt="Medical AI Analysis" 
                className="rounded-2xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 rounded-xl shadow-lg">
                <div className="text-2xl font-bold">98.5%</div>
                <div className="text-sm opacity-90">Prediction Accuracy</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Statistics */}
      <section className="py-16 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">583</div>
              <div className="text-muted-foreground">Patient Records</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">416</div>
              <div className="text-muted-foreground">Cases Analyzed</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">98.5%</div>
              <div className="text-muted-foreground">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-primary">24/7</div>
              <div className="text-muted-foreground">AI Monitoring</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">Why Choose LiverAI?</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Our platform combines advanced AI with medical expertise to deliver 
              accurate predictions and actionable insights.
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <Brain className="h-12 w-12 text-primary mb-4" />
                <CardTitle>AI-Powered Analysis</CardTitle>
                <CardDescription>
                  Advanced machine learning algorithms analyze biomarker patterns 
                  to provide accurate disease predictions.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <BarChart3 className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Comprehensive Analytics</CardTitle>
                <CardDescription>
                  Detailed insights into patient data, trends, and model performance 
                  to support clinical decision-making.
                </CardDescription>
              </CardHeader>
            </Card>
            
            <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardHeader>
                <Shield className="h-12 w-12 text-primary mb-4" />
                <CardTitle>Secure & Compliant</CardTitle>
                <CardDescription>
                  HIPAA-compliant platform with enterprise-grade security 
                  to protect sensitive medical information.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-muted/50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-xl text-muted-foreground">
              Simple steps to get accurate liver disease predictions
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <h3 className="text-2xl font-bold">For Medical Professionals</h3>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</div>
                  <div>
                    <h4 className="font-semibold">Register & Verify</h4>
                    <p className="text-muted-foreground">Create your account with medical license verification</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</div>
                  <div>
                    <h4 className="font-semibold">Input Patient Data</h4>
                    <p className="text-muted-foreground">Enter biomarker values and patient information</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</div>
                  <div>
                    <h4 className="font-semibold">Get AI Analysis</h4>
                    <p className="text-muted-foreground">Receive detailed predictions and recommendations</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="space-y-8">
              <h3 className="text-2xl font-bold">For Patients</h3>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">1</div>
                  <div>
                    <h4 className="font-semibold">Create Account</h4>
                    <p className="text-muted-foreground">Sign up with your personal information</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">2</div>
                  <div>
                    <h4 className="font-semibold">Enter Lab Results</h4>
                    <p className="text-muted-foreground">Input your recent blood test results</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center text-sm font-bold">3</div>
                  <div>
                    <h4 className="font-semibold">Get Health Insights</h4>
                    <p className="text-muted-foreground">Understand your risk factors and recommendations</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20">
        <div className="container mx-auto px-4 text-center">
          <Card className="max-w-4xl mx-auto border-0 bg-gradient-to-r from-primary/10 to-secondary/10">
            <CardContent className="p-12">
              <h2 className="text-4xl font-bold mb-4">Ready to Get Started?</h2>
              <p className="text-xl text-muted-foreground mb-8">
                Join thousands of medical professionals and patients using LiverAI 
                for accurate liver disease predictions.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/auth?role=doctor">
                  <Button size="lg" className="w-full sm:w-auto">
                    Start as Doctor
                  </Button>
                </Link>
                <Link to="/auth?role=patient">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto">
                    Start as Patient
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t bg-background py-12">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Activity className="h-6 w-6 text-primary" />
                <span className="text-xl font-bold">LiverAI</span>
              </div>
              <p className="text-muted-foreground">
                Advanced AI-powered liver disease prediction system for medical professionals and patients.
              </p>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold">Product</h4>
              <div className="space-y-2 text-muted-foreground">
                <div>Prediction System</div>
                <div>Analytics Dashboard</div>
                <div>Model Performance</div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold">Support</h4>
              <div className="space-y-2 text-muted-foreground">
                <div>Documentation</div>
                <div>API Reference</div>
                <div>Contact Support</div>
              </div>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold">Legal</h4>
              <div className="space-y-2 text-muted-foreground">
                <div>Privacy Policy</div>
                <div>Terms of Service</div>
                <div>HIPAA Compliance</div>
              </div>
            </div>
          </div>
          
          <div className="border-t mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 LiverAI. All rights reserved. This platform is for educational and research purposes.</p>
            <p className="text-sm mt-2">
              <strong>Medical Disclaimer:</strong> This AI system is not a substitute for professional medical advice, diagnosis, or treatment. 
              Always consult with qualified healthcare providers for medical decisions.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}