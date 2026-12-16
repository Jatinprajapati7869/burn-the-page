import {
  action,
  createLibrary,
  defineAction,
  defineComponent,
  useStateField,
  useTriggerAction,
} from "@openuidev/react-lang";
import { z } from "zod/v4";

function asPlan(action: unknown, name: string): { steps: Array<{ type: "custom_action"; name: string; params: Record<string, unknown> }> } {
  if (action && typeof action === "object" && "steps" in action) {
    return action as { steps: Array<{ type: "custom_action"; name: string; params: Record<string, unknown> }> };
  }
  return { steps: [{ type: "custom_action", name, params: {} }] };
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
        <span className="easy-label">
          <span className="easy-en">{props.label}</span>
          {props.labelHi ? <span className="easy-hi">{props.labelHi}</span> : null}
        </span>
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
        onClick={() => field.setValue(!on)}
      >
        <span className="easy-en">{props.label}</span>
        {props.labelHi ? <span className="easy-hi">{props.labelHi}</span> : null}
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
    return (
      <fieldset className="easy-field">
        <legend className="easy-label">
          <span className="easy-en">{props.label}</span>
          {props.labelHi ? <span className="easy-hi">{props.labelHi}</span> : null}
        </legend>
        <div className="easy-picks">
          {props.options.map((opt) => {
            const selected = String(field.value ?? "") === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                className={selected ? "easy-pick on" : "easy-pick"}
                onClick={() => field.setValue(opt.value)}
              >
                <span className="easy-en">{opt.label}</span>
                {opt.labelHi ? <span className="easy-hi">{opt.labelHi}</span> : null}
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
    return (
      <label className="easy-field">
        <span className="easy-label">
          <span className="easy-en">{props.label}</span>
          {props.labelHi ? <span className="easy-hi">{props.labelHi}</span> : null}
        </span>
        <select
          className="easy-input"
          value={String(field.value ?? "")}
          onChange={(event) => field.setValue(event.target.value)}
        >
          <option value="">Choose…</option>
          {props.options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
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
        <button
          type="button"
          className="easy-dismiss"
          onClick={() => trigger(props.dismissLabel, undefined, asPlan(props.dismiss, "Dismiss"))}
        >
          {props.dismissLabel}
        </button>
      </div>
    );
  },
});

const fieldUnion = z.union([EasyText.ref, EasyPick.ref, EasySelect.ref, EasyToggle.ref, EasyNote.ref]);

const EasyPage = defineComponent({
  name: "EasyPage",
  description: "Root Easy Mode panel. Always start with root = EasyPage(...).",
  props: z.object({
    title: z.string(),
    subtitle: z.string(),
    children: z.array(fieldUnion),
    bar: EasyBar.ref,
  }),
  component: ({ props, renderNode }) => (
    <div className="easy-page">
      <header className="easy-head">
        <p className="easy-kicker">Easy Mode</p>
        <h1>{props.title}</h1>
        <p className="easy-sub">{props.subtitle}</p>
      </header>
      <div className="easy-body">{renderNode(props.children)}</div>
      {renderNode(props.bar)}
    </div>
  ),
});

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
        "- name on fields MUST be the extraction field id.",
        "- Never include OTP, captcha, password, or Submit.",
        "- EasyBar apply must be @ApplyFill() and dismiss @Dismiss().",
        "- Prefer EasyPick for radios and selects with 8 or fewer options.",
      ],
    },
  ],
});
