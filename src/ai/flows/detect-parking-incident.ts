'use server';

/**
 * @fileOverview This file defines a Genkit flow for detecting parking incidents.
 *
 * - detectParkingIncident - An async function that analyzes video for parking incidents.
 * - DetectParkingIncidentInput - The input type for the detectParkingIncident function.
 * - DetectParkingIncidentOutput - The return type for the detectParkingIncident function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DetectParkingIncidentInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      'A video from a parked car, as a data URI that must include a MIME type and use Base64 encoding. Expected format: \'data:<mimetype>;base64,<encoded_data>\'.'
    ),
});
export type DetectParkingIncidentInput = z.infer<typeof DetectParkingIncidentInputSchema>;

const DetectParkingIncidentOutputSchema = z.object({
  licensePlate: z.string().describe('The license plate number of the other vehicle, if any.'),
  incidentType: z.enum(['hit_and_run', 'theft_attempt', 'other']).describe('The type of incident detected.'),
  description: z.string().describe('A description of the incident.'),
});
export type DetectParkingIncidentOutput = z.infer<typeof DetectParkingIncidentOutputSchema>;

export async function detectParkingIncident(
  input: DetectParkingIncidentInput
): Promise<DetectParkingIncidentOutput> {
  return detectParkingIncidentFlow(input);
}

const detectParkingIncidentPrompt = ai.definePrompt({
  name: 'detectParkingIncidentPrompt',
  input: {schema: DetectParkingIncidentInputSchema},
  output: {schema: DetectParkingIncidentOutputSchema},
  prompt: `You are a security AI for a parked vehicle. Analyze the provided video for any signs of a hit and run, theft attempt, or other suspicious activity.

Video: {{media url=videoDataUri}}

Identify the type of incident. If another vehicle is involved, extract its license plate number. Provide a brief description of what happened.

If you cannot determine the license plate, use "N/A".`,
});

const detectParkingIncidentFlow = ai.defineFlow(
  {
    name: 'detectParkingIncidentFlow',
    inputSchema: DetectParkingIncidentInputSchema,
    outputSchema: DetectParkingIncidentOutputSchema,
  },
  async input => {
    const {output} = await detectParkingIncidentPrompt(input);
    return output!;
  }
);
