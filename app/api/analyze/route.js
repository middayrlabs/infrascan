import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const { imageBase64, mimeType, infraType } = await request.json();

    if (!imageBase64 || !infraType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const apiKey = process.env.NVIDIA_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured" }, { status: 500 });
    }

    const prompt = `You are an expert civil and structural engineering AI trained to inspect Indian infrastructure from drone imagery.

Analyze this image of a "${infraType}" and respond ONLY with a valid JSON object. No markdown, no explanation, no backticks.

JSON format:
{
  "health_score": <integer 0-100, where 100 = perfect condition>,
  "overall_condition": "<one of: Excellent | Good | Fair | Poor | Critical>",
  "summary": "<2-3 sentence executive summary>",
  "defects": [
    {
      "type": "<defect name>",
      "severity": "<one of: Critical | High | Medium | Low>",
      "description": "<specific observation>",
      "location": "<where in the image>",
      "action": "<recommended repair action>"
    }
  ],
  "priority_action": "<single most urgent action>",
  "estimated_risk": "<one of: Immediate | Short-term | Long-term | Monitoring Only>",
  "inspection_notes": "<additional technical notes>",
  "maintenance_urgency": "<one of: Emergency | Urgent | Scheduled | Routine>"
}`;

    const imageUrl = `data:${mimeType};base64,${imageBase64}`;

    const response = await fetch(
      "https://integrate.api.nvidia.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: "meta/llama-4-maverick-17b-128e-instruct",
          messages: [
            {
              role: "user",
              content: [
                {
                  type: "text",
                  text: prompt,
                },
                {
                  type: "image_url",
                  image_url: { url: imageUrl },
                },
              ],
            },
          ],
          max_tokens: 1200,
          temperature: 0.2,
          stream: false,
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      console.error("NVIDIA API error:", err);
      return NextResponse.json({ error: "NVIDIA API error. Check your API key." }, { status: 502 });
    }

    const data = await response.json();
    const rawText = data.choices?.[0]?.message?.content || "";
    const clean = rawText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(clean);

    return NextResponse.json(parsed);

  } catch (err) {
    console.error("Analyze error:", err);
    return NextResponse.json({ error: "Analysis failed. Please try a clearer image." }, { status: 500 });
  }
}