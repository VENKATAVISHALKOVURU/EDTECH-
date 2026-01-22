import { useState } from "react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, QrCode, CheckCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useGenerateQr, useApproveEvent } from "@/hooks/use-events";
import QRCode from "react-qr-code";
import type { Event } from "@shared/schema";

interface EventCardProps {
  event: Event;
  isFaculty: boolean;
  onAttendanceClick?: () => void;
}

export function EventCard({ event, isFaculty }: EventCardProps) {
  const [showQr, setShowQr] = useState(false);
  const generateQr = useGenerateQr();
  const approveEvent = useApproveEvent();
  const [qrValue, setQrValue] = useState<string | null>(event.qrCode || null);

  const handleShowQr = async () => {
    if (qrValue) {
      setShowQr(true);
      return;
    }
    
    try {
      const result = await generateQr.mutateAsync(event.id);
      setQrValue(result.qrCode);
      setShowQr(true);
    } catch (error) {
      console.error(error);
    }
  };

  const statusColors = {
    approved: "bg-green-100 text-green-700 border-green-200",
    pending: "bg-amber-100 text-amber-700 border-amber-200",
    completed: "bg-gray-100 text-gray-700 border-gray-200",
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="group relative bg-white rounded-2xl p-6 shadow-sm border border-border/50 hover:shadow-lg transition-all duration-300 overflow-hidden"
    >
      <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary to-accent opacity-0 group-hover:opacity-100 transition-opacity" />
      
      <div className="flex justify-between items-start mb-4">
        <div>
          <Badge variant="outline" className={`mb-2 capitalize ${statusColors[event.status as keyof typeof statusColors] || ""}`}>
            {event.status}
          </Badge>
          <Badge variant="secondary" className="ml-2 capitalize">
            {event.type}
          </Badge>
          <h3 className="text-xl font-bold text-foreground font-display mt-1">{event.title}</h3>
        </div>
        
        {isFaculty && event.status === "pending" && (
          <Button 
            size="sm" 
            onClick={() => approveEvent.mutate(event.id)} 
            disabled={approveEvent.isPending}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {approveEvent.isPending ? "Approving..." : "Approve"}
          </Button>
        )}
      </div>

      <div className="space-y-3 text-sm text-muted-foreground mb-6">
        <div className="flex items-center gap-2">
          <Calendar className="h-4 w-4 text-primary" />
          <span>{format(new Date(event.startTime), "PPP")} • {format(new Date(event.startTime), "p")} - {format(new Date(event.endTime), "p")}</span>
        </div>
        {event.locationLat && (
          <div className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-accent" />
            <span>Campus Location</span>
          </div>
        )}
        <p className="line-clamp-2">{event.description}</p>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-border/50">
        {isFaculty ? (
          <>
            <Dialog open={showQr} onOpenChange={setShowQr}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" onClick={handleShowQr} className="gap-2">
                  <QrCode className="h-4 w-4" />
                  Show QR
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md flex flex-col items-center justify-center p-10">
                <DialogHeader>
                  <DialogTitle className="text-center mb-4">Scan for Attendance</DialogTitle>
                </DialogHeader>
                <div className="bg-white p-4 rounded-xl shadow-inner border">
                  {qrValue && (
                    <QRCode
                      size={256}
                      style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                      value={qrValue}
                      viewBox={`0 0 256 256`}
                    />
                  )}
                </div>
                <p className="text-sm text-muted-foreground mt-4 text-center">
                  Students can scan this code to mark their attendance for {event.title}.
                </p>
              </DialogContent>
            </Dialog>

            <Button variant="ghost" size="sm" className="gap-2">
              <Users className="h-4 w-4" />
              View Attendance
            </Button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 text-sm font-medium text-emerald-600">
               {/* Placeholder logic for student view */}
               <CheckCircle className="h-4 w-4" />
               Registered
            </div>
            <Button variant="ghost" size="sm" disabled>
              View Details
            </Button>
          </>
        )}
      </div>
    </motion.div>
  );
}
