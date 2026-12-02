export type TeamDivision = {
  slug: string;
  title: string;
  focus: string;
};

export const TEAM_DIVISIONS: TeamDivision[] = [
  {
    slug: "the-board",
    title: "The Board",
    focus: "Technical leadership, team direction and project strategy.",
  },
  {
    slug: "electronics",
    title: "Electronics",
    focus: "Sensors, circuits, microcontrollers and system integration.",
  },
  {
    slug: "ai-robotics",
    title: "AI & Robotics",
    focus: "Autonomy, machine intelligence and robotic systems.",
  },
  {
    slug: "mechanical",
    title: "Mechanical",
    focus: "Vehicle design, durability and performance.",
  },
  {
    slug: "research",
    title: "Research",
    focus: "Research, analysis and technical documentation.",
  },
  {
    slug: "management",
    title: "Management",
    focus: "Planning, coordination and project delivery.",
  },
];

export function getTeamDivision(slug: string) {
  return TEAM_DIVISIONS.find((division) => division.slug === slug);
}
