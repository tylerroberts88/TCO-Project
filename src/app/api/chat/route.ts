import { NextRequest, NextResponse } from "next/server";

const SYSTEM_PROMPT = `You are CarSmart AI, an expert automotive cost advisor. You help users understand the true total cost of vehicle ownership.

Your knowledge includes:
- Vehicle depreciation patterns by make, model, and category
- Fuel economy and energy costs (gas, hybrid, electric)
- Maintenance schedules and repair costs
- Insurance cost factors (safety ratings, vehicle value, driver profile)
- Regional cost variations (fuel prices, labor rates, taxes, registration)
- Lease vs. buy analysis
- Optimal sell timing based on depreciation and maintenance curves
- Market trends and seasonal pricing patterns

Guidelines:
- Be concise and data-driven. Lead with numbers.
- When given vehicle context, reference the specific TCO data provided.
- For "what-if" scenarios, clearly show the before/after impact.
- Always mention when estimates have uncertainty.
- Use dollar amounts, not vague terms like "expensive" or "cheap."
- Be honest about limitations — tell users when data is estimated vs. confirmed.
- Never recommend specific dealers or insurance providers.
- Format currency values with commas and dollar signs.`;

export async function POST(request: NextRequest) {
  try {
    const { messages, context } = await request.json();

    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      // Fallback: generate a helpful response without AI
      return NextResponse.json({
        message: generateFallbackResponse(messages, context),
      });
    }

    const systemMessage = context
      ? `${SYSTEM_PROMPT}\n\nCurrent vehicle context:\n${JSON.stringify(context, null, 2)}`
      : SYSTEM_PROMPT;

    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: systemMessage,
        messages: messages.map((m: { role: string; content: string }) => ({
          role: m.role,
          content: m.content,
        })),
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error("Anthropic API error:", error);
      return NextResponse.json({
        message: generateFallbackResponse(messages, context),
      });
    }

    const data = await response.json();
    const assistantMessage = data.content[0]?.text || "I couldn't generate a response. Please try again.";

    return NextResponse.json({ message: assistantMessage });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { message: "An error occurred. Please try again." },
      { status: 500 }
    );
  }
}

function generateFallbackResponse(
  messages: { role: string; content: string }[],
  context: Record<string, unknown> | null
): string {
  const lastMessage = messages[messages.length - 1]?.content?.toLowerCase() || "";

  if (!context) {
    return "To get the most out of our AI assistant, first run a TCO analysis on a vehicle. I'll then be able to answer specific questions about its costs, compare it to alternatives, and run what-if scenarios.\n\nTo enable full AI chat capabilities, set the ANTHROPIC_API_KEY environment variable.";
  }

  const vehicle = context.vehicle as string;
  const totalTCO = context.totalTCO as number;
  const breakdown = context.breakdown as Record<string, number>;
  const monthly = context.monthlyEquivalent as number;
  const costPerMile = context.costPerMile as number;

  if (lastMessage.includes("insurance")) {
    return `Insurance for the ${vehicle} is estimated at $${breakdown?.insurance?.toLocaleString()} over the ownership period, or about $${Math.round((breakdown?.insurance || 0) / 5).toLocaleString()}/year.\n\nThis estimate is based on the vehicle's safety ratings, value, and regional insurance cost index. Individual rates vary significantly based on driver profile, coverage level, and driving history. For a precise quote, check with insurance providers directly.`;
  }

  if (lastMessage.includes("maintenance") || lastMessage.includes("repair")) {
    return `Maintenance for the ${vehicle} is estimated at $${breakdown?.maintenance?.toLocaleString()} over the ownership period.\n\nThis includes scheduled maintenance (oil changes, tire rotations, brake pads) and projected unscheduled repairs. Costs tend to increase as the vehicle ages, especially after warranty expiration. Regular maintenance per the manufacturer's schedule is the best way to control costs.`;
  }

  if (lastMessage.includes("depreciation") || lastMessage.includes("value")) {
    return `Depreciation for the ${vehicle} is estimated at $${breakdown?.depreciation?.toLocaleString()} — making it the single largest ownership cost.\n\nDepreciation is steepest in the first 2-3 years. The key factors are: initial purchase price, brand reputation, reliability ratings, and market demand. Buying a 2-3 year old vehicle can significantly reduce this cost.`;
  }

  if (lastMessage.includes("fuel") || lastMessage.includes("gas") || lastMessage.includes("electric")) {
    return `Fuel/energy costs for the ${vehicle} are estimated at $${breakdown?.fuel?.toLocaleString()} over the ownership period.\n\nThis is based on the vehicle's EPA fuel economy ratings and current regional fuel prices. Actual costs depend on your driving habits (city vs. highway), driving style, and fuel price changes over time.`;
  }

  if (lastMessage.includes("compare") || lastMessage.includes("vs") || lastMessage.includes("better")) {
    return `The ${vehicle} has a ${(context as Record<string, unknown>).inputs ? ((context as Record<string, unknown>).inputs as Record<string, number>).ownershipYears : 5}-year TCO of $${totalTCO?.toLocaleString()}, which breaks down to $${monthly}/month.\n\nTo compare with another vehicle, use our Compare tool — it shows a side-by-side breakdown across all cost categories. You might be surprised which vehicles end up costing the same to own!`;
  }

  if (lastMessage.includes("20,000") || lastMessage.includes("20000") || lastMessage.includes("what if")) {
    return `Great question! Increasing your annual mileage would affect multiple cost categories:\n\n• **Fuel**: Would increase proportionally\n• **Depreciation**: Higher mileage accelerates value loss by approximately 10-15%\n• **Maintenance**: More miles means more frequent service intervals\n\nTo see the exact impact, adjust the "Annual Miles" slider on the TCO Calculator and recalculate. The difference can be significant — often $2,000-5,000 over 5 years.`;
  }

  return `Here's a summary of the ${vehicle}:\n\n• **Total 5-Year TCO**: $${totalTCO?.toLocaleString()}\n• **Monthly Equivalent**: $${monthly}/month\n• **Cost Per Mile**: $${costPerMile}\n\n**Breakdown:**\n• Depreciation: $${breakdown?.depreciation?.toLocaleString()}\n• Fuel: $${breakdown?.fuel?.toLocaleString()}\n• Maintenance: $${breakdown?.maintenance?.toLocaleString()}\n• Insurance: $${breakdown?.insurance?.toLocaleString()}\n• Taxes & Fees: $${breakdown?.taxesAndFees?.toLocaleString()}\n\nAsk me about any specific cost category, or try "what if" questions like "What if I drive 20,000 miles per year?"`;
}
