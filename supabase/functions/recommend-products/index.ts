const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-lovable-aig-run-id",
  "Access-Control-Expose-Headers": "x-lovable-aig-run-id",
};

const schema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "items"],
  properties: {
    summary: { type: "string" },
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["productId", "quantity", "reason"],
        properties: {
          productId: { type: "string" },
          quantity: { type: "number" },
          reason: { type: "string" },
        },
      },
    },
  },
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  try {
    const apiKey = Deno.env.get("LOVABLE_API_KEY");
    if (!apiKey) return Response.json({ error: "Service IA non configuré" }, { status: 500, headers: cors });
    const { budget, preferences, mealPlan, catalog } = await req.json();
    if (!Array.isArray(catalog) || catalog.length === 0 || catalog.length > 200)
      return Response.json({ error: "Catalogue invalide" }, { status: 400, headers: cors });
    const text = (v: unknown) => String(v ?? "").slice(0, 1000);

    const input = [
      {
        role: "system",
        content:
          "Tu es un conseiller produits de la mer pour des clients sénégalais. Recommande uniquement des produits du catalogue fourni (utilise leurs id exacts), en respectant le budget total en FCFA (prix × quantité). Choisis 3 à 6 produits. Quantités dans l'unité du produit. Raisons courtes en français (1 phrase). Résumé de 2 phrases maximum.",
      },
      {
        role: "user",
        content: `Budget: ${Number(budget) || 0} FCFA\nPréférences: ${text(preferences)}\nPlan de repas: ${text(mealPlan)}\nCatalogue (JSON): ${JSON.stringify(catalog)}`,
      },
    ];

    const runId = req.headers.get("x-lovable-aig-run-id");
    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/responses", {
      method: "POST",
      signal: req.signal,
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
        "X-Lovable-AIG-SDK": "fetch",
        ...(runId ? { "X-Lovable-AIG-Run-ID": runId } : {}),
      },
      body: JSON.stringify({
        model: "openai/gpt-6-astra",
        input,
        stream: true,
        store: false,
        reasoning: { effort: "low", summary: "auto" },
        include: ["reasoning.encrypted_content"],
        text: { format: { type: "json_schema", name: "recommendations", strict: true, schema } },
      }),
    });

    const headers = new Headers(cors);
    upstream.headers.forEach((v, k) => { if (k.toLowerCase().startsWith("x-lovable-aig-")) headers.set(k, v); });
    if (!upstream.ok) {
      const body = await upstream.text();
      let message = "Le service de recommandation est indisponible.";
      try { message = JSON.parse(body)?.error?.message ?? JSON.parse(body)?.message ?? message; } catch { /* ignore */ }
      if (upstream.status === 429) message = "Trop de demandes, réessayez dans un instant.";
      if (upstream.status === 402) message = "Crédits IA épuisés pour cet espace de travail.";
      headers.set("Content-Type", "application/json");
      return new Response(JSON.stringify({ error: message }), { status: upstream.status, headers });
    }
    headers.set("Content-Type", "text/event-stream");
    return new Response(upstream.body, { status: 200, headers });
  } catch (e) {
    if (req.signal.aborted) return new Response(null, { status: 499, headers: cors });
    return Response.json({ error: e instanceof Error ? e.message : "Erreur" }, { status: 500, headers: cors });
  }
});
