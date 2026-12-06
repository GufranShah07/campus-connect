// Simple data layer: registrations kept in memory and persisted to a JSON file.
// NOTE: On free cloud hosts (Render/Railway) the disk is ephemeral, so data resets
// on redeploy/restart. For permanent storage swap this module for MongoDB/PostgreSQL.
const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'registrations.json');

const EVENTS = [
  { id: 'hackathon', name: 'CodeSprint Hackathon', date: '2027-01-18', venue: 'Main Auditorium', blurb: '24-hour team hackathon with mentors from industry.' },
  { id: 'ai-workshop', name: 'AI/ML Workshop', date: '2027-01-25', venue: 'Lab 304', blurb: 'Hands-on session on building and deploying ML models.' },
  { id: 'webdev', name: 'Full-Stack Web Bootcamp', date: '2027-02-02', venue: 'Seminar Hall B', blurb: 'Node.js, Express and cloud deployment in one day.' },
  { id: 'techtalk', name: 'Alumni Tech Talk', date: '2027-02-10', venue: 'Conference Room', blurb: 'Career guidance from alumni working at top companies.' }
];

let registrations = [];
let nextId = 1;

function load() {
  try {
    registrations = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    nextId = registrations.reduce((max, r) => Math.max(max, r.id), 0) + 1;
  } catch (e) {
    registrations = [];
  }
}

function save() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(registrations, null, 2));
  } catch (e) {
    console.error('Could not persist data:', e.message);
  }
}

load();

module.exports = {
  EVENTS,
  getEvent: (id) => EVENTS.find((e) => e.id === id),
  all: () => registrations.slice().reverse(),
  byEvent: (eventId) => registrations.filter((r) => r.event === eventId).reverse(),
  find: (id) => registrations.find((r) => r.id === id),
  exists: (email, event) =>
    registrations.some((r) => r.email === email && r.event === event),
  add(data) {
    const record = { id: nextId++, ...data, createdAt: new Date().toISOString() };
    registrations.push(record);
    save();
    return record;
  },
  remove(id) {
    const i = registrations.findIndex((r) => r.id === id);
    if (i === -1) return false;
    registrations.splice(i, 1);
    save();
    return true;
  },
  count: () => registrations.length,
  _reset() { registrations = []; nextId = 1; }
};
