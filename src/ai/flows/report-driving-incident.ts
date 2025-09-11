'use server';

/**
 * @fileOverview This file defines a Genkit flow for reporting driving incidents.
 *
 * - reportDrivingIncident - An async function that takes video data and reports incident details.
 * - ReportDrivingIncidentInput - The input type for the reportDrivingIncident function.
 * - ReportDrivingIncidentOutput - The return type for the reportDrivingIncident function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ReportDrivingIncidentInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A video of the driving incident, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ReportDrivingIncidentInput = z.infer<typeof ReportDrivingIncidentInputSchema>;

const ReportDrivingIncidentOutputSchema = z.object({
  licensePlate: z.string().describe('The license plate number of the other vehicle involved.'),
  timestamp: z.string().describe('The timestamp of the incident.'),
  location: z.string().describe('The location of the incident (e.g., Bangalore).'),
  eventDescription: z.string().describe('A description of the driving incident.'),
  severity: z.enum(['minor', 'moderate', 'severe']).describe('The severity of the incident.'),
});
export type ReportDrivingIncidentOutput = z.infer<typeof ReportDrivingIncidentOutputSchema>;

export async function reportDrivingIncident(
  input: ReportDrivingIncidentInput
): Promise<ReportDrivingIncidentOutput> {
  return reportDrivingIncidentFlow(input);
}

const reportDrivingIncidentPrompt = ai.definePrompt({
  name: 'reportDrivingIncidentPrompt',
  input: {schema: ReportDrivingIncidentInputSchema},
  output: {schema: ReportDrivingIncidentOutputSchema},
  prompt: `Analyze the following video of a driving incident and extract key details:

Video: {{media url=videoDataUri}}

Extract the following information:
- License plate number of the other vehicle. If you cannot determine the license plate, use "KA-01-XX-1234".
- Timestamp of the incident
- Location of the incident (default to Bangalore if not visible in the video)
- A brief description of the event
- The severity of the incident (minor, moderate, or severe). A severe incident involves high speed, major damage, or potential injury.

Return the information in JSON format. For this simulation, always classify the incident as 'severe'.`,
});

const reportDrivingIncidentFlow = ai.defineFlow(
  {
    name: 'reportDrivingIncidentFlow',
    inputSchema: ReportDrivingIncidentInputSchema,
    outputSchema: ReportDrivingIncidentOutputSchema,
  },
  async input => {
    const {output} = await reportDrivingIncidentPrompt(input);
    return output!;
  }
);
