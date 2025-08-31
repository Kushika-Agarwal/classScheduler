// // utils/scheduler.js
// function generateTimetable(inputData) {
//   console.log("Generating timetable with input data:", inputData);
//   const { classes, teachers, assignments, constraints, classId } = inputData;

//   // Default values if not provided
//   const periodsPerDay = inputData.periodsPerDay || 8;
//   const workingDays = inputData.workingDays || 5;

//   // Validation checks
//   if (!classes || !Array.isArray(classes) || classes.length === 0) {
//     return {
//       success: false,
//       error: "No classes provided",
//       metadata: { algorithm: "backtracking", generatedAt: new Date() }
//     };
//   }

//   if (!teachers || !Array.isArray(teachers) || teachers.length === 0) {
//     return {
//       success: false,
//       error: "No teachers provided",
//       metadata: { algorithm: "backtracking", generatedAt: new Date() }
//     };
//   }

//   if (!assignments || !Array.isArray(assignments)) {
//     return {
//       success: false,
//       error: "No assignments provided",
//       metadata: { algorithm: "backtracking", generatedAt: new Date() }
//     };
//   }

//   // timetable[classId][day][period] = { subjectId, teacherId }
//   const timetable = {};

//   // Initialize timetable structure
//   classes.forEach((cls) => {
//     timetable[cls._id] = {};
//     for (let day = 0; day < workingDays; day++) {
//       for (let period = 0; period < periodsPerDay; period++) {
//         const key = `${day}-${period}`;
//         timetable[cls._id][key] = null;
//       }
//     }
//   });

//   // Helper: check if teacher is free at that day/period
//   function isTeacherFree(teacherId, day, period) {
//     const key = `${day}-${period}`;
//     return !Object.values(timetable).some(
//       (classTimetable) =>
//         classTimetable[key] &&
//         classTimetable[key].teacher &&
//         classTimetable[key].teacher.toString() === teacherId.toString()
//     );
//   }

//   // Distribute subjects across timetable using assignments only
//   classes.forEach((cls) => {
//     const classAssignments = assignments.filter(
//       (a) => a.classId.toString() === cls._id.toString()
//     );

//     const classSubjects = classAssignments.map((a) => ({
//       _id: a.subject,
//       teacherId: a.teacher,
//       periodsPerWeek: a.weeklyLectures || 5,
//     }));

//     // If there are no subjects for this class, create empty slots with day and period info
//     if (classSubjects.length === 0) {
//       for (let day = 0; day < workingDays; day++) {
//         for (let period = 0; period < periodsPerDay; period++) {
//           const key = `${day}-${period}`;
//           timetable[cls._id][key] = {
//             day: day.toString(),
//             period: period,
//             // Leave subject and teacher as null/undefined
//           };
//         }
//       }
//     } else {
//       // Process subjects normally
//       classSubjects.forEach((subject) => {
//         let periodsLeft = subject.periodsPerWeek || 5; // Default to 5 if not specified

//         while (periodsLeft > 0) {
//           let placed = false;

//           for (let day = 0; day < workingDays; day++) {
//             for (let period = 0; period < periodsPerDay; period++) {
//               const key = `${day}-${period}`;
//               if (
//                 !timetable[cls._id][key] &&
//                 isTeacherFree(subject.teacherId, day, period)
//               ) {
//                 timetable[cls._id][key] = {
//                   day: day.toString(),
//                   period: period,
//                   subject: subject._id,
//                   teacher: subject.teacherId,
//                 };
//                 periodsLeft--;
//                 placed = true;
//                 break;
//               }
//             }
//             if (placed) break;
//           }

//           if (!placed) {
//             console.warn(
//               `Could not place all periods for subject ${subject._id} in class ${cls.name}`
//             );
//             break;
//           }
//         }
//       });

//       // Fill any remaining empty slots with day and period info
//       for (let day = 0; day < workingDays; day++) {
//         for (let period = 0; period < periodsPerDay; period++) {
//           const key = `${day}-${period}`;
//           if (!timetable[cls._id][key]) {
//             timetable[cls._id][key] = {
//               day: day.toString(),
//               period: period,
//               // Leave subject and teacher as null/undefined
//             };
//           }
//         }
//       }
//     }
//   });

//   // Prepare metadata for response
//   const metadata = {
//     algorithm: "backtracking",
//     generatedAt: new Date(),
//     generationTime: 0, // Will be updated
//     conflicts: [],
//     warnings: []
//   };

//   // Check for classes without assignments
//   classes.forEach((cls) => {
//     const classAssignments = assignments.filter(
//       (a) => a.classId && a.classId.toString() === cls._id.toString()
//     );

//     if (classAssignments.length === 0) {
//       metadata.warnings.push(`No assignments found for class ${cls.name}`);
//     }
//   });

//   return {
//     success: true,
//     timetable: timetable,
//     metadata: metadata
//   };
// }

// module.exports = generateTimetable;

// utils/scheduler.js
// Pure JS CSP-based timetable generator (MRV + LCV + Forward Checking)

function keyDayPeriod(day, period) {
  return `${day}:${period}`;
}

function parseKey(dp) {
  const [d, p] = dp.split(":");
  return { day: Number(d), period: Number(p) };
}

function defaultConstraints() {
  return {
    // teacherId -> { maxLecturesPerDay, unavailable: Set<"day:period"> }
    teacherConstraints: {},

    // subject preferences
    avoidConsecutiveSubjects: true, // set false to allow back-to-back
    preferredSubjectOrder: [], // e.g. [{subjectId, day, period}] optional

    // fixed slots: array of { classId, subjectId, teacherId, day, period }
    fixedSlots: [],

    // global
    workingDays: 5,
    periodsPerDay: 7,
    maxSolutions: 3,
  };
}

/**
 * Normalize “raw” arrays into indexed maps for fast checks.
 * expected:
 *  - classes: [{ _id, name }]
 *  - subjects: [{ _id, name, classId, teacherId, periodsPerWeek }]
 *  - teachers: [{ _id, name }]
 *  - assignments: [{ classId, subjectId, teacherId?, periodsPerWeek? }] (optional; will be inferred from subjects if omitted)
 */
function normalizeInput(input) {
  const c = { ...defaultConstraints(), ...(input.constraints || {}) };

  const workingDays = Number(c.workingDays || input.workingDays || 5);
  const periodsPerDay = Number(c.periodsPerDay || input.periodsPerDay || 7);
  const maxSolutions = Number(c.maxSolutions || input.maxSolutions || 3);

  const classes = input.classes || [];
  const subjects = input.subjects || [];
  const teachers = input.teachers || [];
  const assignments =
    input.assignments && input.assignments.length
      ? input.assignments
      : subjects.map((s) => ({
          classId: s.classId,
          subjectId: s._id,
          teacherId: s.teacherId,
          periodsPerWeek: s.periodsPerWeek || 1,
        }));

  // Index teachers
  const teacherById = new Map();
  teachers.forEach((t) => teacherById.set(String(t._id), t));

  // Build teacher constraints map
  const teacherConstraints = {};
  // input constraints.teacherConstraints can be:
  // [{ teacherId, maxLecturesPerDay, unavailableSlots:[{day,period}] }]
  const tcArr =
    (input.constraints && input.constraints.teacherConstraints) || [];
  tcArr.forEach((tc) => {
    teacherConstraints[String(tc.teacherId)] = {
      maxLecturesPerDay: tc.maxLecturesPerDay || Infinity,
      unavailable: new Set(
        (tc.unavailableSlots || []).map((s) =>
          typeof s === "string" ? s : keyDayPeriod(s.day, s.period)
        )
      ),
    };
  });

  // fixed slots normalization
  const fixedSlots = (input.constraints && input.constraints.fixedSlots) || [];

  // build timeslots list
  const timeSlots = [];
  for (let day = 0; day < workingDays; day++) {
    for (let period = 0; period < periodsPerDay; period++) {
      timeSlots.push({ day, period, key: keyDayPeriod(day, period) });
    }
  }

  return {
    classes,
    subjects,
    teachers,
    assignments,
    teacherById,
    teacherConstraints,
    fixedSlots,
    timeSlots,
    workingDays,
    periodsPerDay,
    maxSolutions,
    avoidConsecutiveSubjects: !!c.avoidConsecutiveSubjects,
    preferredSubjectOrder: c.preferredSubjectOrder || [],
  };
}

// build “variables to assign”: one per required lecture
function buildVariables(input) {
  const vars = [];
  input.assignments.forEach((a) => {
    const pw = a.periodsPerWeek || 1;
    for (let k = 0; k < pw; k++) {
      vars.push({
        id: `${a.classId}:${a.subjectId}:${k}`,
        classId: a.classId,
        subjectId: a.subjectId,
        teacherId: a.teacherId, // may be undefined if you want to allow any qualified teacher
      });
    }
  });
  return vars;
}

// quick helpers for constraint checking
function hasClassConflict(schedule, classId, slotKey) {
  return !!schedule.classes.get(classId)?.has(slotKey);
}

function hasTeacherConflict(schedule, teacherId, slotKey) {
  if (!teacherId) return false; // if not fixed teacher
  return !!schedule.teachers.get(teacherId)?.has(slotKey);
}

function countTeacherDay(schedule, teacherId, day) {
  const set = schedule.teachers.get(teacherId);
  if (!set) return 0;
  let count = 0;
  set.forEach((k) => {
    const { day: d } = parseKey(k);
    if (d === day) count++;
  });
  return count;
}

function isConsecutive(schedule, classId, subjectId, day, period) {
  const set =
    schedule.byClassSubject.get(`${classId}:${subjectId}`) || new Set();
  // consecutive if already have (day, period-1) or (day, period+1)
  const prev = keyDayPeriod(day, period - 1);
  const next = keyDayPeriod(day, period + 1);
  return set.has(prev) || set.has(next);
}

// LC-V order: prefer earlier days/periods and respect preferred order lightly
function sortDomainLCV(domain, preferredOrder = []) {
  if (!preferredOrder.length) {
    return domain.slice().sort((a, b) => a.day - b.day || a.period - b.period);
  }
  const prefSet = new Set(
    preferredOrder.map((p) => keyDayPeriod(p.day, p.period))
  );
  return domain.slice().sort((a, b) => {
    const ak = keyDayPeriod(a.day, a.period);
    const bk = keyDayPeriod(b.day, b.period);
    const ain = prefSet.has(ak) ? 0 : 1;
    const bin = prefSet.has(bk) ? 0 : 1;
    if (ain !== bin) return ain - bin;
    return a.day - b.day || a.period - b.period;
  });
}

// MRV: pick the variable with the smallest domain
function pickNextVarMRV(unassigned, domains) {
  let best = null;
  let bestSize = Infinity;
  for (const v of unassigned) {
    const size = domains.get(v.id)?.length || 0;
    if (size < bestSize) {
      best = v;
      bestSize = size;
    }
  }
  return best;
}

// initial domains for a var (filters teacher unavailability & fixed slots)
function buildInitialDomain(v, input, fixedIndex) {
  // if a fixed slot exists for this (classId, subjectId), restrict to that
  const fixed = fixedIndex.get(`${v.classId}:${v.subjectId}`);
  if (fixed && fixed.length) {
    return fixed.map((f) => ({
      day: f.day,
      period: f.period,
      key: keyDayPeriod(f.day, f.period),
    }));
  }
  const tCon = v.teacherId
    ? input.teacherConstraints[String(v.teacherId)]
    : null;
  return input.timeSlots
    .filter((ts) => {
      const slotKey = ts.key;
      if (tCon && tCon.unavailable.has(slotKey)) return false;
      return true;
    })
    .map((ts) => ({ ...ts, key: ts.key }));
}

// Try to find a substitute teacher for a slot if the assigned teacher is busy/unavailable.
// You can enhance this by adding subject-qualified teacher pools.
function chooseSubstituteTeacher(v, input, schedule, day, period) {
  if (!v.teacherId) return null; // not required
  // if original teacher is fine, no substitute
  const slotKey = keyDayPeriod(day, period);
  const tCon = input.teacherConstraints[String(v.teacherId)];
  const overDaily =
    tCon &&
    countTeacherDay(schedule, v.teacherId, day) + 1 >
      (tCon.maxLecturesPerDay || Infinity);
  if (
    !hasTeacherConflict(schedule, v.teacherId, slotKey) &&
    !(tCon && tCon.unavailable.has(slotKey)) &&
    !overDaily
  ) {
    return v.teacherId; // no substitution needed
  }
  // otherwise pick any teacher with capacity (basic heuristic)
  for (const t of input.teachers) {
    const tId = String(t._id);
    if (tId === String(v.teacherId)) continue;
    const tc = input.teacherConstraints[tId];
    if (tc && tc.unavailable.has(slotKey)) continue;
    if (hasTeacherConflict(schedule, tId, slotKey)) continue;
    if (
      tc &&
      countTeacherDay(schedule, tId, day) + 1 >
        (tc.maxLecturesPerDay || Infinity)
    )
      continue;
    // TODO: add subject qualification checks if you keep a mapping
    return tId;
  }
  return null; // no substitute found
}

function scoreSchedule(schedule, input) {
  // A simple soft score: penalize consecutive same-subject periods if avoidConsecutiveSubjects
  // You can add more: morning preference, load balance per day, etc.
  let penalties = 0;
  if (input.avoidConsecutiveSubjects) {
    schedule.assignments.forEach((a) => {
      // Check for any pair in same day that are consecutive
      const set =
        schedule.byClassSubject.get(`${a.classId}:${a.subjectId}`) || new Set();
      set.forEach((k) => {
        const { day, period } = parseKey(k);
        if (set.has(keyDayPeriod(day, period + 1))) penalties += 1;
      });
    });
  }
  return -penalties; // higher is better
}

// Main solver
function generateTimetables(rawInput) {
  const input = normalizeInput(rawInput);
  const variables = buildVariables(input);

  // Fixed slots index
  const fixedIndex = new Map();
  input.fixedSlots.forEach((fs) => {
    const key = `${fs.classId}:${fs.subjectId}`;
    const arr = fixedIndex.get(key) || [];
    arr.push(fs);
    fixedIndex.set(key, arr);
  });

  // schedule bookkeeping
  const schedule = {
    // map: classId -> Set<"day:period">
    classes: new Map(),
    // map: teacherId -> Set<"day:period">
    teachers: new Map(),
    // Where each var was placed: varId -> {day, period, key, teacherId}
    placed: new Map(),
    // For subject consecutive checks: key "classId:subjectId" -> Set<"day:period">
    byClassSubject: new Map(),
    // keep a copy of all variable metas for scoring
    assignments: variables.map((v) => ({
      classId: String(v.classId),
      subjectId: String(v.subjectId),
    })),
  };

  function addPlacement(v, day, period, teacherId) {
    const k = keyDayPeriod(day, period);
    if (!schedule.classes.has(String(v.classId)))
      schedule.classes.set(String(v.classId), new Set());
    if (teacherId && !schedule.teachers.has(String(teacherId)))
      schedule.teachers.set(String(teacherId), new Set());
    schedule.classes.get(String(v.classId)).add(k);
    if (teacherId) schedule.teachers.get(String(teacherId)).add(k);
    schedule.placed.set(v.id, { day, period, key: k, teacherId });
    const csKey = `${v.classId}:${v.subjectId}`;
    if (!schedule.byClassSubject.has(csKey))
      schedule.byClassSubject.set(csKey, new Set());
    schedule.byClassSubject.get(csKey).add(k);
  }

  function removePlacement(v) {
    const placed = schedule.placed.get(v.id);
    if (!placed) return;
    const k = placed.key;
    schedule.classes.get(String(v.classId))?.delete(k);
    if (placed.teacherId)
      schedule.teachers.get(String(placed.teacherId))?.delete(k);
    schedule.placed.delete(v.id);
    const csKey = `${v.classId}:${v.subjectId}`;
    schedule.byClassSubject.get(csKey)?.delete(k);
  }

  // domains
  const domains = new Map();
  variables.forEach((v) => {
    domains.set(v.id, buildInitialDomain(v, input, fixedIndex));
  });

  // initial forward check: if any domain empty => infeasible
  for (const v of variables) {
    if (!domains.get(v.id)?.length) {
      return { success: false, error: `No feasible slots for ${v.id}` };
    }
  }

  // recursive search
  const unassigned = variables.slice();
  const solutions = [];
  let explored = 0;

  function backtrack() {
    if (solutions.length >= input.maxSolutions) return true;
    if (!unassigned.length) {
      // construct a solution object
      const byClass = {};
      for (const [varId, place] of schedule.placed) {
        const [classId, subjectId] = varId.split(":");
        byClass[classId] = byClass[classId] || {};
        byClass[classId][place.key] = { subjectId, teacherId: place.teacherId };
      }
      const score = scoreSchedule(schedule, input);
      solutions.push({ timetable: byClass, score });
      return false; // keep searching for more
    }

    const v = pickNextVarMRV(unassigned, domains);
    const idx = unassigned.findIndex((x) => x.id === v.id);
    unassigned.splice(idx, 1);

    // LCV ordering
    const ordered = sortDomainLCV(
      domains.get(v.id),
      input.preferredSubjectOrder
    );

    for (const slot of ordered) {
      explored++;

      // hard-constraint checks
      if (hasClassConflict(schedule, String(v.classId), slot.key)) continue;

      const tCon = v.teacherId
        ? input.teacherConstraints[String(v.teacherId)]
        : null;
      // avoid consecutive same subject (if desired)
      if (
        input.avoidConsecutiveSubjects &&
        isConsecutive(
          schedule,
          String(v.classId),
          String(v.subjectId),
          slot.day,
          slot.period
        )
      ) {
        // allow but prefer later (soft), so we can skip here to be strict
        continue;
      }

      // teacher selection: original or substitute
      let chosenTeacher = v.teacherId || null;
      if (chosenTeacher) {
        const overDaily =
          tCon &&
          countTeacherDay(schedule, chosenTeacher, slot.day) + 1 >
            (tCon.maxLecturesPerDay || Infinity);
        const teacherBlocked = tCon && tCon.unavailable.has(slot.key);
        if (
          overDaily ||
          teacherBlocked ||
          hasTeacherConflict(schedule, chosenTeacher, slot.key)
        ) {
          // try substitute
          chosenTeacher = chooseSubstituteTeacher(
            v,
            input,
            schedule,
            slot.day,
            slot.period
          );
          if (!chosenTeacher) continue;
        }
      }

      // place
      addPlacement(v, slot.day, slot.period, chosenTeacher);

      // Forward checking: shrink domains of other variables with same class or teacher on this slot
      const pruned = [];
      for (const u of unassigned) {
        const before = domains.get(u.id);
        const after = before.filter((s) => {
          // cannot place other lecture for same class in same slot
          if (String(u.classId) === String(v.classId) && s.key === slot.key)
            return false;
          // cannot place same teacher in same slot
          if (
            chosenTeacher &&
            String(u.teacherId) === String(chosenTeacher) &&
            s.key === slot.key
          )
            return false;
          return true;
        });
        if (after.length !== before.length) {
          domains.set(u.id, after);
          pruned.push({ id: u.id, prev: before });
          if (after.length === 0) {
            // revert and break
            pruned.forEach((p) => domains.set(p.id, p.prev));
            removePlacement(v);
            // try next slot
            continue;
          }
        }
      }

      // recurse
      const done = backtrack();
      // restore domains
      pruned.forEach((p) => domains.set(p.id, p.prev));
      removePlacement(v);

      if (done) return true;
      if (solutions.length >= input.maxSolutions) return true;
    }

    // push v back (undo choose)
    unassigned.splice(idx, 0, v);
    return false;
  }

  backtrack();

  if (!solutions.length) {
    return { success: false, error: "No feasible timetable found" };
  }

  // sort by score desc
  solutions.sort((a, b) => b.score - a.score);

  // reshape timetable to { [classId]: { [day]: { [period]: {subject, teacher} } } }
  const pretty = solutions.map((sol) => {
    const { timetable } = sol;
    const byClass = {};
    for (const classId of Object.keys(timetable)) {
      const grid = {};
      for (let d = 0; d < input.workingDays; d++) {
        grid[d] = {};
        for (let p = 0; p < input.periodsPerDay; p++) {
          grid[d][p] = null;
        }
      }
      for (const key of Object.keys(timetable[classId])) {
        const { day, period } = parseKey(key);
        grid[day][period] = timetable[classId][key];
      }
      byClass[classId] = grid;
    }
    return { schedule: byClass, score: sol.score };
  });

  return {
    success: true,
    solutions: pretty,
    metadata: {
      algorithm: "CSP-Backtracking (MRV+LCV+FC)",
      explored,
    },
  };
}

module.exports = { generateTimetables };
