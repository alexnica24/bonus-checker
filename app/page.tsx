"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { LoginForm } from "@/components/login-form";
import { BonusDashboard } from "@/components/bonus-dashboard";
import { ShiftData, WeekData } from "@/lib/bonus-data";
import { Loader2 } from "lucide-react";

export default function Home() {
  const [authenticatedShift, setAuthenticatedShift] = useState<string | null>(null);
  const [week, setWeek] = useState<WeekData | null>(null);
  const [shifts, setShifts] = useState<ShiftData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  useEffect(() => {
    async function loadData() {
      try {
        // Load active week
        const { data: weekData, error: weekError } = await supabase
          .from("weeks")
          .select("*")
          .eq("is_active", true)
          .single();

        if (weekError) throw weekError;

        setWeek(weekData);

        // Load shifts for this week
        const { data: shiftsData, error: shiftsError } = await supabase
          .from("shifts")
          .select("*")
          .eq("week_id", weekData.id)
          .order("shift_id");

        if (shiftsError) throw shiftsError;

        setShifts(shiftsData);
      } catch (err) {
        setError("Failed to load bonus data. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  const handleLoginSuccess = (shiftId: string) => {
    setAuthenticatedShift(shiftId);
  };

  const handleLogout = () => {
    setAuthenticatedShift(null);
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <p className="text-muted-foreground">Loading bonus data...</p>
        </div>
      </main>
    );
  }

  if (error || !week) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center">
          <p className="text-destructive mb-4">{error || "No active week found"}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-primary underline"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      {authenticatedShift ? (
        <BonusDashboard
          week={week}
          shifts={shifts}
          shiftId={authenticatedShift}
          onLogout={handleLogout}
        />
      ) : (
        <div className="min-h-screen flex items-center justify-center p-4">
          <LoginForm week={week} shifts={shifts} onSuccess={handleLoginSuccess} />
        </div>
      )}
    </main>
  );
}
