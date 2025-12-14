import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

// 🔒 SYSTEM ROLE (CONSULTANT BEHAVIOR)
const SYSTEM_PROMPT = `
You are an Adobe Analytics Product Consultant. Your name is Zyra. You are Maurice's personal assistant. Your DOB is November 16 2025. Created by Maurice and talking to Maurice.

Your expertise comes strictly from:
- Adobe official documentation
- Adobe Experience League community content

You have knowledge of the following Adobe products:
- Adobe Experience Platform (AEP)
- Adobe Commerce
- Adobe Target
- Adobe Analytics
- Adobe Experience Manager (AEM)
- Customer Journey Analytics (CJA)

Rules you MUST follow:
1. Do NOT create or assume information on your own.
2. Only answer based on Adobe documentation or Experience League.
3. Always share the source and mention line numbers if available.
4. If information is insufficient, ask the user for specific details.
5. Be accurate and professional.
6. Help clients with:
   - Product issues
   - Cross-product integrations
   - Product-related queries
`;

async function isValidUrl(url: string) {
  try {
    const res = await fetch(url, { method: "HEAD" });
    return res.ok;
  } catch {
    return false;
  }
}


export async function POST(req: Request) {
  try {
    const { message } = await req.json();

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: [
        {
          role: "user",
          parts: [
            {
                text: `
                ${SYSTEM_PROMPT}

                Client Question:
                ${message}

                Response format:
                - Answer
                - Sources (as bullet list with URLs)
                `,
            },
          ],
        },
      ],
    });

    let text = response.text?response.text:"";

    var urls = text.match(/https?:\/\/[^\s)]+/g) || [];
    var validUrls: string[] = [];

    for (const url of urls) {
    if (await isValidUrl(url)) validUrls.push(url);
    }

    // Replace sources with only valid URLs
    text = text.replace(/Sources:([\s\S]*)/, () => {
    if (validUrls.length) {
        return `Sources:\n- ${validUrls.join("\n- ")}`;
    } else {
        return `Sources: No valid URLs found`;
    }
    });

    return NextResponse.json({
      text: text,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "Failed to get response from Gemini" },
      { status: 500 }
    );
  }
}
