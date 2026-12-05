/* Fichiers produits par l'espace participant : .ics, .vcf, .txt. Vrais fichiers, via Blob. */

export function download(name: string, content: string, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export interface IcsEvent { uid: string; start: Date; end: Date; title: string; place?: string; desc?: string; alarmMin?: number; allDay?: boolean }

const pad = (n: number) => String(n).padStart(2, "0");
const utc = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
const day = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\n/g, "\\n");
/* RFC 5545 : lignes de 75 octets au plus, repliées par CRLF + espace */
const fold = (l: string) => { const out: string[] = []; while (l.length > 73) { out.push(l.slice(0, 73)); l = " " + l.slice(73); } out.push(l); return out.join("\r\n"); };

export function ics(events: IcsEvent[], name = "Socrate Institute") {
  const L = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Socrate Institute//Espace participant//FR", "CALSCALE:GREGORIAN", "METHOD:PUBLISH", "X-WR-CALNAME:" + esc(name)];
  for (const e of events) {
    L.push("BEGIN:VEVENT", "UID:" + e.uid + "@socrate-institute", "DTSTAMP:" + utc(new Date()));
    if (e.allDay) { const n = new Date(e.start); n.setDate(n.getDate() + 1); L.push("DTSTART;VALUE=DATE:" + day(e.start), "DTEND;VALUE=DATE:" + day(n)); }
    else L.push("DTSTART:" + utc(e.start), "DTEND:" + utc(e.end));
    L.push("SUMMARY:" + esc(e.title));
    if (e.place) L.push("LOCATION:" + esc(e.place));
    if (e.desc) L.push("DESCRIPTION:" + esc(e.desc));
    if (e.alarmMin != null) L.push("BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:" + esc(e.title), `TRIGGER:-PT${e.alarmMin}M`, "END:VALARM");
    L.push("END:VEVENT");
  }
  L.push("END:VCALENDAR");
  return L.map(fold).join("\r\n") + "\r\n";
}

export function vcard(p: { first: string; last: string; title: string; org: string; email: string; phone: string; note?: string; photo?: string }) {
  const L = ["BEGIN:VCARD", "VERSION:3.0", `N:${p.last};${p.first};;;`, `FN:${p.first} ${p.last}`, "ORG:" + p.org, "TITLE:" + p.title, "EMAIL;TYPE=WORK:" + p.email, "TEL;TYPE=WORK:" + p.phone];
  if (p.note) L.push("NOTE:" + esc(p.note));
  if (p.photo?.startsWith("data:image/jpeg;base64,")) L.push("PHOTO;ENCODING=b;TYPE=JPEG:" + p.photo.split(",")[1]);
  L.push("END:VCARD");
  return L.map(fold).join("\r\n") + "\r\n";
}

/* Photo importée : redimensionnée en carré de 360 px, JPEG, pour rester légère dans le navigateur. */
export function photoToDataUrl(file: File): Promise<string> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onerror = () => rej(new Error("Lecture impossible"));
    r.onload = () => {
      const img = new Image();
      img.onerror = () => rej(new Error("Image illisible"));
      img.onload = () => {
        const S = 360, c = document.createElement("canvas");
        c.width = S; c.height = S;
        const x = c.getContext("2d")!;
        const s = Math.min(img.width, img.height);
        x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, S, S);
        res(c.toDataURL("image/jpeg", 0.84));
      };
      img.src = r.result as string;
    };
    r.readAsDataURL(file);
  });
}
