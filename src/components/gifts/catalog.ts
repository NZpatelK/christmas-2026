import type { Effect, GiftItem } from "@/lib/cards";

/** What each gift is called, and the little line shown when it's revealed. */
export const GIFT_INFO: Record<GiftItem, { label: string; line: string }> = {
  "🎁": { label: "A present", line: "A little something, wrapped with love." },
  "❤️": { label: "All my love", line: "My whole heart, all season long." },
  "🧸": { label: "A teddy", line: "A cuddle you can keep." },
  "🌹": { label: "A rose", line: "For the sweetest person I know." },
  "⭐": { label: "A Christmas star", line: "You light up everything around you." },
  "🎄": { label: "A Christmas tree", line: "Here's to cosy nights by the tree." },
  "❄️": { label: "A snowflake", line: "One of a kind, just like you." },
  "🍫": { label: "Chocolate", line: "Calories don't count at Christmas." },
  "🦌": { label: "A reindeer", line: "Special delivery, straight from the North Pole." },
  teddy: { label: "Teddy bear", line: "A soft little bear for the biggest hugs." },
  penguin: { label: "Penguin pal", line: "Someone to keep you company on cold nights." },
  bunny: { label: "Snow bunny", line: "Hopping over with all my love." },
  stocking: { label: "A stuffed stocking", line: "Filled to the top with good things." },
  gingerbread: { label: "Gingerbread friend", line: "Sweet, spicy, and only slightly nibbled." },
  snowman: { label: "Little snowman", line: "He won't melt. Promise." },
  mystery: { label: "Mystery gift", line: "Even the sender doesn't know what's inside!" },
};

export const EFFECT_INFO: Record<Effect, { label: string; icon: string }> = {
  confetti: { label: "Confetti pop", icon: "🎉" },
  hearts: { label: "Floating hearts", icon: "💕" },
  sparkles: { label: "Golden sparkles", icon: "✨" },
  snow: { label: "Snow burst", icon: "❄️" },
};
