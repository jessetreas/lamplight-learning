import { stations } from '../src/paths/stations';
const child: any = { id: 'x', name: 'Ava', grade: Number(process.argv[2]), plan: { path: 'comprehensive', subjects: {}, daysPerWeek: 5, free: true }, levels: {}, review: {}, log: {} };
const list = stations(child, process.argv[3] as any).list;
list.slice(0, Number(process.argv[4] ?? 15)).forEach((s: any, i: number) => console.log(i, s.level.id, s.level.title, s.level.make().map((x: any) => x.k).join(',')));
