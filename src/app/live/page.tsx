"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { PageHeader } from "@/components/page-header";
import { Loader2, Calendar, Clock, MapPin, Car, ScrollText, Siren, Hospital, PhoneOutgoing } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type Report = {
  licensePlate: string;
  timestamp: string;
  location: string;
  eventDescription: string;
  severity: 'minor' | 'moderate' | 'severe';
};

const nearbyHospitals = [
  { name: "City Central Hospital", distance: "2.5 km", eta: "8 min" },
  { name: "St. Mary's Medical Center", distance: "4.1 km", eta: "12 min" },
  { name: "General Hospital of Bangalore", distance: "5.8 km", eta: "15 min" },
];


export default function LivePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [report, setReport] = useState<Report | null>(null);
  const [emergencyState, setEmergencyState] = useState<'idle' | 'contacting' | 'contacted'>('idle');

  const dashcamImage = PlaceHolderImages.find(img => img.id === 'dashcam-view');

  const handleSimulateIncident = () => {
    setIsLoading(true);
    setReport(null);
    setEmergencyState('idle');
    
    // Simulate AI analysis delay
    setTimeout(() => {
      const newReport: Report = {
        licensePlate: "KA-01-MM-1234",
        timestamp: new Date().toLocaleString(),
        location: "Bangalore, India",
        eventDescription: "A severe head-on collision with a truck has occurred. Vehicle has sustained major front-end damage and airbags have deployed.",
        severity: 'severe'
      };
      setReport(newReport);
      
      // If incident is severe, trigger emergency response flow
      if (newReport.severity === 'severe') {
        setEmergencyState('contacting');
        // Simulate contacting emergency services
        setTimeout(() => {
          setEmergencyState('contacted');
        }, 2500);
      }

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
                "Simulate Severe Incident"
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
      </div>
    </div>
  );
}
