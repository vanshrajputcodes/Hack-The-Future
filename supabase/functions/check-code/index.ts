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
    const { code, testCases, problemTitle } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are a code execution engine. Your job is to analyze JavaScript code and determine if it would produce the correct output for given test cases.

Rules:
1. Analyze the code logic carefully
2. Trace through each test case
3. Determine if the code produces the expected output
4. Identify any syntax errors or runtime errors
5. Be precise and accurate

Respond ONLY with valid JSON, no markdown.`;

    const userPrompt = `Analyze this JavaScript code for the problem "${problemTitle}":

\`\`\`javascript
${code}
\`\`\`

Test cases to verify:
${JSON.stringify(testCases, null, 2)}

For each test case, determine:
1. Would the code produce the expected output?
2. If not, what would be the actual output or error?

Respond with this exact JSON format:
{
  "results": [
    {
      "input": "<the input>",
      "expected": "<expected output>",
      "actual": "<what the code would actually produce>",
      "passed": true/false,
      "error": null or "error message if any"
    }
  ],
  "allPassed": true/false,
  "syntaxError": null or "syntax error description",
  "summary": "Brief summary of the code's correctness"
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
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("Failed to check code");
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;
    
    let result;
    try {
      const cleanContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      result = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error("Failed to parse AI response:", content);
      throw new Error("Failed to parse code check results");
    }

    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Check code error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to check code";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
