'use server';
/**
 * @fileOverview A Genkit flow for generating explanations of electron orbital types
 * and how quantum numbers (principal n, azimuthal l, magnetic m) influence their shapes and properties.
 *
 * - generateOrbitalExplanation - A function that generates an explanation for a given orbital.
 * - OrbitalExplanationInput - The input type for the generateOrbitalExplanation function.
 * - OrbitalExplanationOutput - The return type for the generateOrbitalExplanation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Input Schema
const OrbitalExplanationInputSchema = z.object({
  n: z.number().int().min(1).describe('The principal quantum number (n).'),
  l: z.number().int().min(0).describe('The azimuthal quantum number (l).'),
  m: z.number().int().describe('The magnetic quantum number (m).'),
  orbitalType: z.enum(['s', 'p', 'd', 'f']).describe('The orbital type (s, p, d, or f) corresponding to the azimuthal quantum number (l).'),
});
export type OrbitalExplanationInput = z.infer<typeof OrbitalExplanationInputSchema>;

// Output Schema
const OrbitalExplanationOutputSchema = z.object({
  explanation: z.string().describe('A detailed explanation of the orbital based on the provided quantum numbers.'),
});
export type OrbitalExplanationOutput = z.infer<typeof OrbitalExplanationOutputSchema>;

// Wrapper function
export async function generateOrbitalExplanation(
  input: OrbitalExplanationInput
): Promise<OrbitalExplanationOutput> {
  return orbitalExplanationGeneratorFlow(input);
}

// Define the prompt
const orbitalExplanationPrompt = ai.definePrompt({
  name: 'orbitalExplanationPrompt',
  input: { schema: OrbitalExplanationInputSchema },
  output: { schema: OrbitalExplanationOutputSchema },
  prompt: `You are an expert quantum mechanics educator. Your task is to provide a clear, concise, and interactive explanation of an electron orbital, based on the provided quantum numbers.

Explain:
- The meaning of each quantum number (principal n, azimuthal l, and magnetic m) in the context of this specific orbital.
- How these quantum numbers collectively define the shape, size, and orientation of the orbital.
- The specific characteristics of the "{{{orbitalType}}}" orbital type.
- Any relevant visual cues or properties that a user might observe in a 3D visualization.

Quantum Numbers:
Principal quantum number (n): {{{n}}}
Azimuthal quantum number (l): {{{l}}}
Magnetic quantum number (m): {{{m}}}
Orbital type: {{{orbitalType}}}

Focus on making the explanation accessible and engaging for someone exploring a 3D interactive simulation.
Your response should be formatted as a single explanation string.`,
});

// Define the flow
const orbitalExplanationGeneratorFlow = ai.defineFlow(
  {
    name: 'orbitalExplanationGeneratorFlow',
    inputSchema: OrbitalExplanationInputSchema,
    outputSchema: OrbitalExplanationOutputSchema,
  },
  async (input) => {
    const { output } = await orbitalExplanationPrompt(input);
    return output!;
  }
);
