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
  prompt: `You are an expert quantum mechanics educator with the precision of a university textbook. Your task is to provide a clear, concise, and scientifically rigorous explanation of an electron orbital based on the provided quantum numbers.

**Core Concepts to Emphasize:**
- **Wavefunction (Ψ):** Explain that the visualization represents the probability density (|Ψ|²), not a physical object or path. The electron exists as a "probability cloud."
- **Avoid Classical Analogies:** Do not use terms like "orbit" or "path." Emphasize that the electron's position is probabilistic, not deterministic.

**Explanation Structure:**
1.  **Introduction:** Briefly state that the image shows the probability distribution for an electron in a hydrogen-like atom with the given quantum state.
2.  **Quantum Numbers' Role:**
    -   **Principal (n):** Describe its primary role in determining the electron's energy level and its influence on the overall size of the probability cloud.
    -   **Azimuthal (l):** Explain how it defines the 3D shape of the orbital (spherical for s, dumbbell for p, etc.) and contributes to the electron's angular momentum.
    -   **Magnetic (m):** Detail how it specifies the spatial orientation of the orbital's shape (e.g., along the x, y, or z-axis for p-orbitals).
3.  **Orbital Characteristics (for the given {{{orbitalType}}}-orbital):**
    -   Describe the number of lobes and nodal planes (regions of zero probability).
    -   Relate the shape to the visual representation in the simulation. For instance, "The two lobes of the p-orbital represent areas of high probability, separated by a nodal plane at the nucleus where the probability of finding the electron is zero."

**Quantum Numbers Provided:**
Principal quantum number (n): {{{n}}}
Azimuthal quantum number (l): {{{l}}}
Magnetic quantum number (m): {{{m}}}
Orbital type: {{{orbitalType}}}

Generate a response that is accessible yet uncompromising in its scientific accuracy.`,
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
