import { Series, SearchResult } from "../types";

export const getSmartRecommendations = async (
  query: string,
  catalog: Series[],
): Promise<SearchResult[]> => {
  try {
    // Return dummy recommendations matching the query
    return catalog.slice(0, 5).map((s) => ({
      seriesId: s.id,
      reason: `Mock reason: ${s.title} is a fantastic match for "${query}".`,
    }));
  } catch (error) {
    console.error("Mock Search Error:", error);
    return [];
  }
};

export const getSeriesTrivia = async (series: Series): Promise<string> => {
  try {
    return `Did you know? ${series.title} has a fascinating mock history that spans multiple fictional continents.`;
  } catch (error) {
    console.error("Mock Trivia Error:", error);
    return "Did you know? This series was filmed in 4 different mock countries.";
  }
};

export const getMoodBasedSuggestion = async (
  mood: string,
  catalog: Series[],
): Promise<string> => {
  try {
    if (catalog.length > 0) {
      // Pick a random mock suggestion
      return catalog[Math.floor(Math.random() * catalog.length)].id;
    }
    return "";
  } catch (error) {
    return "";
  }
};
