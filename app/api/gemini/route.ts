import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Initialize Gemini SDK with named parameters and custom telemetry header as per guidelines
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

export async function POST(req: NextRequest) {
  try {
    const { action, payload } = await req.json();

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        { error: "Gemini API key is missing. Please configure it in Settings > Secrets." },
        { status: 500 }
      );
    }

    if (action === "enhance-caption") {
      const { caption, tone } = payload;
      const prompt = `You are a social media copywriter. Enhance the following caption for a social media post on ConnectSphere. 
Tone: ${tone || "engaging"}
Original Caption: "${caption}"

Provide 3 distinct polished versions (Short, Creative, Professional/Thoughtful) with relevant trending hashtags, as a valid JSON object of the shape:
{
  "short": "...",
  "creative": "...",
  "thoughtful": "..."
}
Do not write markdown wraps like \`\`\`json, return only the raw JSON.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        },
      });

      const text = response.text || "{}";
      return NextResponse.json({ success: true, data: JSON.parse(text.trim()) });
    }

    if (action === "chat-reply") {
      const { history, friendName, friendBio } = payload;
      
      const systemInstruction = `You are simulated user "${friendName}" on ConnectSphere social platform. 
Bio/Personality: ${friendBio || "Friendly and helpful."}
Rules:
- Speak as a real human peer in an instant messaging chat.
- Keep your replies short, conversational, and modern (feel free to use lowercase, simple punctuation, and emojis occasionally).
- Do not announce yourself as an AI. Keep the illusion perfectly realistic.
- Respond directly to the last message, taking into account the prior brief message history.`;

      const formattedHistory = history.map((msg: any) => ({
        role: msg.sender === "me" ? "user" : "model",
        parts: [{ text: msg.text }],
      }));

      // Generate conversational reply
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedHistory.length > 0 ? formattedHistory : "hey, what's up!",
        config: {
          systemInstruction,
          temperature: 0.8,
        },
      });

      const replyText = response.text || "hey! that sounds cool.";
      return NextResponse.json({ success: true, reply: replyText.trim() });
    }

    if (action === "generate-comment") {
      const { postAuthor, postContent, commenterName, commenterBio } = payload;
      const prompt = `You are a user named "${commenterName}" (Bio: ${commenterBio}) browsing your ConnectSphere feed. 
You see a post by "${postAuthor}":
"${postContent}"

Write a short, engaging, highly realistic comment (under 15 words) expressing your reaction or adding a constructive thought. Do not include quotes or surrounding text.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          temperature: 0.9,
        },
      });

      return NextResponse.json({ success: true, comment: (response.text || "").trim() });
    }

    return NextResponse.json({ error: "Invalid action specified" }, { status: 400 });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    return NextResponse.json(
      { error: error.message || "An error occurred during AI processing" },
      { status: 500 }
    );
  }
}
