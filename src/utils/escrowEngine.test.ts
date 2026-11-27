import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from '../data/seedData';
import {
  bookSession,
  confirmSession,
  filterOffers,
  publishOffer,
  refundSession,
} from './escrowEngine';

test('bookSession locks BCH in escrow and emits SessionBooked event', () => {
  const initial = createInitialState();
  const offer = initial.offers[0];
  const prevAvailable = initial.wallet.availableBch;
  const prevEscrowed = initial.wallet.escrowedBch;

  const result = bookSession(initial, offer, offer.availableSlots[0]);
  assert.equal(result.ok, true);
  assert.equal(result.state.wallet.availableBch, prevAvailable - offer.rateBch);
  assert.equal(result.state.wallet.escrowedBch, prevEscrowed + offer.rateBch);
  assert.equal(result.state.sessions[0].status, 'locked');
  assert.equal(result.state.events[0].eventName, 'SessionBooked');
});

test('bookSession rejects booking when availableBch is insufficient', () => {
  const initial = createInitialState();
  initial.wallet.availableBch = 0.5;
  const expensiveOffer = initial.offers.find((o) => o.rateBch >= 1.5)!;

  const result = bookSession(initial, expensiveOffer, expensiveOffer.availableSlots[0]);
  assert.equal(result.ok, false);
  assert.match(result.error ?? '', /Saldo insuficiente/);
  assert.equal(result.state.sessions.length, initial.sessions.length);
});

test('confirmSession requires BOTH parties before releasing escrow tokens', () => {
  const initial = createInitialState();
  const offer = initial.offers[0];
  const booked = bookSession(initial, offer, offer.availableSlots[0]);
  const sessionId = booked.createdSession!.id;

  // Step 1: Student confirms -> stays locked in student_confirmed
  const afterStudent = confirmSession(booked.state, sessionId, 'student');
  assert.equal(afterStudent.ok, true);
  const midSession = afterStudent.state.sessions.find((s) => s.id === sessionId)!;
  assert.equal(midSession.status, 'student_confirmed');
  assert.equal(afterStudent.state.wallet.escrowedBch, booked.state.wallet.escrowedBch);

  // Step 2: Tutor confirms -> reaches 2/2 and releases tokens
  const afterTutor = confirmSession(afterStudent.state, sessionId, 'tutor');
  assert.equal(afterTutor.ok, true);
  const doneSession = afterTutor.state.sessions.find((s) => s.id === sessionId)!;
  assert.equal(doneSession.status, 'released');
  assert.equal(
    afterTutor.state.wallet.escrowedBch,
    booked.state.wallet.escrowedBch - offer.rateBch,
  );
  assert.equal(afterTutor.state.events[0].eventName, 'TokensReleased');
});

test('confirmSession credits tutor availableBch when user role is tutor', () => {
  const initial = createInitialState();
  const tutorSession = initial.sessions.find((s) => s.role === 'tutor' && s.status === 'locked')!;
  const prevAvailable = initial.wallet.availableBch;

  const s1 = confirmSession(initial, tutorSession.id, 'tutor');
  assert.equal(s1.state.wallet.availableBch, prevAvailable);

  const s2 = confirmSession(s1.state, tutorSession.id, 'student');
  assert.equal(s2.state.wallet.availableBch, prevAvailable + tutorSession.amountBch);
  assert.equal(
    s2.state.wallet.totalEarnedBch,
    initial.wallet.totalEarnedBch + tutorSession.amountBch,
  );
});

test('refundSession returns escrowed BCH to student and marks refunded', () => {
  const initial = createInitialState();
  const offer = initial.offers[0];
  const booked = bookSession(initial, offer, offer.availableSlots[0]);
  const sessionId = booked.createdSession!.id;

  const refunded = refundSession(booked.state, sessionId);
  assert.equal(refunded.ok, true);
  assert.equal(refunded.state.wallet.availableBch, initial.wallet.availableBch);
  assert.equal(refunded.state.wallet.escrowedBch, initial.wallet.escrowedBch);
  assert.equal(refunded.state.events[0].eventName, 'EscrowRefunded');
});

test('publishOffer validates required fields and adds offer to catalog', () => {
  const initial = createInitialState();
  const invalid = publishOffer(initial, {
    courseCode: '',
    courseName: 'Intro',
    department: 'Matemáticas',
    rateBch: 1,
    durationMinutes: 60,
    modality: 'Presencial Beauchef',
    locationDetail: 'Hall Sur',
    availableSlots: ['Jueves 16:00'],
    summary: 'Demasiado corto',
  });
  assert.equal(invalid.ok, false);

  const valid = publishOffer(initial, {
    courseCode: 'MA2601',
    courseName: 'Ecuaciones Diferenciales Ordinarias',
    department: 'Matemáticas',
    rateBch: 1.0,
    durationMinutes: 60,
    modality: 'Presencial Beauchef',
    locationDetail: 'Biblioteca Beauchef · Sala 3',
    availableSlots: ['Viernes 14:30'],
    summary: 'Resolución de EDO lineales, transformada de Laplace y ejercicios tipo control 2.',
  });
  assert.equal(valid.ok, true);
  assert.equal(valid.state.offers.length, initial.offers.length + 1);
  assert.equal(valid.state.offers[0].courseCode, 'MA2601');
  assert.equal(valid.state.events[0].eventName, 'OfferPublished');
});

test('filterOffers filters accurately by department and search text', () => {
  const initial = createInitialState();
  const mathOnly = filterOffers(initial.offers, 'Matemáticas', '');
  assert.ok(mathOnly.every((o) => o.department === 'Matemáticas'));

  const byCode = filterOffers(initial.offers, 'Todos', 'CC3001');
  assert.equal(byCode.length, 1);
  assert.equal(byCode[0].courseCode, 'CC3001');
});
