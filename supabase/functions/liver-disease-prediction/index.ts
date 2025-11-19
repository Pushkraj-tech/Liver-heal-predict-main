import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface BiomarkerData {
  age: number;
  gender: string;
  totalBilirubin: number;
  directBilirubin: number;
  alkphos: number;
  sgpt: number;
  sgot: number;
  totalProteins: number;
  albumin: number;
  agRatio: number;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Authentication check - verify JWT is present
    const authHeader = req.headers.get('authorization');
    if (!authHeader) {
      console.error('Missing authorization header');
      return new Response(
        JSON.stringify({ error: 'Authentication required' }), 
        { 
          status: 401, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      );
    }

    const biomarkerData: BiomarkerData = await req.json();
    console.log('Received biomarker data for authenticated user');

    const medicalPrompt = `You are an AI medical assistant specializing in liver function analysis. Analyze the following patient biomarkers and provide a comprehensive assessment:

Patient Data:
- Age: ${biomarkerData.age} years
- Gender: ${biomarkerData.gender}
- Total Bilirubin: ${biomarkerData.totalBilirubin} mg/dL (Normal: 0.3-1.2)
- Direct Bilirubin: ${biomarkerData.directBilirubin} mg/dL (Normal: 0.1-0.3)
- Alkaline Phosphatase: ${biomarkerData.alkphos} U/L (Normal: 44-147)
- SGPT/ALT: ${biomarkerData.sgpt} U/L (Normal: 7-45)
- SGOT/AST: ${biomarkerData.sgot} U/L (Normal: 8-40)
- Total Proteins: ${biomarkerData.totalProteins} g/dL (Normal: 6.0-8.3)
- Albumin: ${biomarkerData.albumin} g/dL (Normal: 3.5-5.0)
- A/G Ratio: ${biomarkerData.agRatio} (Normal: 1.1-2.5)

Provide your analysis in this exact JSON format:
{
  "prediction": "Low Risk" | "Moderate Risk" | "High Risk",
  "confidence": 85.5,
  "riskLevel": "Low" | "Moderate" | "High",
  "explanation": "Detailed medical explanation of findings and recommendations",
  "biomarkerAnalysis": {
    "abnormalValues": ["list of concerning biomarkers"],
    "keyFindings": "Brief summary of most significant findings",
    "riskFactors": ["specific risk factors identified"]
  },
  "recommendations": {
    "lifestyle": ["lifestyle recommendations"],
    "followUp": "Follow-up recommendations",
    "monitoring": ["what to monitor"]
  }
}

Focus on:
1. Clinical significance of each abnormal value
2. Pattern recognition between related biomarkers
3. Age and gender-specific considerations
4. Actionable recommendations
5. Clear risk assessment with confidence level`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-5-nano-2025-08-07',
        messages: [
          { 
            role: 'system', 
            content: 'You are a specialized medical AI assistant for liver function analysis. Always respond with valid JSON only.' 
          },
          { role: 'user', content: medicalPrompt }
        ],
        max_completion_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('OpenAI API error:', errorData);
      throw new Error(`OpenAI API error: ${errorData.error?.message || 'Unknown error'}`);
    }

    const data = await response.json();
    console.log('OpenAI response:', data);
    
    const aiResponse = data.choices[0].message.content;
    console.log('AI analysis:', aiResponse);

    // Parse the JSON response from AI
    let analysisResult;
    try {
      analysisResult = JSON.parse(aiResponse);
    } catch (parseError) {
      console.error('Failed to parse AI response as JSON:', parseError);
      throw new Error('Invalid AI response format');
    }

    return new Response(JSON.stringify(analysisResult), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Error in liver-disease-prediction function:', error);
    
    // Return a fallback response in case of errors
    const fallbackResponse = {
      prediction: "Analysis Unavailable",
      confidence: 0,
      riskLevel: "Unknown",
      explanation: `Unable to complete AI analysis: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again or consult with a healthcare professional.`,
      biomarkerAnalysis: {
        abnormalValues: [],
        keyFindings: "Analysis temporarily unavailable",
        riskFactors: []
      },
      recommendations: {
        lifestyle: ["Maintain a healthy diet and regular exercise"],
        followUp: "Consult with a healthcare professional for proper evaluation",
        monitoring: ["Regular health checkups recommended"]
      }
    };

    return new Response(JSON.stringify(fallbackResponse), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});