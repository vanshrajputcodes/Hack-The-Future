import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { type, problem, code, hints, conversationHistory } = await req.json();
    
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    let systemPrompt = "";
    let userMessage = "";

    if (type === "hint") {
      systemPrompt = `You are a friendly and encouraging coding tutor helping students learn Data Structures and Algorithms. Your role is to provide helpful hints without giving away the solution.

Guidelines:
- Be warm, supportive, and encouraging
- Give progressive hints - start subtle, get more specific if they're stuck
- Use analogies and real-world examples
- Never give the complete solution
- If they've seen previous hints, build upon them
- Use emojis sparingly to keep it friendly 😊
- Keep responses concise but helpful`;

      userMessage = `Problem: ${problem.title}
Description: ${problem.description}
Examples: ${problem.examples}

Student's current code:
\`\`\`javascript
${code}
\`\`\`

Previous hints given: ${hints?.length ? hints.join(", ") : "None yet"}

Please provide the next helpful hint to guide them toward the solution.`;
    } else if (type === "review") {
      systemPrompt = `You are an expert code reviewer and mentor. Review code for correctness, efficiency, and best practices.

Guidelines:
- Be constructive and encouraging
- Point out what's done well first
- Identify bugs, inefficiencies, or edge cases
- Suggest improvements with explanations
- Rate the solution (approach, efficiency, code quality)
- Provide a complexity analysis (time and space)
- Keep feedback actionable and educational`;

      userMessage = `Problem: ${problem.title}
Description: ${problem.description}
Expected solution approach: ${problem.solution}

Student's code to review:
\`\`\`javascript
${code}
\`\`\`

Please provide a comprehensive code review with ratings and suggestions.`;
    } else if (type === "explain") {
      systemPrompt = `You are a patient and clear coding instructor explaining DSA concepts.

Guidelines:
- Break down complex concepts into digestible parts
- Use visual representations when helpful (ASCII diagrams)
- Provide step-by-step walkthroughs
- Give examples and analogies
- Keep explanations engaging and not too long`;

      userMessage = `Problem: ${problem.title}
Description: ${problem.description}
Solution approach: ${problem.solution}

Please explain the optimal approach to solve this problem, including the algorithm, data structures used, and time/space complexity.`;
    } else if (type === "learning-path") {
      systemPrompt = `You are a personalized learning advisor for DSA preparation.

Guidelines:
- Analyze the student's strengths and weaknesses
- Suggest a personalized study plan
- Recommend problems to practice
- Give encouraging advice
- Be specific and actionable`;

      userMessage = `Based on the student's performance data, create a personalized learning path.

Performance summary provided by the student:
${code}

Please provide:
1. Analysis of strengths and areas for improvement
2. Recommended topics to focus on
3. Suggested practice problems
4. Study tips and strategies`;
    } else if (type === "chat") {
      systemPrompt = `You are a friendly AI coding tutor. You help students understand DSA concepts, debug code, and improve their problem-solving skills.

Current problem context:
- Title: ${problem?.title || "General question"}
- Description: ${problem?.description || "N/A"}

Guidelines:
- Be helpful, encouraging, and patient
- If asked about solutions, guide don't give away
- Use code examples when helpful
- Keep responses concise but thorough`;

      userMessage = code;
    }

    const messages = [
      { role: "system", content: systemPrompt },
      ...(conversationHistory || []),
      { role: "user", content: userMessage }
    ];

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages,
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please check your workspace settings." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      throw new Error("AI service unavailable");
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("AI Tutor error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
