// =====================================================================
// learning.ts - bundled learning content for the Remote app's Learning tab.
//
// Mirrors the website's programs-data.ts (training programs, curriculum
// highlights) and the yearly-package project curriculum (Course
// Curriculum-2025.pdf) so the tab never renders empty when the DB is
// unreachable. The authoritative lists live in Supabase; this file is the
// offline fallback, matching the journal/product pattern.
//
// Note: the source PDF's company header (PAN, address, phone) is
// intentionally NOT reproduced here; only the project list is used.
// =====================================================================

export type TrainingProgram = {
  title: string;
  audience: string;
  description: string;
  duration: string;
  outcome: string;
};

export type CurriculumHighlight = { ageBand: string; items: string[] };

export type CurriculumProject = {
  id: string;
  title: string;
  description: string;
  materials?: string;
};

export const trainingPrograms: TrainingProgram[] = [
  {
    title: "K-5 Robotics Foundations",
    audience: "Elementary schools - 3-classroom pilot",
    description:
      "ESP32 starter kits, grade-mapped lessons, teacher training, coaching, and a pilot report for 30 student kits.",
    duration: "13-week pilot + months 4-12 support",
    outcome: "30 kits - 36 curriculum units - measurable pilot report",
  },
  {
    title: "STEM Master Package",
    audience: "Schools, NGOs, workshops, and private clients",
    description:
      "A reusable package combining the 100+ project catalog, curriculum guide, robotics manuals, six-stream activities, presentation material, and implementation notes.",
    duration: "Digital delivery or workshop deployment",
    outcome: "Age-banded projects - teacher notes - demos - assessment prompts",
  },
  {
    title: "ESP32 Robotics Lab",
    audience: "Clubs, makerspaces, and secondary learners",
    description:
      "Build and test modular robot cars across Bluetooth, Wi-Fi, OLED, path following, and obstacle avoidance modes.",
    duration: "Half-day to multi-session lab",
    outcome: "Working build - firmware workflow - safety and troubleshooting practice",
  },
  {
    title: "Teacher Enablement Workshop",
    audience: "Up to 6 teachers per workshop",
    description:
      "Assembly, classroom management, lesson delivery, assessment, and practical troubleshooting using the kit system.",
    duration: "One full day + two virtual coaching sessions",
    outcome: "Teacher confidence target >= 4/5 - first lesson delivered",
  },
];

export const curriculumHighlights: CurriculumHighlight[] = [
  { ageBand: "Ages 5-7", items: ["Baking soda volcano", "Rainbow walking water", "Balloon rocket", "Paper helicopter"] },
  { ageBand: "Ages 8-10", items: ["Lemon battery", "Paper circuit card", "Bristlebot", "Scratch maze game"] },
  { ageBand: "Ages 11-12", items: ["Light-following robot", "Soil moisture alarm", "Line-following robot", "Weather station"] },
];

export const curriculumProjects: CurriculumProject[] = [
  { id: "touch-sensor", title: "1. Touch sensor", description: "Students learn to make a system that turns a LED or bulb on only when we touch the wires; they also learn about the working of transistors.", materials: "BC 547 transistor (2), LED (1), resistor 220 ohm, battery 9V, jumper wires, breadboard, relay, Arduino UNO, touch sensor module" },
  { id: "street-light", title: "2. Street light", description: "Students learn to make a system that turns a LED or bulb on only when it is dark and remains off during the day.", materials: "BC 547 / BD 139 / BD 140 transistors, LED, resistors, battery 9V, Arduino UNO, relay module, adapter 12V" },
  { id: "smart-dustbin", title: "3. Smart dustbin", description: "Students learn to make a smart dustbin that opens the lid when a hand is brought near the sensor and closes after 5 seconds.", materials: "LED, jumper wires, Arduino UNO, servo motor, ultrasonic sensor, adapter 12V" },
  { id: "smart-water-tank", title: "4. Smart water tank", description: "Students learn to make a smart water tank that turns the pump on when the water level is low and off when full.", materials: "LED, Arduino UNO, relay module, ultrasonic sensor, adapter 12V, water pump" },
  { id: "smart-irrigation", title: "5. Smart irrigation system", description: "Students learn to make a system that turns the pump on when the land is dry and off when wet, using a soil moisture sensor.", materials: "LED, Arduino UNO, relay module, soil moisture sensor, adapter 12V, water pump" },
  { id: "voice-controlled-fan", title: "6. Voice controlled fan", description: "Students learn to make a system that turns a fan on when we speak near a microphone.", materials: "LED, Arduino UNO, motor driver, condenser microphone, adapter 12V, DC motor, propeller" },
  { id: "mobile-controlled-light", title: "7. Mobile controlled light", description: "Students learn to make a lighting system controlled by an app they build themselves.", materials: "LED, resistor 220 ohm, NodeMCU, relay module, charging cable, DC switch" },
  { id: "mobile-controlled-car", title: "8. Mobile controlled car", description: "Students learn to make a car controlled by an app, moving front, back, left and right.", materials: "NodeMCU, motor driver, BO motor (4), wheels (4), battery holder 3-cell, lithium-ion battery (3)" },
  { id: "obstacle-avoiding-car", title: "9. Obstacle avoiding car", description: "Students learn to make a car that stops 10 cm before an obstacle and turns randomly.", materials: "Arduino UNO, ultrasonic sensor, motor driver, BO motor (4), wheels (4), battery holder 3-cell" },
  { id: "path-following-car", title: "10. Path following car", description: "Students learn to make a car that follows a black-tape path on a white sheet using IR sensors.", materials: "Arduino UNO, IR sensor (2), motor driver, BO motor (4), wheels (4), battery holder 3-cell" },
  { id: "human-following-car", title: "11. Human following car", description: "Students learn to make a car that follows a person standing 10-30 cm in front of it.", materials: "Arduino UNO, ultrasonic sensor, motor driver, BO motor (4), wheels (4), battery holder 3-cell" },
  { id: "blind-stick", title: "12. Blind stick", description: "Students learn to make a stick for blind people that sounds an alarm when an obstacle is near.", materials: "Arduino Nano, buzzer, ultrasonic sensor, Lipo battery 5V" },
  { id: "blind-goggle", title: "13. Blind goggle", description: "Students learn to make a goggle for blind people that sounds an alarm when an obstacle is near.", materials: "Arduino Nano, buzzer, ultrasonic sensor, Lipo battery 5V" },
  { id: "weather-station", title: "14. Weather station", description: "Students learn to make a weather station that reads temperature and humidity and displays them.", materials: "Arduino UNO, OLED display, DHT 11 sensor, adapter 12V" },
  { id: "smart-water-tap", title: "15. Smart water tap", description: "Students learn to make a tap that turns on when hands are placed near the sensor.", materials: "Arduino UNO, relay module, IR sensor, adapter 12V, water pump" },
  { id: "security-system", title: "16. Security system (keypad, RFID, fingerprint)", description: "Students learn to make a security system for an electric door lock controlled by keypad, RFID or fingerprint.", materials: "Arduino UNO (3), servo motor (3), electric door lock, keypad, RFID, fingerprint module" },
  { id: "motor", title: "17. Motor", description: "Students learn to make a motor on their own using a coil and a magnet.", materials: "Magnet, insulated copper wire, battery 9V, DC switch" },
  { id: "buzzer-game", title: "18. Buzzer game", description: "Students learn to make a buzzer game where touching the metal strip makes a noise.", materials: "LED (2), metal strip, battery 9V, buzzer, DC switch" },
  { id: "cup-bug-robot", title: "19. Cup robot / Bug robot", description: "Students learn to make simple robots using DC and BO motors.", materials: "LED (2), DC motor (2), BO motor (3), battery 9V (6), DC switch (5)" },
  { id: "cart-robot", title: "20. Cart robot", description: "Students learn to make a cart robot resembling a person pulling a cart, using BO motor and 3D-printed parts.", materials: "3D-printed casing, BO motor (2), battery 9V (2)" },
  { id: "robotic-finger", title: "21. Robotic finger", description: "Students learn to make a robotic finger that can grab and pick objects.", materials: "3D-printed casing, NodeMCU, servo motor (2), Lipo battery 5V, potentiometer module" },
  { id: "robotic-arm", title: "22. Robotic arm", description: "Students learn to make a robotic arm for industries, controlled by a mobile app.", materials: "3D-printed casing, NodeMCU, servo motor (6), Lipo battery 5V, voltage regulator, adapter 12V" },
  { id: "ninja-robot", title: "23. Ninja robot", description: "Students learn to make a robot that switches between walking on feet and rolling on wheels, controlled by app.", materials: "3D-printed casing, NodeMCU, servo motor (6), Lipo battery 5V, voltage regulator" },
  { id: "spider-robot", title: "24. Spider robot", description: "Students learn to make a six-legged spider robot with various moves, controlled by app.", materials: "3D-printed casing, NodeMCU, servo motor (6), Lipo battery 5V, voltage regulator" },
  { id: "drone", title: "25. Drone", description: "Students learn to assemble and fly a drone.", materials: "3D-printed casing, flight controller, brushless motor (4), propeller (4), BMS, Lipo battery 12V, remote control" },
  { id: "can-sat", title: "26. CanSat", description: "Students learn to make a satellite that fits inside a can, deployed by drone with a parachute, sending atmosphere readings to a ground station.", materials: "3D-printed casing, NodeMCU, dust/temperature/pressure sensors, PCB board, jumper wires" },
];
