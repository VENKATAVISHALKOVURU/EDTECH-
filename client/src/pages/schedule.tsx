import { useEvents } from "@/hooks/use-events";
import { Layout } from "@/components/layout";
import { EventCard } from "@/components/event-card";
import { useRole } from "@/hooks/use-role";
import { format } from "date-fns";
import { Calendar as CalendarIcon, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Schedule() {
  const { data: events, isLoading } = useEvents();
  const { role } = useRole();
  const isFaculty = role === "faculty";

  // Group events by date
  const groupedEvents = events?.reduce((acc, event) => {
    const date = format(new Date(event.startTime), "yyyy-MM-dd");
    if (!acc[date]) acc[date] = [];
    acc[date].push(event);
    return acc;
  }, {} as Record<string, typeof events>) || {};

  const sortedDates = Object.keys(groupedEvents).sort();

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold font-display text-gray-900">Schedule</h1>
            <p className="text-muted-foreground mt-1">Your academic timeline.</p>
          </div>
          <Button variant="outline" className="gap-2">
            <Filter className="h-4 w-4" />
            Filter
          </Button>
        </div>

        {isLoading ? (
          <div className="space-y-8">
             {[1, 2, 3].map(i => (
               <div key={i} className="space-y-4">
                 <div className="h-8 w-32 bg-gray-200 rounded animate-pulse" />
                 <div className="h-40 bg-gray-100 rounded-2xl animate-pulse" />
               </div>
             ))}
          </div>
        ) : sortedDates.length > 0 ? (
          <div className="space-y-12">
            {sortedDates.map(date => (
              <div key={date} className="relative pl-8 md:pl-0">
                {/* Timeline line for mobile */}
                <div className="absolute left-3 top-0 bottom-0 w-px bg-gray-200 md:hidden" />
                
                <div className="sticky top-0 z-10 bg-gray-50/95 backdrop-blur py-2 mb-4 flex items-center gap-3">
                  <div className="h-3 w-3 rounded-full bg-primary md:hidden absolute -left-[5px]" />
                  <CalendarIcon className="h-5 w-5 text-primary" />
                  <h2 className="text-lg font-bold text-gray-900">
                    {format(new Date(date), "EEEE, MMMM do, yyyy")}
                  </h2>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {groupedEvents[date].map(event => (
                    <EventCard key={event.id} event={event} isFaculty={isFaculty} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            No events scheduled.
          </div>
        )}
      </div>
    </Layout>
  );
}
