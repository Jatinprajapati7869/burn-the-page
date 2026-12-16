# Glossary

Shared language for Burn the Talk. Use these terms in code, tests, and docs.

- **Burn**: Alt+Shift+B. The page dissolves, then the chapter strip mounts under the player.
- **TalkStrip**: OpenUI root. Search box, chapter chips, and a clip loop button.
- **Cue**: One transcript line with a real start time from TED `__NEXT_DATA__` or a timestamp button.
- **Grounding**: Snap every chapter time to the nearest real cue. Invented times are dropped.
- **Seek**: Write `video.currentTime` on the long talk player and call `play()`. Also click a matching TED timestamp button when one exists.
- **Loop**: `timeupdate` wraps the player between two grounded times.
- **OpenUI Lang**: Line-oriented UI language (`identifier = Expression`, entry `root`) rendered by `@openuidev/react-lang`.
- **Overlay**: Shadow-DOM chapter strip under the player that hosts the OpenUI `Renderer`.
- **Local generator**: Deterministic TalkStrip Lang built from cues when no model API key is set.
