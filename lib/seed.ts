import type {DB} from "./store";
export const seed:DB={vehicles:[{id:"1",owner:"عميل تجريبي",phone:"01000000000",brand:"تويوتا",model:"كورولا 2022",color:"أبيض",plate:"س ص ع 123",consent:true,notes:["خدش بسيط بالصدام الخلفي"],outside:[]}],
bookings:[{id:"1",vid:"1",cat:"tech",services:["تغيير الزيت والفلتر"],total:900,date:"2026-05-10",time:"11:30",notes:"",status:4,paid:true}],
points:[{phone:"01000000000",date:"2026-05-10",text:"فاتورة 1",value:90,ref:"1"},{phone:"01000000000",date:"2026-05-10",text:"هدية ترحيب",value:60}],users:[{user:"wash1",pass:"1234",name:"أحمد",dept:"wash"},{user:"wash2",pass:"1234",name:"محمود",dept:"wash"},{user:"clean1",pass:"1234",name:"كريم",dept:"clean"},{user:"tech1",pass:"1234",name:"سامح",dept:"tech"}]};
