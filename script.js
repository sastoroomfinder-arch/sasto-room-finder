/* Sasto Room Finder - responsive property cards + mobile popup + watermark */
(()=>{"use strict";
const U="https://amhrnahjshsgelacqzyl.supabase.co",K="sb_publishable_f2morNcNVHaA4MhsellIRA_Mbgv0yFj",ADMIN="9779818067008",WM="sastoroomfinder pvt. ltd.";
let rows=[],shown=[],active=null,pi=0,$=id=>document.getElementById(id);
const V=(...a)=>{for(const x of a)if(x!=null&&String(x).trim())return x;return""};
const E=x=>String(x??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;");
function optimizedSponsorImage(url){try{const u=new URL(url);if(u.hostname==="amhrnahjshsgelacqzyl.supabase.co"&&u.pathname.includes("/storage/v1/object/public/")){u.pathname=u.pathname.replace("/storage/v1/object/public/","/storage/v1/render/image/public/");u.searchParams.set("width","320");u.searchParams.set("height","320");u.searchParams.set("resize","cover");u.searchParams.set("quality","72");u.searchParams.set("format","webp");return u.toString();}}catch{}return url;}
const J=x=>{try{return typeof x=="object"?x:JSON.parse(x)}catch{return null}};
const FAVKEY="srf_favorite_properties";
const favIds=()=>{try{return JSON.parse(localStorage.getItem(FAVKEY)||"[]")}catch{return[]}};
const saveFavIds=a=>localStorage.setItem(FAVKEY,JSON.stringify([...new Set(a.map(String))]));
const rid=r=>String(V(r.property_id,r.id,r.slug,r.title,r.name));
const isFav=r=>favIds().includes(rid(r));
const numericPrice=r=>{const m=String(V(r.price,r.rent,r.monthly_rent,r.amount)).replace(/,/g,"").match(/[0-9]+(?:\.[0-9]+)?/);return m?Number(m[0]):null};

function photos(r){
 let p=V(r.photos,r.images,r.photo_urls,r.image_urls);
 if(typeof p=="string"){
   let j=J(p);
   p=Array.isArray(j)?j:p.includes(",")?p.split(","):[p]
 }
 if(!Array.isArray(p))p=[];
 p=p.map(x=>typeof x=="string"?x.trim():V(x?.url,x?.src,x?.path)).filter(Boolean);
 let q=V(r.image_url,r.image,r.photo_url,r.thumbnail);
 if(!p.length&&q)p=[q];
 return[...new Set(p)]
}

const type=r=>String(V(r.room_type,r.property_type,r.type,r.category,"Property"));
const title=r=>String(V(r.title,r.property_title,r.name,`${type(r)} for Rent`));
const loc=r=>String(V(r.location,r.address,r.area,r.city,"Kathmandu Valley"));

function price(r){
 let p=V(r.price,r.rent,r.monthly_rent,r.amount);
 if(!p)return"Price on request";
 let n=String(p).replace(/,/g,"").replace(/[^\d.]/g,"");
 return n?`Rs. ${Number(n).toLocaleString("en-IN")} / month`:String(p)
}

const desc=r=>String(V(
 r.description,r.details,r.about,r.content,
 "Contact the owner for more information and viewing details."
));
const displayValue=(v,fallback="Not specified")=>{
 const s=String(v??"").trim();
 return s?s:fallback;
};
const furnishedText=r=>{
 const v=V(r.furnished,r.furnishing);
 if(v===""||v==null)return"Not specified";
 const s=String(v).trim().toLowerCase();
 if(["true","yes","furnished","fully furnished"].includes(s))return"Furnished";
 if(["false","no","unfurnished"].includes(s))return"Unfurnished";
 return String(v);
};
const areaText=r=>{
 const v=V(r.area,r.area_sqft,r.size);
 if(v===""||v==null)return"Not specified";
 const s=String(v).trim();
 if(/\b(sq\.?\s*ft|sqft|ft²|m²|sqm)\b/i.test(s))return s;
 if(/^\d+(\.\d+)?$/.test(s))return s+" sq ft";
 return s;
};
const markerValue=(r,label)=>{
 const re=new RegExp("^\\s*"+label+"\\s*:\\s*(.+)$","mi");
 const m=String(r?.description||"").match(re);
 return m?m[1].trim():"";
};
const facilityText=(r,keys,label)=>{
 const raw=V(...keys.map(k=>r?.[k]),markerValue(r,label));
 if(!raw)return"Not specified";
 const s=String(raw).trim().toLowerCase();
 if(["true","yes","available","included","furnished"].includes(s))return"Yes";
 if(["false","no","none","not available","unavailable","not included","unfurnished"].includes(s))return"No";
 return String(raw);
};
const postedText=r=>{
 const raw=V(r?.posted_date,r?.created_at);
 if(!raw)return"Recently posted";
 const d=new Date(raw);
 if(Number.isNaN(d.getTime()))return String(raw);
 return d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});
};
const cleanDescription=r=>String(desc(r)).replace(/\\n?\\s*\\[Sasto Facilities\\][\\s\\S]*$/i,"").trim();

const phone=r=>String(V(
 r.phone,r.owner_phone,r.contact,r.whatsapp,ADMIN
));

const owner=r=>String(V(
 r.owner_name,r.owner,r.full_name,"Property Owner"
));

function wa(r){
 let p=String(phone(r)).replace(/\D/g,"");
 if(p.startsWith("0"))p="977"+p.slice(1);
 if(!p.startsWith("977")&&p.length==10)p="977"+p;

 return`https://wa.me/${p}?text=${encodeURIComponent(
 `Hello Sasto Room Finder, I am interested in:\n\n${title(r)}\nLocation: ${loc(r)}\nPrice: ${price(r)}`
 )}`
}

const mapQuery=r=>String(V(r.address,r.location,r.area,r.city,"Kathmandu Valley")).trim();
const map=r=>V(
 r.google_maps_url,
 r.maps_url,
 r.map_url,
 `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapQuery(r))}`
);

function ok(r){
 let s=String(r.status??"").trim().toLowerCase(),
     a=String(r.approval_status??"").trim().toLowerCase();

 return s==="available"&&(a==="approved"||a==="")
}

function css(){
 if($("srfcss"))return;

 let s=document.createElement("style");
 s.id="srfcss";

 s.textContent=`

.srf-menu-open{display:flex!important;flex-direction:column!important;position:absolute!important;top:100%!important;right:4%!important;background:#fff!important;padding:18px!important;border:1px solid #dfe4df!important;border-radius:12px!important;z-index:99999!important;box-shadow:0 10px 30px rgba(15,23,42,.12)!important}
.srfwm{
 position:absolute;
 z-index:5;
 left:50%;
 top:50%;
 transform:translate(-50%,-50%) rotate(-18deg);
 white-space:nowrap;
 color:#fff;
 font-weight:900;
 font-size:clamp(13px,2.3vw,24px);
 text-shadow:0 2px 8px #000;
 opacity:.8;
 pointer-events:none
}

.srfphoto{
 position:relative;
 overflow:hidden;
 background:#edf2f7
}

.srfphoto img{
 width:100%;
 height:100%;
 object-fit:cover;
 display:block
}

.srfcard{
 background:#fff;
 border:1px solid #e1e8f0;
 border-radius:18px;
 overflow:hidden;
 box-shadow:0 8px 28px #0b274013
}

.srfcard .srfimg{
 height:240px
}

.srfbody{
 padding:16px
}

.srfbody h3{
 margin:0 0 6px;
 color:#071a33;
 font-size:19px
}

.srfloc{
 color:#637187;
 font-size:13px
}

.srfprice{
 color:#008d59;
 font-weight:900;
 font-size:18px;
 margin:10px 0
}

.srffacts{
 display:grid;
 grid-template-columns:repeat(4,1fr);
 gap:6px;
 margin:12px 0
}

.srffact{
 background:#f7f9fc;
 border:1px solid #e4eaf1;
 border-radius:9px;
 padding:7px 4px;
 text-align:center;
 font-size:11px;
 color:#647287
}

.srffact b{
 display:block;
 color:#17263c
}

.srfactions{
 display:grid;
 grid-template-columns:1fr 1fr;
 gap:7px
}

.srfbtn{
 min-height:40px;
 border-radius:9px;
 border:1px solid #071a33;
 font:inherit;
 font-weight:800;
 cursor:pointer;
 padding:7px 9px;
 font-size:13px;
 line-height:1.2
}

.srfdark{
 background:#071a33;
 color:#fff
}

.srfwa{
 background:#fff;
 color:#087d4d;
 border-color:#087d4d
}


.srf-public-sponsors{width:min(1180px,calc(100% - 28px));margin:22px auto 28px;padding:18px;background:linear-gradient(135deg,#eef7ff,#f7fbff);border:1px solid #cbdced;border-radius:20px;position:relative}
.srf-public-sponsors:before{content:"";position:absolute;left:0;top:0;bottom:0;width:5px;background:#0879e8;border-radius:20px 0 0 20px}
.srf-sponsor-heading{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 13px;padding-left:6px}
.srf-sponsor-heading span{font-size:10px;font-weight:900;text-transform:uppercase;letter-spacing:.1em;color:#0879e8;background:#fff;border:1px solid #cfe0f3;border-radius:999px;padding:6px 9px}
.srf-sponsor-heading h2{margin:0;color:#071a33;font-size:19px}
.srf-sponsor-grid{display:grid;grid-template-columns:minmax(0,1fr);gap:16px}
.srf-sponsor-card{display:grid;grid-template-columns:150px minmax(0,1fr);align-items:stretch;background:#fff;border:1px solid #dbe6f2;border-radius:14px;overflow:hidden;box-shadow:0 4px 14px rgba(11,39,64,.05)}
.srf-sponsor-card img{width:150px;height:100%;min-height:130px;max-height:190px;object-fit:contain;object-position:center;display:block;background:#f8fafc;padding:8px;box-sizing:border-box}
.srf-sponsor-body{padding:12px 13px}
.srf-sponsor-badge{display:inline-block;padding:4px 7px;border-radius:5px;background:#071a33;color:#fff;font-size:9px;font-weight:900;text-transform:uppercase;letter-spacing:.06em}
.srf-sponsor-body h3{margin:7px 0 3px;color:#071a33;font-size:15px;line-height:1.25}
.srf-sponsor-body p{margin:0 0 7px;color:#637187;font-size:12px;line-height:1.4}
.srf-sponsor-name{font-weight:800;color:#33445c!important}
.srf-sponsor-actions{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.srf-sponsor-actions a{display:inline-flex;align-items:center;justify-content:center;min-height:34px;padding:0 10px;border-radius:8px;background:#0879e8;color:#fff;text-decoration:none;font-size:11px;font-weight:800}
.srf-sponsor-actions a.wa{background:#0b8f5a}
@media(max-width:900px){.srf-sponsor-grid{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.srf-public-sponsors{width:calc(100% - 20px);margin:20px auto;padding:14px}.srf-sponsor-grid{grid-template-columns:minmax(0,1fr);gap:12px}.srf-sponsor-card{grid-template-columns:104px minmax(0,1fr)}.srf-sponsor-card img{width:104px;min-height:108px;max-height:145px;padding:6px}.srf-sponsor-body{padding:11px}.srf-sponsor-body h3{font-size:14px}}

.srf-empty{
 grid-column:1/-1;
 text-align:center;
 padding:45px 20px;
 color:#647287;
 background:#fff;
 border:1px dashed #ccd7e4;
 border-radius:16px
}


/* PROPERTY POPUP */

.srfov{
 position:fixed;
 inset:0;
 z-index:999999;
 background:#031022b8;
 backdrop-filter:blur(5px);
 display:none;
 align-items:center;
 justify-content:center;
 padding:16px;
 overflow:auto
}

.srfov.open{
 display:flex
}

.srfmodal{
 width:min(860px,100%);
 max-height:88vh;
 overflow:auto;
 background:#fff;
 border-radius:22px;
 box-shadow:0 30px 90px #0005;
 font-family:Inter,system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif
}

.srfhead{
 padding:20px 24px 14px;
 border-bottom:1px solid #edf1f5;
 position:sticky;
 top:0;
 background:#fff;
 z-index:20
}

.srfclose{
 position:absolute;
 right:16px;
 top:14px;
 width:42px;
 height:42px;
 border:0;
 border-radius:50%;
 background:#071a33;
 color:#fff;
 font-size:22px;
 cursor:pointer
}

.srfhead small{
 display:inline-block;
 background:#eaf2ff;
 color:#0b4ea2;
 padding:6px 10px;
 border-radius:99px;
 font-weight:900
}

.srfhead h2{
 margin:8px 50px 5px 0;
 color:#071a33;
 font-size:clamp(22px,4vw,31px)
}

.srfsub{
 display:flex;
 flex-wrap:wrap;
 gap:12px;
 color:#637187;
 font-size:14px
}

.srfmprice{
 color:#008d59;
 font-weight:900;
 margin-left:auto
}


/* GALLERY */

.srfgallery{
 padding:18px 24px 0
}

.srfmain{
 height:min(38vh,360px);
 min-height:220px;
 border-radius:16px
}

.srfarr{
 position:absolute;
 top:50%;
 transform:translateY(-50%);
 z-index:8;
 width:46px;
 height:46px;
 border:0;
 border-radius:50%;
 background:#071a33d9;
 color:#fff;
 font-size:28px;
 cursor:pointer
}

.srfprev{
 left:14px
}

.srfnext{
 right:14px
}

.srfcount{
 position:absolute;
 right:14px;
 bottom:14px;
 background:#071a33df;
 color:#fff;
 padding:6px 10px;
 border-radius:99px;
 font-size:12px
}

.srfthumbs{
 display:flex;
 gap:8px;
 overflow:auto;
 padding:10px 0
}

.srfthumb{
 flex:0 0 82px;
 width:82px;
 height:62px;
 border:2px solid transparent;
 border-radius:9px;
 padding:0;
 overflow:hidden;
 background:#edf2f7;
 cursor:pointer
}

.srfthumb.on{
 border-color:#0b66d6
}

.srfthumb img{
 width:100%;
 height:100%;
 object-fit:cover
}


/* PROPERTY INFORMATION */

.srfdetails{
 padding:16px 20px
}

.srfspecs{
 display:grid;
 grid-template-columns:repeat(3,1fr);
 border:1px solid #e0e8f1;
 border-radius:14px;
 overflow:hidden;
 background:#f7faff
}

.srfspec{
 padding:13px;
 border-right:1px solid #e0e8f1;
 border-bottom:1px solid #e0e8f1
}

.srfspec:nth-child(3n){
 border-right:0
}

.srfspec span{
 display:block;
 color:#738096;
 font-size:11px;
 font-weight:700;
 text-transform:uppercase;
 letter-spacing:.02em
}

.srfspec b{
 display:block;
 color:#12243d;
 margin-top:4px;
 font-size:14px;
 line-height:1.3;
 overflow-wrap:anywhere
}

.srfdesc p{
 color:#526176;
 line-height:1.7;
 white-space:pre-line
}


/* POPUP BUTTONS */

.srfmacts{
 display:grid;
 grid-template-columns:repeat(2,1fr);
 gap:8px;
 padding:0 20px 18px
}

.srfmacts .srfbtn{
 min-height:42px;
 font-size:13px
}


/* MOBILE */


/* MOBILE */

@media(max-width:700px){

 .srfov{
  padding:0;
  align-items:flex-end
 }

 .srfmodal{
  width:100%;
  max-height:84vh;
  border-radius:22px 22px 0 0
 }

 .srfhead{
  padding:14px
 }

 .srfgallery{
  padding:10px
 }

 .srfmain{
  height:36vw;
  min-height:180px;
  max-height:300px
 }

 .srfdetails{
  padding:12px
 }

 .srfspec{
  padding:10px
 }

 .srfspec b{
  font-size:13px
 }

 .srfmacts{
  grid-template-columns:1fr 1fr;
  gap:7px;
  padding:9px 12px 12px;
  position:relative;
  background:#fff;
  border-top:1px solid #e7edf4
 }

 .srfmacts .srfbtn{
  min-height:42px;
  font-size:12px
 }


 .srfcard .srfimg{
  height:210px
 }

 .srffacts{
  grid-template-columns:repeat(2,1fr)
 }
}
`;

 document.head.appendChild(s)
}


/* CREATE POPUP */

function modal(){

 if($("srfov"))return;

 let o=document.createElement("div");

 o.id="srfov";
 o.className="srfov";

 o.innerHTML=
 '<div class="srfmodal"><div id="srfm"></div></div>';

 o.onclick=e=>{
  if(e.target===o)closePropertyDetails()
 };

 document.body.appendChild(o);

 document.addEventListener("keydown",e=>{
  if(e.key=="Escape")closePropertyDetails();

  if(active&&e.key=="ArrowLeft")
   changePhoto(-1);

  if(active&&e.key=="ArrowRight")
   changePhoto(1)
 })
}


/* PROPERTY CARD */

function card(r,i){

 let p=photos(r)[0],
 b=displayValue(V(r.bedrooms,r.bedroom)),
 ba=displayValue(V(r.bathrooms,r.bathroom)),
 f=furnishedText(r),
 a=areaText(r);

 return`
 <article class="srfcard">
  ${r.is_featured===true?'<div style="padding:7px 12px;background:#fff7d6;color:#8a5a00;font-weight:900;font-size:12px">⭐ Featured Property</div>':''}

  <div class="srfphoto srfimg">

   ${
    p
    ?
    `<img src="${E(p)}"
          alt="${E(title(r))}"
          loading="lazy">

     <span class="srfwm">
      ${WM}
     </span>`
    :""
   }

  </div>

  <div class="srfbody">

   <h3>${E(title(r))}</h3>

   <div class="srfloc">
    📍 ${E(loc(r))}
   </div>

   <div class="srfprice">
    ${E(price(r))}
   </div>

   <div class="srffacts">

    <div class="srffact">
     <b>${E(b)}</b>
     Bed
    </div>

    <div class="srffact">
     <b>${E(ba)}</b>
     Bath
    </div>

    <div class="srffact">
     <b>${E(f)}</b>
     Furnished
    </div>

    <div class="srffact">
     <b>${E(a)}</b>
     Area
    </div>

   </div>

   <div class="srfactions">

    <button
      class="srfbtn srfdark"
      data-v="${i}">
      Details
    </button>

    <button
      class="srfbtn srfwa"
      data-w="${i}">
      WhatsApp
    </button>

    <button
      class="srfbtn"
      data-fav="${i}">
      ${isFav(r)?"❤️ Saved":"♡ Save"}
    </button>

    <button
      class="srfbtn"
      data-iq="${i}">
      ✉️ Send Inquiry
    </button>

   </div>

  </div>

 </article>
 `
}


/* RENDER LISTINGS */

function render(a){

 let g=$("listingGrid");

 if(!g)return;

 shown=a;

 if(!a.length){

  g.innerHTML=
  '<div class="srf-empty"><b>No matching properties found.</b><br>Try another location or property type.</div>';

  return
 }

 g.innerHTML=a.map(card).join("");

 g.querySelectorAll("[data-v]").forEach(b=>{
  b.onclick=()=>{
   openPropertyDetails(shown[+b.dataset.v])
  }
 });

 g.querySelectorAll("[data-w]").forEach(b=>{
  b.onclick=()=>{
   window.open(
    wa(shown[+b.dataset.w]),
    "_blank",
    "noopener"
   )
  }
 })

 g.querySelectorAll("[data-fav]").forEach(b=>{b.onclick=()=>toggleFavorite(shown[+b.dataset.fav])});

 g.querySelectorAll("[data-iq]").forEach(b=>{
  b.onclick=()=>openInquiryModal(shown[+b.dataset.iq])
 })
}


/* REFRESH POPUP */

function refresh(){

 if(!active)return;

 let ps=photos(active),
 p=ps[pi]||"";

 let f=[

  ["Bedrooms",V(active.bedrooms,active.bedroom,"—")],

  ["Bathrooms",V(active.bathrooms,active.bathroom,"—")],

  ["Furnished",furnishedText(active)],

  ["Area",areaText(active)],

  ["Kitchen",facilityText(active,["kitchen","kitchen_facility","has_kitchen"],"Kitchen")],

  ["Water Facility",facilityText(active,["water_facility","water","water_supply","has_water"],"Water Facility")],

  ["Parking Facility",facilityText(active,["parking_facility","parking","has_parking"],"Parking Facility")],

  ["Property ID",V(active.property_id,active.id,active.slug,"—")],

  ["Owner",owner(active)],

  ["Posted",postedText(active)]

 ];

 $("srfm").innerHTML=`

 <div class="srfhead">

  <button
   class="srfclose"
   onclick="closePropertyDetails()">
   ×
  </button>

  <small>
   ${E(type(active))}
  </small>

  <h2>
   ${E(title(active))}
  </h2>

  <div class="srfsub">

   <span>
    📍 ${E(loc(active))}
   </span>

   <span class="srfmprice">
    ${E(price(active))}
   </span>

  </div>

 </div>


 <div class="srfgallery">

  <div class="srfphoto srfmain">

   ${
    p
    ?
    `<img
      src="${E(p)}"
      alt="${E(title(active))}">

     <span class="srfwm">
      ${WM}
     </span>`
    :
    "<div style='height:100%;display:grid;place-items:center'>No photo</div>"
   }


   ${
    ps.length>1
    ?
    `
     <button
      class="srfarr srfprev"
      onclick="changePhoto(-1)">
      ‹
     </button>

     <button
      class="srfarr srfnext"
      onclick="changePhoto(1)">
      ›
     </button>

     <span class="srfcount">
      ${pi+1} / ${ps.length}
     </span>
    `
    :
    ""
   }

  </div>


  ${
   ps.length>1
   ?
   `
   <div class="srfthumbs">

    ${ps.map((x,i)=>`

     <button
      class="srfthumb ${i==pi?"on":""}"
      onclick="setPhoto(${i})">

      <img
       src="${E(x)}"
       alt="Property photo">

     </button>

    `).join("")}

   </div>
   `
   :
   ""
  }

 </div>


 <div class="srfdetails">

  <div class="srfspecs">

   ${f.map(x=>`

    <div class="srfspec">

     <span>
      ${E(x[0])}
     </span>

     <b>
      ${E(x[1])}
     </b>

    </div>

   `).join("")}

  </div>


  <div class="srfdesc">

   <h3>
    Description
   </h3>

   <p>
    ${E(cleanDescription(active))}
   </p>

  </div>

 </div>


 <div class="srfmacts">

  <button
   class="srfbtn srfwa"
   onclick="sendPropertyWhatsApp()">

   🟢 WhatsApp Owner

  </button>

  <button
   class="srfbtn"
   id="srfDetailInquiry">

   ✉️ Send Inquiry

  </button>


  <button
   class="srfbtn srfdark"
   onclick="viewPropertyLocation()">

   📍 View Location

  </button>

  <div class="srf-mapbox" style="margin-top:10px;border-radius:14px;overflow:hidden;border:1px solid #e5e7eb">
   <iframe
    title="Property location map"
    src="${mapEmbedUrl(active)}"
    width="100%"
    height="220"
    style="border:0;display:block"
    loading="lazy"
    referrerpolicy="no-referrer-when-downgrade"></iframe>
  </div>


  <button
   class="srfbtn"
   onclick="shareCurrentProperty()">

   ↗ Share Property

  </button>

  <button
   class="srfbtn"
   onclick="copyPropertyLink()">

   🔗 Copy Link

  </button>

 </div>
 `

 const detailInquiry=$("srfDetailInquiry");
 if(detailInquiry){
  detailInquiry.onclick=()=>{
   if(active)openInquiryModal(active);
  };
 }
}


/* GLOBAL FUNCTIONS */

window.openPropertyDetails=r=>{
 active=r;
 pi=0;
 modal();
 refresh();

 $("srfov").classList.add("open");

 document.body.style.overflow="hidden"
};

window.closePropertyDetails=()=>{
 $("srfov")?.classList.remove("open");
 document.body.style.overflow="";
 active=null
};

window.setPhoto=i=>{
 pi=i;
 refresh()
};

window.changePhoto=d=>{
 let p=photos(active);

 if(p.length>1){
  pi=(pi+d+p.length)%p.length;
  refresh()
 }
};

window.sendPropertyWhatsApp=()=>{
 if(active)
  window.open(
   wa(active),
   "_blank",
   "noopener"
  )
};

window.viewPropertyLocation=()=>{
 if(active)
  window.open(
   map(active),
   "_blank",
   "noopener"
  )
};

function mapEmbedUrl(r){
 const q=mapQuery(r);
 return "https://www.google.com/maps?q="+encodeURIComponent(q)+"&output=embed";
}

function propertyShareUrl(r){
 return location.origin+"/properties?property="+encodeURIComponent(rid(r));
}
window.shareCurrentProperty=async()=>{
 if(!active)return;
 const url=propertyShareUrl(active);
 try{
  if(navigator.share){
   await navigator.share({title:title(active),text:title(active)+" - "+loc(active)+" - "+price(active),url});
  }else{
   await navigator.clipboard.writeText(url);
   alert("Property link copied.");
  }
 }catch{}
};
window.copyPropertyLink=async()=>{
 if(!active)return;
 const url=propertyShareUrl(active);
 try{await navigator.clipboard.writeText(url);alert("Property link copied.");}
 catch{prompt("Copy this property link:",url);}
};


/* PROPERTY ALERTS */
const ALERTKEY="srf_property_alerts";
const ALERTSEENKEY="srf_property_alert_seen";
function getAlerts(){try{const x=JSON.parse(localStorage.getItem(ALERTKEY)||"[]");return Array.isArray(x)?x:[]}catch{return[]}}
function saveAlerts(x){localStorage.setItem(ALERTKEY,JSON.stringify(x))}
function alertNum(v){const n=Number(String(v||"").replace(/,/g,"").replace(/[^\d.]/g,""));return Number.isFinite(n)&&n>0?n:null}
function alertMatches(r,a){const q=String(a.location||"").toLowerCase().trim(),rq=String(loc(r)||"").toLowerCase(),rt=String(type(r)||"").toLowerCase(),ap=alertNum(a.minPrice),xp=alertNum(a.maxPrice),rp=numericPrice(r);return(!q||rq.includes(q))&&(!a.type||rt===String(a.type).toLowerCase())&&(!ap||(rp!=null&&rp>=ap))&&(!xp||(rp!=null&&rp<=xp))}
function renderAlerts(){const box=$("alertList");if(!box)return;const a=getAlerts();box.innerHTML=a.length?a.map((x,i)=>'<span class="srf-alert-chip">🔔 '+E(x.location||"Any location")+' · '+E(x.type||"Any type")+' · '+E(x.minPrice||"0")+'–'+E(x.maxPrice||"Any")+' <button type="button" onclick="deletePropertyAlert('+i+')" aria-label="Delete alert">×</button></span>').join(""):""}
async function savePropertyAlert(){
 const name=$("alertName")?.value.trim()||"",phone=$("alertPhone")?.value.trim()||"",email=$("alertEmail")?.value.trim()||"",location=$("alertLocation")?.value.trim()||"",typeV=$("alertType")?.value||"",minPrice=$("alertMinPrice")?.value.trim()||"",maxPrice=$("alertMaxPrice")?.value.trim()||"";
 if(!document.getElementById("alertPrivacyConsent")?.checked){alert("Please read the Privacy Policy and agree before saving your alert.");return}
 if(!name||(!phone&&!email)){alert("Please enter your name and either a phone/WhatsApp number or email.");return}
 if(!location&&!typeV&&!minPrice&&!maxPrice){alert("Choose at least one property alert condition.");return}
 const payload={name,phone:phone||null,email:email||null,location:location||null,property_type:typeV||null,min_price:alertNum(minPrice),max_price:alertNum(maxPrice),active:true};
 try{
  const res=await fetch(U+"/rest/v1/property_alerts",{method:"POST",headers:{apikey:K,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(payload)});
  if(!res.ok){const msg=await res.text();throw new Error(msg||("Supabase "+res.status))}
  const a=getAlerts();a.push({location,type:typeV,minPrice,maxPrice,name,phone,email,createdAt:Date.now()});saveAlerts(a);renderAlerts();checkPropertyAlerts(true);
  ["alertName","alertPhone","alertEmail","alertLocation","alertMinPrice","alertMaxPrice"].forEach(id=>{if($(id))$(id).value=""});$("alertType").value="";
  alert("Alert saved. Sasto Room Finder can now see your request and match it with future listings.");
 }catch(e){console.error("Property alert save error:",e);const detail=String(e?.message||e||"Unknown error");alert("Could not save the alert.\n\nDatabase error:\n"+detail.slice(0,700))}
}
function deletePropertyAlert(i){const a=getAlerts();a.splice(i,1);saveAlerts(a);renderAlerts()}
window.savePropertyAlert=savePropertyAlert;window.deletePropertyAlert=deletePropertyAlert;
function checkPropertyAlerts(manual){if(!rows.length)return;const alerts=getAlerts();if(!alerts.length)return;let seen=[];try{seen=JSON.parse(localStorage.getItem(ALERTSEENKEY)||"[]")}catch{}const matches=[];alerts.forEach((a,ai)=>rows.forEach(r=>{const id=rid(r);if(alertMatches(r,a)&&!seen.includes(String(ai)+":"+id))matches.push({a,ai,r})}));if(!matches.length)return;const unique=matches.filter((m,i)=>matches.findIndex(x=>String(rid(x.r))===String(rid(m.r)))===i).slice(0,5);const box=$("alertMatch");if(box){box.textContent="🔔 New matching property: "+unique.map(x=>title(x.r)).join(", ");box.classList.add("show");box.onclick=()=>window.openPropertyDetails(unique[0].r);box.style.cursor="pointer"}matches.forEach(m=>seen.push(String(m.ai)+":"+rid(m.r)));localStorage.setItem(ALERTSEENKEY,JSON.stringify(seen.slice(-500)));if(!manual&&"Notification" in window&&Notification.permission==="granted"){try{new Notification("Sasto Room Finder",{body:unique.map(x=>title(x.r)).join(", ")})}catch{}}}
/* HOME SEARCH */
window.searchFromHome=()=>{
 const locationValue=String(document.getElementById("homeLocation")?.value||"").trim();
 const budgetValue=String(document.getElementById("homeBudget")?.value||"").trim();
 const params=new URLSearchParams();
 if(locationValue) params.set("search",locationValue);
 const budget=budgetValue.replace(/,/g,"").replace(/[^\\d.]/g,"");
 if(budget) params.set("maxPrice",budget);
 window.location.href="properties.html"+(params.toString()?"?"+params.toString():"");
};

/* SEARCH */

function toggleFavorite(r){
 const id=rid(r), ids=favIds();
 if(ids.includes(id)) saveFavIds(ids.filter(x=>x!==id));
 else saveFavIds([...ids,id]);
 filterProperties();
}
window.toggleFavorite=toggleFavorite;

function showFavorites(){
 const ids=favIds();
 if(!ids.length){alert("You have no saved properties yet.");return;}
 render(rows.filter(r=>ids.includes(rid(r))));
}
window.showFavorites=showFavorites;

window.filterProperties=()=>{
 let q=String($("filterSearch")?.value||"").toLowerCase().trim();
 let t=String($("filterType")?.value||"").toLowerCase().trim();
 let minRaw=String($("filterMinPrice")?.value||"").trim();
 let maxRaw=String($("filterMaxPrice")?.value||"").trim();
 let min=Number(minRaw.replace(/,/g,"").replace(/[^\d.]/g,""));
 let max=Number(maxRaw.replace(/,/g,"").replace(/[^\d.]/g,""));
 render(rows.filter(r=>{
   const n=numericPrice(r);
   return (!q||`${title(r)} ${type(r)} ${loc(r)} ${desc(r)}`.toLowerCase().includes(q))
    && (!t||type(r).toLowerCase()===t)
    && (!minRaw || (n!=null&&n>=min))
    && (!maxRaw || (n!=null&&n<=max));
 }));
};



/* PROPERTY INQUIRY */
function inquiryCss(){
 if($("srfInquiryStyle"))return;
 const st=document.createElement("style");st.id="srfInquiryStyle";
 st.textContent=`.srf-inq-overlay{position:fixed;inset:0;background:rgba(2,20,45,.58);z-index:1000001;display:none;align-items:center;justify-content:center;padding:16px}.srf-inq-overlay.open{display:flex}.srf-inq-box{width:min(520px,100%);max-height:90vh;overflow:auto;background:#fff;border-radius:18px;padding:20px;box-shadow:0 18px 60px rgba(0,0,0,.22)}.srf-inq-box h2{margin:0 0 5px;color:#071a33}.srf-inq-box p{color:#637187;font-size:13px}.srf-inq-form{display:grid;gap:11px}.srf-inq-form label{display:grid;gap:5px;color:#243750;font-size:12px;font-weight:800}.srf-inq-form input,.srf-inq-form textarea{width:100%;box-sizing:border-box;border:1px solid #ccd8e6;border-radius:10px;padding:11px;font:inherit}.srf-inq-actions{display:flex;gap:8px;justify-content:flex-end}.srf-inq-actions button{border:0;border-radius:9px;padding:11px 14px;font-weight:800;cursor:pointer}.srf-inq-cancel{background:#edf2f7;color:#243750}.srf-inq-send{background:#0879e8;color:#fff}.srf-inq-msg{min-height:18px;font-size:12px;font-weight:800}@media(max-width:600px){.srf-inq-box{padding:16px;border-radius:16px}}`;
 document.head.appendChild(st);
}
function inquiryModal(){
 inquiryCss();
 if($("srfInquiryOverlay"))return;
 const d=document.createElement("div");d.id="srfInquiryOverlay";d.className="srf-inq-overlay";
 d.innerHTML=`<div class="srf-inq-box"><h2>Send Property Inquiry</h2><p id="srfInquiryProperty"></p><form id="srfInquiryForm" class="srf-inq-form"><label>Your Name<input id="inqName" required placeholder="Your name"></label><label>Phone / WhatsApp<input id="inqPhone" required inputmode="tel" placeholder="98XXXXXXXX"></label><label>Message<textarea id="inqMessage" rows="4" placeholder="I am interested in this property. Please contact me."></textarea></label><div id="inqMsg" class="srf-inq-msg"></div><div class="srf-inq-actions"><button type="button" class="srf-inq-cancel" id="inqCancel">Cancel</button><button class="srf-inq-send" type="submit">Send Inquiry</button></div></form></div>`;
 document.body.appendChild(d);
 $("inqCancel").onclick=()=>{
 d.classList.remove("open");
 if(window.__srfInquiryReturnToDetails&&active&&$("srfov")){
  $("srfov").classList.add("open");
  window.__srfInquiryReturnToDetails=false;
  document.body.style.overflow="hidden";
 }else document.body.style.overflow="";
};
 $("srfInquiryForm").onsubmit=sendInquiry;
}
function openInquiryModal(r){
 active=r;
 const wasPropertyOpen=$("srfov")?.classList.contains("open");
 if(wasPropertyOpen){
  $("srfov").classList.remove("open");
  window.__srfInquiryReturnToDetails=true;
 }
 inquiryModal();
 $("srfInquiryProperty").textContent=title(r)+" • "+loc(r);
 $("inqMsg").textContent="";$("inqName").value="";$("inqPhone").value="";$("inqMessage").value="I am interested in this property. Please contact me.";
 $("srfInquiryOverlay").classList.add("open");
 document.body.style.overflow="hidden";
}
async function sendInquiry(e){
 e.preventDefault();if(!active)return;
 const msg=$("inqMsg");msg.style.color="#52708f";msg.textContent="Sending...";
 const payload={owner_id:active.owner_id||null,property_title:title(active),name:$("inqName").value.trim(),phone:$("inqPhone").value.trim(),message:$("inqMessage").value.trim(),status:"new"};
 if(!payload.name||!payload.phone){msg.style.color="#b42318";msg.textContent="Please enter your name and phone.";return}
 try{
  const res=await fetch(`${U}/rest/v1/inquiries`,{method:"POST",headers:{apikey:K,Authorization:`Bearer ${K}`,"Content-Type":"application/json",Prefer:"return=minimal"},body:JSON.stringify(payload)});
  if(!res.ok){const t=await res.text();throw new Error(t||"Inquiry could not be sent.")}
  msg.style.color="#16834f";msg.textContent="Inquiry sent successfully.";
  setTimeout(()=>{
  $("srfInquiryOverlay")?.classList.remove("open");
  if(window.__srfInquiryReturnToDetails&&active&&$("srfov")){
   $("srfov").classList.add("open");
   window.__srfInquiryReturnToDetails=false;
   document.body.style.overflow="hidden";
  }else document.body.style.overflow="";
 },900);
 }catch(err){msg.style.color="#b42318";msg.textContent="Inquiry could not be sent. Please try WhatsApp."}
}

/* PUBLIC SPONSORS / ADVERTISEMENTS */
function sponsorIsActive(s){
  const status=String(s.status||"").trim().toLowerCase();
  if(status!=="active")return false;
  const today=new Date(); today.setHours(0,0,0,0);
  if(s.start_date){const d=new Date(s.start_date+"T00:00:00"); if(today<d)return false;}
  if(s.end_date){const d=new Date(s.end_date+"T00:00:00"); if(today>d)return false;}
  return true;
}
async function loadSponsors(){
  const old=document.getElementById("srf-public-sponsors");
  if(old)old.remove();
  try{
    const res=await fetch(`${U}/rest/v1/sponsors?select=id,sponsor_name,title,description,image_url,link_url,phone,position,status,start_date,end_date&status=eq.active&order=created_at.desc`,{
      headers:{apikey:K,Accept:"application/json"},cache:"no-store"
    });
    if(!res.ok)throw new Error("Sponsors "+res.status);
    const data=await res.json();
    const sponsors=(Array.isArray(data)?data:[]).filter(sponsorIsActive);
    if(!sponsors.length)return;
    const grid=$( "listingGrid" );
    const hero=document.querySelector(".hero");
    const main=document.querySelector("main");
    const target=grid?.parentNode||hero||main;
    if(!target)return;
    const wrap=document.createElement("section");
    wrap.id="srf-public-sponsors";
    wrap.className="srf-public-sponsors";
    wrap.innerHTML='<div class="srf-sponsor-heading"><span>Sponsored</span><h2>Featured</h2></div>'+
      '<div class="srf-sponsor-grid">'+sponsors.map(s=>{
        const title=E(s.title||s.sponsor_name||"Sponsored");
        const image=s.image_url||"";
        const optimizedImage=optimizedSponsorImage(image);
        const link=s.link_url||"";
        const phone=String(s.phone||"").replace(/\D/g,"");
        return `<article class="srf-sponsor-card">
          ${image?`<img src="${E(optimizedImage)}" data-original="${E(image)}" alt="${title}" width="105" height="125" loading="lazy" decoding="async" onerror="if(this.dataset.original&&this.src!==this.dataset.original){this.onerror=null;this.src=this.dataset.original}">`:""}
          <div class="srf-sponsor-body">
            <span class="srf-sponsor-badge">Sponsored</span>
            <h3>${title}</h3>
            ${s.sponsor_name?`<p class="srf-sponsor-name">${E(s.sponsor_name)}</p>`:""}
            ${s.description?`<p>${E(s.description)}</p>`:""}
            <div class="srf-sponsor-actions">
              ${link?`<a href="${E(link)}" target="_blank" rel="noopener noreferrer">View Ad</a>`:""}
              ${phone?`<a class="wa" href="https://wa.me/${phone}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`:""}
            </div>
          </div>
        </article>`;
      }).join("")+'</div>';
    if(grid&&grid.parentNode) grid.insertAdjacentElement("afterend",wrap);
    else if(hero&&hero.parentNode) hero.parentNode.insertBefore(wrap,hero.nextSibling);
    else if(main) main.insertBefore(wrap,main.firstChild);
  }catch(e){
    console.warn("Sponsors unavailable:",e);
  }
}


/* LOAD FROM SUPABASE */

async function load(){

 let g=$("listingGrid");

 if(!g)return;

 g.innerHTML=
 '<div class="srf-empty">Loading properties...</div>';

 try{

  let res=await fetch(

   `${U}/rest/v1/room?select=*&status=eq.available&approval_status=eq.approved&order=created_at.desc`,

   {
    headers:{
     apikey:K,
     Accept:"application/json"
    },
    cache:"no-store"
   }

  );

  if(!res.ok)
   throw Error("Supabase "+res.status);

  let d=await res.json();

  rows=
   Array.isArray(d)
   ?
   d.filter(ok).sort((a,b)=>Number(b.is_featured===true)-Number(a.is_featured===true))
   :
   [];

  window.SastoRoomFinderListings=rows;

  filterProperties();
  renderAlerts();
  checkPropertyAlerts(false);
  openSharedPropertyFromUrl();

 }catch(e){

  console.error(e);

  g.innerHTML=
   '<div class="srf-empty"><b>Properties could not be loaded.</b><br>Please refresh the page.</div>'

 }
}


/* INITIALIZE */

function openSharedPropertyFromUrl(){
 const id=new URLSearchParams(location.search).get("property");
 if(!id)return;
 const found=rows.find(r=>String(rid(r))===String(id));
 if(found)setTimeout(()=>window.openPropertyDetails(found),100);
}

function applyUrlFilters(){
 const p=new URLSearchParams(location.search);
 const search=p.get("search")||"";
 const typeParam=(p.get("type")||"").trim();
 const min=p.get("minPrice")||"";
 const max=p.get("maxPrice")||"";
 const searchBox=$("filterSearch");
 const typeBox=$("filterType");
 const minBox=$("filterMinPrice");
 const maxBox=$("filterMaxPrice");
 if(searchBox && search) searchBox.value=search;
 if(minBox && min) minBox.value=min;
 if(maxBox && max) maxBox.value=max;
 if(typeBox && typeParam){
   const wanted=typeParam.toLowerCase();
   const opt=[...typeBox.options].find(o=>o.value.toLowerCase()===wanted || o.text.toLowerCase()===wanted);
   if(opt) typeBox.value=opt.value;
   else if(searchBox && !searchBox.value) searchBox.value=typeParam;
 }
}

function init(){

 css();
 inquiryModal();
 modal();

 $("filterSearch")
  ?.addEventListener(
   "input",
   filterProperties
  );

 $("filterType")
  ?.addEventListener(
   "change",
   filterProperties
  );

 $("filterMinPrice")?.addEventListener("input",filterProperties);
 $("filterMaxPrice")?.addEventListener("input",filterProperties);

 const menuButton=document.querySelector(".menu");
 const nav=document.querySelector("nav");

 if(menuButton&&nav){
  menuButton.setAttribute("aria-expanded","false");
  menuButton.addEventListener("click",()=>{
   const open=!nav.classList.contains("srf-menu-open");
   nav.classList.toggle("srf-menu-open",open);
   menuButton.setAttribute("aria-expanded",String(open));
   document.body.classList.toggle("srf-nav-open",open);
  });
  nav.addEventListener("click",e=>{
   if(e.target.closest("a")){
    nav.classList.remove("srf-menu-open");
    menuButton.setAttribute("aria-expanded","false");
    document.body.classList.remove("srf-nav-open");
   }
  });
  document.addEventListener("click",e=>{
   if(nav.classList.contains("srf-menu-open")&&!nav.contains(e.target)&&e.target!==menuButton){
    nav.classList.remove("srf-menu-open");
    menuButton.setAttribute("aria-expanded","false");
    document.body.classList.remove("srf-nav-open");
   }
  });
  document.addEventListener("keydown",e=>{
   if(e.key==="Escape"){
    nav.classList.remove("srf-menu-open");
    menuButton.setAttribute("aria-expanded","false");
    document.body.classList.remove("srf-nav-open");
   }
  });
 }

 applyUrlFilters();
 load();
 loadSponsors();
}

document.readyState=="loading"
?
document.addEventListener(
 "DOMContentLoaded",
 init,
 {once:true}
)
:
init();

})();
