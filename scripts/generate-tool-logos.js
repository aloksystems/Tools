// Draw the directory artwork at its native card size. Run from the repo root.
const fs = require("node:fs");
const ink="#183454", paper="#fffdf6", red="#ff5457", blue="#4197ff", gold="#ffbe32", mint="#34d6a2", lilac="#ad92ff", sky="#b9ebff", pink="#ff93ba";
const shape=(d,c="none",w=2.3,s=ink)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const line=(d,c=ink,w=2.5)=>shape(d,"none",w,c);
const dot=(x,y,r,c,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+w+'"/>';
const box=(x,y,w,h,r,c,b=2.3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+ink+'" stroke-width="'+b+'"/>';
const tilt=(angle,body)=>'<g transform="rotate('+angle+' 24 24)">'+body+'</g>';
const label=(x,y,size,t,c=ink)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="'+size+'" fill="'+c+'">'+t+'</text>';
const page=(c=paper)=>shape("M9 4h21l9 9v31H9Z",c)+shape("M30 4v10h9",sky);
const notes=line("M15 20h16M15 26h11M15 32h14");
const pencil=shape("M19 41l2-9L38 9q2-3 5 0t1 5L27 38Z",gold)+shape("M19 41l2-9 6 6Z",paper)+line("M36 12l6 5");
const photo=box(5,8,37,31,4,sky)+dot(31,17,4,gold,0)+shape("M6 32l11-13 10 12 6-6 8 8v5H6Z",mint,1.8);
const clock=dot(33,32,12,gold)+line("M33 25v8l5 2");
const arrow=shape("M18 27h14v-6l13 11-13 11v-6H18Z",gold);
const tick=line("M22 32l6 6 14-17",ink,7)+line("M22 32l6 6 14-17",mint,3.5);
const chat=shape("M4 14Q4 6 12 6h20q9 0 9 9v9q0 9-9 9H21L10 42v-9q-6-1-6-8Z",mint);
const shield=shape("M24 3L42 10v12Q41 36 24 45 7 36 6 22V10Z",mint);
const play=shape("M19 15l15 9-15 9Z",paper,1.8);
const art={
  utilities:tilt(-7,box(8,4,32,40,5,blue)+box(13,9,22,9,2,paper)+box(27,23,8,16,2,gold)+[15,22].map(x=>[26,35].map(y=>dot(x,y,2.6,paper,1.5)).join("")).join("")),
  developer:box(3,7,42,34,5,ink)+line("M5 16h38","#6680a0",1.6)+dot(10,12,2,red,0)+dot(16,12,2,gold,0)+dot(22,12,2,mint,0)+line("M11 22l7 6-7 6",mint,3)+line("M23 34h11",paper,3),
  "design-tools":shape("M22 5C1 6-5 35 18 42c20 6 9-9 15-12 18 1 13-26-11-25Z",gold)+dot(14,19,4,red)+dot(24,13,4,blue)+dot(35,18,4,mint)+dot(16,32,4,paper),
  "business-tools":box(16,6,16,13,3,gold)+box(4,13,40,29,4,"#dc8041")+shape("M4 16v8l20 6 20-6v-8q0-3-4-3H8q-4 0-4 3Z",gold)+box(20,24,8,10,2,paper),
  "media-tools":tilt(-8,box(5,13,38,29,3,lilac)+box(5,6,38,10,2,ink)+line("M10 14l5-6m6 6 5-6m6 6 5-6",paper,3)+shape("M20 22l11 6-11 7Z",paper)),
  "privacy-tools":shield+dot(24,21,5,ink)+line("M24 21v10",ink,5),
  "text-tools":tilt(-9,page("#ffedb5")+label(23,32,21,"Aa"))+line("M18 38h18",red,3),
  "data-tools":box(5,6,32,34,4,paper)+line("M6 15h30M6 23h30M6 31h30M15 7v32","#7999af",1.5)+box(19,28,7,15,1,mint)+box(28,21,7,22,1,blue)+box(37,14,7,29,1,gold),
  "social-tools":chat+shape("M33 43C8 29 27 16 33 26 42 16 52 30 33 43Z",red),
  "image-studio":tilt(9,box(6,7,36,33,3,gold))+tilt(-7,photo),
  "pdf-tool":tilt(6,page()+box(4,20,38,18,3,"#de3340")+label(23,34,14,"PDF",paper)),
  "image-editor":photo+pencil,
  "image-pixel-resizer":box(10,10,28,28,2,sky)+line("M6 18V6h12m12 36h12V30M6 6l13 13m23 23L29 29",ink,3)+box(19,19,10,10,2,gold),
  "image-compressor":box(7,15,34,18,2,mint)+shape("M18 3h12v4h5l-11 9L13 7h5Z",blue)+shape("M18 45h12v-4h5l-11-9-11 9h5Z",gold),
  "image-converter":tilt(-8,photo)+arrow,
  "image-to-text-ocr":line("M5 16V6h11M32 6h11v10M5 32v10h11m16 0h11V32",blue,4)+label(24,32,24,"A")+line("M4 24h40",red,3),
  "background-remover":box(5,5,35,35,4,paper)+shape("M6 6h11v11H6Zm11 11h11v11H17Zm11 11h11v11H28ZM6 28h11v11H6ZM28 6h11v11H28Z","#bed1e7",0)+tilt(-6,shape("M14 34l17-19 13 12-14 16h-7Z",pink)+line("M21 27l13 12")),
  "id-photo-studio":box(4,7,40,34,4,sky)+dot(17,20,6,gold)+shape("M8 34q9-16 18 0Z",blue)+line("M29 17h9m-9 6h9m-9 6h6"),
  "age-calculator":box(6,20,36,20,4,"#ffd490")+shape("M6 29q5 8 10 0 6 9 11 0 8 9 15 0v-5q0-5-6-5H12q-6 0-6 5Z",pink)+line("M24 18v-7",blue,5)+shape("M24 12q-7-2 0-10 7 8 0 10Z",gold,1.5)+line("M3 42h42"),
  "ai-chatbot":line("M24 14V7")+dot(24,6,3,red)+box(3,20,42,12,3,lilac)+box(7,12,34,29,8,sky)+box(12,18,24,13,6,ink)+line("M19 23v3m10-3v3",mint,3)+line("M20 35h8"),
  "android-apps":line("M13 15L8 6m27 9 5-9")+shape("M3 32a21 21 0 0 1 42 0Z","#77d944")+dot(15,23,2,ink)+dot(33,23,2,ink)+box(7,36,34,6,3,mint),
  "assignment-writer":tilt(-7,page()+notes)+pencil,
  "form-builder":box(7,7,34,37,4,paper)+box(15,4,18,8,3,lilac)+line("M14 21h4m6 0h10M14 29h4m6 0h10M14 37h4m6 0h10"),
  formforge:page("#d7cbff")+notes+tick,
  todo:tilt(-6,box(7,6,32,36,4,paper)+line("M14 16h17m-17 7h11"))+tick,
  "habit-tracker":box(5,8,38,34,4,paper)+box(5,8,38,11,3,red)+line("M14 5v7m20-7v7M11 26h5m4 0h5m-14 7h5")+tick,
  "global-chat":chat+shape("M18 26q0-5 5-5h16q6 0 6 6v7q0 5-6 5v6l-9-6h-7q-5 0-5-6Z",sky)+line("M25 30h12"),
  tempmail:box(3,9,38,29,4,sky)+shape("M4 12l18 14 18-14",paper)+clock,
  "work-hours":box(5,6,31,33,4,paper)+line("M12 14h16M12 21h10m-10 7h5")+clock,
  "single-counter":dot(24,24,20,lilac)+line("M14 24h20M24 14v20",ink,4),
  "number-counting":tilt(-5,box(3,10,42,28,4,ink)+label(24,31,20,"123",gold)),
  myfinance:box(4,11,38,31,5,"#dc8041")+tilt(-9,box(10,5,30,18,2,mint)+dot(25,14,5,gold))+box(4,17,38,25,4,gold)+box(28,23,17,12,3,ink)+dot(34,29,2,paper,0),
  "qr-code-generator":box(3,3,42,42,4,paper)+[[8,8],[27,8],[8,27]].map(([x,y])=>box(x,y,13,13,1,paper,3)+box(x+4,y+4,5,5,0,ink,0)).join("")+line("M27 28h6v6h6m-12 5h4m9-13v2",ink,4),
  "unit-converter":tilt(-35,box(4,14,40,20,2,gold)+line("M11 15v8m7-8v5m7-5v8m7-8v5m7-5v8")),
  "universal-converter":shape("M5 12h24V5l14 13-14 10v-6H5Z",blue)+shape("M43 36H19v7L5 31l14-9v5h24Z",mint),
  "youtube-thumbnail-downloader":box(3,6,42,30,8,red)+play+shape("M29 27h10v7h6L34 45 23 34h6Z",gold),
  "sb-studio":box(4,7,40,33,8,red)+play,
  snapshare:tilt(-8,photo)+shape("M18 40q2-16 14-16v-8l14 12-14 13v-8q-9 0-14 7Z",lilac),
  printgrid:box(11,4,26,18,2,paper)+box(4,14,40,22,4,blue)+box(11,26,26,18,1,paper)+dot(36,20,2,gold,0)+line("M17 32h14M17 38h10"),
  "dairy-management":box(15,5,18,9,2,blue)+shape("M16 14h16l6 9v17q0 4-5 4H15q-5 0-5-4V23Z",paper)+shape("M24 20q-13 17 0 18 13-1 0-18Z",blue)
};
for (const [slug,body] of Object.entries(art)) {
  fs.writeFileSync("assets/tools/"+slug+".svg",'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg>\n');
}
