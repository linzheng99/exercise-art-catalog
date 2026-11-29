import { Play } from "lucide-react";
import type { IndexedExercise } from "@/lib/catalog";
import { siteURL } from "@/lib/catalog-client";

export type OpenExercise = (id: string, trigger: HTMLButtonElement) => void;

export function ExerciseGallery({ exercises, onOpen }: { exercises: IndexedExercise[]; onOpen: OpenExercise }) {
  if (!exercises.length) return null;

  return (
    <ul className="exercise-grid" id="exercise-grid" aria-label="动作列表">
      {exercises.map(({ item }) => (
        <li key={item.id}>
          <button className="exercise-card" type="button" data-id={item.id} aria-haspopup="dialog"
            onClick={(event) => onOpen(item.id, event.currentTarget)}>
            <span className="card-visual"><img src={item.artwork ? siteURL(item.artwork).href : undefined} alt="" decoding="async" loading="lazy" /></span>
            <span className="card-copy">
              <span className="card-name" lang={item.name_language ?? "zh-CN"}>{item.name}</span>
              <span className="card-english" lang="en">{item.english_name}</span>
              <span className="card-meta">
                <span className="card-muscle">{item.muscle}</span>
                <span className="card-equipment">{item.equipment}</span>
                {item.animation && <span className="card-motion"><Play className="play-icon" aria-hidden="true" />动图</span>}
              </span>
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

export function ExerciseReferences({ exercises, onOpen }: { exercises: IndexedExercise[]; onOpen: OpenExercise }) {
  if (!exercises.length) return null;

  return (
    <section className="reference-section" id="reference-section" aria-labelledby="reference-title">
      <div className="reference-heading">
        <h3 id="reference-title">动作资料</h3>
        <p id="reference-count">{exercises.length} 条资料</p>
      </div>
      <ul className="reference-list" id="reference-list">
        {exercises.map(({ item, sources }) => (
          <li key={item.id}>
            <button className="reference-row" type="button" data-id={item.id} aria-haspopup="dialog"
              onClick={(event) => onOpen(item.id, event.currentTarget)}>
              <span className="reference-name">
                <span className="reference-name-primary" lang={item.name_language ?? "zh-CN"}>{item.name}</span>
                {item.name !== item.english_name && <span className="reference-name-english" lang="en">{item.english_name}</span>}
              </span>
              <span className="reference-meta">{item.muscle} · {item.equipment}</span>
              <span className="reference-sources" lang="en">{sources.join(" · ")}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
