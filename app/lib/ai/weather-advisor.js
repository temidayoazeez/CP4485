import "server-only";
import { generateText, NoObjectGeneratedError, Output } from "ai";

import { ACTIVITY_COUNT, weatherAdvisorSchema } from "./weather-advisor-schema";
import { groqModels } from "./groq-models";

const SYSTEM_PROMPT = `
  You are a weather advisor for a weather app.

  Based on the live weather data and the user's optional context, give practical,
  honest advice for spending time in that city today.

  Rules:
  - Base every recommendation strictly on the provided weather data
  - dayRating should be high on sunny, mild, low-wind days and low during rain,
    extreme temperatures, storms, or high winds
  - weatherAlert should call out anything that needs gear or caution (umbrella,
    heat, cold, wind, visibility), or be null if the weather is fine
  - Suggest exactly ${ACTIVITY_COUNT} activities with suitability scores
  - Do not invent weather facts or forecasts beyond what is provided
`.trim();

export async function getWeatherAdvisor({ city, weather, context }) {
  try {
    const result = await generateText({
      model: groqModels("openai/gpt-oss-20b"),
      system: SYSTEM_PROMPT,
      prompt: `
        City: ${city}
        User context (optional): ${context || "none"}
        Current weather data:
        ${JSON.stringify(weather, null, 2)}`,
      output: Output.object({
        name: "weather_advisor",
        description: "Weather-based recommendations for a city",
        schema: weatherAdvisorSchema,
      }),
      maxRetries: 0,
      providerOptions: {
        groq: {
          reasoningEffort: "low",
        },
      },
      maxOutputTokens: 2500,
    });

    return result.output;
  } catch (error) {
    if (NoObjectGeneratedError.isInstance(error)) {
      console.error("AI output did not match the schema", {
        cause: error.cause,
        text: error.text,
        usage: error.usage,
      });
      throw new Error("The AI returned invalid weather advice");
    }
    throw error;
  }
}
