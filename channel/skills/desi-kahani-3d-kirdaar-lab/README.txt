DESI KAHANI 3D - made by Kirdaar Lab
================================
Ek idea do, poori 3D desi suspense kahani video lo: script, voice, animation, music, captions, thumbnail.

KAISE LAGAYEIN
  Claude Code (sabse achcha):
    zip kholo aur "desi-kahani-3d-kirdaar-lab" folder ko  ~/.claude/skills/  mein rakho. Claude dobara kholo.
  Claude app / web:
    Settings > Capabilities > Skills > Upload skill > yeh zip chuno.
    (Code execution on hona chahiye. Voice ke liye network mein api.elevenlabs.io allowed hona chahiye.)

KAISE CHALAYEIN
  Bas likho:  "desi kahani video banao"
  Claude poochega: idea aapka ya hamara > Shorts ya long > script > voice > preview > final video.

KYA KHAAS HAI
  - Aapki script mein naye log hain? Unke 3D characters apne aap bante hain (doctor, kisan, chor, bachcha, sardar ji...).
  - 3 checker agents har video jaanchte aur theek karte hain:
      1) kahani, text, chehre, chhoti details   2) asli movement   3) final video: lag, stability, awaaz

ELEVENLABS KEY
  elevenlabs.io > Developers > API Keys se banao. Key ko chat mein KABHI paste mat karo;
  Claude batayega ki surakshit jagah kaun si hai.
  Free plan: voice chalegi, par paise kamane wali videos mein use ki ijazat nahi hai. Uske liye paid plan lo.

ZAROORAT
  Node 18+, Python 3, ffmpeg, Chromium (Playwright). Setup baaki khud karta hai.
  1 minute ki final video mein lagbhag 11-15 minute lagte hain (4-core machine).
