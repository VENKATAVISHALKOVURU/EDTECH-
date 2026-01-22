import { useState } from "react";
import { Layout } from "@/components/layout";
import { useAiParseEvent } from "@/hooks/use-ai";
import { useCreateEvent } from "@/hooks/use-events";
import { useAuth } from "@/hooks/use-auth";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Sparkles, Loader2, Calendar as CalIcon } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { format } from "date-fns";

export default function CreateSession() {
  const [description, setDescription] = useState("");
  const [parsedData, setParsedData] = useState<any>(null);
  const { mutate: parseEvent, isPending: isParsing } = useAiParseEvent();
  const { mutate: createEvent, isPending: isCreating } = useCreateEvent();
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const handleParse = () => {
    if (!description.trim()) return;
    parseEvent(description, {
      onSuccess: (data) => setParsedData(data),
    });
  };

  const handleSubmit = () => {
    if (!parsedData || !user) return;
    
    // Default to tomorrow 10am for demo if date parsing isn't explicit
    const startTime = new Date();
    startTime.setDate(startTime.getDate() + 1);
    startTime.setHours(10, 0, 0, 0);
    
    const endTime = new Date(startTime);
    endTime.setHours(11, 30, 0, 0);

    createEvent({
      ...parsedData,
      startTime: startTime.toISOString(),
      endTime: endTime.toISOString(),
      createdById: user.id,
      status: "approved",
      qrCode: Math.random().toString(36).substring(7), // pre-generate for ease
    }, {
      onSuccess: () => setLocation("/"),
    });
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold font-display text-gray-900">Create New Session</h1>
          <p className="text-muted-foreground mt-1">
            Describe your session in natural language, and our AI will structure it for you.
          </p>
        </div>

        <div className="space-y-6">
          <div className="relative">
            <div className="absolute top-0 right-0 p-2">
              <Sparkles className="h-5 w-5 text-primary/50" />
            </div>
            <Textarea 
              placeholder="e.g., A workshop on React Hooks for Advanced Web Dev students next Tuesday at 10 AM, focusing on performance optimization."
              className="min-h-[150px] text-lg p-6 rounded-2xl border-2 focus:border-primary resize-none shadow-sm"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <Button 
            onClick={handleParse} 
            disabled={!description || isParsing}
            className="w-full h-12 text-lg shadow-lg shadow-primary/20 bg-gradient-to-r from-primary to-indigo-600 hover:from-primary/90 hover:to-indigo-600/90 transition-all duration-300"
          >
            {isParsing ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Generate Session Plan
              </>
            )}
          </Button>
        </div>

        <AnimatePresence>
          {parsedData && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <Card className="p-6 border-2 border-primary/10 bg-primary/5 shadow-inner">
                <div className="flex items-center gap-2 mb-6 text-primary font-semibold">
                  <Sparkles className="h-5 w-5" />
                  <span>AI Generated Plan</span>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Subject</Label>
                      <Input value={parsedData.subject} onChange={(e) => setParsedData({...parsedData, subject: e.target.value})} className="bg-white" />
                    </div>
                    <div className="space-y-2">
                      <Label>Type</Label>
                      <Input value={parsedData.type} onChange={(e) => setParsedData({...parsedData, type: e.target.value})} className="bg-white capitalize" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input value={parsedData.title} onChange={(e) => setParsedData({...parsedData, title: e.target.value})} className="font-bold text-lg bg-white" />
                  </div>

                  <div className="space-y-2">
                    <Label>Learning Outcome</Label>
                    <Textarea value={parsedData.learningOutcome} onChange={(e) => setParsedData({...parsedData, learningOutcome: e.target.value})} className="bg-white" />
                  </div>

                  <div className="flex items-center gap-2 text-sm text-muted-foreground bg-white/50 p-3 rounded-lg border border-border">
                    <CalIcon className="h-4 w-4" />
                    <span>Scheduled for Tomorrow at 10:00 AM (Default)</span>
                  </div>

                  <div className="pt-4 flex gap-3">
                    <Button variant="outline" className="flex-1" onClick={() => setParsedData(null)}>
                      Discard
                    </Button>
                    <Button 
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white shadow-md shadow-green-600/20"
                      onClick={handleSubmit}
                      disabled={isCreating}
                    >
                      {isCreating ? "Creating..." : "Confirm & Create Session"}
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
