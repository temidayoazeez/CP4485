import { z } from "zod";

export const ACTIVITY_COUNT = 3;

export const weatherAdvisorSchema = z.object({
  city: z.string().min(1),
  summary: z.string().min(10).max(400).describe(
    "A short plain-language summary of today's weather conditions in the city"
  ),
  weatherAlert: z.string().nullable().describe(
    "A brief heads-up if conditions require gear or caution, or null if the weather is fine"
  ),
  clothingRecommendation: z.string().min(10).describe(
    "What the user should wear given the current temperature and conditions"
  ),
  dayRating: z.number().int().min(0).max(100).describe(
    "A score from 0 to 100 rating how pleasant today is for outdoor plans"
  ),
  activities: z
    .array(
      z.object({
        title: z.string().min(1),
        description: z.string().min(10).describe("A short description of the activity"),
        suitabilityScore: z.number().int().min(0).max(100).describe(
          "How suitable the activity is given today's weather"
        ),
        reason: z.string().min(10).describe(
          "Why this activity fits today's weather in this city"
        ),
      })
    )
    .length(ACTIVITY_COUNT),
});
