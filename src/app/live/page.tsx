"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { PageHeader } from "@/components/page-header";
import { Loader2, Calendar, Clock, MapPin, Car, ScrollText } from "lucide-react";
import { Separator } from "@/components/ui/separator";

type Report = {
  licensePlate: string;
  timestamp: string;
  location: string;
  eventDescription: string;
};

export default function LivePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<Report | null>(null);

  const dashcamImage = PlaceHolderImages.find(img => img.id === 'dashcam-view');

  const handleSimulateIncident = () => {
    setIsLoading(true);
    setReport(null);
    setTimeout(() => {
      setReport({
        licensePlate: "KA-01-AB-1234",
        timestamp: new Date().toLocaleString(),
        location: "Bangalore, India",
        eventDescription: "A minor collision occurred at a traffic intersection. The other vehicle, a white sedan, ran a red light and scraped against the front bumper of this vehicle.",
      });
      setIsLoading(false);
    }, 3000);
  };

  return (
    <div className="flex flex-col h-full bg-background">
      <PageHeader title="Live Feed" />
      <div className="flex-1 overflow-auto p-4 lg:p-6 space-y-6">
        <Card className="overflow-hidden shadow-lg">
          <CardHeader>
            <CardTitle>Onboard Camera</CardTitle>
            <CardDescription>Real-time feed from the primary dashcam.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="aspect-video w-full relative rounded-lg overflow-hidden border">
              {dashcamImage && (
                <Image
                  src={dashcamImage.imageUrl}
                  alt={dashcamImage.description}
                  data-ai-hint={dashcamImage.imageHint}
                  fill
                  className="object-cover"
                  priority
                />
              )}
              <div className="absolute top-2 right-2 flex items-center gap-2 bg-black/50 text-white px-2 py-1 rounded-md text-sm">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
                LIVE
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
                "Simulate Incident"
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

        {report && (
          <Card className="shadow-lg animate-in fade-in-50">
            <CardHeader>
              <CardTitle>AI Incident Report</CardTitle>
              <CardDescription>Automatically generated analysis of the simulated event.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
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
                            <p className="text-muted-foreground">Date</p>
                            <p className="font-medium">{new Date(report.timestamp).toLocaleDateString()}</p>
                        </div>
                    </div>
                     <div className="flex items-center gap-3 p-3 bg-secondary/50 rounded-lg">
                        <Clock className="text-primary"/>
                        <div>
                            <p className="text-muted-foreground">Time</p>
                            <p className="font-medium">{new Date(report.timestamp).toLocaleTimeString()}</p>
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
        )}
      </div>
    </div>
  );
}
