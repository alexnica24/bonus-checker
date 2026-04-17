"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Lock, Save, Plus, ArrowLeft, Check, AlertCircle } from "lucide-react";

interface Shift {
  id: string;
  shift_id: string;
  name: string;
  category: string;
  top_bonus: number;
  low_bonus: number;
  password: string;
}

interface Week {
  id: string;
  week_number: number;
  year: number;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

export default function AdminPage() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState("");
  
  const [currentWeek, setCurrentWeek] = useState<Week | null>(null);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [weekForm, setWeekForm] = useState({
    week_number: 16,
    year: 2026,
    start_date: "",
    end_date: "",
  });

  const supabase = createClient();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("admin_settings")
      .select("admin_password")
      .single();

    if (fetchError) {
      setError("Failed to verify password");
      setLoading(false);
      return;
    }

    if (data.admin_password === password) {
      setIsAuthenticated(true);
      loadData();
    } else {
      setError("Incorrect password");
    }
    setLoading(false);
  };

  const loadData = async () => {
    // Load active week
    const { data: weekData } = await supabase
      .from("weeks")
      .select("*")
      .eq("is_active", true)
      .single();

    if (weekData) {
      setCurrentWeek(weekData);
      setWeekForm({
        week_number: weekData.week_number,
        year: weekData.year,
        start_date: weekData.start_date,
        end_date: weekData.end_date,
      });

      // Load shifts for this week
      const { data: shiftsData } = await supabase
        .from("shifts")
        .select("*")
        .eq("week_id", weekData.id)
        .order("shift_id");

      if (shiftsData) {
        setShifts(shiftsData);
      }
    }
  };

  const handleShiftChange = (index: number, field: keyof Shift, value: string | number) => {
    const updated = [...shifts];
    updated[index] = { ...updated[index], [field]: value };
    setShifts(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      // Update week info
      if (currentWeek) {
        const { error: weekError } = await supabase
          .from("weeks")
          .update({
            week_number: weekForm.week_number,
            year: weekForm.year,
            start_date: weekForm.start_date,
            end_date: weekForm.end_date,
            updated_at: new Date().toISOString(),
          })
          .eq("id", currentWeek.id);

        if (weekError) throw weekError;
      }

      // Update all shifts
      for (const shift of shifts) {
        const { error: shiftError } = await supabase
          .from("shifts")
          .update({
            top_bonus: shift.top_bonus,
            low_bonus: shift.low_bonus,
            password: shift.password,
            updated_at: new Date().toISOString(),
          })
          .eq("id", shift.id);

        if (shiftError) throw shiftError;
      }

      setSuccess("All changes saved successfully!");
      setTimeout(() => setSuccess(""), 3000);
    } catch (err) {
      setError("Failed to save changes");
    }

    setSaving(false);
  };

  const handleCreateNewWeek = async () => {
    setSaving(true);
    setError("");

    try {
      // Deactivate current week
      if (currentWeek) {
        await supabase
          .from("weeks")
          .update({ is_active: false })
          .eq("id", currentWeek.id);
      }

      // Create new week
      const nextWeek = weekForm.week_number + 1;
      const { data: newWeek, error: weekError } = await supabase
        .from("weeks")
        .insert({
          week_number: nextWeek,
          year: weekForm.year,
          start_date: getNextWeekDate(weekForm.start_date),
          end_date: getNextWeekDate(weekForm.end_date),
          is_active: true,
        })
        .select()
        .single();

      if (weekError) throw weekError;

      // Copy shifts to new week with same passwords but reset bonuses
      const newShifts = shifts.map((s) => ({
        week_id: newWeek.id,
        shift_id: s.shift_id,
        name: s.name,
        category: s.category,
        top_bonus: 0,
        low_bonus: 0,
        password: s.password,
      }));

      const { error: shiftsError } = await supabase.from("shifts").insert(newShifts);

      if (shiftsError) throw shiftsError;

      loadData();
      setSuccess("New week created! Update the bonus values.");
    } catch (err) {
      setError("Failed to create new week");
    }

    setSaving(false);
  };

  const getNextWeekDate = (dateStr: string) => {
    const date = new Date(dateStr);
    date.setDate(date.getDate() + 7);
    return date.toISOString().split("T")[0];
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "ambient":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "chill":
        return "bg-cyan-500/20 text-cyan-400 border-cyan-500/30";
      case "produce":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      loadData();
    }
  }, [isAuthenticated]);

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md border-border/50 bg-card/50 backdrop-blur">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10">
              <Lock className="h-7 w-7 text-primary" />
            </div>
            <CardTitle className="text-2xl">Admin Access</CardTitle>
            <CardDescription>Enter the admin password to manage bonuses</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="bg-secondary/50"
                />
              </div>
              {error && (
                <div className="flex items-center gap-2 text-sm text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  {error}
                </div>
              )}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Verifying..." : "Access Admin Panel"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Bonus Admin</h1>
            <p className="text-muted-foreground">Manage weekly bonus data</p>
          </div>
          <Button variant="outline" onClick={() => window.location.href = "/"}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Site
          </Button>
        </div>

        {/* Week Info Card */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader>
            <CardTitle>Week Information</CardTitle>
            <CardDescription>Update the current week details</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label htmlFor="week_number">Week Number</Label>
                <Input
                  id="week_number"
                  type="number"
                  value={weekForm.week_number}
                  onChange={(e) => setWeekForm({ ...weekForm, week_number: parseInt(e.target.value) })}
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  type="number"
                  value={weekForm.year}
                  onChange={(e) => setWeekForm({ ...weekForm, year: parseInt(e.target.value) })}
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="start_date">Start Date</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={weekForm.start_date}
                  onChange={(e) => setWeekForm({ ...weekForm, start_date: e.target.value })}
                  className="bg-secondary/50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">End Date</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={weekForm.end_date}
                  onChange={(e) => setWeekForm({ ...weekForm, end_date: e.target.value })}
                  className="bg-secondary/50"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Shifts Card */}
        <Card className="border-border/50 bg-card/50">
          <CardHeader>
            <CardTitle>Shift Bonuses</CardTitle>
            <CardDescription>Update bonus values and passwords for each shift</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {shifts.map((shift, index) => (
                <div
                  key={shift.id}
                  className="grid grid-cols-1 md:grid-cols-5 gap-4 p-4 rounded-lg bg-secondary/30 border border-border/50"
                >
                  <div className="md:col-span-1 flex items-center gap-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded border ${getCategoryColor(shift.category)}`}>
                      {shift.category}
                    </span>
                    <span className="font-medium">{shift.name}</span>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Top Bonus (£)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={shift.top_bonus}
                      onChange={(e) => handleShiftChange(index, "top_bonus", parseFloat(e.target.value) || 0)}
                      className="bg-secondary/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Low Bonus (£)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={shift.low_bonus}
                      onChange={(e) => handleShiftChange(index, "low_bonus", parseFloat(e.target.value) || 0)}
                      className="bg-secondary/50"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Password</Label>
                    <Input
                      type="text"
                      value={shift.password}
                      onChange={(e) => handleShiftChange(index, "password", e.target.value)}
                      className="bg-secondary/50 font-mono"
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4">
          <Button onClick={handleSave} disabled={saving} className="flex-1">
            {saving ? (
              "Saving..."
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save All Changes
              </>
            )}
          </Button>
          <Button onClick={handleCreateNewWeek} disabled={saving} variant="outline" className="flex-1">
            <Plus className="mr-2 h-4 w-4" />
            Create Next Week
          </Button>
        </div>

        {/* Status Messages */}
        {success && (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-green-500/10 border border-green-500/30 text-green-400">
            <Check className="h-5 w-5" />
            {success}
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 p-4 rounded-lg bg-destructive/10 border border-destructive/30 text-destructive">
            <AlertCircle className="h-5 w-5" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
