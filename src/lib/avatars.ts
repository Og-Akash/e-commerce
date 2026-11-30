/**
 * The pictures a user can choose from; there are no uploads. The files are cut
 * from public/photos/avater-group-e-comm.png by scripts/cut-avatars.py.
 *
 * `users.image` holds a `src` from this list, so renaming a file means updating
 * saved rows too. Labels describe what is drawn, for people who can't see it.
 * No imports: the server and the browser both use this.
 */
const labels = [
  "Short dark hair and a white hoodie",
  "Hair in a bun, hoop earrings and a yellow sweater",
  "Beard, round glasses and a navy hoodie",
  "Sun hat, long dark hair and a white top",
  "Backwards cap and headphones",
  "Bob with hair clips, round glasses and a lilac sweater",
  "Curly hair and a navy jacket",
  "Navy headscarf",
  "Curly hair, round glasses and a grey vest",
  "Sunglasses on long hair and hoop earrings",
];

export const AVATARS = labels.map((label, index) => {
  const id = `avatar-${String(index + 1).padStart(2, "0")}`;
  return { id, label, src: `/assets/avatars/${id}.webp` };
});

export const avatarById = (id: string) =>
  AVATARS.find((avatar) => avatar.id === id);

export const avatarBySrc = (src: unknown) =>
  AVATARS.find((avatar) => avatar.src === src);
