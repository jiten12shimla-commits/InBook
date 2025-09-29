"use client";

import type { Policy } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, IndianRupee, Umbrella } from "lucide-react";

type SummaryCardsProps = {
  policies: Policy[];
};

export function SummaryCards({ policies }: SummaryCardsProps) {
  const totalPolicies = policies.length;
  const totalSumAssured = policies.reduce((sum, policy) => sum + policy.sumAssured, 0);
  const totalPremium = policies.reduce((sum, policy) => sum + policy.premium, 0);

  return (
    <div className="grid gap-4 md:grid-cols-3 print:hidden">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold">Total Policies</CardTitle>
          <FileText className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalPolicies}</div>
          <p className="text-xs text-muted-foreground font-semibold">
            {totalPolicies === 1 ? 'policy' : 'policies'} currently managed
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold">Total Sum Assured</CardTitle>
          <Umbrella className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalSumAssured.toLocaleString('en-IN')}</div>
          <p className="text-xs text-muted-foreground font-semibold">Total life cover across all policies</p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold">Total Premium</CardTitle>
          <IndianRupee className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{totalPremium.toLocaleString('en-IN')}</div>
          <p className="text-xs text-muted-foreground font-semibold">Total premium amount</p>
        </CardContent>
      </Card>
    </div>
  );
}
