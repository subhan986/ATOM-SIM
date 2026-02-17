'use server';

import { generateOrbitalExplanation as genExplanation, OrbitalExplanationInput } from '@/ai/flows/orbital-explanation-generator';

export async function generateOrbitalExplanation(input: OrbitalExplanationInput) {
    try {
        const result = await genExplanation(input);
        return { success: true, explanation: result.explanation };
    } catch (error) {
        console.error("Error generating orbital explanation:", error);
        return { success: false, error: "Failed to generate explanation. Please try again." };
    }
}
