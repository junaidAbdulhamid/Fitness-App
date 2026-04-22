import { FormViolation } from '../form-analysis/types';
import { ExerciseConfig } from '../exercises/exerciseConfig';
import { logger } from '../../core/logger';
import { fetchAndCacheAudio, playAudioFile, stopAudio } from './elevenLabsTts';

export function createVoiceCueDispatcher(config: ExerciseConfig) {
  const lastSpokenMs = new Map<string, number>();
  const uriCache = new Map<string, string>(); // violation kind → local file URI

  // Pre-fetch all violation cue audio at session start so playback is instant
  const prime = (): void => {
    void Promise.all(
      config.rules.map(async (rule) => {
        try {
          const uri = await fetchAndCacheAudio(rule.cue);
          uriCache.set(rule.kind, uri);
          logger.debug(`VoiceCue primed: ${rule.kind}`);
        } catch (err) {
          logger.debug(`VoiceCue prime failed: ${rule.kind} — ${err instanceof Error ? err.message : err}`);
        }
      }),
    );
  };

  const dispatch = (violations: ReadonlyArray<FormViolation>, nowMs: number): boolean => {
    let spoke = false;
    for (const violation of violations) {
      const rule = config.rules.find((r) => r.kind === violation.kind);
      if (!rule) continue;

      const last = lastSpokenMs.get(violation.kind) ?? 0;
      if (nowMs - last < rule.cooldownMs) continue;

      lastSpokenMs.set(violation.kind, nowMs);
      logger.debug(`VoiceCue: ${rule.cue}`);

      const uri = uriCache.get(violation.kind);
      if (uri) {
        void playAudioFile(uri);
        spoke = true;
      }
    }
    return spoke;
  };

  const stop = (): void => stopAudio();

  return { prime, dispatch, stop };
}
