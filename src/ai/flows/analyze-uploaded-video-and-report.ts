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
  licensePlate: z.object({
    number: z.string().describe('The license plate number of the vehicle involved.'),
    box: z
      .object({
        x: z.number().describe('The x-coordinate of the top-left corner of the bounding box (percentage).'),
        y: z.number().describe('The y-coordinate of the top-left corner of the bounding box (percentage).'),
        width: z.number().describe('The width of the bounding box (percentage).'),
        height: z.number().describe('The height of the bounding box (percentage).'),
      })
      .describe('A bounding box around the license plate.'),
  }),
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
  prompt: `You are an AI assistant specializing in analyzing car incident videos. If the video does not show a clear incident, generate a realistic but simulated incident report based on the context.

You will analyze the provided video and extract the following information:
- License plate number of the other vehicle involved and a bounding box for it.
- Location of the incident (default to Bangalore).
- Date and time of the incident.
- A brief description of the incident.

Bounding box coordinates (x, y, width, height) should be percentages of the total video dimensions.

Analyze the following video:
{{media url=videoDataUri}}

Provide the extracted information in the required JSON format.`,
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
