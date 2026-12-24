import {
  PDFCheckBox,
  PDFDocument,
  PDFDropdown,
  PDFOptionList,
  PDFRadioGroup,
  PDFTextField,
} from "pdf-lib";

export type PdfFormFieldType =
  | "text"
  | "checkbox"
  | "dropdown"
  | "radio"
  | "optionlist";

export type PdfFormFieldValue = string | boolean | string[];

export interface PdfFormFieldInfo {
  name: string;
  type: PdfFormFieldType;
  value: PdfFormFieldValue;
  options: string[];
  multiline?: boolean;
  multiselect?: boolean;
}

export interface PdfFormInspection {
  pageCount: number;
  fields: PdfFormFieldInfo[];
}

export async function inspectPdfForm(
  buffer: ArrayBuffer
): Promise<PdfFormInspection> {
  const doc = await PDFDocument.load(buffer);
  const form = doc.getForm();
  const fields = form.getFields().map((field): PdfFormFieldInfo => {
    const name = field.getName();
    if (field instanceof PDFTextField) {
      return {
        name,
        type: "text",
        value: field.getText() ?? "",
        options: [],
        multiline: field.isMultiline(),
      };
    }
    if (field instanceof PDFCheckBox) {
      return {
        name,
        type: "checkbox",
        value: field.isChecked(),
        options: [],
      };
    }
    if (field instanceof PDFDropdown) {
      const options = field.getOptions();
      const selected = field.getSelected();
      const multiselect = field.isMultiselect();
      return {
        name,
        type: "dropdown",
        value: multiselect ? selected : (selected[0] ?? ""),
        options,
        multiselect,
      };
    }
    if (field instanceof PDFRadioGroup) {
      return {
        name,
        type: "radio",
        value: field.getSelected() ?? "",
        options: field.getOptions(),
      };
    }
    if (field instanceof PDFOptionList) {
      const selected = field.getSelected();
      const multiselect = field.isMultiselect();
      return {
        name,
        type: "optionlist",
        value: multiselect ? selected : (selected[0] ?? ""),
        options: field.getOptions(),
        multiselect,
      };
    }
    return {
      name,
      type: "text",
      value: "",
      options: [],
    };
  });

  return { pageCount: doc.getPageCount(), fields };
}

export async function fillPdfFormBuffer(
  buffer: ArrayBuffer,
  values: Record<string, PdfFormFieldValue>,
  options: { flatten?: boolean } = {}
): Promise<Uint8Array> {
  const doc = await PDFDocument.load(buffer);
  const form = doc.getForm();

  for (const field of form.getFields()) {
    const name = field.getName();
    if (!(name in values)) continue;
    const value = values[name];

    if (field instanceof PDFTextField) {
      field.setText(
        typeof value === "string"
          ? value
          : Array.isArray(value)
            ? value.join(", ")
            : value
              ? "Ya"
              : ""
      );
      continue;
    }

    if (field instanceof PDFCheckBox) {
      const checked =
        typeof value === "boolean"
          ? value
          : typeof value === "string"
            ? value === "true" || value === "on"
            : value.length > 0;
      if (checked) field.check();
      else field.uncheck();
      continue;
    }

    if (field instanceof PDFDropdown) {
      const selected = Array.isArray(value)
        ? value
        : typeof value === "string" && value
          ? [value]
          : [];
      if (selected.length > 0) field.select(selected);
      else field.clear();
      continue;
    }

    if (field instanceof PDFRadioGroup) {
      if (typeof value === "string" && value) field.select(value);
      else field.clear();
      continue;
    }

    if (field instanceof PDFOptionList) {
      const selected = Array.isArray(value)
        ? value
        : typeof value === "string" && value
          ? [value]
          : [];
      if (selected.length > 0) field.select(selected);
      else field.clear();
    }
  }

  if (options.flatten) {
    form.flatten();
  }

  return doc.save({ useObjectStreams: true });
}
