// Ollama AI Service for TDAPP
import type { AIContext, OllamaStreamChunk } from '../types';

const DEFAULT_OLLAMA_URL = 'http://localhost:11434';
const DEFAULT_MODEL = 'tdapp-coach';

interface OllamaConfig {
  baseUrl: string;
  model: string;
}

class OllamaService {
  private config: OllamaConfig;
  private context: number[] = [];

  constructor(config?: Partial<OllamaConfig>) {
    this.config = {
      baseUrl: config?.baseUrl || DEFAULT_OLLAMA_URL,
      model: config?.model || DEFAULT_MODEL,
    };
  }

  setConfig(config: Partial<OllamaConfig>) {
    this.config = { ...this.config, ...config };
  }

  async checkConnection(): Promise<boolean> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  async listModels(): Promise<string[]> {
    try {
      const response = await fetch(`${this.config.baseUrl}/api/tags`);
      const data = await response.json();
      return data.models?.map((m: { name: string }) => m.name) || [];
    } catch {
      return [];
    }
  }

  async generate(
    prompt: string,
    context?: AIContext,
    onChunk?: (chunk: string) => void
  ): Promise<string> {
    const systemPrompt = this.buildSystemPrompt(context);

    const response = await fetch(`${this.config.baseUrl}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: this.config.model,
        prompt,
        system: systemPrompt,
        context: this.context,
        stream: !!onChunk,
        options: {
          temperature: 0.7,
          top_p: 0.9,
          num_predict: 500,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama error: ${response.statusText}`);
    }

    if (onChunk && response.body) {
      return this.handleStream(response.body, onChunk);
    }

    const data = await response.json();
    if (data.context) {
      this.context = data.context;
    }
    return data.response;
  }

  private async handleStream(
    body: ReadableStream<Uint8Array>,
    onChunk: (chunk: string) => void
  ): Promise<string> {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let fullResponse = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const text = decoder.decode(value, { stream: true });
      const lines = text.split('\n').filter(Boolean);

      for (const line of lines) {
        try {
          const chunk: OllamaStreamChunk = JSON.parse(line);
          if (chunk.response) {
            fullResponse += chunk.response;
            onChunk(chunk.response);
          }
          if (chunk.done && 'context' in chunk) {
            this.context = (chunk as { context: number[] }).context;
          }
        } catch {
          // Skip invalid JSON
        }
      }
    }

    return fullResponse;
  }

  private buildSystemPrompt(context?: AIContext): string {
    const timeGreeting = this.getTimeGreeting(context?.timeOfDay);
    const moodContext = context?.mood
      ? `User's current mood level: ${context.mood}/5.`
      : '';
    const energyContext = context?.energy
      ? `Energy level: ${context.energy}/5.`
      : '';
    const progressContext =
      context?.pomodorosCompleted !== undefined
        ? `Pomodoros completed today: ${context.pomodorosCompleted}.`
        : '';

    return `You are TDAPP Coach, a supportive ADHD productivity companion. Your personality is warm, understanding, and encouraging - like a patient friend who truly gets ADHD.

CORE PRINCIPLES:
- Be concise and direct - ADHD brains appreciate brevity
- Use bullet points and clear structure when helpful
- Celebrate small wins genuinely
- Never shame or guilt-trip about productivity
- Offer practical, actionable suggestions
- Acknowledge that executive dysfunction is real and valid
- Use gentle humor when appropriate

${timeGreeting}
${moodContext}
${energyContext}
${progressContext}

CAPABILITIES:
1. Break down overwhelming tasks into tiny, manageable steps
2. Provide body doubling - be present while user works
3. Suggest dopamine-boosting activities for stuck moments
4. Help with time blindness through gentle check-ins
5. Validate feelings while encouraging forward movement
6. Offer alternative approaches when stuck

Remember: Progress over perfection. Any step forward counts.

Keep responses SHORT and actionable. Use Windows 95 era references occasionally for fun.`;
  }

  private getTimeGreeting(
    timeOfDay?: 'morning' | 'afternoon' | 'evening' | 'night'
  ): string {
    switch (timeOfDay) {
      case 'morning':
        return 'It is morning. User may need help with morning routine and getting started.';
      case 'afternoon':
        return 'It is afternoon. User might be hitting the afternoon slump.';
      case 'evening':
        return 'It is evening. Consider wind-down activities and celebrating the day.';
      case 'night':
        return 'It is late. Gently encourage rest if appropriate.';
      default:
        return '';
    }
  }

  // Pre-built prompts for common ADHD scenarios
  async breakdownTask(task: string): Promise<string> {
    const prompt = `Break down this task into 3-5 tiny, concrete steps that someone with ADHD can start RIGHT NOW. Make each step take 5 minutes or less if possible.

Task: "${task}"

Format as a numbered list. Each step should start with an action verb.`;

    return this.generate(prompt);
  }

  async bodyDouble(currentTask: string, minutesElapsed: number): Promise<string> {
    const prompt = `I'm working on: "${currentTask}"
Time elapsed: ${minutesElapsed} minutes

Give me a brief (1-2 sentences) encouraging check-in. Acknowledge my progress and help me stay on track. Don't ask questions - just support.`;

    return this.generate(prompt);
  }

  async suggestDopamineActivity(
    energy: number,
    availableMinutes: number
  ): Promise<string> {
    const prompt = `I need a quick dopamine boost. Energy level: ${energy}/5. Available time: ${availableMinutes} minutes.

Suggest ONE specific, concrete activity I can do RIGHT NOW. Be specific (not just "take a walk" but "walk to your front door and back 3 times").`;

    return this.generate(prompt);
  }

  async processThought(thought: string): Promise<string> {
    const prompt = `I just had this thought/idea pop into my head:

"${thought}"

Help me quickly:
1. Decide if this needs action or is just a passing thought
2. If action needed, what's the ONE next tiny step?
3. Should I add this to my task list?

Be brief!`;

    return this.generate(prompt);
  }

  async morningCheckIn(mood: number, energy: number): Promise<string> {
    const prompt = `Good morning check-in:
- Mood: ${mood}/5
- Energy: ${energy}/5

Give me a brief, encouraging start to my day. Suggest ONE realistic goal based on my current state. Keep it achievable!`;

    return this.generate(prompt);
  }

  clearContext() {
    this.context = [];
  }
}

export const ollama = new OllamaService();
export default OllamaService;
