// ============================================================
//  CENTRAL STORY, COUPLE, PHOTO & MESSAGE CONFIGURATION
//  Personalized for Tushar & Sufiya — New Year's 2027 ♥
// ============================================================

export const GAME_CONFIG = {
  title: "Tushar & Sufiya",
  subtitle: "A New Year's Date — Museum, Drive & Festival",
  year: "2027",

  couple: {
    her: {
      name: "Sufiya",
      skinTone: "#f1d4c3",     // fair skin
      hairColor: "#171312",    // short black hair till her shoulders
      hairStyle: "bob",
      eyeColor: "#5a331f",     // warm brown eyes
      topColor: "#9c2f4a",     // rich rose-crimson sweater
      bottomColor: "#242938",  // tailored dark navy trousers
      coatColor: "#dfd0c0",    // warm ivory-camel wool coat
      scarfColor: "#f4dce2",   // soft blush scarf
      shoeColor: "#33221d",
      glasses: false,
      heightScale: 0.94,
    },
    him: {
      name: "Tushar",
      skinTone: "#c8926e",     // light brown skin
      hairColor: "#161211",    // black wavy hair
      hairStyle: "wavy_short",
      eyeColor: "#141010",     // black eyes
      topColor: "#ede6dc",     // warm cream knit turtleneck
      bottomColor: "#1f232c",  // charcoal trousers
      coatColor: "#253445",    // deep slate wool overcoat
      scarfColor: "#8f3246",   // matching crimson scarf
      shoeColor: "#221a17",
      glasses: false,
      heightScale: 1.04,
    },
  },

  // Tushar's exact New Year's speech at the lakeside Tea Stall!
  newYearSpeech: [
    "Here, Sufiya — hold your cup, it's nice and warm.",
    "Walking through this museum with you made me realize how deeply I cherish every single memory we've made together.",
    "I wish you a very Happy New Year… and I hope I stay by your side forever — holding your hands, sleeping on your shoulder, and protecting you from all evil.",
    "I love you always and forever!! ♥",
  ],

  museumWings: [
    { id: "beginning", name: "Where It Started", subtitle: "North Wing", wallColor: "#efe9de", accent: "#c79a52" },
    { id: "adventures", name: "Little Adventures", subtitle: "East Wing", wallColor: "#dde3dc", accent: "#9c8353" },
    { id: "golden", name: "Golden Hours", subtitle: "West Wing", wallColor: "#ece0d3", accent: "#b87c4b" },
    { id: "tomorrow", name: "Towards Tomorrow", subtitle: "South Gallery", wallColor: "#262f3d", accent: "#d4af68" },
  ],

  // All 25 real photos placed across the 4 wings + Grand Focal Portrait (#25)
  // Photo #25 uses IMG_1628.jpeg (08.jpg) right at the end of the North Wing!
  photos: [
    // Wing 0: North Wing — Where It Started (Slots 1-6)
    { id: 1, wing: 0, title: "Always My Favorite", date: "Memory 01", location: "Us", caption: "Every single smile of yours turns an ordinary day into something I never want to forget.", useFile: true, src: "photos/web/01.jpg", palette: ["#3a2832", "#b87a6a", "#f5e4d2"], art: "coffee" },
    { id: 2, wing: 0, title: "Just You & Me", date: "Memory 02", location: "Together", caption: "Right here, side by side — that's where I always belong.", useFile: true, src: "photos/web/02.jpg", palette: ["#242a3a", "#d99d66", "#f8e8cd"], art: "streetlights" },
    { id: 3, wing: 0, title: "Where It All Began", date: "Memory 03", location: "Childhood Gem", caption: "Little cutie from day one — I wish I could tell this tiny face how loved they'll always be.", useFile: true, src: "photos/web/03.jpg", palette: ["#2d4a3e", "#8eb07c", "#f3ead0"], art: "park" },
    { id: 4, wing: 0, title: "Saved Forever", date: "Memory 04", location: "Special Day", caption: "Some moments feel so warm that time seems to slow down just for us.", useFile: true, src: "photos/web/04.jpg", palette: ["#273447", "#6f8ba6", "#e3ecf4"], art: "rain" },
    { id: 5, wing: 0, title: "Little Moments", date: "Memory 05", location: "Close By", caption: "You make even the simplest seconds feel like a whole movie scene.", useFile: true, src: "photos/web/05.jpg", palette: ["#181f33", "#645f9e", "#f0c784"], art: "moonwindow" },
    { id: 6, wing: 0, title: "Favorite Notification", date: "Memory 06", location: "Anytime", caption: "Nothing beats seeing you smile — you are my peace and my happiest place.", useFile: true, src: "photos/web/06.jpg", palette: ["#3d2c4a", "#d97b6a", "#f8d49a"], art: "horizon" },

    // Wing 1: East Wing — Little Adventures (Slots 7-12)
    { id: 7, wing: 1, title: "Cheek Kiss in the Trees", date: "Memory 07", location: "Under the Shade", caption: "That scrunched-up giggle when I caught your cheek — honestly my favorite sound in the world.", useFile: true, src: "photos/web/07.jpg", palette: ["#2d4a3e", "#8eb07c", "#f3ead0"], art: "leaves" },
    { id: 8, wing: 1, title: "Frames of Us", date: "Memory 08", location: "Our Story", caption: "Every laugh, every candid snap, every detour — I'd relive them all with you.", useFile: true, src: "photos/web/09.jpg", palette: ["#3b5360", "#d49a6a", "#f5e9d5"], art: "train" },
    { id: 9, wing: 1, title: "Sunlight & Smiles", date: "Memory 09", location: "Bright Days", caption: "Somehow the sun always looks warmer whenever you're standing in it.", useFile: true, src: "photos/web/10.jpg", palette: ["#263b38", "#6f8c7a", "#e8dfd2"], art: "mountains" },
    { id: 10, wing: 1, title: "Sweet Escape", date: "Memory 10", location: "Out & About", caption: "No matter where we go, the best view is always right next to me.", useFile: true, src: "photos/web/11.jpg", palette: ["#3b2a22", "#9e6b43", "#f0dfc4"], art: "books" },
    { id: 11, wing: 1, title: "Helmets On, Ready to Ride", date: "Memory 11", location: "Night Ride", caption: "Two helmets, rainy glass, and my favorite co-rider forever.", useFile: true, src: "photos/web/12.jpg", palette: ["#2a1f36", "#d95d57", "#f9cb70"], art: "market" },
    { id: 12, wing: 1, title: "Under the Fairy Lights", date: "Memory 12", location: "Birthday Night", caption: "Holding you close under twinkling lights — I never wanted to let go.", useFile: true, src: "photos/web/13.jpg", palette: ["#1f2636", "#e0a960", "#f8e4bd"], art: "stars" },

    // Wing 2: West Wing — Golden Hours (Slots 13-18)
    { id: 13, wing: 2, title: "Golden Glow", date: "Memory 13", location: "Evening Hour", caption: "Warm skies, soft breeze, and the prettiest heart beside me.", useFile: true, src: "photos/web/14.jpg", palette: ["#4a281d", "#cf6e34", "#f5ce8a"], art: "autumn" },
    { id: 14, wing: 2, title: "Close to My Heart", date: "Memory 14", location: "Together", caption: "Every time I look at you, I fall for you all over again.", useFile: true, src: "photos/web/15.jpg", palette: ["#38243b", "#e06c65", "#ffd194"], art: "rooftop" },
    { id: 15, wing: 2, title: "Soft Memories", date: "Memory 15", location: "Golden Day", caption: "Captured forever in my heart — and now framed on our museum wall.", useFile: true, src: "photos/web/16.jpg", palette: ["#2f4961", "#e59aa5", "#fdf0d5"], art: "pier" },
    { id: 16, wing: 2, title: "Pure Happiness", date: "Memory 16", location: "Keepsake", caption: "Here's to a thousand more snapshots just like this one.", useFile: true, src: "photos/web/17.jpg", palette: ["#4c3b1e", "#d4a44a", "#fae8a4"], art: "meadow" },
    { id: 17, wing: 2, title: "Hand in Hand on the Hill", date: "Memory 17", location: "Sunny Trail", caption: "That wink, my hand locked in yours, and nowhere else we'd rather be.", useFile: true, src: "photos/web/18.jpg", palette: ["#21191d", "#b55d47", "#f7d49e"], art: "candle" },
    { id: 18, wing: 2, title: "Sweet Little Frame", date: "Memory 18", location: "Memory Wall", caption: "Even the smallest candid frames with you mean the absolute world to me.", useFile: true, src: "photos/web/19.jpg", palette: ["#2e2933", "#c48d83", "#f6ede4"], art: "polaroids" },

    // Wing 3: South Gallery — Towards Tomorrow (Slots 19-24)
    { id: 19, wing: 3, title: "Safe With Me", date: "Memory 19", location: "Always", caption: "I promise to hold your hand gently and protect you from all evil, always.", useFile: true, src: "photos/web/20.jpg", palette: ["#0e1729", "#3c5a8a", "#f5e3b3"], art: "stars" },
    { id: 20, wing: 3, title: "My Whole World", date: "Memory 20", location: "Quiet Moments", caption: "You are my calm after loud days and the brightest spark in every night.", useFile: true, src: "photos/web/21.jpg", palette: ["#241b2f", "#9a6c8e", "#f3d5a5"], art: "dance" },
    { id: 21, wing: 3, title: "Gentlest Soul", date: "Memory 21", location: "Under the Palms", caption: "Seeing how softly and lovingly you care for every tiny creature melts my heart.", useFile: true, src: "photos/web/22.jpg", palette: ["#121c2d", "#e38b47", "#ffe49e"], art: "lanterns" },
    { id: 22, wing: 3, title: "That Unstoppable Smile", date: "Memory 22", location: "Garden Gate", caption: "Every time you smile like this, I know everything is going to be alright.", useFile: true, src: "photos/web/23.jpg", palette: ["#38312b", "#d9b37c", "#fff3dc"], art: "morning" },
    { id: 23, wing: 3, title: "Right Here Into 2027", date: "Memory 23", location: "Forever Ahead", caption: "Walking hand in hand into a brand new year with my favorite person.", useFile: true, src: "photos/web/24.jpg", palette: ["#1a2236", "#d4985a", "#f9e8c8"], art: "hands" },
    { id: 24, wing: 3, title: "Splash of Joy", date: "Memory 24", location: "Poolside Laugh", caption: "Your laughter is pure sunshine — thank you for filling my year with it.", useFile: true, src: "photos/web/25.jpg", palette: ["#151b2b", "#c87b88", "#ffe4a8"], art: "fireworks" },

    // Special Grand Focal Portrait (#25) — Centered at the end of North Wing!
    { id: 25, wing: 0, featured: true, title: "My Favorite Person in the World", date: "Centerpiece", location: "Under the Lights", caption: "Just look at the way we look at each other. Happy New Year, Sufiya — always and forever yours, Tushar. ♥", useFile: true, src: "photos/web/08.jpg", palette: ["#1d2b24", "#e3b868", "#fff0d2"], art: "fireworks" },
  ],
};
