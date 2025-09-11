"use client";

import { useState, useRef } from "react";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { analyzeVideo } from "@/lib/actions/ai";
import type { AnalyzeUploadedVideoAndReportOutput } from "@/ai/flows/analyze-uploaded-video-and-report";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { UploadCloud, Loader2, Car, MapPin, Calendar, Clock, ScrollText, AlertTriangle, FileVideo } from "lucide-react";
import { Separator } from "@/components/ui/separator";

export default function UploadPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState<AnalyzeUploadedVideoAndReportOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("video/")) {
      toast({
        variant: "destructive",
        title: "Invalid File Type",
        description: "Please upload a valid video file.",
      });
      return;
    }

    setVideoUrl(URL.createObjectURL(file));
    setIsLoading(true);
    setAnalysisResult(null);
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Data = reader.result as string;
        const result = await analyzeVideo(base64Data);
        if (result.success) {
          const now = new Date();
          const updatedData = {
            ...result.data,
            date: now.toLocaleDateString(),
            time: now.toLocaleTimeString(),
          };
          setAnalysisResult(updatedData);
        } else {
          setError(result.error);
        }
        setIsLoading(false);
      };
      reader.onerror = () => {
        setError("Failed to read the video file.");
        setIsLoading(false);
      };
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "An unexpected error occurred.";
      setError(errorMessage);
      setIsLoading(false);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };
  
  const boundingBox = analysisResult?.licensePlate?.box;

  return (
    <div className="flex flex-col h-full bg-background">
      <PageHeader title="Upload Footage" />
      <div className="flex-1 overflow-auto p-4 lg:p-6">
        <Card className="w-full max-w-4xl mx-auto shadow-lg">
          <CardHeader>
            <CardTitle>Manual Incident Report</CardTitle>
            <CardDescription>Upload a video of an incident for automatic AI analysis.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6 items-start">
              {/* Left Column: Upload and Preview */}
              <div className="space-y-4">
                <Input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  accept="video/*"
                  disabled={isLoading}
                />
                <Button onClick={handleUploadClick} disabled={isLoading} className="w-full" size="lg">
                  <UploadCloud className="mr-2" />
                  {isLoading ? "Analyzing..." : (videoUrl ? "Upload another video" : "Choose Video & Analyze")}
                </Button>
                <div className="aspect-video w-full bg-muted rounded-lg flex items-center justify-center border border-dashed overflow-hidden relative">
                  {videoUrl ? (
                    <>
                      <video src={videoUrl} controls className="w-full h-full object-contain" />
                       {boundingBox && (
                        <div
                          className="absolute border-2 border-red-500 bg-red-500/20"
                          style={{
                            left: `${boundingBox.x}%`,
                            top: `${boundingBox.y}%`,
                            width: `${boundingBox.width}%`,
                            height: `${boundingBox.height}%`,
                          }}
                        >
                          <span className="absolute -top-6 left-0 text-xs font-semibold text-white bg-red-500 px-1.5 py-0.5 rounded-sm">
                            {analysisResult?.licensePlate.number}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center text-muted-foreground p-4">
                      <FileVideo className="mx-auto h-12 w-12" />
                      <p className="mt-2 text-sm">Your video preview will appear here.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Analysis Results */}
              <div className="space-y-4">
                <h3 className="font-semibold text-lg">Analysis Report</h3>
                {isLoading && (
                  <div className="p-4 border rounded-lg space-y-4">
                    <div className="flex items-center gap-2 text-primary">
                        <Loader2 className="animate-spin" />
                        <p className="font-medium">Analyzing video... Please wait.</p>
                    </div>
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-24 w-full" />
                  </div>
                )}
                {error && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Analysis Failed</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                {analysisResult && (
                  <Card className="animate-in fade-in-50 bg-secondary/30">
                    <CardContent className="p-4 space-y-4">
                        <div className="flex items-center gap-3">
                            <Car className="text-primary"/>
                            <div>
                                <p className="text-sm text-muted-foreground">License Plate</p>
                                <p className="font-mono font-semibold text-base">{analysisResult.licensePlate.number}</p>
                            </div>
                        </div>
                        <Separator />
                         <div className="flex items-center gap-3">
                            <MapPin className="text-primary"/>
                            <div>
                                <p className="text-sm text-muted-foreground">Location</p>
                                <p className="font-medium">{analysisResult.location}</p>
                            </div>
                        </div>
                        <Separator />
                         <div className="grid grid-cols-2 gap-4">
                             <div className="flex items-center gap-3">
                                <Calendar className="text-primary"/>
                                <div>
                                    <p className="text-sm text-muted-foreground">Date</p>
                                    <p className="font-medium">{analysisResult.date}</p>
                                </div>
                            </div>
                             <div className="flex items-center gap-3">
                                <Clock className="text-primary"/>
                                <div>
                                    <p className="text-sm text-muted-foreground">Time</p>
                                    <p className="font-medium">{analysisResult.time}</p>
                                </div>
                            </div>
                         </div>
                        <Separator />
                        <div className="space-y-2">
                             <div className="flex items-center gap-3">
                                 <ScrollText className="text-primary"/>
                                 <h4 className="font-semibold">Incident Description</h4>
                            </div>
                            <p className="text-foreground/80 text-sm leading-relaxed">{analysisResult.incidentDescription}</p>
                        </div>
                    </CardContent>
                  </Card>
                )}
                 {!isLoading && !analysisResult && !error && (
                    <div className="p-4 border rounded-lg text-center text-muted-foreground">
                        <p>Upload a video to see the AI analysis results.</p>
                    </div>
                 )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
