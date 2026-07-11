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
    const { error, code, problemTitle, problemDescription } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are a friendly and patient coding tutor who explains programming errors to beginners. Your explanations should:

1. Be simple and easy to understand - explain like teaching a 10-year-old
2. Use real-life analogies and examples that anyone can relate to
3. Be encouraging and supportive, never make the student feel bad
4. Point out exactly where the error is and why it happens
5. Provide a clear step-by-step fix
6. Keep the professional tone but be warm and approachable

Use emojis sparingly to make it engaging but not overwhelming.
Format your response with clear sections using markdown.`;

    const userPrompt = `A student is working on this coding problem:
**Problem:** ${problemTitle}
${problemDescription ? `**Description:** ${problemDescription}` : ''}

Their code:
\`\`\`javascript
${code}
\`\`\`

They got this error:
\`\`\`
${error}
\`\`\`

Please explain:
1. What went wrong (in simple terms with a real-life analogy)
2. Why this error happens
3. How to fix it step by step
4. A corrected version of the problematic part`;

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
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again later." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("Failed to explain error");
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });

  } catch (error) {
    console.error("Explain error:", error);
    const errorMessage = error instanceof Error ? error.message : "Failed to explain error";
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
