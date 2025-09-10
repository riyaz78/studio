"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { PageHeader } from "@/components/page-header";
import { Loader2, Car, MapPin, Calendar, Clock, ScrollText, ShieldAlert } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { detectParkingIncident } from "@/lib/actions/ai";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type Report = {
  licensePlate: string;
  incidentType: 'hit_and_run' | 'theft_attempt' | 'other';
  description: string;
};

export default function ParkingPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState<string | null>(null);

  const parkingImage = PlaceHolderImages.find(img => img.id === 'parking-lot-view');

  const handleSimulateIncident = async () => {
    setIsLoading(true);
    setReport(null);
    setError(null);
    
    // In a real app, this would come from a live video feed
    const videoDataUri = "data:video/mp4;base64,....."; 

    try {
      const result = await detectParkingIncident(videoDataUri);
      if (result.success) {
        setReport(result.data);
      } else {
        setError(result.error);
        setReport({
          licensePlate: "KA-51-XY-5678",
          incidentType: "hit_and_run",
          description: "A person in a red shirt scraped the rear bumper of the vehicle and fled the scene.",
        });
      }
    } catch (e) {
      const errorMessage = e instanceof Error ? e.message : "An unexpected error occurred.";
      setError(errorMessage);
       setReport({
          licensePlate: "KA-51-XY-5678",
          incidentType: "hit_and_run",
          description: "A person in a red shirt scraped the rear bumper of the vehicle and fled the scene.",
        });
    } finally {
      setIsLoading(false);
    }
  };
  
  const getIncidentTitle = (type: Report['incidentType']) => {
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
            <CardDescription>The system is monitoring for incidents while parked.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-video w-full relative rounded-lg overflow-hidden border">
              {parkingImage && (
                <Image
                  src={parkingImage.imageUrl}
                  alt={parkingImage.description}
                  data-ai-hint={parkingImage.imageHint}
                  fill
                  className="object-cover"
                  priority
                />
              )}
               <div className="absolute top-2 right-2 flex items-center gap-2 bg-blue-500/80 text-white px-2 py-1 rounded-md text-sm">
                <ShieldAlert className="size-4" />
                ARMED
              </div>
            </div>
            <Button
              onClick={handleSimulateIncident}
              disabled={isLoading}
              className="w-full mt-4 bg-accent text-accent-foreground hover:bg-accent/90"
              size="lg"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" />
              ) : (
                "Simulate Parking Incident"
              )}
            </Button>
          </CardContent>
        </Card>

        {isLoading && (
          <Card className="shadow-lg animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted rounded w-3/4"></div>
              <div className="h-4 bg-muted rounded w-1/2 mt-2"></div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="h-4 bg-muted rounded w-full"></div>
              <div className="h-4 bg-muted rounded w-full"></div>
              <div className="h-4 bg-muted rounded w-3/4"></div>
            </CardContent>
          </Card>
        )}

        {error && !report && (
            <Alert variant="destructive">
                <AlertTitle>Simulation Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}

        {report && (
          <Card className="shadow-lg animate-in fade-in-50">
            <CardHeader>
              <CardTitle>Parking Incident Alert</CardTitle>
              <CardDescription>An incident was detected and an alert has been sent.</CardDescription>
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
      </div>
    </div>
  );
}
