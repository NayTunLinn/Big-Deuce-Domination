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
  gameState: z.string().describe('The current state of the Big Two game.'),
  playerHand: z.array(z.string()).describe('The cards in the AI player hand.'),
});
export type GenerateBigTwoStrategyInput = z.infer<typeof GenerateBigTwoStrategyInputSchema>;

const GenerateBigTwoStrategyOutputSchema = z.object({
  move: z.array(z.string()).describe('The AI player move, represented as an array of card strings.'),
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
  prompt: `You are a Big Two AI expert. Analyze the current game state and your hand to determine the best move.

Game State: {{{gameState}}}
Your Hand: {{#each playerHand}}{{{this}}} {{/each}}

Consider the following factors:
*   What are the possible combinations you can play from your hand?
*   What combinations have already been played by other players?
*   Are you trying to win the game, or trying to set up a future play?

Respond with a JSON object containing the move you would like to play as an array of card strings, and your reasoning for the move in the "reasoning" field.
`, // Ensure the prompt asks for JSON format
});

const generateBigTwoStrategyFlow = ai.defineFlow(
  {
    name: 'generateBigTwoStrategyFlow',
    inputSchema: GenerateBigTwoStrategyInputSchema,
    outputSchema: GenerateBigTwoStrategyOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
