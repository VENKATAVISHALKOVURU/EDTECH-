import { useState, useEffect } from "react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useMarkAttendance } from "@/hooks/use-attendance";
import { QrCode, MapPin, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function QrScanner() {
  const [manualCode, setManualCode] = useState("");
  const [status, setStatus] = useState<"idle" | "scanning" | "success" | "error">("idle");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const markAttendance = useMarkAttendance();

  useEffect(() => {
    // Get location immediately
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => console.error("Location error:", error)
      );
    }
  }, []);

  const handleSimulateScan = async () => {
    if (!manualCode) return;
    setStatus("scanning");

    // Simulate network/scanning delay
    await new Promise(r => setTimeout(r, 1500));

    try {
      await markAttendance.mutateAsync({
        eventId: 1, // Mock event ID for demo, real app would parse this from QR
        qrCode: manualCode,
        lat: location?.lat || 0,
        lng: location?.lng || 0
      });
      setStatus("success");
    } catch (error) {
      setStatus("error");
    }
  };

  return (
    <Layout>
      <div className="max-w-md mx-auto space-y-8 text-center pt-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-gray-900">Scan Attendance</h1>
          <p className="text-muted-foreground mt-1">
            Ensure you are in the classroom before scanning.
          </p>
        </div>

        <Card className="p-8 border-2 border-dashed border-gray-300 bg-gray-50/50 relative overflow-hidden">
          {status === "idle" && (
            <div className="space-y-6">
              <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto shadow-sm border border-border">
                <QrCode className="h-10 w-10 text-primary" />
              </div>
              
              <div className="space-y-2">
                <p className="text-sm font-medium">Camera access required</p>
                <div className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  {location ? "Location Verified" : "Locating..."}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200/50">
                <p className="text-xs text-muted-foreground mb-3 uppercase tracking-wider font-semibold">Simulation Mode</p>
                <div className="flex gap-2">
                  <Input 
                    placeholder="Enter Code (e.g. 123456)" 
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    className="bg-white"
                  />
                  <Button onClick={handleSimulateScan} disabled={!manualCode}>
                    Mark
                  </Button>
                </div>
              </div>
            </div>
          )}

          {status === "scanning" && (
            <div className="py-12 flex flex-col items-center">
              <Loader2 className="h-12 w-12 text-primary animate-spin mb-4" />
              <p className="font-medium animate-pulse">Verifying location & code...</p>
            </div>
          )}

          {status === "success" && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-8 flex flex-col items-center text-green-600"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <CheckCircle className="h-10 w-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Attendance Marked!</h3>
              <p className="text-gray-500 mt-2">You have been successfully checked in.</p>
              <Button variant="outline" className="mt-6" onClick={() => { setStatus("idle"); setManualCode(""); }}>
                Scan Another
              </Button>
            </motion.div>
          )}

          {status === "error" && (
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="py-8 flex flex-col items-center text-red-600"
            >
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <AlertCircle className="h-10 w-10" />
              </div>
              <h3 className="text-xl font-bold text-gray-900">Check-in Failed</h3>
              <p className="text-gray-500 mt-2">Invalid code or location mismatch.</p>
              <Button variant="outline" className="mt-6" onClick={() => setStatus("idle")}>
                Try Again
              </Button>
            </motion.div>
          )}
        </Card>
      </div>
    </Layout>
  );
}
