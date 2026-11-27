// Demo data – replace with API calls (fetch('/api/...')) when connecting a backend.
const NAMES=[["Aarav Mehta","Engineering"],["Priya Nair","Design"],["Rohan Iyer","Engineering"],["Sneha Kapoor","HR"],["Karthik Rao","Finance"],["Ananya Das","Marketing"],["Vikram Singh","Sales"],["Meera Pillai","Engineering"],["Arjun Reddy","Operations"],["Divya Menon","Design"],["Imran Khan","Sales"],["Lakshmi Sundar","Finance"],["Neha Verma","Marketing"],["Suresh Babu","Operations"],["Tara Joseph","HR"],["Manoj Kumar","Engineering"]];
const ST=["Present","Present","Late","Present","Leave","Present","Late","Present","Absent","Present","Present","Present","Present","Late","Present","Absent"];
const IN=["08:52","08:47","09:24","08:58","","08:41","09:18","08:55","","08:49","09:02","08:44","08:50","09:31","08:46",""];
const OUT=["17:58","18:04","18:20","","","17:45","","18:10","","","","","","","",""];
const EMPLOYEES=NAMES.map((n,i)=>({id:"EMP"+(101+i),name:n[0],dept:n[1],status:ST[i],in:IN[i],out:OUT[i],method:IN[i]?(i%3?"QR":"GPS"):"—",email:n[0].split(" ")[0].toLowerCase()+"@acme.demo"}));
const TREND=[91,93,90,94,95,89,60,58,92,94,93,91,95,88];
const LEAVES=[["Dr. Karthik Rao","Annual","12–14 Dec","Approved"],["Priya Nair","Sick","28 Nov","Pending"],["Arjun Reddy","Casual","29 Nov","Pending"],["Meera Pillai","Annual","20–24 Dec","Pending"],["Imran Khan","Sick","25 Nov","Rejected"]];
const FEED=[["08:41","Ananya Das checked in (QR)"],["08:44","Lakshmi Sundar checked in (QR)"],["09:18","Vikram Singh checked in · late"],["09:24","Rohan Iyer checked in · late"],["09:31","Suresh Babu checked in · late"],["09:40","Leave request from Priya Nair"]];
