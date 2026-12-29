# Three checker agents
Made by Kirdaar Lab. Every film passes three levels before the user sees it. Each level looks at different things, **fixes what it finds**, and measures again.

| Level | Agent | When | Looks at |
|---|---|---|---|
| 1 | `level-1-kahani-detail.md` | after the stills | story, facts, text, framing, characters, props |
| 2 | `level-2-movement.md` | after level 1 is clean | hands, feet, heads, walking, camera, trembling |
| 3 | `level-3-final-video.md` | on the preview, and again on the final | lag, flashes, frozen frames, light, sound, sync, file |

**How to run them**
- If you can start sub-agents (an Agent or Task tool): start one per level, **one after another, never at the same time**, because they edit the same files. Give it the full text of its file plus the absolute paths of the episode and of this skill, the ratio, and the language of the user. Read its report, then start the next.
- If you cannot (for example in the Claude app): do the three passes yourself, one by one, following the same files.

**Loop:** a level is finished only when its tool prints `0 galti`, every "dekhne layak" line has been looked at, and the agent has looked at the pictures itself. At most 4 rounds; if something is still wrong, tell the user exactly what.
**If level 2 or 3 changes a shot, run level 1 again for that shot.**
Both ratios are checked if both are delivered.

**Every report ends like this:**
```
LEVEL n: PASS | NOT PASS
Mila: <what was wrong, shot and second>
Theek kiya: <what was changed>
Baaki: <what is left, or "kuch nahi">
```
Never write PASS without having run the tool and looked at the pictures in this same round.
