import { config } from 'dotenv';
config();

import '@/ai/flows/report-driving-incident.ts';
import '@/ai/flows/analyze-uploaded-video-and-report.ts';