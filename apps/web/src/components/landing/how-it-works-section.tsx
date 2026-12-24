"use client";

import { useState } from "react";
import { SparklesIcon } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent, CardHeader } from "@/shared/components/ui/card";
import { PROCESS_STEPS } from "@/shared/data/landing-data";
import { cn } from "@/shared/lib/utils";

export function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);
  const current = PROCESS_STEPS[activeStep] ?? PROCESS_STEPS[0];

  return (
    <section id="cara-kerja" className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <Badge variant="secondary" className="text-brand-espresso">
          Cara Kerja
        </Badge>
        <h2 className="max-w-2xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Alur seragam untuk semua{" "}
          <span className="font-serif italic text-brand-espresso">
            kebutuhan Anda.
          </span>
        </h2>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-6">
          {PROCESS_STEPS.map((item, idx) => {
            const isActive = idx === activeStep;
            return (
              <Button
                key={item.step}
                type="button"
                variant="outline"
                onClick={() => setActiveStep(idx)}
                className={cn(
                  "flex h-auto w-full flex-col items-start gap-1.5 rounded-2xl p-5 text-left whitespace-normal",
                  isActive
                    ? "border-foreground/25 bg-card shadow-sm"
                    : "border-border/70 bg-card/50 hover:bg-card"
                )}
              >
                <div className="flex items-center gap-3">
                  <Badge variant={isActive ? "default" : "secondary"}>
                    {item.step}
                  </Badge>
                  <span className="text-lg font-medium tracking-[-0.02em] text-foreground">
                    {item.title}
                  </span>
                </div>
                <p className="pl-9 text-sm leading-relaxed font-normal text-muted-foreground">
                  {item.description}
                </p>
              </Button>
            );
          })}
        </div>

        <div className="lg:sticky lg:top-24 lg:col-span-6">
          <Card className="rounded-[28px] border-0 bg-secondary shadow-none">
            <CardHeader className="flex-row items-center justify-between">
              <Badge variant="outline" className="bg-card font-mono text-brand-espresso">
                Langkah 0{current.step} / 04
              </Badge>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <SparklesIcon className="size-3.5" />
                Pola Kerja YoTools
              </span>
            </CardHeader>

            <CardContent className="flex flex-col gap-6">
              <Card className="rounded-2xl shadow-xs">
                <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
                  <div className="flex size-14 items-center justify-center rounded-2xl bg-brand-yellow text-[#202020]">
                    <current.icon className="size-7" />
                  </div>
                  <h3 className="text-2xl font-medium tracking-[-0.02em] text-foreground">
                    {current.title}
                  </h3>
                  <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                    {current.description}
                  </p>
                </CardContent>
              </Card>

              <div className="grid grid-cols-4 gap-2.5">
                {PROCESS_STEPS.map((item, idx) => {
                  const isActive = idx === activeStep;
                  return (
                    <Button
                      key={item.step}
                      type="button"
                      variant={isActive ? "secondary" : "ghost"}
                      onClick={() => setActiveStep(idx)}
                      className={cn(
                        "flex h-auto flex-col gap-1.5 rounded-xl py-3",
                        isActive
                          ? "-translate-y-1 bg-card text-foreground shadow-sm"
                          : "bg-card/50 text-muted-foreground hover:bg-card/80"
                      )}
                    >
                      <item.icon />
                      <span className="text-[11px] font-medium">
                        Step {item.step}
                      </span>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
