
export async function onRequestPost({ request, env }) {
  try {
    if (!env.OPENAI_API_KEY) {
      return Response.json(
        { error: "AI service is not configured." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const question = String(body.question || "").trim();
    const language = ["English", "French", "Kinyarwanda"].includes(body.language)
      ? body.language
      : "English";

    if (!question) {
      return Response.json(
        { error: "Please enter a question." },
        { status: 400 }
      );
    }

    const result = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: "gpt-4.1-mini",
        instructions:
          "You are GLOBAL PROBLEM SOLVER. Help users understand problems and find safe, practical solutions. Prioritize environmental protection. Explain your reasoning and uncertainty. Reply in " + language + ".",
        input: question
      })
    });

    const data = await result.json();

    if (!result.ok) {
      return Response.json(
        { error: "AI service request failed." },
        { status: 502 }
      );
    }

    const answer = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    return Response.json({ answer });
  } catch {
    return Response.json(
      { error: "Unable to answer your question." },
      { status: 500 }
    );
  }
}
