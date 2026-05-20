/**
 * EmotionSense Emotion Recognition Engine
 * Handles client-side facial landmark processing and emotion classification.
 * Uses MediaPipe FaceMesh for landmark extraction.
 */

export interface FaceExpressionsLike {
  neutral: number;
  happy: number;
  sad: number;
  angry: number;
  fearful: number;
  disgusted: number;
  surprised: number;
}

export interface EmotionResult {
  engagement: number;
  confusion: number;
  boredom: number;
  frustration: number;
  surprise: number;
  happiness: number;
  sadness: number;
  anger: number;
}

export class EmotionEngine {
  /**
   * Classifies emotions mapping face-api native expressions to our educational metrics.
   * expressions: { neutral, happy, sad, angry, fearful, disgusted, surprised }
   */
  static classifyFromExpressions(expressions: FaceExpressionsLike, baseline?: FaceExpressionsLike): EmotionResult {
    let activeExpressions = { ...expressions };

    if (baseline) {
      // Calculate deltas relative to baseline to eliminate resting face bias
      activeExpressions = {
        neutral: Math.max(0, expressions.neutral - (baseline.neutral * 0.5)),
        happy: Math.max(0, expressions.happy - (baseline.happy * 0.8)),
        sad: Math.max(0, expressions.sad - (baseline.sad * 0.8)),
        angry: Math.max(0, expressions.angry - (baseline.angry * 0.8)),
        fearful: Math.max(0, expressions.fearful - (baseline.fearful * 0.8)),
        disgusted: Math.max(0, expressions.disgusted - (baseline.disgusted * 0.8)),
        surprised: Math.max(0, expressions.surprised - (baseline.surprised * 0.8))
      };

      // Re-normalize so sum is 1.0 (if sum is non-zero)
      const sum = Object.values(activeExpressions).reduce((a, b) => a + b, 0);
      if (sum > 0) {
        activeExpressions.neutral /= sum;
        activeExpressions.happy /= sum;
        activeExpressions.sad /= sum;
        activeExpressions.angry /= sum;
        activeExpressions.fearful /= sum;
        activeExpressions.disgusted /= sum;
        activeExpressions.surprised /= sum;
      }
    }

    const { neutral, happy, sad, angry, fearful, disgusted, surprised } = activeExpressions;

    return {
      engagement: Math.min(1, neutral * 0.9 + happy * 0.5), 
      happiness: happy,
      surprise: surprised,
      boredom: Math.min(1, sad * 0.6 + neutral * 0.2), // Sad/low energy often reads as boredom
      frustration: Math.min(1, angry + disgusted * 0.8), 
      confusion: Math.min(1, fearful + disgusted * 0.5), 
      // Keep sadness conservative so it does not dominate from noisy frames.
      sadness: Math.max(0, Math.min(1, sad * 0.55 - neutral * 0.15 - happy * 0.1)),
      anger: angry
    };
  }

  /**
   * Returns a natural language label for the dominant emotion.
   */
  static getPrimaryEmotion(emotions: EmotionResult): string {
    const maxScore = Math.max(...Object.values(emotions));
    if (maxScore < 0.25) return "Neutral";

    // Strong negative states first.
    if (emotions.anger >= 0.52) return "Blocked/Frustrated";
    if (emotions.frustration >= 0.45) return "Struggling";
    if (emotions.confusion >= 0.45) return "Needs Help";

    // "Disheartened" should be rare and only when sadness is clearly dominant.
    const sadnessClearlyDominant =
      emotions.sadness >= 0.9 &&
      emotions.sadness > emotions.boredom + 0.12 &&
      emotions.engagement < 0.35 &&
      emotions.happiness < 0.22;
    if (sadnessClearlyDominant) return "Disheartened";

    // Typical low-energy state should map to boredom/uninterested.
    if (emotions.boredom >= 0.35) return "Uninterested";

    // Positive states.
    if (emotions.happiness >= 0.42) return "Happy & Engaged";
    if (emotions.engagement >= 0.5) return "Highly Focused";

    return "Neutral";
  }
}
