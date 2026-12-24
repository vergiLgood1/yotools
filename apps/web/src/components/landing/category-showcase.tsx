"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, CheckCircle2Icon } from "lucide-react";
import { Badge } from "@/shared/components/ui/badge";
import { Button } from "@/shared/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/shared/components/ui/card";
import { Separator } from "@/shared/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/tabs";
import { CATEGORY_TABS } from "@/shared/data/landing-data";

export function CategoryShowcase() {
  return (
    <section
      id="kategori"
      className="w-full max-w-full rounded-[28px] bg-secondary px-4 py-8 sm:rounded-[40px] sm:px-6 sm:py-12 lg:py-14"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="flex flex-col gap-3">
            <Badge variant="outline" className="w-fit bg-card text-brand-espresso">
              Kategori Utilitas
            </Badge>
            <h2 className="text-3xl font-medium tracking-[-0.04em] text-foreground sm:text-5xl">
              Empat pilar{" "}
              <span className="font-serif italic text-brand-espresso">
                kebutuhan digital.
              </span>
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
            Setiap kategori menghimpun utilitas spesifik yang dirancang fokus
            pada satu tugas agar tetap cepat dan mudah dipahami.
          </p>
        </div>

        <Card className="rounded-2xl border-0 shadow-xs">
          <CardContent className="p-5 sm:p-8">
            <Tabs
              defaultValue={CATEGORY_TABS[0].id}
              orientation="vertical"
              className="grid grid-cols-1 gap-6 lg:grid-cols-12"
            >
              <div className="flex flex-col justify-between gap-6 lg:col-span-3">
                <TabsList className="flex h-auto w-full flex-col gap-2 bg-transparent p-0">
                  {CATEGORY_TABS.map((tab) => (
                    <TabsTrigger
                      key={tab.id}
                      value={tab.id}
                      className="flex w-full items-center justify-between rounded-xl border border-border/60 bg-muted/50 px-4 py-3 text-left text-sm font-medium data-active:border-primary data-active:bg-primary data-active:text-primary-foreground"
                    >
                      <span>{tab.label}</span>
                      <Badge
                        variant={tab.status === "Tersedia" ? "secondary" : "outline"}
                        className="pointer-events-none"
                      >
                        {tab.status}
                      </Badge>
                    </TabsTrigger>
                  ))}
                </TabsList>

                <div className="flex flex-col gap-3">
                  <Separator />
                  <div className="grid grid-cols-4 gap-2">
                    {CATEGORY_TABS.map((item) => (
                      <Card
                        key={item.id}
                        className="rounded-xl bg-background shadow-none"
                      >
                        <CardContent className="flex flex-col items-center gap-1 p-2.5 text-center">
                          <item.icon className="size-4 text-foreground" />
                          <span className="text-[10px] font-medium text-muted-foreground">
                            {item.shortLabel}
                          </span>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-9">
                {CATEGORY_TABS.map((tab) => (
                  <TabsContent key={tab.id} value={tab.id} className="h-full">
                    <Card className="flex h-full flex-col justify-between rounded-2xl bg-background shadow-none animate-in fade-in-0 slide-in-from-bottom-2 duration-300 ease-out">
                      <CardHeader className="gap-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Badge
                            variant={
                              tab.status === "Tersedia" ? "default" : "secondary"
                            }
                          >
                            {tab.status}
                          </Badge>
                          <span className="font-mono text-xs text-muted-foreground">
                            {tab.runtimeNote}
                          </span>
                        </div>
                        <CardTitle className="text-2xl font-medium tracking-[-0.02em]">
                          {tab.title}
                        </CardTitle>
                        <CardDescription className="text-sm leading-relaxed">
                          {tab.description}
                        </CardDescription>
                      </CardHeader>

                      <CardContent className="flex flex-col gap-5">
                        <div className="flex flex-wrap gap-2">
                          {tab.capabilities.map((item) => (
                            <Badge
                              key={item}
                              variant="outline"
                              className="bg-card px-3 py-1.5 font-medium"
                            >
                              <CheckCircle2Icon data-icon="inline-start" />
                              {item}
                            </Badge>
                          ))}
                        </div>

                        <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border/70">
                          <Image
                            src={tab.image}
                            alt={tab.title}
                            fill
                            className="object-cover object-center"
                            sizes="(max-width: 1024px) 100vw, 720px"
                          />
                        </div>
                      </CardContent>

                      <CardFooter className="flex-wrap justify-between gap-3 border-t border-border/70 pt-5">
                        <span className="text-xs text-muted-foreground">
                          Terintegrasi dalam satu antarmuka YoTools yang konsisten.
                        </span>
                        <Button
                          variant={tab.status === "Tersedia" ? "default" : "outline"}
                          className="rounded-xl px-5"
                          render={<Link href={tab.href} />}
                          nativeButton={false}
                        >
                          {tab.ctaLabel}
                          <ArrowRightIcon data-icon="inline-end" />
                        </Button>
                      </CardFooter>
                    </Card>
                  </TabsContent>
                ))}
              </div>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
