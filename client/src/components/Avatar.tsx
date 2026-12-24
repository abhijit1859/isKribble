import { getAvatarColors, getAvatarEmoji } from "../utils/avatar";

export default function Avatar({name, size = 32}: {name: string; size?: number}) {
  return <span className="grid shrink-0 place-items-center rounded-full border border-ink" aria-hidden="true"
    style={{ width: size, height: size, backgroundColor: getAvatarColors(name)[0] }}>
    {getAvatarEmoji(name)}
  </span>;
}
