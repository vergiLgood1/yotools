"use client";

import * as React from "react";
import { FormInputIcon, UploadCloudIcon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Label } from "@/shared/components/ui/label";
import { Spinner } from "@/shared/components/ui/spinner";
import { Textarea } from "@/shared/components/ui/textarea";
import { recordToolUsage } from "@/shared/lib/analytics-tracker";
import {
  buildBaseFilename,
  downloadBytes,
} from "../../lib/client-download";
import {
  fillPdfFormBuffer,
  inspectPdfForm,
  type PdfFormFieldInfo,
  type PdfFormFieldValue,
  type PdfFormInspection,
} from "@yotools/pdf";

function getInitialFieldValue(field: PdfFormFieldInfo): PdfFormFieldValue {
  if (field.type === "checkbox") return Boolean(field.value);
  if (field.multiselect) {
    if (Array.isArray(field.value)) return field.value;
    return typeof field.value === "string" && field.value ? [field.value] : [];
  }
  if (Array.isArray(field.value)) return field.value[0] ?? "";
  return field.value;
}

export function PdfFormTab() {
  const [file, setFile] = React.useState<File | null>(null);
  const [inspection, setInspection] = React.useState<PdfFormInspection | null>(
    null
  );
  const [values, setValues] = React.useState<
    Record<string, PdfFormFieldValue>
  >({});
  const [flatten, setFlatten] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isBusy, setIsBusy] = React.useState(false);

  const handleSelectFile = async (incoming: FileList | null) => {
    const selected = incoming?.[0];
    if (!selected) return;
    setIsLoading(true);
    try {
      const buffer = await selected.arrayBuffer();
      const result = await inspectPdfForm(buffer);
      const initialValues: Record<string, PdfFormFieldValue> = {};
      for (const field of result.fields) {
        initialValues[field.name] = getInitialFieldValue(field);
      }
      setFile(selected);
      setInspection(result);
      setValues(initialValues);
      setFlatten(false);
    } catch {
      toast.error("Berkas PDF tidak dapat dibaca atau terenkripsi.");
    } finally {
      setIsLoading(false);
    }
  };

  const updateValue = (name: string, value: PdfFormFieldValue) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (!file || !inspection) return;
    if (inspection.fields.length === 0) {
      toast.error("PDF ini tidak memiliki field form yang bisa diisi.");
      return;
    }
    setIsBusy(true);
    try {
      const buffer = await file.arrayBuffer();
      const bytes = await fillPdfFormBuffer(buffer, values, { flatten });
      downloadBytes(
        bytes,
        `${buildBaseFilename(file.name, "dokumen")}-terisi.pdf`,
        "application/pdf"
      );
      recordToolUsage({
        toolId: "pdf-toolkit",
        itemsProcessed: inspection.fields.length,
        feature: "pdf:form",
      });
      toast.success(
        flatten
          ? "Form diisi dan diratakan ke halaman PDF."
          : "Form diisi dan berkas PDF diunduh."
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Gagal mengisi form PDF."
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-muted/30 p-5">
        <div className="flex items-center gap-3">
          <UploadCloudIcon
            aria-hidden="true"
            className="size-5 text-brand-espresso"
          />
          <div>
            <p className="text-sm font-medium">
              {file ? file.name : "Pilih PDF yang memiliki field form"}
            </p>
            <p className="text-xs text-muted-foreground">
              {inspection
                ? `${inspection.pageCount} halaman · ${inspection.fields.length} field terdeteksi`
                : "Deteksi field teks, checkbox, dropdown, dan radio lalu isi di browser."}
            </p>
          </div>
        </div>
        <Label
          htmlFor="pdf-form-input"
          className="cursor-pointer rounded-xl bg-primary px-4 py-2 text-xs font-medium text-primary-foreground hover:opacity-90"
        >
          Pilih PDF
          <input
            id="pdf-form-input"
            type="file"
            accept="application/pdf,.pdf"
            className="sr-only"
            onChange={(e) => {
              void handleSelectFile(e.target.files);
              e.currentTarget.value = "";
            }}
          />
        </Label>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center gap-2 rounded-2xl border border-border/80 bg-muted/20 p-10 text-sm text-muted-foreground">
          <Spinner />
          Membaca field form PDF...
        </div>
      )}

      {!isLoading && inspection && inspection.fields.length === 0 && (
        <div className="rounded-2xl border border-dashed border-border bg-muted/20 p-8 text-center text-sm text-muted-foreground">
          PDF ini tidak memiliki field form interaktif. Gunakan tab Tanda
          Tangan atau Watermark untuk menambahkan isian manual.
        </div>
      )}

      {!isLoading && inspection && inspection.fields.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {inspection.fields.map((field, index) => {
              const fieldId = `pdf-form-field-${index}`;
              const currentValue = values[field.name];

              if (field.type === "checkbox") {
                return (
                  <label
                    key={field.name}
                    htmlFor={fieldId}
                    className="flex cursor-pointer items-center gap-3 rounded-2xl border border-border/80 bg-card px-4 py-3"
                  >
                    <input
                      id={fieldId}
                      type="checkbox"
                      checked={Boolean(currentValue)}
                      onChange={(e) =>
                        updateValue(field.name, e.target.checked)
                      }
                      className="size-4 accent-brand-espresso"
                    />
                    <span className="text-sm font-medium">{field.name}</span>
                  </label>
                );
              }

              if (field.type === "radio") {
                return (
                  <fieldset
                    key={field.name}
                    className="flex flex-col gap-2 rounded-2xl border border-border/80 bg-card p-4"
                  >
                    <legend className="px-1 text-xs font-medium text-muted-foreground">
                      {field.name}
                    </legend>
                    <div className="flex flex-wrap gap-3">
                      {field.options.map((option) => (
                        <label
                          key={option}
                          className="flex cursor-pointer items-center gap-2 text-sm"
                        >
                          <input
                            type="radio"
                            name={fieldId}
                            value={option}
                            checked={currentValue === option}
                            onChange={() => updateValue(field.name, option)}
                            className="size-4 accent-brand-espresso"
                          />
                          {option}
                        </label>
                      ))}
                    </div>
                  </fieldset>
                );
              }

              if (
                field.type === "dropdown" ||
                field.type === "optionlist"
              ) {
                const multiple = Boolean(field.multiselect);
                const selectedValues = Array.isArray(currentValue)
                  ? currentValue
                  : typeof currentValue === "string" && currentValue
                    ? [currentValue]
                    : [];

                return (
                  <div key={field.name} className="flex flex-col gap-2">
                    <Label htmlFor={fieldId}>{field.name}</Label>
                    <select
                      id={fieldId}
                      multiple={multiple}
                      value={multiple ? selectedValues : (selectedValues[0] ?? "")}
                      onChange={(e) => {
                        if (multiple) {
                          updateValue(
                            field.name,
                            Array.from(e.target.selectedOptions).map(
                              (option) => option.value
                            )
                          );
                        } else {
                          updateValue(field.name, e.target.value);
                        }
                      }}
                      className="min-h-9 w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      {!multiple && <option value="">— Pilih —</option>}
                      {field.options.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                    {multiple && (
                      <p className="text-[11px] text-muted-foreground">
                        Tahan Ctrl/Cmd untuk memilih lebih dari satu opsi.
                      </p>
                    )}
                  </div>
                );
              }

              return (
                <div
                  key={field.name}
                  className={
                    field.multiline
                      ? "flex flex-col gap-2 md:col-span-2"
                      : "flex flex-col gap-2"
                  }
                >
                  <Label htmlFor={fieldId}>{field.name}</Label>
                  {field.multiline ? (
                    <Textarea
                      id={fieldId}
                      value={typeof currentValue === "string" ? currentValue : ""}
                      onChange={(e) => updateValue(field.name, e.target.value)}
                      rows={3}
                      className="rounded-xl"
                    />
                  ) : (
                    <Input
                      id={fieldId}
                      value={typeof currentValue === "string" ? currentValue : ""}
                      onChange={(e) => updateValue(field.name, e.target.value)}
                      className="rounded-xl"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-3">
            <label className="flex cursor-pointer items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={flatten}
                onChange={(e) => setFlatten(e.target.checked)}
                className="size-4 accent-brand-espresso"
              />
              Ratakan isian ke halaman (tidak bisa diedit lagi)
            </label>
            <Button
              type="button"
              disabled={isBusy}
              className="rounded-xl"
              onClick={handleSubmit}
            >
              {isBusy ? (
                <Spinner data-icon="inline-start" />
              ) : (
                <FormInputIcon data-icon="inline-start" />
              )}
              Simpan &amp; Unduh PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
