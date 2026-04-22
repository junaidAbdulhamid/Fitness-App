import Anthropic from '@anthropic-ai/sdk';

const key = process.env.EXPO_PUBLIC_ANTHROPIC_API_KEY;
export const anthropicClient = key ? new Anthropic({ apiKey: key }) : null;
