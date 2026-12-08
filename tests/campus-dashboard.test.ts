import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chooseMembership,parseAttendance,filterAttendance,stats,demoData} from '../src/lib/campus-dashboard.ts';
const institution='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const m={institution_id:institution,role:'faculty',active:true};
test('scope selection rejects inactive memberships and arbitrary institution IDs',()=>{
 assert.equal(chooseMembership([m],'evil'),null);
 assert.equal(chooseMembership([{...m,active:false}],undefined),null);
 assert.equal(chooseMembership([{...m,role:'owner'}],undefined),null);
 assert.equal(chooseMembership([m],institution)?.role,'faculty');
});
test('attendance parser rejects invalid or foreign scope and unknown grades',()=>{
 const raw={institution_id:institution,class_id:'c',enrollment_id:'e',student_name:'Sample',email:'a@example.test',target:75,recorded_sessions:2,conducted_sessions:2,attended_sessions:1,unrecorded_sessions:0,attendance_percent:50,status:'below_target'};
 assert.ok(parseAttendance(raw,institution));
 assert.equal(parseAttendance({...raw,institution_id:'other'},institution),null);
 assert.equal(parseAttendance({...raw,attendance_percent:101},institution),null);
 assert.equal(parseAttendance({...raw,status:'admin'},institution),null);
 assert.equal(parseAttendance({...raw,status:'on_track'},institution),null);
 assert.equal(parseAttendance({...raw,unrecorded_sessions:1},institution),null);
});
test('demo roles have separate scopes and student contains own records only',()=>{
 const admin=demoData('admin'),faculty=demoData('faculty'),student=demoData('student');
 assert.ok(admin.rows.length>faculty.rows.length);
 assert.ok(faculty.rows.length>student.rows.length);
 assert.ok(student.rows.every(r=>r.name==='Demo student'&&!r.email));
 assert.ok(admin.rows.every(r=>r.email.endsWith('@example.test')));
});
test('directory filters and counts exclude incomplete or unknown from risk',()=>{
 const rows=demoData('admin').rows;
 assert.equal(filterAttendance(rows,'','below_target','all').length,2);
 assert.equal(filterAttendance(rows,'demo student','all','all').length,2);
 assert.equal(filterAttendance(rows,'','all','missing').length,0);
 assert.equal(stats(rows).below,2);
 assert.equal(stats(rows).unknown,2);
});
