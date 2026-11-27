// Generated sample data for the front-end prototype; replace with API data when available.
const NAMES=[["Aarav Mehta","Engineering"],["Priya Nair","Design"],["Rohan Iyer","Engineering"],["Sneha Kapoor","HR"],["Karthik Rao","Finance"],["Ananya Das","Marketing"],["Vikram Singh","Sales"],["Meera Pillai","Engineering"],["Arjun Reddy","Operations"],["Divya Menon","Design"],["Imran Khan","Sales"],["Lakshmi Sundar","Finance"],["Neha Verma","Marketing"],["Suresh Babu","Operations"],["Tara Joseph","HR"],["Manoj Kumar","Engineering"]];
const EMPLOYEES=NAMES.map((n,i)=>({id:"EMP"+(101+i),name:n[0],dept:n[1],email:n[0].split(" ")[0].toLowerCase()+"@acme.demo"}));
const dayKey=date=>{const y=date.getFullYear(),m=String(date.getMonth()+1).padStart(2,"0"),d=String(date.getDate()).padStart(2,"0");return`${y}-${m}-${d}`};
const HISTORY_DAYS=30;
const ATTENDANCE_RECORDS=[];
for(let offset=0;offset<HISTORY_DAYS;offset++){
	const date=new Date();date.setHours(0,0,0,0);date.setDate(date.getDate()-offset);
	if(date.getDay()===0||date.getDay()===6)continue;
	EMPLOYEES.forEach((employee,index)=>{
		const roll=(offset*17+index*31+index*index*7)%100;
		const status=roll<5?"Leave":roll<10?"Absent":roll<22?"Late":"Present";
		const hasTime=status==="Present"||status==="Late";
		const checkIn=hasTime?status==="Late"?`09:${String(10+(index*7+offset*3)%25).padStart(2,"0")}`:`08:${String(40+(index*5+offset*3)%20).padStart(2,"0")}`:"";
		const checkOut=hasTime?`17:${String(35+(index*11+offset*7)%25).padStart(2,"0")}`:"";
		ATTENDANCE_RECORDS.push({date:dayKey(date),id:employee.id,name:employee.name,dept:employee.dept,in:checkIn,out:checkOut,method:hasTime?index%3===0?"GPS":"QR":"—",status});
	});
}
const TODAY_KEY=dayKey(new Date());
EMPLOYEES.forEach(employee=>{const today=ATTENDANCE_RECORDS.find(record=>record.id===employee.id&&record.date===TODAY_KEY);employee.status=today?.status||"Absent";employee.in=today?.in||"";employee.out=today?.out||"";employee.method=today?.method||"—"});
const TREND=[91,93,90,94,95,89,60,58,92,94,93,91,95,88];
const FEED=ATTENDANCE_RECORDS.filter(record=>record.date===TODAY_KEY&&record.in).slice(0,6).map(record=>[record.in,`${record.name} checked in${record.status==="Late"?" · late":` (${record.method})`}`]);
const LEAVES=[["Dr. Karthik Rao","Annual","12–14 Dec","Approved"],["Priya Nair","Sick","28 Nov","Pending"],["Arjun Reddy","Casual","29 Nov","Pending"],["Meera Pillai","Annual","20–24 Dec","Pending"],["Imran Khan","Sick","25 Nov","Rejected"]];
