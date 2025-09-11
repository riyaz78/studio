"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Loader2, Car, ScrollText, ShieldAlert, AlertTriangle, UploadCloud, FileVideo } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { detectParkingIncident } from "@/lib/actions/ai";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import type { DetectParkingIncidentOutput } from "@/ai/flows/detect-parking-incident";

export default function ParkingPage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<DetectParkingIncidentOutput | null>(null);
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
    setReport(null);
    setError(null);

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Data = reader.result as string;
        const result = await detectParkingIncident(base64Data);
        if (result.success) {
          setReport(result.data);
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
  
  const getIncidentTitle = (type: DetectParkingIncidentOutput['incidentType']) => {
    switch (type) {
        case 'hit_and_run': return 'Hit and Run Detected';
        case 'theft_attempt': return 'Theft Attempt Detected';
        default: return 'Incident Detected';
    }
  }

  return (
    <div className="flex flex-col h-full bg-background">
      <PageHeader title="Parking Guard" />
      <div className="flex-1 overflow-auto p-4 lg:p-6 space-y-6">
        <Card className="overflow-hidden shadow-lg">
          <CardHeader>
            <CardTitle>Parking Surveillance</CardTitle>
            <CardDescription>Upload a video to check for parking incidents.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-video w-full relative rounded-lg overflow-hidden border border-dashed flex items-center justify-center bg-muted">
              {videoUrl ? (
                  <video src={videoUrl} controls className="w-full h-full object-contain" />
                ) : (
                  <div className="text-center text-muted-foreground p-4">
                    <FileVideo className="mx-auto h-12 w-12" />
                    <p className="mt-2 text-sm">Upload a video to begin analysis.</p>
                  </div>
              )}
               <div className="absolute top-2 right-2 flex items-center gap-2 bg-blue-500/80 text-white px-2 py-1 rounded-md text-sm">
                <ShieldAlert className="size-4" />
                ARMED
              </div>
            </div>
            <Input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept="video/*"
                disabled={isLoading}
              />
            <Button
              onClick={handleUploadClick}
              disabled={isLoading}
              className="w-full mt-4"
              size="lg"
            >
               <UploadCloud className="mr-2" />
              {isLoading ? (
                "Analyzing..."
              ) : (
                videoUrl ? "Upload Another Video" : "Upload Video & Analyze"
              )}
            </Button>
          </CardContent>
        </Card>

        {isLoading && (
          <Card className="shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                    <Loader2 className="animate-spin" />
                    Analyzing Footage...
                </CardTitle>
                <CardDescription>The AI is scanning the video for parking incidents.</CardDescription>
            </CardHeader>
          </Card>
        )}

        {error && !report && (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Analysis Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {report && (
          <Card className="shadow-lg animate-in fade-in-50">
            <CardHeader>
              <CardTitle>Parking Incident Alert</CardTitle>
              <CardDescription>An incident was detected and an alert has been generated.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <Alert variant="destructive">
                    <ShieldAlert className="h-4 w-4" />
                    <AlertTitle>{getIncidentTitle(report.incidentType)}</AlertTitle>
                </Alert>

                <div className="space-y-4 text-sm">
                    <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                        <Car className="text-primary"/>
                        <div>
                            <p className="text-muted-foreground">Suspect Vehicle Plate</p>
                            <p className="font-mono font-semibold">{report.licensePlate}</p>
                        </div>
                    </div>
                </div>

                <Separator />

                <div className="space-y-2">
                    <div className="flex items-center gap-3">
                         <ScrollText className="text-primary"/>
                         <h4 className="font-semibold">Incident Details</h4>
                    </div>
                    <p className="text-foreground/80 text-sm leading-relaxed bg-secondary/50 p-3 rounded-lg">{report.description}</p>
                </div>
                 <Alert>
                    <AlertTitle>Owner Notified</AlertTitle>
                    <AlertDescription>An alert with these details has been sent to the vehicle owner via SMS and email.</AlertDescription>
                </Alert>
            </CardContent>
          </Card>
        )}

        {!isLoading && !report && !error && !videoUrl && (
          <div className="text-center text-muted-foreground p-8 border rounded-lg border-dashed">
              <p>Upload a video to scan for hit & runs or theft attempts.</p>
          </div>
        )}

      </div>
    </div>
  );
}
