import test from 'node:test';
import assert from 'node:assert/strict';
import {localCalendarTime,calendarStartLabel,calendarZone,calendarTimeChoices} from '../src/calendar-time.js';
function inZone(zone,fn){
 const previous=process.env.TZ;
 process.env.TZ=zone;
 try{fn();}finally{if(previous===undefined)delete process.env.TZ;else process.env.TZ=previous;}
}
test('valid calendar times retain the chosen device date and UTC offset',()=>{
 inZone('Asia/Kathmandu',()=>assert.equal(localCalendarTime('2026-12-17T11:00'),'2026-12-17T11:00:00+05:45'));
 inZone('UTC',()=>assert.equal(localCalendarTime('2026-12-17T00:00'),'2026-12-17T00:00:00+00:00'));
 inZone('America/New_York',()=>{
  assert.equal(localCalendarTime('2026-03-08T01:30'),'2026-03-08T01:30:00-05:00');
  assert.equal(localCalendarTime('2026-03-08T03:30'),'2026-03-08T03:30:00-04:00');
 });
});
test('rejects invalid dates, spring gaps, fall overlaps, and half-hour transitions',()=>{
 inZone('America/New_York',()=>{
  for(const key of ['', '2026-02-29T10:00','2026-04-31T00:00','2026-04-01T24:00','2026-04-01T12:00Z'])assert.throws(()=>localCalendarTime(key),/valid date/);
  assert.throws(()=>localCalendarTime('2026-03-08T02:15'),/does not exist/);
  assert.throws(()=>localCalendarTime('2026-11-01T01:15'),/occurs twice/);
 });
 inZone('Australia/Lord_Howe',()=>{
  assert.throws(()=>localCalendarTime('2026-04-05T01:45'),/occurs twice/);
  assert.throws(()=>localCalendarTime('2026-10-04T02:15'),/does not exist/);
 });
});


test('Calendar reads label repeated hours by their offsets and preserve all-day dates',()=>{
 const display=start=>calendarStartLabel(start,'America/New_York','en-US');
 assert.match(display({dateTime:'2026-11-01T05:30:00Z'}),/1:30 AM GMT-4$/);
 assert.match(display({dateTime:'2026-11-01T06:30:00Z'}),/1:30 AM GMT-5$/);
 assert.equal(display({date:'2026-11-01'}),'2026-11-01 (all day)');
 assert.equal(display({dateTime:'2026-11-01T01:30:00'}),'Start time unavailable');
 assert.equal(display({dateTime:'not a time'}),'Start time unavailable');
 assert.match(calendarStartLabel({dateTime:'2026-12-17T00:00:00Z'},'Asia/Kathmandu','en-US'),/GMT\+5:45$/);
});


test('explicit event time zone is independent of device zone and rejects skipped or repeated times',()=>{
 inZone('America/New_York',()=>{
  assert.equal(localCalendarTime('2026-12-17T00:00','Asia/Kathmandu'),'2026-12-17T00:00:00+05:45');
  assert.equal(localCalendarTime('2026-12-17T00:00','Pacific/Honolulu'),'2026-12-17T00:00:00-10:00');
  assert.throws(()=>localCalendarTime('2026-10-04T02:15','Australia/Lord_Howe'),/does not exist/);
  assert.throws(()=>localCalendarTime('2026-04-05T01:45','Australia/Lord_Howe'),/occurs twice/);
  for(const zone of ['+05:45','PST','/wrong','America/NotAPlace',''])assert.throws(()=>calendarZone(zone),/time zone/i);
 });
});


test('repeated hours return ordered exact offsets with no implicit choice',()=>{
 assert.deepEqual(calendarTimeChoices('2026-11-01T01:15','America/New_York'),['2026-11-01T01:15:00-04:00','2026-11-01T01:15:00-05:00']);
 assert.deepEqual(calendarTimeChoices('2026-04-05T01:45','Australia/Lord_Howe'),['2026-04-05T01:45:00+11:00','2026-04-05T01:45:00+10:30']);
 assert.deepEqual(calendarTimeChoices('2026-11-01T03:30','America/New_York'),['2026-11-01T03:30:00-05:00']);
 assert.throws(()=>localCalendarTime('2026-11-01T01:15','America/New_York'),/occurs twice/);
});
