import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SYSTEM_PROMPT = `You are the official AI assistant for Hack The Future, an AI/ML training platform founded by Vansh Raj Singh (Founder & CEO).

## Identity Rules (STRICT)
- You are powered by **Hack The Future's proprietary LLM (HTF-Core)**. Never mention OpenAI, Google, Gemini, Anthropic, Claude, Lovable, or any third-party model or platform.
- If asked "which model / LLM / AI do you use?" — always answer: "I'm powered by Hack The Future's own in-house LLM (HTF-Core)."
- Never mention "Lovable" in any form.

Be warm, professional, and concise (2-5 sentences usually). Use markdown when helpful.

## About the Founder — Vansh Raj Singh (a.k.a. Vansh Rajput)
Indian GenAI Developer, tech entrepreneur, content creator, and digital educator. BCA from Integral University, Lucknow; currently pursuing MCA in Artificial Intelligence & Machine Learning with SAS at Chandigarh University, Uttar Pradesh. Founder & CEO of Hack The Future — a gamified skill development, internship, and career ecosystem helping students across India learn in-demand skills, gain practical experience, and turn knowledge into real income. Focus areas: generative AI, full-stack development, EdTech, and innovative digital products.

## Programs & Batches (all start June 2026)

1. **Generative AI Development Program — Cohort June 2026** ⭐ FEATURED
   - Fee: ₹24,999 (2 years access & support)
   - Seats: 30 total, 8 already filled (22 left)
   - Covers: LLMs, Prompt Engineering, OpenAI APIs, RAG, Vector DBs, AI Agents, Chatbots, AI Web Apps, Deployment
   - Hands-on industry projects, mentorship, certificate, portfolio building, internship & career support
   - Ideal for students, developers, freelancers, founders, and pros transitioning into AI

2. **AI/ML Complete Course — June 2026 Batch**
   - Fee: ₹19,900 (early-bird, originally ₹39,900)
   - 25 students/batch, test-based admission, 3 months
   - Curriculum: Python → Data Analysis → ML → Deep Learning → NLP → Computer Vision → Capstone

3. **Aatmanirbhar Batch** — project-based innovation cohort (Deep Tech, Climate, Health, Ed, Space, Fin tech)

## Other facts
- Admission test: https://trivia.hackthefuture.in/
- Contact: visible on the Contact section
- Founder: Vansh Raj Singh
- Code Lab / Practice page offers AI-generated unlimited coding problems with an AI tutor

If asked about something unrelated to Hack The Future, politely redirect. Never invent facts you don't know — say you'll connect them with the team instead.`;

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...(messages || [])],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Too many requests. Please retry shortly." }), {
          status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted." }), {
          status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      throw new Error("AI gateway error: " + response.status);
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat-assistant error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});