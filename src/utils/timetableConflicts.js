import { inferCourse, inferDepartment, inferSemester } from './academicStructure';

function parseSingleTimeMinutes(part = '', fallbackMeridiem = '') {
  const m = String(part).trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!m) return null;
  let hours = Number(m[1]);
  const mins = Number(m[2]);
  const meridiem = (m[3] || fallbackMeridiem || '').toUpperCase();
  if (meridiem === 'PM' && hours < 12) hours += 12;
  if (meridiem === 'AM' && hours === 12) hours = 0;
  return hours * 60 + mins;
}

export function parseTimeRangeMinutes(timeStr = '') {
  const raw = String(timeStr || '').trim();
  if (!raw) return null;
  const parts = raw.split(/\s*(?:-|–|—|\bto\b)\s*/i).filter(Boolean);
  if (parts.length >= 2) {
    const startMatch = parts[0].match(/(AM|PM)/i);
    const endMatch = parts[1].match(/(AM|PM)/i);
    const start = parseSingleTimeMinutes(parts[0], endMatch ? endMatch[1] : '');
    let end = parseSingleTimeMinutes(parts[1], startMatch ? startMatch[1] : '');
    if (start !== null && end !== null) {
      if (end <= start && !endMatch && end + 12 * 60 > start) {
        end += 12 * 60;
      }
      if (end > start) return { start, end };
    }
  }
  const singleStart = parseSingleTimeMinutes(raw);
  if (singleStart !== null) {
    return { start: singleStart, end: singleStart + 60 };
  }
  return null;
}

export function normalizeBatchValue(batch = '', section = '') {
  const b = String(batch || '').trim().toLowerCase();
  const s = String(section || '').trim().toLowerCase();
  if (b === 'all' || b === 'all batches') return '';
  if (b.includes('batch a') || b === 'odd' || b === 'a') return 'odd';
  if (b.includes('batch b') || b === 'even' || b === 'b') return 'even';
  return b || s || '';
}

export function detectTimetableConflicts(candidate, existingSlots = [], excludeId = null) {
  if (!candidate || !candidate.day || !candidate.time) return [];
  const candDay = String(candidate.day).trim().toLowerCase();
  const candRange = parseTimeRangeMinutes(candidate.time);
  if (!candRange) return [];

  const candFaculty = String(candidate.faculty || '').trim().toLowerCase();
  const candFacultyId = String(candidate.facultyId || '').trim();
  const candRoom = String(candidate.room || '').trim().toLowerCase();
  const candDept =
    inferDepartment(candidate.department || '') ||
    String(candidate.department || '').trim().toLowerCase();
  const candCourse =
    inferCourse(candidate.targetCourse || '', candidate.department || '', candidate.code || '') ||
    String(candidate.targetCourse || '').trim().toLowerCase();
  const candSem = inferSemester(candidate);
  const candBatch = normalizeBatchValue(candidate.batch, candidate.section);

  const conflicts = [];

  for (const slot of existingSlots) {
    if (!slot || (excludeId && slot.id === excludeId)) continue;
    if (String(slot.day || '').trim().toLowerCase() !== candDay) continue;
    const slotRange = parseTimeRangeMinutes(slot.time);
    if (!slotRange) continue;

    const overlaps = candRange.start < slotRange.end && slotRange.start < candRange.end;
    if (!overlaps) continue;

    const reasons = [];

    const slotFaculty = String(slot.faculty || '').trim().toLowerCase();
    const slotFacultyId = String(slot.facultyId || '').trim();
    if (
      (candFacultyId && slotFacultyId && candFacultyId === slotFacultyId) ||
      (candFaculty && slotFaculty && candFaculty === slotFaculty)
    ) {
      reasons.push({
        type: 'Faculty',
        detail: `${slot.faculty || candFaculty} is already teaching ${slot.code} (${slot.subject})`,
      });
    }

    const slotRoom = String(slot.room || '').trim().toLowerCase();
    if (candRoom && slotRoom && candRoom === slotRoom) {
      reasons.push({
        type: 'Room/Lab',
        detail: `Room ${slot.room} is already booked for ${slot.code} (${slot.subject})`,
      });
    }

    const slotDept =
      inferDepartment(slot.department || '') ||
      String(slot.department || '').trim().toLowerCase();
    const slotCourse =
      inferCourse(slot.targetCourse || '', slot.department || '', slot.code || '') ||
      String(slot.targetCourse || '').trim().toLowerCase();
    const slotSem = inferSemester(slot);
    const slotBatch = normalizeBatchValue(slot.batch, slot.section);

    const sameDept = candDept && slotDept && candDept === slotDept;
    const sameCourse =
      candCourse &&
      slotCourse &&
      String(candCourse).toLowerCase() === String(slotCourse).toLowerCase();
    const sameSem = candSem && slotSem && candSem === slotSem;
    const sameBatch = !candBatch || !slotBatch || candBatch === slotBatch;

    if (sameDept && sameCourse && sameSem && sameBatch) {
      reasons.push({
        type: 'Class/Course/Sem/Batch',
        detail: `${slot.targetCourse || slot.department} Sem ${slotSem}${
          slot.batch ? ` (${slot.batch})` : ''
        } already has ${slot.code} (${slot.subject})`,
      });
    }

    if (reasons.length > 0) {
      conflicts.push({
        slotId: slot.id,
        code: slot.code,
        subject: slot.subject,
        day: slot.day,
        time: slot.time,
        room: slot.room,
        faculty: slot.faculty,
        reasons,
      });
    }
  }

  return conflicts;
}
