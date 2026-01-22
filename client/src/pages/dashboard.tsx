import { useAuth } from "@/hooks/use-auth";
import { useRole } from "@/hooks/use-role";
import { useEvents } from "@/hooks/use-events";
import { EventCard } from "@/components/event-card";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Sparkles, ArrowRight, Calendar, Users, Activity } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { user } = useAuth();
  const { role } = useRole();
  const isFaculty = role === "faculty";
  const { data: events, isLoading } = useEvents();

  // Filter for today's events or upcoming
  const upcomingEvents = events?.filter(e => new Date(e.startTime) > new Date()) || [];
  const today = new Date();
  const todaysEvents = events?.filter(e => {
    const d = new Date(e.startTime);
    return d.getDate() === today.getDate() && d.getMonth() === today.getMonth();
  }) || [];

  return (
    <Layout>
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold font-display tracking-tight text-gray-900">
              Good Morning, {user?.firstName}
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening in your academic world today.
            </p>
          </div>
          {isFaculty && (
            <Link href="/create">
              <Button className="shadow-lg shadow-primary/25">
                <Sparkles className="mr-2 h-4 w-4" />
                Create New Session
              </Button>
            </Link>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: "Today's Sessions", value: todaysEvents.length, icon: Calendar, color: "text-blue-600 bg-blue-50" },
            { label: "Active Students", value: "124", icon: Users, color: "text-purple-600 bg-purple-50" },
            { label: "Average Attendance", value: "92%", icon: Activity, color: "text-green-600 bg-green-50" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white p-6 rounded-2xl border border-border shadow-sm flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
                <p className="text-3xl font-bold font-display mt-1">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.color}`}>
                <stat.icon className="h-6 w-6" />
              </div>
            </div>
          ))}
        </div>

        {/* Main Content Area */}
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Upcoming Feed */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold font-display">Upcoming Sessions</h2>
              <Link href="/schedule">
                <Button variant="ghost" className="text-primary hover:text-primary/80">
                  View Schedule <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>

            {isLoading ? (
              <div className="space-y-4">
                {[1, 2].map(i => (
                  <div key={i} className="h-48 bg-gray-100 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : upcomingEvents.length > 0 ? (
              <div className="grid gap-6">
                {upcomingEvents.map(event => (
                  <EventCard key={event.id} event={event} isFaculty={isFaculty} />
                ))}
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-12 text-center border border-dashed border-gray-300">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-8 w-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900">No upcoming sessions</h3>
                <p className="text-gray-500 mt-1">You're all caught up for now.</p>
              </div>
            )}
          </div>

          {/* Sidebar / AI Insights */}
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-primary to-indigo-600 rounded-2xl p-6 text-white shadow-lg">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-yellow-300" />
                <h3 className="font-bold">AI Insight</h3>
              </div>
              <p className="text-white/90 text-sm leading-relaxed">
                Based on recent attendance patterns, student engagement peaks during practical workshops on Tuesdays. Consider adding more interactive sessions.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-border p-6">
              <h3 className="font-bold font-display mb-4">Pending Tasks</h3>
              <div className="space-y-4">
                {[1, 2, 3].map((_, i) => (
                  <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors cursor-pointer">
                    <div className="mt-0.5 w-5 h-5 rounded border border-gray-300" />
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">Review project proposals</p>
                      <p className="text-xs text-muted-foreground mt-0.5">Due tomorrow</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
