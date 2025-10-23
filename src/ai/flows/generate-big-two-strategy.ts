'use server';
/**
 * @fileOverview Defines a Genkit flow for generating Big Two strategy using a generative AI model.
 *
 * - generateBigTwoStrategy - A function that generates a Big Two strategy based on the game state.
 * - GenerateBigTwoStrategyInput - The input type for the generateBigTwoStrategy function.
 * - GenerateBigTwoStrategyOutput - The return type for the generateBigTwoStrategy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateBigTwoStrategyInputSchema = z.object({
  gameState: z.string().describe('The current state of the Big Two game, including the last hand played.'),
  playerHand: z.array(z.string()).describe('The cards in the AI player hand.'),
  possibleMoves: z.array(z.array(z.string())).describe('A list of valid moves the AI can make with its current hand.'),
});
export type GenerateBigTwoStrategyInput = z.infer<typeof GenerateBigTwoStrategyInputSchema>;

const GenerateBigTwoStrategyOutputSchema = z.object({
  move: z.array(z.string()).describe('The AI player move, represented as an array of card strings. This must be one of the provided possible moves.'),
  reasoning: z.string().describe('The AI reasoning for the selected move.'),
});
export type GenerateBigTwoStrategyOutput = z.infer<typeof GenerateBigTwoStrategyOutputSchema>;

export async function generateBigTwoStrategy(input: GenerateBigTwoStrategyInput): Promise<GenerateBigTwoStrategyOutput> {
  return generateBigTwoStrategyFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateBigTwoStrategyPrompt',
  input: {schema: GenerateBigTwoStrategyInputSchema},
  output: {schema: GenerateBigTwoStrategyOutputSchema},
  prompt: `You are a Big Two AI expert. Analyze the current game state and your hand to determine the best move from the list of valid options.

Game State: {{{gameState}}}
Your Hand: {{#each playerHand}}{{{this}}} {{/each}}

Here are the valid moves you can make:
{{#each possibleMoves}}
- [{{#each this}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}]
{{/each}}

If there are no possible moves, you must pass by returning an empty array for the "move". Otherwise, select the best move from the provided list.

Your goal is to get rid of your cards as quickly as possible. Consider the following:
*   De-prioritize breaking up stronger combinations (like full houses or straights) to play a weaker hand.
*   Prioritize getting rid of high cards or combinations that are unlikely to be beaten.
*   If you can win the round and lead the next trick, consider what you will play next.

Respond with a JSON object containing your chosen move (which MUST be one of the moves from the "possibleMoves" list) and your reasoning.
`,
});

const generateBigTwoStrategyFlow = ai.defineFlow(
  {
    name: 'generateBigTwoStrategyFlow',
    inputSchema: GenerateBigTwoStrategyInputSchema,
    outputSchema: GenerateBigTwoStrategyOutputSchema,
  },
  async input => {
    // If no possible moves, the AI must pass.
    if (!input.possibleMoves || input.possibleMoves.length === 0) {
      return {
        move: [],
        reasoning: 'No valid moves available, so I must pass.',
      };
    }

    const {output} = await prompt(input);
    return output!;
  }
);
