"use server";

import { analyzeUploadedVideoAndReport, AnalyzeUploadedVideoAndReportOutput } from "@/ai/flows/analyze-uploaded-video-and-report";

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
