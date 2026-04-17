"use client";

import { TrendingUp, TrendingDown, LogOut, Calendar, Sparkles, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ShiftData, WeekData, getShiftById, formatDate } from "@/lib/bonus-data";
import { BonusChart } from "./bonus-chart";

interface BonusDashboardProps {
  week: WeekData;
  shifts: ShiftData[];
  shiftId: string;
  onLogout: () => void;
}

export function BonusDashboard({ week, shifts, shiftId, onLogout }: BonusDashboardProps) {
  const shift = getShiftById(shifts, shiftId);

  if (!shift) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">Shift not found</p>
        <Button onClick={onLogout} variant="outline" className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const bonusDifference = shift.top_bonus - shift.low_bonus;
  const percentageDiff = ((bonusDifference / shift.low_bonus) * 100).toFixed(0);
  
  // Calculate monthly projections (4.33 weeks per month)
  const monthlyTop = (shift.top_bonus * 4.33).toFixed(2);
  const monthlyLow = (shift.low_bonus * 4.33).toFixed(2);

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
              {shift.category}
            </span>
            <span className="text-xs text-muted-foreground">
              Week {week.week_number}
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
            {shift.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            <Calendar className="w-3.5 h-3.5 inline mr-1.5" />
            {formatDate(week.start_date)} — {formatDate(week.end_date)}
          </p>
        </div>
        <Button
          onClick={onLogout}
          variant="ghost"
          size="sm"
          className="w-fit text-muted-foreground hover:text-foreground hover:bg-secondary"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Switch Shift
        </Button>
      </div>

      {/* Main Bonus Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <Card className="bg-gradient-to-br from-chart-2/20 to-chart-2/5 border-chart-2/30 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-chart-2/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium text-chart-2 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Top Group Bonus
            </CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-bold text-foreground tracking-tight">
              £{shift.top_bonus.toFixed(2)}
            </div>
            <p className="text-sm text-muted-foreground mt-2 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-chart-2" />
              ~£{monthlyTop}/month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-chart-1/20 to-chart-1/5 border-chart-1/30 overflow-hidden relative">
          <div className="absolute top-0 right-0 w-32 h-32 bg-chart-1/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
          <CardHeader className="pb-2 relative">
            <CardTitle className="text-sm font-medium text-chart-1 flex items-center gap-2">
              <TrendingDown className="w-4 h-4" />
              Low Group Bonus
            </CardTitle>
          </CardHeader>
          <CardContent className="relative">
            <div className="text-4xl font-bold text-foreground tracking-tight">
              £{shift.low_bonus.toFixed(2)}
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              ~£{monthlyLow}/month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Difference Highlight */}
      <Card className="bg-card border-accent/30 mb-6">
        <CardContent className="py-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center">
                <ArrowUpRight className="w-6 h-6 text-accent" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Top group earns</p>
                <p className="text-xl font-bold text-accent">
                  +£{bonusDifference.toFixed(2)} more
                </p>
              </div>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-semibold bg-accent/20 text-accent">
                +{percentageDiff}%
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Chart */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg font-semibold text-foreground">
            Bonus Comparison
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Weekly bonus breakdown for {shift.name}
          </p>
        </CardHeader>
        <CardContent>
          <BonusChart topBonus={shift.top_bonus} lowBonus={shift.low_bonus} />
        </CardContent>
      </Card>

      {/* Footer */}
      <p className="text-center text-xs text-muted-foreground mt-8">
        Based on a 40-hour work week • Data updated weekly
      </p>
    </div>
  );
}
