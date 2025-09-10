"use server";

import { analyzeUploadedVideoAndReport, AnalyzeUploadedVideoAndReportOutput } from "@/ai/flows/analyze-uploaded-video-and-report";
import { detectParkingIncident as detectParkingIncidentFlow, DetectParkingIncidentOutput } from "@/ai/flows/detect-parking-incident";

export async function analyzeVideo(videoDataUri: string): Promise<{ success: true; data: AnalyzeUploadedVideoAndReportOutput } | { success: false; error: string }> {
  try {
    if (!videoDataUri) {
      throw new Error("Video data is missing.");
    }
    const result = await analyzeUploadedVideoAndReport({ videoDataUri });
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : "An unknown error occurred during analysis.";
    return { success: false, error: errorMessage };
  }
}

export async function detectParkingIncident(videoDataUri: string): Promise<{ success: true; data: DetectParkingIncidentOutput } | { success: false; error: string }> {
    try {
      if (!videoDataUri) {
        throw new Error("Video data is missing.");
      }
      const result = await detectParkingIncidentFlow({ videoDataUri });
      return { success: true, data: result };
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred during parking incident detection.";
      return { success: false, error: errorMessage };
    }
}
