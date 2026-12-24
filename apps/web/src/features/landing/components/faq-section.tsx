"use client";

import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/components/ui/accordion";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import { Card, CardContent } from "@/shared/components/ui/card";
import { FAQ_ITEMS } from "@/shared/data/landing-data";

export function FaqSection() {
  return (
    <section id="faq" className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <Badge variant="secondary" className="text-brand-espresso">
          FAQ
        </Badge>
        <h2 className="text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
          Pertanyaan yang sering{" "}
          <span className="font-serif italic text-brand-espresso">
            ditanyakan.
          </span>
        </h2>
      </div>

      <Accordion defaultValue={["faq-1"]} className="flex flex-col gap-3">
        {FAQ_ITEMS.map((item) => (
          <AccordionItem
            key={item.id}
            value={item.id}
            className="rounded-2xl border border-border bg-card px-5 not-last:border-b"
          >
            <AccordionTrigger className="py-4 text-base font-medium tracking-[-0.01em] hover:no-underline">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <Card className="rounded-2xl border-0 bg-secondary shadow-none">
        <CardContent className="flex flex-col items-start justify-between gap-4 p-6 sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <p className="text-base font-medium text-foreground">
              Ingin langsung mencoba salah satu utilitas?
            </p>
            <p className="text-sm text-muted-foreground">
              Lihat daftar lengkap perkakas yang tersedia di direktori YoTools.
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-xl bg-card px-5 hover:bg-card/80"
            render={<Link href="/tools" />}
            nativeButton={false}
          >
            Lihat Katalog
            <ArrowRightIcon data-icon="inline-end" />
          </Button>
        </CardContent>
      </Card>
    </section>
  );
}
