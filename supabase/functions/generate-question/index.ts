import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { difficulty, category, topic } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const categories = [
      "arrays", "strings", "math", "logic", "recursion", 
      "dynamic-programming", "sorting", "searching", "trees", "graphs",
      "linked-lists", "stack-queue", "hash-table", "two-pointers", "sliding-window"
    ];
    
    const selectedCategory = category || categories[Math.floor(Math.random() * categories.length)];
    const selectedDifficulty = difficulty || ["easy", "medium", "hard"][Math.floor(Math.random() * 3)];

    const systemPrompt = `You are an expert coding interview question generator. Generate unique, creative coding problems that test problem-solving skills. Your questions should be:
- Clear and well-defined
- Have multiple test cases
- Include starter code in JavaScript
- Have a working solution
- Be appropriate for the difficulty level

Difficulty guidelines:
- Easy: Basic array/string manipulation, simple loops, basic math
- Medium: Two pointers, sliding window, basic recursion, simple DP
- Hard: Complex algorithms, advanced data structures, optimization problems

ALWAYS respond with valid JSON only, no markdown.`;

    const userPrompt = `Generate a ${selectedDifficulty} level coding problem about ${topic || selectedCategory}.

Return ONLY valid JSON in this exact format:
{
  "title": "Problem Title",
  "description": "Clear problem description explaining what needs to be done",
  "difficulty": "${selectedDifficulty}",
  "category": "${selectedCategory}",
  "examples": "Example 1:\\nInput: [1, 2, 3]\\nOutput: 6\\nExplanation: Sum of all elements\\n\\nExample 2:\\nInput: [5, 5]\\nOutput: 10",
  "constraints_text": "1 <= arr.length <= 1000\\n-1000 <= arr[i] <= 1000",
  "starter_code": "function solution(arr) {\\n  // Your code here\\n}",
  "solution": "function solution(arr) {\\n  return arr.reduce((sum, num) => sum + num, 0);\\n}",
  "hints": ["Think about iterating through the array", "Consider using reduce"],
  "test_cases": [
    {"input": [[1, 2, 3]], "expected": 6},
    {"input": [[5, 5]], "expected": 10},
    {"input": [[-1, 1]], "expected": 0}
  ]
}`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.8,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable. Please try again." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("Failed to generate question");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    // Parse the JSON response
    let question;
    try {
      // Remove potential markdown code blocks
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      question = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse generated question");
    }

    return new Response(JSON.stringify(question), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Generate question error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to generate question";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
