
export async function onRequestPost(context) {
  try {
    const { request, env } = context;

    if (!env.OPENAI_API_KEY) {
      return Response.json(
        { error: "AI service is not configured yet." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const problem = String(body.problem || "").trim();
    const language = ["English", "French", "Kinyarwanda"].includes(body.language)
      ? body.language
      : "English";

    if (!problem) {
      return Response.json(
        { error: "Please describe a problem." },
        { status: 400 }
      );
    }

    const response = await fetch(
      "https://api.openai.com/v1/responses",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`
        },
        body: JSON.stringify({
          model: "gpt-4.1-mini",
          instructions:
            "You are GLOBAL PROBLEM SOLVER, a responsible universal problem-solving AI. First focus on environmental problems. Identify the problem, explain causes, assess urgency and possible impact, rank priorities, and propose safe practical short-term and long-term solutions. Never claim an image or fact was verified if it was not. Clearly state uncertainty. Reply in " + language + ".",
          input: problem
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return Response.json(
        { error: "AI provider request failed." },
        { status: 502 }
      );
    }

    const answer = (data.output || [])
      .flatMap(item => item.content || [])
      .filter(item => item.type === "output_text")
      .map(item => item.text)
      .join("\n");

    return Response.json({ answer });
  } catch (error) {
    return Response.json(
      { error: "Unable to analyze the problem. Please try again." },
      { status: 500 }
    );
  }
}
