export type FieldKind = "text" | "textarea" | "select" | "radio" | "checkbox";

export type BlockReason = "otp" | "captcha" | "submit" | "hidden" | "file" | "password-login";

export type FieldOption = {
  value: string;
  label: string;
};

export type ExtractedField = {
  id: string;
  selector: string;
  label: string;
  kind: FieldKind;
  inputType: string;
  required: boolean;
  options: FieldOption[];
  blocked: boolean;
  blockReason?: BlockReason;
  // False when the control sits in a hidden tab or section. Easy Mode skips it.
  visible?: boolean;
};

export type Extraction = {
  url: string;
  title: string;
  fields: ExtractedField[];
};

export type FillValue = string | boolean;

export type FillAttempt = {
  fieldId: string;
  selector: string;
  label: string;
  ok: boolean;
  reason?: string;
  before: string;
  after: string;
  valid: boolean | null;
};

export type FillReport = {
  attempts: FillAttempt[];
  submitted: false;
  filled: number;
  failed: number;
  skippedBlocked: number;
};

export type BurnThePageApi = {
  version: string;
  extract: () => Extraction;
  fill: (values: Record<string, FillValue>) => Promise<FillReport>;
};
