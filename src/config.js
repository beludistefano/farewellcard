const base = import.meta.env.BASE_URL;

export const config = {
  // Name of the colleague who's leaving (used in a few playful spots). Leave "" to hide.
  honoreeName: "Linda",

  // Prototype data sources. Later, point these to your API endpoints.
  entriesUrl: `${base}data/entries.json`,
  employeesUrl: `${base}data/employees.json`,
};
