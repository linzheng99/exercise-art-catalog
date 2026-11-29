import { describe, expect, it } from "vitest";
import { defaultFilters, filterExercises, filterOptions, indexExercises, paginateExercises } from "../../src/lib/catalog";
import type { Exercise } from "../../src/lib/catalog";

const bridge: Exercise = {
  id: "glute-bridge", name: "自重臀桥", english_name: "Glute Bridge", aliases: ["tunqiao", "hip bridge"],
  description: "", muscle: "臀肌", secondary_muscles: ["腘绳肌"], equipment: "无器械", movement_type: "髋伸",
  artwork: "assets/glute-bridge-cover.png", animation: "assets/glute-bridge-loop.gif", steps: [], mistakes: [],
  source: { title: "Free Exercise DB", url: "https://example.test/bridge" },
};
const squat: Exercise = {
  ...bridge, id: "squat", name: "深蹲", english_name: "Squat", aliases: [], muscle: "股四头肌", secondary_muscles: ["臀肌"],
  animation: null, equipment: "杠铃", source: { title: "RepDB · Squat", url: "https://example.test/squat" },
};
const reference: Exercise = { ...squat, id: "row", name: "划船", english_name: "Row", muscle: "背阔肌", artwork: null };

describe("exercise catalog", () => {
  const index = indexExercises([bridge, squat, reference]);

  it("combines pinyin, secondary muscles, source, equipment and animation scope", () => {
    const filtered = filterExercises(index, {
      ...defaultFilters, query: "TÚN QIAO", muscle: "腘绳肌", source: "Free Exercise DB", equipment: "无器械", scope: "animation",
    });
    expect(filtered.map(({ item }) => item.id)).toEqual(["glute-bridge"]);
    expect(filterExercises(index, { ...defaultFilters, source: "RepDB", scope: "artwork" }).map(({ item }) => item.id)).toEqual(["squat"]);
    expect(filterExercises(index, { ...defaultFilters, query: "unknown" })).toEqual([]);
  });

  it("preserves deduplicated source names and counts", () => {
    const entry = indexExercises([{ ...bridge, sources: [bridge.source, { ...bridge.source, title: "Free Exercise DB · Bridge" }] }])[0];
    expect(entry.sources).toEqual(["Free Exercise DB"]);
    expect(filterOptions(["RepDB", "RepDB"], true)).toEqual([{ value: "RepDB", label: "RepDB (2)" }]);
  });

  it("paginates illustrated results and clamps the requested page", () => {
    const many = indexExercises(Array.from({ length: 25 }, (_, index) => ({ ...bridge, id: `exercise-${index}` })));
    expect(paginateExercises(many, 0).entries).toHaveLength(24);
    expect(paginateExercises(many, 99)).toMatchObject({ page: 2, pageCount: 2, entries: [{ item: { id: "exercise-24" } }] });
    expect(paginateExercises([], 2)).toEqual({ page: 1, pageCount: 1, entries: [] });
  });
});
