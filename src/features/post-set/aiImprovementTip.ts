import { anthropicClient } from '../../core/config/anthropic';
import { ViolationBreakdown } from './types';

const FALLBACK_TIPS: Record<string, string> = {
  kneesCaving: 'Drive your knees out over your pinky toes.',
  forwardLean: 'Keep your chest up and brace your core harder.',
  insufficientDepth: 'Sit deeper until hips break below knee crease.',
};

export async function fetchImprovementTip(
  breakdown: ViolationBreakdown[],
  score: number,
): Promise<string> {
  if (breakdown.length === 0) {
    return score >= 85
      ? 'Keep that consistency — load the bar a little heavier.'
      : 'Continue drilling the movement pattern with lighter weight.';
  }

  const worst = breakdown[0];

  if (!anthropicClient) return FALLBACK_TIPS[worst.kind] ?? 'Focus on controlled tempo each rep.';

  const violationList = breakdown
    .map((b) => `${b.displayName} (${b.repsAffected}/${b.totalReps} reps)`)
    .join(', ');

  try {
    const msg = await anthropicClient.messages.create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 40,
      stream: false,
      messages: [
        {
          role: 'user',
          content: `Squat violations: ${violationList}. Form score: ${score}/100. Give ONE specific fix cue in 8-12 words. Start with a verb. No filler or punctuation.`,
        },
      ],
    });

    const text = msg.content[0]?.type === 'text' ? msg.content[0].text.trim() : '';
    return text || (FALLBACK_TIPS[worst.kind] ?? 'Focus on controlled tempo each rep.');
  } catch {
    return FALLBACK_TIPS[worst.kind] ?? 'Focus on controlled tempo each rep.';
  }
}
