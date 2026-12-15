// Works with watch, youtu.be, embed, shorts and live links.
export const ytId = (u) =>
  u?.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1];
