import Image from "next/image";
import type { Lang } from "@/lib/i18n";
import { TEACHER_TEXT } from "@/lib/i18n/teacher";
import { srcOf, type SceneId } from "@/lib/scenes";
import type { Instrument } from "@/lib/specialist";

/** A photograph in a 3:2 frame: cropped where needed, never stretched. */
export function Frame32({ lang, id, sizes, className = "" }: { lang: Lang; id: SceneId; sizes: string; className?: string }) {
  return (
    <div className={`relative aspect-[3/2] overflow-hidden bg-line ${className}`}>
      <Image src={srcOf(id)} alt={TEACHER_TEXT[lang].scenes[id].alt} fill sizes={sizes} className="object-cover" />
    </div>
  );
}

/** A photograph with its caption, and always the words that say it is not a real event. */
export default function Photo({ lang, id, sizes = "(min-width: 64rem) 22rem, 100vw", className = "" }: { lang: Lang; id: SceneId; sizes?: string; className?: string }) {
  const t = TEACHER_TEXT[lang];
  return (
    <figure key={id} className={`scene-in m-0 print:hidden ${className}`} data-photo={id}>
      <Frame32 lang={lang} id={id} sizes={sizes} />
      <figcaption className="pt-2 text-sm leading-snug">
        <strong className="block">{t.scenes[id].caption}</strong>
        <span className="text-muted">{noteOf(lang, [id])}</span>
      </figcaption>
    </figure>
  );
}

/** Pictures of experts and visits also say that no real organisation is shown. */
export const noteOf = (lang: Lang, ids: readonly SceneId[]) => {
  const t = TEACHER_TEXT[lang];
  return ids.some((id) => id.startsWith("connect")) ? t.illustrationExpert : t.illustration;
};

/** An instrument. The files are square with plain bands above and below; the 3:2 frame leaves the bands out. */
export const InstrumentPhoto = ({ lang, name, className = "w-24" }: { lang: Lang; name: Instrument; className?: string }) => (
  <Frame32 lang={lang} id={`instrument-${name}`} sizes="8rem" className={`shrink-0 ${className}`} />
);
