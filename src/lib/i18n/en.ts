import { profile } from "../content/profile.ts";

export const en = {
  chat: {
    title: "AI portfolio assistant",
    intro: `Ask me about ${profile.nickname}’s work, his projects, or the tools he uses.`,
    examples: ["What does AKUR mean?", `What has ${profile.nickname} built?`, "What’s his tech stack?"],
    prompt: "Ask a question or type /",
    send: "Send",
    stop: "Stop",
    minimize: "Minimize chat",
    interrupted: "Response stopped.",
    clear: "Clear chat",
    thinking: "Thinking…",
    unavailable: "AI is unavailable. Try /help for local commands.",
    limited: "Request limit reached. Try again later or use /help.",
    checking: "Checking AI availability…",
    restricted: "AI chat isn’t available in your region on Google’s free tier. You can still use local commands.",
    unknownRegion: "We couldn’t check AI availability. Local commands still work.",
    localPrompt: "Type / to see commands",
    localTitle: "Local commands",
    localHint: "Type /help to see all available commands.",
    notice: "AI questions and which desk activities you’ve tried are sent to Google to generate replies. " +
      "Please keep personal and sensitive details private. If you’re under 18, please don’t use this AI chat.",
    learnMore: "Learn more",
    dismissComment: "Dismiss comment",
    returnToDesk: "Return to the desk",
    hints: {
      monitor: "You can take a closer look at the code on that monitor.",
      chrome: "Open Chrome on that monitor. There’s a little game inside 👀",
    },
    reactions: {
      rotate: {
        angle: "How’s the view from over there?",
        side: "I think that’s the desk’s good side.",
        spot: "Found a better spot for the lamp?",
      },
      rotateBurst: {
        dizzy: "I’m getting a little dizzy 😵‍💫",
        coffee: "Careful with the coffee!",
        ride: "One more spin and I’ll need a seat belt.",
      },
      monitor: {
        code: "That’s the actual code behind the cube.",
        tab: "See the Chrome icon down there? Give it a try.",
        review: "Here for a code review? 👀",
      },
      chrome: {
        turn: "Try dragging one of the corner pieces.",
        game: "Up for a quick puzzle?",
        timer: "Take your time. I’m not timing you.",
      },
      lampOn: {
        light: "Ah, I can see again.",
        morning: "Good morning, desk!",
        plant: "The plant appreciates that 🌱",
      },
      lampOff: {
        power: "That’ll save a little electricity.",
        night: "Night mode, the old-fashioned way.",
        glow: "Now it’s the monitor’s time to shine.",
      },
      lampBurst: {
        morse: "Sending a message in Morse code?",
        switch: "That poor switch 😭",
        blink: "That lamp blinks faster than I do.",
      },
      plant: {
        water: "This one doesn’t need watering.",
        hello: "I think it just waved back 🌱",
        breeze: "A little breeze for the leaves.",
      },
      plantBurst: {
        innocent: "What did that plant ever do to you?",
        sun: "Give it a minute to photosynthesize.",
        wind: "Quite a breeze for an indoor plant.",
      },
      scramble: {
        first: "Which color are you starting with?",
        challenge: "Okay, how do we put that back together?",
        white: "I’d start with the white cross.",
      },
      scrambleBurst: {
        enough: "Still too easy?",
        mix: "I think we’ve mixed it enough.",
        lucky: "Waiting for it to solve itself by chance?",
      },
      autoSolve: {
        algorithm: "Good thing we’ve got an algorithm. Want to try it yourself?",
        button: "Up for a round without the “Solve” button?",
        rematch: "Another scramble? Your turn to solve it this time.",
      },
      manualSolve: {
        respect: "Okay, I’m impressed.",
        teacher: "Maybe I should be taking lessons from you.",
        sides: "All six sides, and you did it yourself!",
      },
    },
    privacy: {
      title: "Privacy policy",
      close: "Close privacy policy",
      terms: "Gemini API terms",
      google: "Google Privacy Policy",
      sections: [
        {
          title: "Using AKUR Bot",
          body: "AI chat is for adults aged 18 and over. Anyone can use slash commands. " +
            "The commands run in your browser and aren’t sent to Google.",
        },
        {
          title: "Desk activity in this browser",
          body: "This browser remembers what you’ve tried at the desk and the last version of each reaction. " +
            "It also keeps track of when the next reaction can appear in this tab. " +
            "Hints and reactions run in your browser without contacting Google.",
        },
        {
          title: "What Google receives",
          body: "When you send an AI question, the server sends it along with up to five previous AI exchanges, " +
            "public portfolio information and the public ID of the page, section or project you’re viewing. " +
            "When available, it also sends yes-or-no values for rotating the desk, opening the monitor or Chrome, " +
            "using the lamp or plant, scrambling the cube, and solving it automatically or by hand.",
        },
        { title: "What to keep private", body: "Please leave out personal, sensitive and confidential information. The chat masks recognized details such as email addresses and phone numbers, but it can miss names or details in free text." },
        { title: "How messages are used", body: "Google uses messages and replies to provide and improve its services. Human reviewers may read them. This site keeps chat history in page memory. Reloading or using /clear removes only your local copy." },
        { title: "Location and request limits", body: "Vercel estimates your country from your IP address to check AI availability. The server also uses the IP temporarily to limit request frequency." },
      ],
    },
    unknown: "Unknown command. Type /help to see the available commands.",
    commands: {
      help: "List commands", about: `About ${profile.nickname}`, experience: "View experience", projects: "Browse projects",
      skills: "Skills & tools", contact: "Contact details", goto: "Go to a section", clear: "Clear chat",
    },
  },
  nav: {
    about: "About",
    experience: "Experience",
    projects: "Projects",
    contact: "Get in touch",
    invitation: "Have something in mind?",
    languages: "Language",
    skip: "Skip to content",
    home: "AKUR home",
    homeLink: "Home",
    main: "Main navigation",
    open: "Open navigation",
    close: "Close navigation",
    social: "Social links",
  },
  home: {
    description: "The software engineering portfolio of Iqmal Akbar Kurnia.",
    socialDescription: "Selected software projects and skills from Iqmal Akbar Kurnia.",
    intro: "I enjoy building software that helps me grow and makes life a little easier for others.",
    viewWork: "View selected work",
    work: "Selected work",
    about: "About me",
    present: "Present",
    paragraphs: [
      "I’m a software engineer who enjoys **solving problems** and building things that people find useful. " +
        "I work across the stack, from developing new features to improving existing systems.",
      "At work, I like to understand the problem before jumping into a solution. " +
        "I often **discuss ideas with my team**, especially when something isn’t clear or I think " +
        "there’s a better way to approach it. I’ve learned a lot from those conversations, " +
        "often about things I wouldn’t have considered on my own.",
      "Outside of work, a lot of what I build starts with **curiosity**. Sometimes I wonder if I could " +
        "build something myself. Sometimes I just wish something worked a little differently. Seeing " +
        "others find value in what I’ve built makes it even more rewarding.",
      "Away from the keyboard, I enjoy **archery**. It challenges me to stay focused and consistent, " +
        "but what I appreciate most is how it teaches me to be patient with my own progress.",
    ],
  },
  projects: {
    all: "All projects",
    description: "Browse software projects by Iqmal Akbar Kurnia.",
    intro: "Web, mobile, and desktop software I’ve built.",
    overview: "Overview",
    role: "Role",
    resources: "Project resources",
    technologies: "Technologies",
    links: "Project links",
    media: "Project media",
    download: "Download the screencast",
    openVideo: "Open video",
    openImage: "Open image",
    fullSize: "Open full-size image",
    browse: "Browse projects",
    missing: "Project not found",
    notFound: "Page not found",
    unavailable: "Page unavailable",
  },
  map: {
    title: "From report to route",
    controls: "Explore the route example",
    steps: [
      { title: "Report an incident", body: "A community member submits a report tied to a location." },
      { title: "See reports on the map", body: "Incident markers show visitors where reports have been made." },
      { title: "Compare a route", body: "A route recommendation uses incident data to guide the trip." },
    ],
  },
  desk: {
    lamp: "Desk lamp",
    plant: "Rustle leaves",
    back: "Back to desk",
    left: "Rotate left",
    right: "Rotate right",
    drag: "Drag to rotate",
    swipe: "Swipe to rotate",
    clickScreen: "Click the screen",
    tapScreen: "Tap the screen",
    apps: "Monitor apps",
    editor: "Source editor",
    files: "Source files",
    demo: "Cube demo",
    enlarge: "Enlarge monitor",
    minimize: "Minimize monitor",
    clockLocale: "en-GB",
  },
  cube: {
    scramble: "Scramble",
    solve: "Solve",
    rotate: "Drag center to rotate",
    turn: "Swipe tiles to turn",
    instructions: "3 by 3 cube. Arrow keys rotate the view. F B R L U D turn faces. Shift reverses a turn.",
    status: {
      scrambling: "Scrambling cube",
      scrambled: "Cube scrambled",
      solving: "Solving cube",
      kociemba: "Cube solved with Kociemba",
      reverse: "Cube solved using move history",
      solved: "Cube solved",
      turned: "Layer turned",
    },
  },
};
