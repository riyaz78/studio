import { config } from 'dotenv';
config();

import '@/ai/flows/report-driving-incident.ts';
import '@/ai/flows/analyze-uploaded-video-and-report.ts';
import '@/ai/flows/detect-parking-incident.ts';
