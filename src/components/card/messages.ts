/** Ready-made notes for "Inspire me". `{to}` becomes the recipient's name. */
export const VIBES = ["Warm", "Love", "Family", "Friends", "Funny"] as const;
export type Vibe = (typeof VIBES)[number];

export const TEMPLATES: Record<Vibe, string[]> = {
  Warm: [
    "Merry Christmas, {to}. Whatever this year asked of you, you handled it. Now rest, eat everything, and let the people who love you spoil you a little.",
    "Wishing you twinkly lights, a full plate and a heart even fuller. You make the world a warmer place, {to}. Merry Christmas.",
    "Here's to slow mornings, good company and everything you've been waiting for in 2027. Merry Christmas, {to}.",
  ],
  Love: [
    "{to}, you're my favourite part of every season, but especially this one. Merry Christmas, my love.",
    "All I want for Christmas is already sitting next to me. Thank you for this year, {to}. I love you.",
    "Every light on the tree looks a little brighter with you around. Merry Christmas, {to}. Here's to us.",
  ],
  Family: [
    "Thank you for every Christmas you made magic, {to}. I'm so lucky to call you family. Love you loads.",
    "No matter how far apart we are, home is wherever you are, {to}. Merry Christmas. Save me a seat at the table.",
    "To the people who taught me what Christmas feels like. Merry Christmas, {to}. Hug everyone for me.",
  ],
  Friends: [
    "{to}, this year was better because you were in it. Merry Christmas to my chosen family. Drinks on me in January.",
    "Thank you for the voice notes, the bad ideas and the good laughs. Merry Christmas, {to}. You're one of the good ones.",
    "To many more years of being ridiculous together. Merry Christmas, {to}!",
  ],
  Funny: [
    "Merry Christmas, {to}! I checked Santa's list. You're on it. Barely. Have a brilliant one.",
    "May your Wi-Fi be strong, your leftovers be endless and your relatives ask zero questions about your life. Merry Christmas, {to}.",
    "Calories don't count in December. That's science. Merry Christmas, {to}!",
  ],
};
