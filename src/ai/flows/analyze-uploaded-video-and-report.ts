'use server';
/**
 * @fileOverview Analyzes an uploaded video to extract incident details and reports them.
 *
 * - analyzeUploadedVideoAndReport - A function that analyzes a video and reports the extracted details.
 * - AnalyzeUploadedVideoAndReportInput - The input type for the analyzeUploadedVideoAndReport function.
 * - AnalyzeUploadedVideoAndReportOutput - The return type for the analyzeUploadedVideoAndReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeUploadedVideoAndReportInputSchema = z.object({
  videoDataUri: z
    .string()
    .describe(
      "A video of a car incident, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type AnalyzeUploadedVideoAndReportInput = z.infer<typeof AnalyzeUploadedVideoAndReportInputSchema>;

const AnalyzeUploadedVideoAndReportOutputSchema = z.object({
  licensePlate: z.string().describe('The license plate number of the vehicle involved.'),
  location: z.string().describe('The location of the incident (pre-filled as Bangalore).'),
  date: z.string().describe('The date of the incident.'),
  time: z.string().describe('The time of the incident.'),
  incidentDescription: z.string().describe('A description of the incident.'),
});
export type AnalyzeUploadedVideoAndReportOutput = z.infer<typeof AnalyzeUploadedVideoAndReportOutputSchema>;

export async function analyzeUploadedVideoAndReport(
  input: AnalyzeUploadedVideoAndReportInput
): Promise<AnalyzeUploadedVideoAndReportOutput> {
  return analyzeUploadedVideoAndReportFlow(input);
}

const analyzeVideoPrompt = ai.definePrompt({
  name: 'analyzeVideoPrompt',
  input: {schema: AnalyzeUploadedVideoAndReportInputSchema},
  output: {schema: AnalyzeUploadedVideoAndReportOutputSchema},
  prompt: `You are an AI assistant specializing in analyzing car incident videos.\n\nYou will analyze the provided video and extract the following information:\n- License plate number of the other vehicle\n- Location of the incident (default to Bangalore)\n- Date and time of the incident\n- A brief description of the incident\n\nAnalyze the following video:\n{{media url=videoDataUri}}\n\nProvide the extracted information in the following format:\n{\n  "licensePlate": "<license plate number>",
  "location": "Bangalore",
  "date": "<date of incident>",
  "time": "<time of incident>",
  "incidentDescription": "<brief description of the incident>"
}`,
});

const analyzeUploadedVideoAndReportFlow = ai.defineFlow(
  {
    name: 'analyzeUploadedVideoAndReportFlow',
    inputSchema: AnalyzeUploadedVideoAndReportInputSchema,
    outputSchema: AnalyzeUploadedVideoAndReportOutputSchema,
  },
  async input => {
    const {output} = await analyzeVideoPrompt(input);
    return output!;
  }
);
