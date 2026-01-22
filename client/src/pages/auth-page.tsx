import { useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRole } from "@/hooks/use-role";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, BookOpen, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { role, setRole } = useRole();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && role) {
      setLocation("/");
    }
  }, [isAuthenticated, role, setLocation]);

  if (isLoading) return null;

  if (isAuthenticated && !role) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-2xl w-full space-y-8 text-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <h1 className="text-4xl font-bold font-display text-gray-900">Welcome, {user?.firstName}!</h1>
            <p className="text-lg text-muted-foreground">Select your role to continue to the portal.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <motion.div 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="cursor-pointer"
              onClick={() => setRole("student")}
            >
              <Card className="h-full border-2 hover:border-primary transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4 mx-auto text-primary">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <CardTitle>I am a Student</CardTitle>
                  <CardDescription>Access learning materials, check schedule, and track attendance.</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>

            <motion.div 
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="cursor-pointer"
              onClick={() => setRole("faculty")}
            >
              <Card className="h-full border-2 hover:border-accent transition-colors">
                <CardHeader>
                  <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mb-4 mx-auto text-accent">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <CardTitle>I am Faculty</CardTitle>
                  <CardDescription>Manage courses, create sessions, and monitor student progress.</CardDescription>
                </CardHeader>
              </Card>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-white">
      {/* Hero Section */}
      <div className="flex-1 bg-gray-900 relative overflow-hidden flex flex-col justify-center p-8 md:p-16 text-white">
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=2940&auto=format&fit=crop')] bg-cover bg-center opacity-20" />
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 to-black/80" />
        
        <div className="relative z-10 max-w-xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sm font-medium backdrop-blur-sm border border-white/10">
            <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            AI-Powered Learning Platform
          </div>
          <h1 className="text-5xl md:text-6xl font-display font-bold leading-tight">
            The Future of <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-400">Classroom</span> Management
          </h1>
          <p className="text-lg text-gray-300 leading-relaxed">
            Experience seamless attendance tracking, intelligent session planning, and real-time student engagement analytics.
          </p>
        </div>
      </div>

      {/* Login Section */}
      <div className="flex-1 flex items-center justify-center p-8 bg-gray-50">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl font-bold font-display text-gray-900">Sign in to your account</h2>
            <p className="text-muted-foreground">Access your personalized dashboard</p>
          </div>

          <div className="space-y-4">
            <Button 
              className="w-full h-12 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-primary/30 transition-all" 
              size="lg"
              onClick={() => window.location.href = "/api/login"}
            >
              Continue with Replit
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            
            <p className="text-xs text-center text-muted-foreground mt-8">
              By clicking continue, you agree to our Terms of Service and Privacy Policy.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
