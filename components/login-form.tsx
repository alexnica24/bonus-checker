"use client";

import { useState } from "react";
import { Lock, AlertCircle, Settings } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ShiftData, WeekData, getShiftsByCategory, validatePassword } from "@/lib/bonus-data";

interface LoginFormProps {
  week: WeekData;
  shifts: ShiftData[];
  onSuccess: (shiftId: string) => void;
}

export function LoginForm({ week, shifts, onSuccess }: LoginFormProps) {
  const [selectedShift, setSelectedShift] = useState<string>("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const shiftsByCategory = getShiftsByCategory(shifts);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedShift) {
      setError("Please select a shift");
      return;
    }

    if (!password) {
      setError("Please enter a password");
      return;
    }

    setIsLoading(true);

    // Simulate a brief delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (validatePassword(shifts, selectedShift, password)) {
      onSuccess(selectedShift);
    } else {
      setError("Incorrect password. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <div className="bg-card border border-border rounded-xl p-8 shadow-lg">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-primary/10 mb-4">
            <Lock className="w-7 h-7 text-primary" />
          </div>
          <h1 className="text-2xl font-semibold text-foreground mb-2">
            Weekly Bonus Checker
          </h1>
          <p className="text-muted-foreground text-sm">
            Week {week.week_number} • {week.year}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="shift" className="text-sm text-muted-foreground">
              Select Your Shift
            </Label>
            <Select value={selectedShift} onValueChange={setSelectedShift}>
              <SelectTrigger
                id="shift"
                className="w-full h-12 bg-input border-border text-foreground"
              >
                <SelectValue placeholder="Choose a shift..." />
              </SelectTrigger>
              <SelectContent className="bg-card border-border">
                {shiftsByCategory.ambient.length > 0 && (
                  <SelectGroup>
                    <SelectLabel className="text-muted-foreground">Ambient</SelectLabel>
                    {shiftsByCategory.ambient.map((shift) => (
                      <SelectItem
                        key={shift.shift_id}
                        value={shift.shift_id}
                        className="text-foreground"
                      >
                        {shift.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
                {shiftsByCategory.chill.length > 0 && (
                  <SelectGroup>
                    <SelectLabel className="text-muted-foreground">Chill</SelectLabel>
                    {shiftsByCategory.chill.map((shift) => (
                      <SelectItem
                        key={shift.shift_id}
                        value={shift.shift_id}
                        className="text-foreground"
                      >
                        {shift.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
                {shiftsByCategory.produce.length > 0 && (
                  <SelectGroup>
                    <SelectLabel className="text-muted-foreground">Produce</SelectLabel>
                    {shiftsByCategory.produce.map((shift) => (
                      <SelectItem
                        key={shift.shift_id}
                        value={shift.shift_id}
                        className="text-foreground"
                      >
                        {shift.name}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm text-muted-foreground">
              Shift Password
            </Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your shift password"
              className="h-12 bg-input border-border text-foreground placeholder:text-muted-foreground"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-medium transition-all"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                Verifying...
              </span>
            ) : (
              "View Bonus"
            )}
          </Button>
        </form>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Based on a 40-hour work week
        </p>

        <div className="mt-8 pt-6 border-t border-border">
          <Link
            href="/admin"
            className="flex items-center justify-center gap-2 text-sm text-muted-foreground/50 hover:text-muted-foreground transition-colors"
          >
            <Settings className="w-4 h-4" />
            Admin
          </Link>
        </div>
      </div>
    </div>
  );
}
