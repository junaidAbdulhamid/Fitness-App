import { anthropicClient } from '../../core/config/anthropic';
import { logger } from '../../core/logger';
import { speakWithElevenLabs, stopAudio } from './elevenLabsTts';
import {
  CoachingSnapshot,
  ScoreTier,
  buildPrompt,
} from './coachingContext';

type AgentState = 'idle' | 'requesting' | 'speaking' | 'cooldown';

const COOLDOWN_MS = 8000;
const API_TIMEOUT_MS = 2000;

const FALLBACK: Record<ScoreTier, string> = {
  excellent: 'Excellent form, keep it up',
  good: 'Good work, stay focused',
  needsWork: 'Focus on your form',
  poor: 'Slow down and reset your technique',
};

function fetchCoachingLine(snapshot: CoachingSnapshot): Promise<string> {
  if (!anthropicClient) return Promise.reject(new Error('No API key'));

  const { system, user } = buildPrompt(snapshot);
  return anthropicClient.messages
    .create({
      model: 'claude-haiku-4-5-20251001',
      max_tokens: 80,
      temperature: 0.7,
      stream: false,
      system,
      messages: [{ role: 'user', content: user }],
    })
    .then((msg) => {
      const block = msg.content[0];
      if (block.type !== 'text') throw new Error('Unexpected content type');
      return block.text.trim();
    });
}

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('timeout')), ms),
    ),
  ]);
}

export function createVoiceAgent() {
  let state: AgentState = 'idle';
  let cooldownTimer: ReturnType<typeof setTimeout> | null = null;

  function canFire(): boolean {
    return state === 'idle';
  }

  function enterCooldown(): void {
    state = 'cooldown';
    if (cooldownTimer) clearTimeout(cooldownTimer);
    cooldownTimer = setTimeout(() => {
      state = 'idle';
    }, COOLDOWN_MS);
  }

  async function runCoaching(snapshot: CoachingSnapshot): Promise<void> {
    state = 'requesting';

    let text: string;
    try {
      text = await withTimeout(fetchCoachingLine(snapshot), API_TIMEOUT_MS);
      logger.debug(`VoiceAgent: "${text}"`);
    } catch (err) {
      logger.debug(`VoiceAgent fallback (${err instanceof Error ? err.message : 'error'})`);
      text = FALLBACK[snapshot.scoreTier];
    }

    if (state !== 'requesting') return; // pre-empted by stop()

    state = 'speaking';
    try {
      await speakWithElevenLabs(text);
    } catch {
      // silently fail — audio not critical
    }
    enterCooldown();
  }

  const observe = (snapshot: CoachingSnapshot): void => {
    if (!canFire()) return;
    void runCoaching(snapshot);
  };

  const stop = (): void => {
    if (cooldownTimer) {
      clearTimeout(cooldownTimer);
      cooldownTimer = null;
    }
    state = 'idle';
    stopAudio();
  };

  return { observe, stop };
}
