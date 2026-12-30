"use client";

import { Slider } from "@/components/ui/slider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { LEAVE_CONFIG } from "@/lib/constants";
import type { Coverage, ParentRights } from "@/lib/types";
import { GlossaryTerm } from "@/components/ui/glossary-term";
import { formatLeaveWeeks } from '@/lib/format';
import { getMaxSharedWeeksToMother, getTotalLeaveWeeks, splitSharedWeeks } from '@/lib/calculator';

interface DistributionStepProps {
  coverage: Coverage;
  rights: ParentRights;
  sharedWeeksToMother: number;
  onChange: (weeks: number) => void;
}

export function DistributionStep({
  coverage,
  rights,
  sharedWeeksToMother,
  onChange,
}: DistributionStepProps) {
  const config = LEAVE_CONFIG[coverage];
  const shared = splitSharedWeeks(coverage, sharedWeeksToMother);

  // Skip if only one parent has rights
  if (rights !== "both") {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Fordeling</h2>
          <p className="text-muted-foreground">
            {rights === "mother-only"
              ? "Mor tar hele permisjonen"
              : "Far tar hele permisjonen"}
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <div className="text-center p-6 bg-muted rounded-lg">
              <p className="text-lg font-semibold">
                {formatLeaveWeeks(getTotalLeaveWeeks(coverage, rights))} total permisjon
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                {rights === "mother-only"
                  ? `Inkluderer ${config.preBirth} uker før termin`
                  : "Far kan starte fra fødsel"}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Mother's total weeks
  const motherQuota = config.mother;
  const motherTotal = motherQuota + shared.mother + config.preBirth;

  // Father's total weeks
  const fatherQuota = config.father;
  const fatherTotal = fatherQuota + shared.father;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-2">
          Fordel{" "}
          <GlossaryTerm term="fellesperiode">fellesperioden</GlossaryTerm>
        </h2>
        <p className="text-muted-foreground">
          {formatLeaveWeeks(config.shared)} kan fordeles fritt mellom foreldrene
        </p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">
            <GlossaryTerm term="fellesperiode">Fellesperiode</GlossaryTerm>
          </CardTitle>
          <CardDescription>
            Dra slideren for å justere fordelingen
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Slider
            value={[sharedWeeksToMother]}
            onValueChange={([value]) => onChange(value)}
            max={getMaxSharedWeeksToMother(coverage)}
            min={0}
            step={1}
            className="w-full"
          />

          {/* Visual distribution */}
          <div className="flex gap-2 h-4 rounded-full overflow-hidden outline-4 outline-black/10">
            <div
              className="bg-mother transition-all"
              style={{ width: `${(shared.mother / config.shared) * 100}%` }}
            />
            <div
              className="bg-father transition-all"
              style={{ width: `${(shared.father / config.shared) * 100}%` }}
            />
          </div>

          {/* Labels */}
          <div className="flex justify-between text-sm">
            <div className="text-center">
              <div className="text-mother font-semibold">
                Mor: {formatLeaveWeeks(shared.mother)}
              </div>
            </div>
            <div className="text-center">
              <div className="text-father font-semibold">
                Far: {formatLeaveWeeks(shared.father)}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-4">
        <Card className="border-mother-muted">
          <CardContent className="pt-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Mor totalt</p>
              <p className="text-2xl font-bold text-mother">
                {formatLeaveWeeks(motherTotal)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {config.preBirth} før + {motherQuota}{" "}
                <GlossaryTerm term="kvote">kvote</GlossaryTerm> +{" "}
                {formatLeaveWeeks(shared.mother)}{" "}
                <GlossaryTerm term="fellesperiode">felles</GlossaryTerm>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-father-muted">
          <CardContent className="pt-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground">Far totalt</p>
              <p className="text-2xl font-bold text-father">
                {formatLeaveWeeks(fatherTotal)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {fatherQuota} <GlossaryTerm term="kvote">kvote</GlossaryTerm> +{" "}
                {formatLeaveWeeks(shared.father)}{" "}
                <GlossaryTerm term="fellesperiode">felles</GlossaryTerm>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
