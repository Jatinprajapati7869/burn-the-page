import {
  action,
  createLibrary,
  defineAction,
  defineComponent,
  useIsStreaming,
  useStateField,
  useTriggerAction,
} from "@openuidev/react-lang";
import { useEffect, useRef, useState } from "react";
import { z } from "zod/v4";
import { useHindi } from "../overlay/hindi.ts";
import { speakText } from "../overlay/speech.ts";

function asPlan(action: unknown, name: string): { steps: Array<{ type: "custom_action"; name: string; params: Record<string, unknown> }> } {
  if (action && typeof action === "object" && "steps" in action) {
    return action as { steps: Array<{ type: "custom_action"; name: string; params: Record<string, unknown> }> };
  }
  return { steps: [{ type: "custom_action", name, params: {} }] };
}

function FieldCopy({ en, hi }: { en: string; hi?: string }) {
  const hindi = useHindi();
  const text = hindi && hi ? hi : en;
  return (
    <span className="easy-label" lang={hindi && hi ? "hi" : "en"}>
      {text}
    </span>
  );
}

const applyFill = defineAction({
  name: "ApplyFill",
  description: "Write Easy Mode values into the live page. Never submits.",
  params: z.object({}),
});

const dismiss = defineAction({
  name: "Dismiss",
  description: "Close Easy Mode without touching the live page.",
  params: z.object({}),
});

const Option = z.object({
  value: z.string(),
  label: z.string(),
  labelHi: z.string().optional(),
});

const EasyNote = defineComponent({
  name: "EasyNote",
  description: "A short note. Use for the Submit handoff warning.",
  props: z.object({
    text: z.string(),
  }),
  component: ({ props }) => <p className="easy-note">{props.text}</p>,
});

const EasyText = defineComponent({
  name: "EasyText",
  description: "Large text field. name is the extraction field id.",
  props: z.object({
    name: z.string(),
    label: z.string(),
    labelHi: z.string().optional(),
    placeholder: z.string().optional(),
    required: z.boolean().optional(),
  }),
  component: ({ props }) => {
    const field = useStateField(props.name);
    return (
      <label className="easy-field">
        <FieldCopy en={props.label} hi={props.labelHi} />
        <input
          className="easy-input"
          value={String(field.value ?? "")}
          placeholder={props.placeholder ?? ""}
          required={props.required}
          onChange={(event) => field.setValue(event.target.value)}
        />
      </label>
    );
  },
});

const EasyToggle = defineComponent({
  name: "EasyToggle",
  description: "Large checkbox. name is the extraction field id.",
  props: z.object({
    name: z.string(),
    label: z.string(),
    labelHi: z.string().optional(),
  }),
  component: ({ props }) => {
    const field = useStateField(props.name);
    const on = Boolean(field.value);
    return (
      <button
        type="button"
        className={on ? "easy-toggle on" : "easy-toggle"}
        aria-pressed={on}
        onClick={() => field.setValue(!on)}
      >
        <FieldCopy en={props.label} hi={props.labelHi} />
      </button>
    );
  },
});

const EasyPick = defineComponent({
  name: "EasyPick",
  description: "Big-button choice list for radios and small selects. name is the extraction field id.",
  props: z.object({
    name: z.string(),
    label: z.string(),
    labelHi: z.string().optional(),
    options: z.array(Option),
  }),
  component: ({ props }) => {
    const field = useStateField(props.name);
    const hindi = useHindi();
    return (
      <fieldset className="easy-field">
        <legend>
          <FieldCopy en={props.label} hi={props.labelHi} />
        </legend>
        <div className="easy-picks">
          {props.options.map((opt) => {
            const selected = String(field.value ?? "") === opt.value;
            const text = hindi && opt.labelHi ? opt.labelHi : opt.label;
            return (
              <button
                key={opt.value}
                type="button"
                className={selected ? "easy-pick on" : "easy-pick"}
                aria-pressed={selected}
                onClick={() => field.setValue(opt.value)}
              >
                {text}
              </button>
            );
          })}
        </div>
      </fieldset>
    );
  },
});

const EasySelect = defineComponent({
  name: "EasySelect",
  description: "Large dropdown when a select has many options.",
  props: z.object({
    name: z.string(),
    label: z.string(),
    labelHi: z.string().optional(),
    options: z.array(Option),
  }),
  component: ({ props }) => {
    const field = useStateField(props.name);
    const hindi = useHindi();
    return (
      <label className="easy-field">
        <FieldCopy en={props.label} hi={props.labelHi} />
        <select
          className="easy-input"
          value={String(field.value ?? "")}
          onChange={(event) => field.setValue(event.target.value)}
        >
          <option value="">{hindi ? "चुनें…" : "Choose…"}</option>
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {hindi && opt.labelHi ? opt.labelHi : opt.label}
            </option>
          ))}
        </select>
      </label>
    );
  },
});

const EasyBar = defineComponent({
  name: "EasyBar",
  description: "Apply and dismiss. ApplyFill writes values; it must never submit.",
  props: z.object({
    applyLabel: z.string(),
    dismissLabel: z.string(),
    apply: action().optional(),
    dismiss: action().optional(),
  }),
  component: ({ props }) => {
    const trigger = useTriggerAction();
    return (
      <div className="easy-bar">
        <button type="button" className="easy-apply" onClick={() => trigger(props.applyLabel, undefined, asPlan(props.apply, "ApplyFill"))}>
          {props.applyLabel}
        </button>
      </div>
    );
  },
});

type OpenUiNode = { type?: string; typeName?: string; props?: Record<string, unknown> };

const fieldUnion = z.union([EasyText.ref, EasyPick.ref, EasySelect.ref, EasyToggle.ref, EasyNote.ref]);

const EasyPage = defineComponent({
  name: "EasyPage",
  description: "Root Easy Mode panel. Always start with root = EasyPage(...). Children are one question each.",
  props: z.object({
    title: z.string(),
    subtitle: z.string(),
    children: z.array(fieldUnion),
    bar: EasyBar.ref,
  }),
  component: ({ props, renderNode }) => {
    const streaming = useIsStreaming();
    const hindi = useHindi();
    const [step, setStep] = useState(0);
    const box = useRef<HTMLDivElement>(null);
    const questions = asQuestions(props.children);
    const total = Math.max(1, questions.length);
    const clamped = Math.min(step, Math.max(0, questions.length - 1));
    const current = questions[clamped];
    const last = !streaming && clamped >= questions.length - 1 && questions.length > 0;

    useEffect(() => {
      box.current?.querySelector<HTMLInputElement>(".easy-input, .easy-pick, .easy-toggle")?.focus();
      if (!current || streaming) return;
      const label = String(current.props?.label ?? "");
      const hi = current.props?.labelHi ? String(current.props.labelHi) : "";
      speakText(hindi && hi ? hi : label, hindi);
    }, [clamped, hindi, streaming, current]);

    useEffect(() => {
      const host = document.getElementById("burn-the-page-host");
      if (!host) return;
      host.setAttribute("data-step", String(clamped + 1));
      host.setAttribute("data-total", String(questions.length));
    }, [clamped, questions.length]);

    return (
      <div className="easy-page" ref={box}>
        <header className="easy-head">
          <p className="easy-kicker">{hindi ? "आसान मोड" : "Easy Mode"}</p>
          <h1>{props.title}</h1>
          <p className="easy-sub">{props.subtitle}</p>
          <p className="easy-progress" aria-live="polite">
            {hindi ? `प्रश्न ${clamped + 1} / ${total}` : `Question ${clamped + 1} of ${total}`}
          </p>
          <div className="easy-meter" aria-hidden="true">
            <span style={{ width: `${(Math.min(clamped + 1, total) / total) * 100}%` }} />
          </div>
        </header>
        <div className="easy-body">{current ? renderNode(current) : streaming ? <p className="easy-status">Assembling Easy Mode…</p> : null}</div>
        <div className="easy-nav">
          <button type="button" className="easy-back" disabled={clamped <= 0} onClick={() => setStep((s) => Math.max(0, s - 1))}>
            {hindi ? "पीछे" : "Back"}
          </button>
          {last ? (
            renderNode(props.bar)
          ) : (
            <button
              type="button"
              className="easy-next"
              disabled={streaming && clamped >= questions.length - 1}
              onClick={() => setStep((s) => s + 1)}
            >
              {hindi ? "आगे" : "Next"}
            </button>
          )}
        </div>
      </div>
    );
  },
});

function asQuestions(value: unknown): OpenUiNode[] {
  if (!Array.isArray(value)) return [];
  return value.filter((node): node is OpenUiNode => {
    if (!node || typeof node !== "object") return false;
    const typeName = (node as OpenUiNode).typeName;
    return typeName !== undefined && typeName !== "EasyNote";
  });
}

export const easyLibrary = createLibrary({
  id: "burn-the-page-easy",
  root: "EasyPage",
  components: [EasyPage, EasyText, EasyPick, EasySelect, EasyToggle, EasyNote, EasyBar],
  actions: [applyFill, dismiss],
  componentGroups: [
    {
      name: "Easy Mode",
      components: ["EasyPage", "EasyText", "EasyPick", "EasySelect", "EasyToggle", "EasyNote", "EasyBar"],
      notes: [
        "- Always emit root = EasyPage(...) first so the shell streams in.",
        "- One question per child. name MUST be the extraction field id.",
        "- Never include OTP, captcha, password, or Submit.",
        "- EasyBar apply must be @ApplyFill().",
        "- Prefer EasyPick for radios and selects with 8 or fewer options.",
      ],
    },
  ],
});
