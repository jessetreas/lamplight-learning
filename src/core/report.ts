// Weekly progress report for parents: built on the device from the child's own progress,
// sent by email or text (or saved/printed as a PDF), with a weekly reminder notification.
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as MailComposer from 'expo-mail-composer';
import * as SMS from 'expo-sms';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { SUBJECTS, SubjectId, gradeName } from './types';
import type { Child, JournalEntry, Settings } from './profile';
import { SKILL, Skill } from '../skills/library';
import { childSubjects } from '../paths/plan';

export type SubjectReport = { subject: SubjectId; stations: number; stars: number; mastered: string[]; practice: string[] };
export type Report = { child: string; grade: string; from: string; to: string; minutes: number; days: number; stations: number; subjects: SubjectReport[]; journal?: JournalEntry[] };

const iso = (d: Date) => d.toISOString().slice(0, 10);
const nice = (s: string) => new Date(s + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export function buildReport(child: Child, days = 7): Report {
  const to = new Date(), from = new Date(Date.now() - (days - 1) * 864e5);
  const inRange = (d?: string) => !!d && d >= iso(from) && d <= iso(to);
  const logDays = Object.entries(child.log).filter(([d]) => inRange(d));
  const subjects: SubjectReport[] = childSubjects(child).map(subject => {
    const recent = Object.entries(child.levels).filter(([id, r]) => SKILL[id.split(':')[0]]?.subject === subject && inRange(r.last));
    const stars = recent.length ? recent.reduce((t, [, r]) => t + r.stars, 0) / recent.length : 0;
    const mastered = recent.filter(([id, r]) => id.endsWith(':d5') && r.best >= 2).map(([id]) => SKILL[id.split(':')[0]].title);
    const practice = [...new Set(Object.values(child.review).flat().map(r => (r.skill ? SKILL[r.skill] : undefined)).filter((s): s is Skill => !!s && s.subject === subject).map(s => s.title))].slice(0, 4);
    return { subject, stations: recent.length, stars: Math.round(stars * 10) / 10, mastered, practice };
  });
  return {
    child: child.name, grade: gradeName(child.grade), from: iso(from), to: iso(to),
    minutes: Math.round(logDays.reduce((t, [, v]) => t + v.minutes, 0)),
    days: logDays.filter(([, v]) => v.minutes > 0).length,
    stations: subjects.reduce((t, s) => t + s.stations, 0), subjects,
    journal: (child.portfolio ?? []).filter(e => inRange(e.day)),
  };
}

export function reportText(r: Report): string {
  const lines = [`${r.child}'s week in Lamplight (${nice(r.from)} to ${nice(r.to)})`, `${r.minutes} minutes over ${r.days} days, ${r.stations} stations finished.`];
  for (const s of r.subjects.filter(s => s.stations || s.practice.length)) {
    lines.push(`${SUBJECTS[s.subject].name}: ${s.stations} stations${s.stars ? `, ${s.stars} stars on average` : ''}${s.mastered.length ? `. Mastered: ${s.mastered.join(', ')}` : ''}${s.practice.length ? `. Practicing: ${s.practice.join(', ')}` : ''}.`);
  }
  if (r.journal?.length) lines.push(`Journal: ${r.journal.length} page${r.journal.length > 1 ? 's' : ''} written (see the PDF).`);
  return lines.join('\n');
}

const esc = (s: string) => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));
export function reportHTML(r: Report): string {
  const rows = r.subjects.map(s => `<tr><td><b>${SUBJECTS[s.subject].emoji} ${SUBJECTS[s.subject].name}</b></td><td class="n">${s.stations}</td><td class="n">${s.stars ? s.stars.toFixed(1) : '–'}</td>
    <td>${s.mastered.map(esc).join(', ') || '–'}</td><td>${s.practice.map(esc).join(', ') || '–'}</td></tr>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    body{font-family:-apple-system,Helvetica,Arial,sans-serif;color:#2b2140;margin:36px}
    h1{font-size:24px;margin:0 0 4px} .sub{color:#6b6282;margin-bottom:22px}
    .tiles{display:flex;gap:14px;margin-bottom:22px} .tile{flex:1;background:#f6f1ff;border-radius:12px;padding:14px}
    .tile b{display:block;font-size:26px} table{width:100%;border-collapse:collapse;font-size:13px}
    th{text-align:left;color:#6b6282;font-weight:600;border-bottom:2px solid #e6def5;padding:8px 6px}
    td{border-bottom:1px solid #eee;padding:9px 6px;vertical-align:top} .n{text-align:right}
    .foot{margin-top:26px;color:#8a83a0;font-size:11px}</style></head><body>
    <h1>${esc(r.child)}'s week in Lamplight</h1><div class="sub">${esc(r.grade)} · ${nice(r.from)} to ${nice(r.to)}</div>
    <div class="tiles"><div class="tile"><b>${r.minutes}</b>minutes learning</div><div class="tile"><b>${r.days}</b>days active</div><div class="tile"><b>${r.stations}</b>stations finished</div></div>
    <table><tr><th>Subject</th><th class="n">Stations</th><th class="n">Avg stars</th><th>Mastered this week</th><th>Practicing</th></tr>${rows}</table>
    ${journalHTML(r)}
    <div class="foot">Made on your device by Lamplight. Stars: 3 = few or no mistakes, 2 = passed, 1 = needs more practice.</div></body></html>`;
}

/** Journal pages: typed text as text, handwriting redrawn as a picture. */
function journalHTML(r: Report): string {
  if (!r.journal?.length) return '';
  const page = (e: JournalEntry) => {
    const body = e.text ? `<p style="white-space:pre-wrap;font-size:14px;line-height:1.5">${esc(e.text)}</p>`
      : e.ink?.length ? `<svg viewBox="0 0 ${e.w ?? 900} ${e.h ?? 500}" style="width:100%;max-height:300px;border:1px solid #eee;border-radius:8px">${e.ink.map(d => `<polyline points="${d}" fill="none" stroke="#5b3fa8" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`).join('')}</svg>` : '';
    return `<div style="page-break-inside:avoid;margin-top:16px"><div style="color:#6b6282;font-size:12px">${nice(e.day)} · ${esc(e.prompt)}</div>${body}</div>`;
  };
  return `<h2 style="font-size:18px;margin-top:28px">Journal</h2>${r.journal.map(page).join('')}`;
}

async function pdf(r: Report): Promise<string> {
  const { uri } = await Print.printToFileAsync({ html: reportHTML(r) });
  return uri;
}
export async function emailReport(r: Report, to: string[]) {
  const uri = await pdf(r);
  if (await MailComposer.isAvailableAsync()) {
    await MailComposer.composeAsync({ recipients: to, subject: `${r.child}'s week in Lamplight`, body: reportText(r), attachments: [uri] });
  } else await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Send the report' });
}
export async function textReport(r: Report, to: string[]) {
  if (await SMS.isAvailableAsync()) {
    const uri = await pdf(r);
    await SMS.sendSMSAsync(to, reportText(r), { attachments: { uri, mimeType: 'application/pdf', filename: 'Lamplight report.pdf' } });
  } else await shareReport(r);
}
export async function shareReport(r: Report) {
  const uri = await pdf(r);
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Share the report' });
}

/** The weekly "report is ready" reminder, at 6 pm on the chosen day. Replaces any earlier one. */
export async function scheduleReportReminder(s: Settings['reports'], names: string[]) {
  if (Platform.OS === 'web') return;
  const all = await Notifications.getAllScheduledNotificationsAsync();
  await Promise.all(all.filter(n => (n.content.data as any)?.type === 'report').map(n => Notifications.cancelScheduledNotificationAsync(n.identifier)));
  if (!s.on) return;
  const perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Weekly report is ready', body: `See how ${names.join(' and ')} did this week, and send it with one tap.`, data: { type: 'report' } },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.WEEKLY, weekday: s.weekday + 1, hour: 18, minute: 0 },
  });
}
