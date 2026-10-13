import assert from "node:assert/strict";
import { DEMO_REFERENCE_APPOINTMENTS, getReferenceAgendaCounts, getReferenceCardGeometry, getReferenceCardLanes, getReferenceLaneStyle } from "./agenda-reference-seed";

assert.deepEqual(getReferenceAgendaCounts(), [16, 7, 6, 4, 10]);
const patient = (name: string) => DEMO_REFERENCE_APPOINTMENTS.find((item) => item.patientName === name)!;
const ines = patient("Inês Pinheiro");
const paulo = patient("Paulo Souza");
const helena = patient("Helena Castro");
assert.deepEqual(getReferenceCardGeometry(patient("Beatriz Lemos")), { top: 1, height: 38 });
assert.deepEqual(getReferenceCardGeometry(patient("Solange do Carmo")), { top: 161, height: 78 });
assert.deepEqual(getReferenceCardGeometry(ines), { top: 241, height: 158 });
assert.deepEqual(getReferenceCardGeometry(patient("Jose Carlos Santos")), { top: 121, height: 118 });
assert.deepEqual(getReferenceCardGeometry(patient("Gabriel Alves")), { top: 701, height: 58 });
const mondayOverlap = getReferenceCardLanes([ines, paulo, helena]);
const lane = (name: string) => mondayOverlap.find((entry) => entry.item.patientName === name)!;
assert.equal(lane("Inês Pinheiro").lane, 0);
assert.deepEqual(getReferenceLaneStyle(lane("Inês Pinheiro").lane, lane("Inês Pinheiro").laneCount), { left: 0, width: 62, zIndex: 1 });
for (const name of ["Paulo Souza", "Helena Castro"]) {
  assert.equal(lane(name).lane, 1);
  assert.deepEqual(getReferenceLaneStyle(lane(name).lane, lane(name).laneCount), { left: 63, width: 36, zIndex: 2 });
}
assert.equal(patient("Carlos Eduardo").financialOk, false);
assert.equal(patient("Carlos Eduardo").notes, "Preferência por WhatsApp");
for (const day of [1, 2, 3, 4, 5]) assert.equal(new Set(DEMO_REFERENCE_APPOINTMENTS.filter((item) => item.day === day).map((item) => item.professionalId)).size, 1);
for (const [first, second] of [["Adroaldo Alves", "Rodrigo Aparecido"], ["Rodrigo dos Santos", "Regiel de Souza"]]) {
  const pair = [patient(first), patient(second)];
  const positioned = getReferenceCardLanes(pair);
  assert.equal(new Set(positioned.map((entry) => entry.laneCount)).size, 1);
  assert.equal(positioned[0].laneCount, 2);
}
const three = ["a", "b", "c"].map((patientName, index) => ({ ...ines, id: `overlap-${index}`, patientName, start: ines.start + index * 0.1, span: 2 }));
const threeLanes = getReferenceCardLanes(three);
assert.deepEqual(threeLanes.map((entry) => entry.lane).sort(), [0, 1, 2]);
assert.ok(threeLanes.every((entry) => entry.laneCount === 3));
console.log("Agenda reference seed and geometry checks passed.");
