import inspection from "./lessons/inspection";
import fasteners from "./lessons/fasteners";
import battery from "./lessons/battery";
import workflow from "./lessons/workflow";
import wheelSpeed from "./lessons/wheel-speed";
import reduction from "./lessons/reduction";
import intake from "./lessons/intake";
import lift from "./lessons/lift";
import power from "./lessons/power";
import can from "./lessons/can";
import air from "./lessons/air";
import voltage from "./lessons/voltage";
import objects from "./lessons/objects";
import collections from "./lessons/collections";
import periodic from "./lessons/periodic";
import subsystem from "./lessons/subsystem";
import lifecycle from "./lessons/lifecycle";
import requirements from "./lessons/requirements";
import groups from "./lessons/groups";
import bindings from "./lessons/bindings";
import sampling from "./lessons/sampling";
import bang from "./lessons/bang";
import pid from "./lessons/pid";
import feedforward from "./lessons/feedforward";
import profile from "./lessons/profile";
import swerve from "./lessons/swerve";
import optimize from "./lessons/optimize";
import field from "./lessons/field";
import odometry from "./lessons/odometry";
import tags from "./lessons/tags";
import fusion from "./lessons/fusion";
import paths from "./lessons/paths";
import chooser from "./lessons/chooser";
import simulation from "./lessons/simulation";
import logs from "./lessons/logs";
import capstone from "./lessons/capstone";
import { total, type Lesson } from "./types";
// Existing routes and saved checkpoint answers depend on this catalog order and the original track IDs.
export const lessons: Lesson[] = [
  inspection,
  fasteners,
  battery,
  workflow,
  wheelSpeed,
  reduction,
  intake,
  lift,
  power,
  can,
  air,
  voltage,
  objects,
  collections,
  periodic,
  subsystem,
  lifecycle,
  requirements,
  groups,
  bindings,
  sampling,
  bang,
  pid,
  feedforward,
  profile,
  swerve,
  optimize,
  field,
  odometry,
  tags,
  fusion,
  paths,
  chooser,
  simulation,
  logs,
  capstone,
];
export const originalIds = [
  "inspection",
  "fasteners",
  "battery",
  "workflow",
  "wheel-speed",
  "reduction",
  "intake",
  "lift",
  "power",
  "can",
  "air",
  "voltage",
  "lifecycle",
  "pid",
  "swerve",
  "fusion",
];

// Teaching order is separate from the catalog. A lesson can move without changing its URL or saved credit.
type Section = {
  slug: string;
  title: string;
  image: string;
  goal: string;
  items: Lesson[];
  checks: number[];
};
const bootcamp: Section[] = [
  {
    slug: "safety",
    title: "FRC Crash Course & Safety",
    image: "safety",
    goal: "Follow a match, check the robot and hand off a code change.",
    items: [workflow, battery, inspection, fasteners],
    checks: [0],
  },
  {
    slug: "mechanical",
    title: "Mech & Electrical Mental Models",
    image: "mechanical",
    goal: "Predict wheel speed and use logs to trace a power or CAN fault.",
    items: [wheelSpeed, reduction, power, can, voltage],
    checks: [1, 2],
  },
  {
    slug: "java",
    title: "Core Java & WPILib Bootcamp",
    image: "java",
    goal: "Write, test and explain the commands that run an intake.",
    items: [
      subsystem,
      objects,
      periodic,
      lifecycle,
      requirements,
      groups,
      bindings,
      sampling,
      bang,
      pid,
      odometry,
      chooser,
      simulation,
      capstone,
    ],
    checks: [3],
  },
];
// The introduction stays first in the player, but never gates core progress or the certificate.
export const intro = workflow;
export const courseLessons = bootcamp.flatMap((section) => section.items);
export const coreLessons = courseLessons.filter((lesson) => lesson !== intro);
export const optionalLessons = lessons.filter((lesson) => !courseLessons.includes(lesson));
export const sections = [
  ...bootcamp,
  {
    slug: "deeper",
    title: "Go Deeper",
    image: "electrical",
    goal: "Explore swerve, pneumatics, vision and advanced control when you need them.",
    items: optionalLessons,
    checks: [],
  },
].map(({ items, ...section }, index) => {
  const counted = items.filter((lesson) => lesson !== intro);
  return {
    ...section,
    items,
    counted,
    label: index === bootcamp.length ? "Optional" : "Track " + (index + 1),
    minutes: counted.reduce((sum, lesson) => sum + total(lesson), 0),
  };
});
export const coreMinutes = coreLessons.reduce((sum, lesson) => sum + total(lesson), 0);
export const sectionFor = (lesson: Lesson) => sections.find((section) => section.items.includes(lesson))!;
