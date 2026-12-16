import {
  action,
  createLibrary,
  defineAction,
  defineComponent,
  useIsStreaming,
  useStateField,
  useTriggerAction,
} from "@openuidev/react-lang";
import { z } from "zod/v4";
import { useHindi } from "../overlay/hindi.ts";
import { useTalkActions } from "../overlay/talk-actions.ts";
import { useTalkHits } from "../overlay/talk-hits.ts";
import { useActiveChapter } from "../overlay/active-chapter.ts";

function asPlan(
  raw: unknown,
  name: string,
  params: Record<string, unknown>,
): { steps: Array<{ type: "custom_action"; name: string; params: Record<string, unknown> }> } {
  if (raw && typeof raw === "object" && "steps" in raw) {
    return raw as { steps: Array<{ type: "custom_action"; name: string; params: Record<string, unknown> }> };
  }
  return { steps: [{ type: "custom_action", name, params }] };
}

export const seekAction = defineAction({
  name: "Seek",
  description: "Jump the live talk player to startSec seconds and play.",
  params: z.object({ startSec: z.number() }),
});

export const loopAction = defineAction({
  name: "Loop",
  description: "Loop the live talk player from startSec to endSec.",
  params: z.object({ startSec: z.number(), endSec: z.number() }),
});

const TalkSearch = defineComponent({
  name: "TalkSearch",
  description: "Search box. name is the state field, usually query.",
  props: z.object({
    name: z.string(),
    placeholder: z.string(),
  }),
  component: ({ props }) => {
    const field = useStateField(props.name);
    const hindi = useHindi();
    const hits = useTalkHits();
    return (
      <>
      <label className="talk-search">
        <span className="talk-search-label">{hindi ? "खोज" : "Search"}</span>
        <input
          className="talk-search-input"
          value={String(field.value ?? "")}
          placeholder={props.placeholder}
          onChange={(event) => field.setValue(event.target.value)}
        />
      </label>
      {hits}
      </>
    );
  },
});

const TalkChapter = defineComponent({
  name: "TalkChapter",
  description: "One chapter chip. startSec must be a real transcript time. seek is @Seek(startSec).",
  props: z.object({
    title: z.string(),
    timeLabel: z.string(),
    startSec: z.number(),
    seek: action().optional(),
  }),
  component: ({ props }) => {
    const trigger = useTriggerAction();
    const actions = useTalkActions();
    const active = useActiveChapter();
    return (
      <button
        type="button"
        className="talk-chapter"
        data-start={String(props.startSec)}
        aria-current={active !== null && Math.abs(active - props.startSec) < 0.001 ? "true" : undefined}
        onClick={() => {
          void actions.seek(props.startSec);
          trigger(props.title, undefined, asPlan(props.seek, "Seek", { startSec: props.startSec }));
        }}
      >
        <span className="talk-chapter-time">{props.timeLabel}</span>
        <span className="talk-chapter-title">{props.title}</span>
      </button>
    );
  },
});

const TalkClip = defineComponent({
  name: "TalkClip",
  description: "Loop a grounded range. loop is @Loop(startSec, endSec).",
  props: z.object({
    label: z.string(),
    startSec: z.number(),
    endSec: z.number(),
    loop: action().optional(),
  }),
  component: ({ props }) => {
    const trigger = useTriggerAction();
    const actions = useTalkActions();
    const hindi = useHindi();
    return (
      <button
        type="button"
        className="talk-clip"
        data-loop-start={String(props.startSec)}
        data-loop-end={String(props.endSec)}
        onClick={() => {
          void actions.loop(props.startSec, props.endSec);
          trigger(props.label, undefined, asPlan(props.loop, "Loop", { startSec: props.startSec, endSec: props.endSec }));
        }}
      >
        {hindi ? "क्लिप दोहराएँ" : props.label}
      </button>
    );
  },
});

const TalkStrip = defineComponent({
  name: "TalkStrip",
  description: "Root chapter strip. Always start with root = TalkStrip(...).",
  props: z.object({
    title: z.string(),
    subtitle: z.string(),
    search: TalkSearch.ref,
    chapters: z.array(TalkChapter.ref),
    clip: z.optional(TalkClip.ref),
  }),
  component: ({ props, renderNode }) => {
    const streaming = useIsStreaming();
    const hindi = useHindi();
    const chapters = Array.isArray(props.chapters) ? props.chapters : [];
    return (
      <div className="talk-strip" data-chapter-count={String(chapters.length)}>
        <header className="talk-head">
          <p className="talk-kicker">{hindi ? "टॉक जलाओ" : "Burn the Talk"}</p>
          <h1>{props.title}</h1>
          <p className="talk-sub">{props.subtitle}</p>
        </header>
        {renderNode(props.search)}
        <div className="talk-chapters">
          {streaming && chapters.length === 0 ? (
            <div className="talk-skeletons" role="status" aria-label="Writing chapters">
              {Array.from({ length: 8 }, (_, index) => (
                <div key={index} className="talk-skeleton" />
              ))}
            </div>
          ) : null}
          {chapters.map((node, index) => (
            <div key={index}>{renderNode(node)}</div>
          ))}
        </div>
        {props.clip ? renderNode(props.clip) : null}
      </div>
    );
  },
});

export const talkLibrary = createLibrary({
  id: "burn-the-talk",
  root: "TalkStrip",
  components: [TalkStrip, TalkSearch, TalkChapter, TalkClip],
  actions: [seekAction, loopAction],
  componentGroups: [
    {
      name: "Talk",
      components: ["TalkStrip", "TalkSearch", "TalkChapter", "TalkClip"],
      notes: [
        "- Always emit root = TalkStrip(...) first.",
        "- Every TalkChapter startSec MUST be copied from the transcript times list. Never invent a time.",
        "- seek is @Seek(startSec) with that same number.",
        "- clip is @Loop(startSec, endSec) using two transcript times.",
      ],
    },
  ],
});
