window.COPY = {
 "meta": {
  "title": "The Naughty or Nice Department",
  "placeholders": "{name} {cookies} {blanket} {fiveAnswer} {reading} {geraldCookies} {promise} {note} {signoff} {date}"
 },
 "summons": {
  "stamp": "OFFICIAL NOTICE",
  "caseNumber": "Case No. {yy}-1224-N",
  "title": "Notice of Reopened Case",
  "lines": [
   "Late-breaking evidence has been received regarding {name}.",
   "Her file, closed in good standing, has been reopened.",
   "Attendance is voluntary in the same way taxes are."
  ],
  "button": "Report to the Department",
  "namePrompt": "State your name for the record",
  "namePlaceholder": "Your name",
  "nameDefault": "the Defendant",
  "nameRequired": "The form requires a name. Initials are accepted. Gerald is not."
 },
 "intro": {
  "lines": [
   "Sit. Not there, that's Gerald's chair. He has been in it since before I was promoted.",
   "I'm Inspector Pip. I have four thousand files and eleven minutes. Answer plainly.",
   "This is routine. If it were serious, I'd be wearing the other hat."
  ],
  "next": "Begin the interview"
 },
 "beats": {
  "fiveMinutes": {
   "label": "Exhibit 1",
   "question": "Have you ever said 'I'm five minutes away' while still at home?",
   "answers": [
    {
     "id": "never",
     "label": "Never, ever",
     "finding": "denied it with confidence",
     "reaction": "Bold. Gerald keeps a log. Gerald has never been wrong. He has also never left the barn."
    },
    {
     "id": "sometimes",
     "label": "Once or twice",
     "finding": "admitted it, twice at most",
     "reaction": "Honest. Filed under 'ordinary.' A four-minute grace period has been applied."
    },
    {
     "id": "define",
     "label": "Define 'five'",
     "finding": "challenged the definition of five",
     "reaction": "Five is a number between four and 'soon.' I'll allow it. Reluctantly. In pencil."
    },
    {
     "id": "shoe",
     "label": "I was putting on one shoe",
     "finding": "was technically in motion",
     "reaction": "One shoe counts as 'in motion.' I'm creating a form for it. The form is for me."
    }
   ]
  },
  "cookies": {
   "label": "Exhibit 2",
   "question": "How many cookies is 'just one cookie'?",
   "sliderMin": 1,
   "sliderMax": 24,
   "sliderDefault": 3,
   "readout": "{cookies} logged as 'one'",
   "confirm": "Submit the number",
   "reactions": [
    {
     "min": 1,
     "max": 2,
     "line": "Restraint. In this department that is treated as a medical anomaly."
    },
    {
     "min": 3,
     "max": 5,
     "line": "'Just one,' repeated. The math is a rounding error we have all signed."
    },
    {
     "min": 6,
     "max": 10,
     "line": "That's a plate. 'One' is now being used as a unit of plates."
    },
    {
     "min": 11,
     "max": 17,
     "line": "At this point 'one' refers to the batch. I respect the loophole."
    },
    {
     "min": 18,
     "max": 24,
     "line": "Two dozen. I'm not angry. I'm requesting the recipe."
    }
   ]
  },
  "lieDetector": {
   "label": "Exhibit 3",
   "intro": "Standard procedure. The machine is older than me and has opinions.",
   "instructions": "Press and hold your thumb on the glowing pad. Do not blink. Blinking is also evidence.",
   "holdLabel": "Hold thumb here",
   "releasedEarly": "You let go. The machine noted that, and so did I.",
   "escalating": [
    "Calibrating. Please think of nothing. Nothing is hard. I know.",
    "Stay with me. Silently state that you have never hidden the good snacks.",
    "The needle is leaning. I'm not saying which way. It is leaning.",
    "Almost done. Do not look at the cookies. I can see you not looking."
   ],
   "readings": [
    "62% TRUTHFUL. The other 38% is 'it was already like that.'",
    "MOSTLY HONEST. Spike detected at the phrase 'I'll do it later.'",
    "TRUTHFUL. Machine also detects hunger. Unrelated, but noted.",
    "INCONCLUSIVE. The machine asked for a snack and fell asleep.",
    "100% HONEST. Machine is suspicious of this and has requested a second opinion from a toaster."
   ]
  },
  "blanket": {
   "label": "Exhibit A",
   "title": "The Blanket",
   "question": "Drag to show how much of the blanket is fairly yours.",
   "readout": "Claimed share: {blanket}%",
   "confirm": "Enter into evidence",
   "reactions": [
    {
     "min": 0,
     "max": 25,
     "line": "A corner. Saintly. Or you're cold and quietly planning something."
    },
    {
     "min": 26,
     "max": 50,
     "line": "Half. Fair, lawful, and statistically never what happens at 3 a.m."
    },
    {
     "min": 51,
     "max": 75,
     "line": "A majority share. The legal term is 'the burrito.'"
    },
    {
     "min": 76,
     "max": 100,
     "line": "All of it. You've annexed it. I'll need to see a treaty."
    }
   ]
  },
  "gerald": {
   "label": "Character Witness",
   "intro": [
    "I call my character witness: Gerald.",
    "He is a reindeer. He is extremely round. This is not relevant. It is, however, noticeable."
   ],
   "instructions": "Gerald is shy under oath. Tap the plate to help him relax.",
   "button": "Offer Gerald a cookie",
   "counter": "{n} of 5 cookies",
   "testimony": [
    {
     "cookies": 0,
     "says": "Gerald faces the wall. He does not recall.",
     "aside": "He recalls everything. He is simply hungry."
    },
    {
     "cookies": 1,
     "says": "Gerald says you were 'probably fine.'",
     "aside": "One cookie. I'm not saying that's bribery. I'm saying I'm writing it down."
    },
    {
     "cookies": 2,
     "says": "Gerald says you're 'one of the good ones.'",
     "aside": "Two cookies. That's a pattern, and I am the pattern department."
    },
    {
     "cookies": 3,
     "says": "Gerald says you are 'honestly, really quite nice.'",
     "aside": "I can hear crumbs. This is inadmissible, and I'm admitting it."
    },
    {
     "cookies": 4,
     "says": "Gerald says you're the nicest person he has ever met, himself included.",
     "aside": "Four cookies. The witness has been purchased. The witness is delighted."
    },
    {
     "cookies": 5,
     "says": "Gerald is weeping. He calls you a saint and asks to be adopted.",
     "aside": "Stop feeding the witness. ...Fine. Strike it from the record. It's also true."
    }
   ],
   "done": "Dismiss the witness",
   "tooMany": "Gerald has declined a sixth cookie. Please sit down, Gerald. This has never happened."
  },
  "promise": {
   "label": "The Promise",
   "question": "Do you promise to be nice next year?",
   "yes": {
    "label": "Yes",
    "reaction": "Recorded. Witnessed by Gerald, who would witness anything for a cookie.",
    "promiseValue": "given freely"
   },
   "no": {
    "dodges": [
     {
      "label": "No",
      "line": "Interesting. The button seems nervous."
     },
     {
      "label": "Nope",
      "line": "It runs faster when chased. This is documented."
     },
     {
      "label": "N-",
      "line": "It's shrinking. Even the punctuation is afraid."
     },
     {
      "label": "Nah",
      "line": "I asked it to hold still. It has filed a grievance."
     },
     {
      "label": "Definitely Yes",
      "line": "That is the No button in a fake mustache. I've seen this every Christmas Eve."
     }
    ],
    "caught": "The No button has been apprehended. It is being tried as a Yes and is already pleading guilty.",
    "promiseValue": "given, after the No button was caught in a mustache"
   }
  }
 },
 "deliberation": {
  "title": "The Inspector deliberates",
  "lines": [
   "The Inspector will now deliberate. Please look at something else.",
   "Pip opens the folder. The folder is larger than Pip. This is a known dynamic.",
   "Pip whispers with Gerald. Gerald nods. Gerald nods at everything.",
   "A second opinion is requested. Gerald is eating. It counts as a yes.",
   "A stamp is located. It is heavier than expected. So is the decision."
  ]
 },
 "verdict": {
  "stampPrompt": "Tap the stamp to rule on the case",
  "stampButton": "STAMP",
  "result": "NICE",
  "subtitle": "Case closed. Again.",
  "qualifiers": {
   "fiveMinutes": "Nice. Estimated arrival time remains a mystery.",
   "cookies": "Nice, with an asterisk shaped like a cookie.",
   "lieDetector": "Nice, according to a machine that fell asleep.",
   "blanket": "Nice. Blanket allocation under review.",
   "gerald": "Nice, per a witness who was fed.",
   "promise": "Nice, per a binding Yes."
  }
 },
 "certificate": {
  "title": "Official Certificate of Niceness",
  "issuer": "The Naughty or Nice Department, North Pole",
  "body": "This certifies that {name} has been reviewed by Inspector Pip and found to be NICE, on the strength of the evidence below and the testimony of a very round reindeer.",
  "findingsTitle": "Findings of the Department",
  "findings": {
   "fiveMinutes": "On 'I'm five minutes away': {fiveAnswer}.",
   "cookies": "On 'just one cookie': measured at {cookies}. Accepted as a unit.",
   "lieDetector": "On the lie detector: {reading}",
   "blanket": "On the blanket: claimed {blanket}%. Treaty pending.",
   "gerald": "On Gerald: received {geraldCookies} cookies and gave a glowing review.",
   "promise": "On being nice next year: promise {promise}."
  },
  "finePrint": "Valid through next December. Void at 3 a.m. blanket proceedings. Gerald is not a licensed witness. No cookies were harmed, only counted.",
  "signature": "Inspector Pip, Chief of Everything, Acting",
  "save": "Save certificate"
 },
 "note": {
  "label": "Personal note entered into evidence",
  "intro": "One more item has been entered into evidence.",
  "default": "I don't say it enough, so I'm entering it into evidence: you make ordinary days better. The small things you do, the ones nobody files paperwork about, are some of my favorite things in my life. Thank you for putting up with me, and for everything I forgot to thank you for. Merry Christmas. I'm very glad it's you.",
  "signoffDefault": "Love,",
  "signoffLabel": "Signed"
 },
 "appeal": {
  "button": "Appeal this verdict",
  "denials": [
   "APPEAL DENIED. A NICE cannot be appealed. We checked. We checked twice.",
   "APPEAL DENIED. Gerald was consulted. He was asleep, which counts as no.",
   "APPEAL DENIED. Your request to be slightly naughty has been rejected for lack of evidence.",
   "APPEAL DENIED. Please take a number. Numbers are currently reserved for reindeer."
  ]
 },
 "personalize": {
  "title": "Make it yours",
  "nameLabel": "Her name",
  "namePlaceholder": "Her name (optional)",
  "nameHint": "Appears on the notice and certificate. Blank uses 'the Defendant.'",
  "noteLabel": "Your personal note",
  "notePlaceholder": "Write something true. Short is fine.",
  "noteHint": "It opens after the certificate.",
  "signoffLabel": "Sign-off",
  "signoffPlaceholder": "Love, ...",
  "questionsLabel": "Add your own questions for Pip",
  "questionsPlaceholder": "A yes-or-no question about her",
  "questionsAdd": "Add a question",
  "questionsMax": "Three questions is the legal limit. Pip has a schedule.",
  "copyLink": "Copy link",
  "copied": "Link copied. Pip has been informed.",
  "copyFailed": "Copy failed. Long-press the link and copy it by hand."
 },
 "aria": {
  "startButton": "Report to the Naughty or Nice Department",
  "nameInput": "Enter your name",
  "answerOption": "Answer: {label}",
  "cookieSlider": "Number of cookies counted as just one cookie, from 1 to 24",
  "blanketSlider": "Share of the blanket that is fairly yours, from 0 to 100 percent",
  "thumbPad": "Press and hold to start the lie detector. Release to stop.",
  "feedGerald": "Give Gerald a cookie",
  "yesButton": "Yes, I promise to be nice next year",
  "noButton": "No button, which is trying to escape",
  "stampButton": "Stamp the verdict",
  "appealButton": "Appeal the verdict",
  "certificate": "Certificate of Niceness",
  "noteField": "Your personal note",
  "signoffField": "Sign-off",
  "copyLinkButton": "Copy the shareable link",
  "speechBubble": "Inspector Pip says",
  "progress": "Step {n} of {total}"
 },
 "x": {
  "tapToOpen": "Tap to open",
  "envelopeAria": "Open the notice",
  "envelopeLine": "Case reopened due to late-breaking evidence",
  "aliasWord": "alias",
  "aliasRemark": "The file lists an alias: “{alias}.” People with aliases are rarely only one thing. Noted.",
  "next": "Continue",
  "mute": "Mute sound",
  "unmute": "Turn sound on",
  "settingsOpen": "Personalize (for whoever is handing over the phone)",
  "close": "Close",
  "measuring": "Hold still. Measuring with the tiny ruler.",
  "blanketYours": "Yours",
  "blanketTheirs": "Everyone else",
  "autoRun": "Can't hold? Run it automatically",
  "padHint": "Press and hold the pad",
  "readingLabel": "Reading",
  "bagLabel": "EVIDENCE",
  "customLabel": "Exhibit",
  "customDefaultReaction": "Noted. Entered. Filed under 'telling.'",
  "geraldPlate": "The plate",
  "geraldNoCookies": "no cookies",
  "stampDone": "File the verdict",
  "deliberateBar": "Deliberating",
  "saveHint": "If it doesn't download, press and hold the picture to save it.",
  "saveTitle": "Your certificate",
  "reopen": "Reopen the case anyway",
  "noteSealed": "Sealed. Tap to open.",
  "noteTag": "Exhibit Z",
  "dismissNote": "Close the note",
  "saved": "Saved.",
  "reset": "Reset",
  "done": "Done",
  "pAlias": "Alias (optional)",
  "pAliasPlaceholder": "A nickname, shown as: Name, alias “…”",
  "pQuestion": "Question",
  "pEmoji": "Emoji",
  "pAnswer": "Answer",
  "pMood": "Pip's face",
  "pReaction": "Pip's reaction",
  "pFinding": "Finding on the certificate",
  "pRemove": "Remove question",
  "pLink": "Shareable link",
  "pSave": "Save on this device",
  "pNeedTwo": "Question {n} needs a question and at least 2 answers; it was skipped.",
  "pSaved": "Saved on this device.",
  "pReset": "Cleared.",
  "moods": {
   "serious": "Serious",
   "shocked": "Shocked",
   "suspicious": "Suspicious",
   "delighted": "Delighted"
  },
  "pTitleQ": "Question {n}",
  "bubbleAria": "Inspector Pip says",
  "nameplate": "INSPECTOR PIP",
  "ordersTitle": "One more thing",
  "ordersTag": "Card",
  "ordersDraw": "Draw another",
  "ordersDone": "Done"
 }
};
