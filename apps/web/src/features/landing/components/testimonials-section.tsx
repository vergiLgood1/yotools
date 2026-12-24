"use client";

import { StarIcon } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Card, CardContent, CardFooter } from "@/shared/components/ui/card";
import { Marquee, MarqueeContent, MarqueeItem } from "@/shared/components/ui/marquee";
import { TESTIMONIALS } from "@/shared/data/landing-data";

export function TestimonialsMarqueeSection() {
  return (
    <section id="testimoni" className="flex flex-col gap-10">
      <div className="flex flex-col items-center gap-3 text-center">
        <Badge variant="secondary" className="text-brand-espresso">
          Testimoni
        </Badge>
        <h2 className="max-w-2xl text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Dipercaya kreator, desainer, hingga{" "}
          <span className="font-serif italic text-brand-espresso">
            developer.
          </span>
        </h2>
      </div>

      <Marquee autoFill speed={35} spacing="16px" className="py-4">
        <MarqueeContent className="items-stretch py-2">
          {TESTIMONIALS.map((item) => (
            <MarqueeItem
              key={item.name}
              className="flex h-auto w-80 shrink-0 whitespace-normal sm:w-96"
            >
              <div className="flex w-full flex-col justify-between gap-3 rounded-3xl bg-secondary p-3 transition-colors duration-200 hover:bg-secondary/90">
                <div className="flex items-center gap-1 px-2 pt-1 text-brand-espresso">
                  {Array.from({ length: 5 }).map((_, idx) => (
                    <StarIcon key={idx} className="size-3.5 fill-current" />
                  ))}
                </div>

                <Card className="flex flex-1 flex-col justify-between rounded-2xl border-0 shadow-xs">
                  <CardContent className="p-5">
                    <p className="text-sm leading-relaxed text-foreground">
                      &ldquo;{item.quote}&rdquo;
                    </p>
                  </CardContent>
                  <CardFooter className="gap-3 border-t border-border/60 px-5 py-3.5">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-brand-espresso">
                      {item.initials}
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-foreground">
                        {item.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {item.role}
                      </span>
                    </div>
                  </CardFooter>
                </Card>
              </div>
            </MarqueeItem>
          ))}
        </MarqueeContent>
      </Marquee>
    </section>
  );
}
