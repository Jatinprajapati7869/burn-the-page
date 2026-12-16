# Third-party skills and licenses

This repository vendors agent skills so later agents load the same playbooks. Copies live under `.cursor/skills/` with each skill's original license file. Upstream SHAs are recorded in `vendor/licenses/SOURCES.txt`.

None of these upstreams were modified except for adding a license file next to a skill that did not already include one.

## Matt Pocock skills

- Source: https://github.com/mattpocock/skills
- License: MIT (Copyright (c) 2026 Matt Pocock) — `vendor/licenses/mattpocock-skills.LICENSE`
- Installed: `mattpocock-tdd`, `mattpocock-codebase-design`, `mattpocock-domain-modeling`, `mattpocock-to-spec`, `mattpocock-to-tickets`, `mattpocock-implement`, `mattpocock-code-review`, `mattpocock-diagnosing-bugs`, `mattpocock-setup-ts-deep-modules`

## poteto pstack

- Source: https://github.com/cursor/plugins/tree/main/pstack
- License: MIT (Copyright (c) 2026 Lauren Tan) — `vendor/licenses/pstack.LICENSE`
- Installed: `pstack-principle-prove-it-works`, `pstack-principle-sequence-verifiable-units`, `pstack-principle-subtract-before-you-add`, `pstack-typescript-best-practices`, `pstack-principle-type-system-discipline`, `pstack-principle-test-behavior-not-implementation`, `pstack-tdd`, `pstack-architect`, `pstack-technical-writing`, `pstack-no-comments`, `pstack-create-verification-skill`

## archify

- Source: https://github.com/tt-a1i/archify
- License: dual Apache-2.0 / MIT (Copyright (c) 2026 tt-a1i (Archify); Copyright (c) 2025 Cocoon AI) — `vendor/licenses/archify.LICENSE-MIT` and `.cursor/skills/archify/LICENSE`
- NOTICE: `vendor/licenses/archify.NOTICE`
- Installed: `archify` (full skill, including CLI, schemas, examples, and renderers) and `archify-review`

Vendoring `archify` is substantial (~27MB) because the skill's `finalize` CLI needs its local `bin/`, schemas, and renderers.
