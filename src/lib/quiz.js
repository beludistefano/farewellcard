import { shuffle } from "./random";
import { uniqueNames } from "./data";

export const QUIZ_TYPES = ["award", "skill", "memory"];

export const QUESTION_COPY = {
  award: {
    label: "Award won",
    icon: "🏆",
    prompt: "Who awarded this recognition to you?",
  },
  skill: {
    label: "Most valuable skill",
    icon: "⭐",
    prompt: "Who said this is your most valuable skill?",
  },
  memory: {
    label: "Best memory",
    icon: "💭",
    prompt: "Who said this is their best memory with you?",
  },
};

/**
 * Builds a shuffled list of questions.
 * Each question has 3 options: the owner + 2 random OTHER employees.
 */
export function buildQuestions(entries, employees) {
  const items = entries.filter((e) => QUIZ_TYPES.includes(e.type));
  const everyone = uniqueNames([...employees, ...entries.map((e) => e.owner)]);

  return shuffle(items).map((entry) => {
    const isOther = (name) => name.toLowerCase() !== entry.owner.toLowerCase();

    // Prefer the employee list; fall back to anyone in the data if the list is too short.
    let pool = employees.filter(isOther);
    if (pool.length < 2) pool = everyone.filter(isOther);

    const decoys = shuffle(pool).slice(0, 2);

    return {
      id: entry.id,
      type: entry.type,
      value: entry.value,
      owner: entry.owner,
      options: shuffle([entry.owner, ...decoys]),
    };
  });
}
