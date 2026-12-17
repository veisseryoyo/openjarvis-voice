// A datetime-local input is a wall clock reading, not an instant. Compare it
// against the real device offsets near that date rather than allowing Date
// to silently shift skipped times or pick a side of a repeated hour.
const hour=3_600_000, minute=60_000;
const pad=n=>String(n).padStart(2,'0');
export function localCalendarTime(value){
 const bad=()=>Error('Enter a valid date and time.');
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(value))throw bad();
 const nominal=Date.parse(`${value}:00Z`);
 if(!Number.isFinite(nominal)||new Date(nominal).toISOString().slice(0,16)!==value)throw bad();
 const offsets=new Set();
 for(let i=-36;i<=36;i+=6)offsets.add(new Date(nominal+i*hour).getTimezoneOffset());
 const matching=[...offsets].filter(offset=>{
  const local=new Date(nominal+offset*minute);
  return local.getTimezoneOffset()===offset&&`${String(local.getFullYear()).padStart(4,'0')}-${pad(local.getMonth()+1)}-${pad(local.getDate())}T${pad(local.getHours())}:${pad(local.getMinutes())}`===value&&local.getSeconds()===0;
 });
 if(!matching.length)throw Error('This local time does not exist. Choose another time in the device time zone.');
 if(matching.length>1)throw Error('This local time occurs twice. Choose a time outside the repeated hour.');
 const [offset]=matching, abs=Math.abs(offset);
 return `${value}:00${offset>0?'-':'+'}${pad(Math.floor(abs/60))}:${pad(abs%60)}`;
}


// All-day dates are calendar labels, not midnight UTC instants. Timed
// results include the actual offset so repeated local times stay distinct.
export function calendarStartLabel(start, zone, locale){
 if(typeof start?.dateTime==='string'){
  const instant=new Date(start.dateTime);
  if(!Number.isFinite(instant.getTime())||!/(?:Z|[+-][0-9]{2}:[0-9]{2})$/.test(start.dateTime))return 'Start time unavailable';
  try{return new Intl.DateTimeFormat(locale,{timeZone:zone,year:'numeric',month:'short',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'shortOffset'}).format(instant);}
  catch{return `${instant.toISOString().slice(0,16).replace('T',' ')} UTC`;}
 }
 if(typeof start?.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(start.date))return `${start.date} (all day)`;
 return 'Start time unavailable';
}
