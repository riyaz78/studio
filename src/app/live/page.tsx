"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PageHeader } from "@/components/page-header";
import { Loader2, Calendar, Clock, MapPin, Car, ScrollText, Siren, Hospital, PhoneOutgoing, AlertTriangle, UploadCloud, FileVideo } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { reportDrivingIncident } from "@/lib/actions/ai";
import type { ReportDrivingIncidentOutput } from "@/ai/flows/report-driving-incident";

const nearbyHospitals = [
  { name: "City Central Hospital", distance: "2.5 km", eta: "8 min" },
  { name: "St. Mary's Medical Center", distance: "4.1 km", eta: "12 min" },
  { name: "General Hospital of Bangalore", distance: "5.8 km", eta: "15 min" },
];


export default function LivePage() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<ReportDrivingIncidentOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [emergencyState, setEmergencyState] = useState<'idle' | 'contacting' | 'contacted'>('idle');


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
    setEmergencyState('idle');

    try {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = async () => {
        const base64Data = reader.result as string;
        const result = await reportDrivingIncident(base64Data);
        if (result.success) {
          setReport(result.data);
          if (result.data.severity === 'severe') {
            setEmergencyState('contacting');
            setTimeout(() => {
              setEmergencyState('contacted');
            }, 2500);
          }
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

  return (
    <div className="flex flex-col h-full bg-background">
      <PageHeader title="Live Feed" />
      <div className="flex-1 overflow-auto p-4 lg:p-6 space-y-6">
        <Card className="overflow-hidden shadow-lg">
          <CardHeader>
            <CardTitle>Onboard Camera</CardTitle>
            <CardDescription>Upload a video to simulate a real-time incident.</CardDescription>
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
               {!videoUrl && (
                  <div className="absolute top-2 right-2 flex items-center gap-2 bg-black/50 text-white px-2 py-1 rounded-md text-sm">
                    OFFLINE
                  </div>
               )}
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
              {isLoading ? "Analyzing..." : videoUrl ? "Upload Another Video" : "Upload Video & Analyze"}
            </Button>
          </CardContent>
        </Card>

        {isLoading && (
          <Card className="shadow-lg">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-primary">
                    <Loader2 className="animate-spin" />
                    Analyzing Incident...
                </CardTitle>
                <CardDescription>The AI is processing the video to generate a report. Please wait.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <div className="h-4 bg-muted rounded w-full animate-pulse"></div>
              <div className="h-4 bg-muted rounded w-full animate-pulse delay-75"></div>
              <div className="h-4 bg-muted rounded w-3/4 animate-pulse delay-150"></div>
            </CardContent>
          </Card>
        )}
        
        {error && !report && (
            <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertTitle>Analysis Failed</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {report && (
          <>
            <Card className="shadow-lg animate-in fade-in-50">
              <CardHeader>
                <CardTitle>AI Incident Report</CardTitle>
                <CardDescription>Automatically generated analysis of the simulated event.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                  <Alert variant={report.severity === 'severe' ? 'destructive' : 'default'}>
                    <Siren className="h-4 w-4" />
                    <AlertTitle>Severity: {report.severity.charAt(0).toUpperCase() + report.severity.slice(1)}</AlertTitle>
                  </Alert>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                          <Car className="text-primary"/>
                          <div>
                              <p className="text-muted-foreground">License Plate</p>
                              <p className="font-mono font-semibold">{report.licensePlate}</p>
                          </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                          <MapPin className="text-primary"/>
                          <div>
                              <p className="text-muted-foreground">Location</p>
                              <p className="font-medium">{report.location}</p>
                          </div>
                      </div>
                      <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                          <Calendar className="text-primary"/>
                          <div>
                              <p className="text-muted-foreground">Date & Time</p>
                              <p className="font-medium">{report.timestamp}</p>
                          </div>
                      </div>
                       <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                          <Clock className="text-primary"/>
                          <div>
                              <p className="text-muted-foreground">Time</p>
                              <p className="font-medium">{new Date().toLocaleTimeString()}</p>
                          </div>
                      </div>
                  </div>

                  <Separator />

                  <div className="space-y-2">
                      <div className="flex items-center gap-3">
                           <ScrollText className="text-primary"/>
                           <h4 className="font-semibold">Event Description</h4>
                      </div>
                      <p className="text-foreground/80 text-sm leading-relaxed bg-secondary/50 p-3 rounded-lg">{report.eventDescription}</p>
                  </div>
              </CardContent>
            </Card>

            {emergencyState !== 'idle' && (
              <Card className="shadow-lg animate-in fade-in-50 border-destructive">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-destructive">
                    <Siren />
                    Emergency Response
                  </CardTitle>
                  <CardDescription>
                    {emergencyState === 'contacting' ? 'Contacting nearest emergency services...' : 'Emergency services have been notified.'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {emergencyState === 'contacting' && (
                     <div className="flex items-center gap-3 text-lg font-medium text-destructive">
                        <Loader2 className="animate-spin" />
                        <p>Dispatching ambulance...</p>
                    </div>
                  )}
                   {emergencyState === 'contacted' && (
                    <div className="space-y-4">
                       <Alert variant="destructive">
                         <PhoneOutgoing className="h-4 w-4" />
                         <AlertTitle>Ambulance Dispatched</AlertTitle>
                         <AlertDescription>First responders are on their way. Estimated arrival: 5-7 minutes.</AlertDescription>
                       </Alert>
                       <h4 className="font-semibold">Nearby Hospitals</h4>
                       <ul className="space-y-3">
                        {nearbyHospitals.map(hospital => (
                          <li key={hospital.name} className="flex items-center justify-between p-3 bg-secondary/50 rounded-lg">
                            <div className="flex items-center gap-3">
                              <Hospital className="text-primary" />
                              <div>
                                <p className="font-medium">{hospital.name}</p>
                                <p className="text-sm text-muted-foreground">{hospital.distance} away</p>
                              </div>
                            </div>
                            <div className="text-right">
                                <p className="font-semibold">{hospital.eta}</p>
                                <p className="text-sm text-muted-foreground">ETA</p>
                            </div>
                          </li>
                        ))}
                       </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </>
        )}
         {!isLoading && !report && !error && !videoUrl && (
            <div className="text-center text-muted-foreground p-8 border rounded-lg border-dashed">
                <p>Upload a video to simulate an incident and generate an AI report.</p>
            </div>
         )}
      </div>
    </div>
  );
}
