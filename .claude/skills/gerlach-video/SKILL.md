---
name: gerlach-video
description: Make a vertical video (Reel, Short, ad) in the Gerlach / Hanseatische Wohnungsgenossenschaft house style. Use for any new video, reel or ad for this brand, or to change the text, clips or timing of an existing one.
---

# Gerlach video

1. Read `video-studio/README.md` for the four styles and all fields.
2. Pick the style from the message: one thought → `statement`; myth, tax or number → `reel`; list to read → `cards`; ad with film clips → `kinetic`.
3. Copy the closest file from `video-studio/examples/`, then replace text and clips. Write German copy. Use only facts and figures from the user or the website; never invent any.
4. Render: `node video-studio/render.mjs <file.json>`. Resolve every WARNING.
5. Open the contact sheet. Check readability at phone size, faces not covered by text, text complete at least 1.5 s before each cut, logo readable.
6. Send the MP4. Name placeholder footage, missing music and claims that need a professional check.

House look: gold `#d9ad42`, coral `#f86a5b`, navy `#14173f`, Inter. One accent per line. Text lands and then stands still; movement continues in the clip behind it. In ads keep text and button above the lowest 35 % of the frame.

Clips made from a photo: start from a 9:16 crop, ask for one slow camera move and only small natural movement of people, and state that faces, clothing and architecture stay as in the first frame. Match clip length to scene length and set `fps` to the clip's frame rate.
