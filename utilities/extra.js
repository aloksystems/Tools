// Additional utilities share the original form renderer. Each entry includes a worked example.
"use strict";
(function () {
  const pi = Math.PI;
  const length = label => positive(label, 5);
  const addTool = (id, name, description, fields, calculate) =>
    add(id, name, description, fields, calculate);
  section = "Unit conversions";
  function convert(id, name, units) {
    const keys = Object.keys(units);
    addTool(id+"-converter",name+" Converter","Convert "+name.toLowerCase()+" between "+keys.join(", ")+".",
      [number("Value",1),choice("From",...keys),choice("To",...keys.slice(1),keys[0])],
      (v,from,to)=>({[to]:v*units[from]/units[to]}));
  }
  convert("angle","Angle",{degrees:1,radians:180/pi,turns:360,gradians:.9});
  convert("pressure","Pressure",{Pa:1,kPa:1000,bar:100000,atm:101325,psi:6894.757293168});
  convert("energy","Energy",{J:1,kJ:1000,Wh:3600,kWh:3600000,kcal:4184});
  convert("power","Power",{W:1,kW:1000,MW:1e6,"mechanical hp":745.69987158});
  convert("force","Force",{N:1,kN:1000,lbf:4.44822161526,kgf:9.80665});
  convert("frequency","Frequency",{Hz:1,kHz:1000,MHz:1e6,GHz:1e9,rpm:1/60});
  convert("torque","Torque",{"N·m":1,"N·cm":.01,"lbf·ft":1.35581794833,"lbf·in":.112984829028});
  convert("density","Density",{"kg/m³":1,"g/cm³":1000,"kg/L":1000,"lb/ft³":16.018463374});
  convert("acceleration","Acceleration",{"m/s²":1,"ft/s²":.3048,"cm/s²":.01,"standard g":9.80665});
  convert("flow-rate","Volume Flow Rate",{"L/min":1,"L/s":60,"m³/h":1000/60,"US gal/min":3.785411784});
  convert("angular-speed","Angular Speed",{"rad/s":1,"deg/s":pi/180,rpm:pi/30});
  convert("data-rate","Data Transfer Rate",{"Mbps":1,"kbps":.001,"Gbps":1000,"MB/s":8,"MiB/s":8.388608});
  convert("electric-charge","Electric Charge",{coulombs:1,Ah:3600,mAh:3.6});
  convert("electric-current","Electric Current",{A:1,mA:.001,"µA":1e-6,kA:1000});
  convert("voltage","Voltage",{V:1,mV:.001,kV:1000,"µV":1e-6});
  convert("resistance","Resistance",{"Ω":1,"kΩ":1000,"MΩ":1e6,"mΩ":.001});
  convert("capacitance","Capacitance",{"µF":1,nF:.001,pF:1e-6,F:1e6});
  convert("illuminance","Illuminance",{lux:1,"foot-candles":1/.09290304,phot:10000});
  convert("dynamic-viscosity","Dynamic Viscosity",{"Pa·s":1,poise:.1,centipoise:.001});
  convert("print-size","Print Length",{points:1,picas:12,inches:72,mm:72/25.4,"CSS px":.75});

  section = "Geometry";
  const r=length("Radius"), h=length("Height"), a=length("Side A"), b=length("Side B");
  const angle=number("Angle (degrees)",90,0,360);
  function geometry(id,title,desc,fields,fn){
    addTool(id+"-calculator",title+" Calculator",desc+" Use the same length unit throughout.",fields,fn);
  }
  geometry("circle","Circle","Find diameter, area and circumference from radius.",[r],x=>({Diameter:2*x,Area:pi*x*x,Circumference:2*pi*x}));
  geometry("rectangle","Rectangle","Get area, perimeter and diagonal.",[a,b],(x,y)=>({Area:x*y,Perimeter:2*(x+y),Diagonal:Math.hypot(x,y)}));
  geometry("right-triangle","Right Triangle","Find hypotenuse and acute angles from the legs.",[a,b],(x,y)=>({Hypotenuse:Math.hypot(x,y),"Angle A (°)":Math.atan2(x,y)*180/pi,"Angle B (°)":Math.atan2(y,x)*180/pi,Area:x*y/2}));
  geometry("triangle","Triangle Area","Use Heron's formula with three sides.",[a,b,length("Side C")],(x,y,z)=>{
    const s=(x+y+z)/2;
    check(s>Math.max(x,y,z),"These sides cannot form a triangle.");
    return {Area:Math.sqrt(s*(s-x)*(s-y)*(s-z)),Perimeter:s*2};
  });
  geometry("trapezoid","Trapezoid","Calculate area and midline from parallel bases and perpendicular height.",[length("Base A"),length("Base B"),h],(x,y,z)=>({Area:(x+y)*z/2,Midline:(x+y)/2}));
  geometry("ellipse","Ellipse","Find area and eccentricity from the two semi-axes.",[length("Semi-axis A"),length("Semi-axis B")],(x,y)=>({Area:pi*x*y,Eccentricity:Math.sqrt(1-(Math.min(x,y)/Math.max(x,y))**2)}));
  geometry("rhombus","Rhombus","Get area and side length from diagonals.",[length("Diagonal A"),length("Diagonal B")],(x,y)=>({Area:x*y/2,Side:Math.hypot(x,y)/2}));
  geometry("regular-polygon","Regular Polygon","Find area, perimeter and apothem.",[integer("Number of sides",6,3,10000),a],(n,x)=>({Area:n*x*x/(4*Math.tan(pi/n)),Perimeter:n*x,Apothem:x/(2*Math.tan(pi/n))}));
  geometry("sector","Circular Sector","Calculate arc length and sector area.",[r,angle],(x,t)=>({"Arc length":x*t*pi/180,Area:pi*x*x*t/360}));
  geometry("annulus","Ring Area","Subtract the inner circle from the outer circle.",[length("Outer radius"),positive("Inner radius",3)],(x,y)=>{check(x>y,"Outer radius must be larger.");return {Area:pi*(x*x-y*y),Thickness:x-y}});
  geometry("sphere","Sphere","Get volume and surface area from radius.",[r],x=>({Volume:4*pi*x**3/3,Surface:4*pi*x*x}));
  geometry("cylinder","Cylinder","Find volume and total closed surface area.",[r,h],(x,y)=>({Volume:pi*x*x*y,Surface:2*pi*x*(x+y)}));
  geometry("cone","Cone","Calculate volume and slant height of a right cone.",[r,h],(x,y)=>({Volume:pi*x*x*y/3,"Slant height":Math.hypot(x,y)}));
  geometry("cuboid","Rectangular Prism","Calculate volume, surface area and space diagonal.",[a,b,h],(x,y,z)=>({Volume:x*y*z,Surface:2*(x*y+y*z+x*z),Diagonal:Math.hypot(x,y,z)}));
  geometry("pyramid","Square Pyramid","Get volume and slant height of a right square pyramid.",[a,h],(x,y)=>({Volume:x*x*y/3,"Slant height":Math.hypot(x/2,y)}));
  geometry("frustum","Cone Frustum","Measure a truncated cone from its end radii and height.",[r,length("Other radius"),h],(x,y,z)=>({Volume:pi*z*(x*x+x*y+y*y)/3,"Slant height":Math.hypot(x-y,z)}));
  geometry("torus","Torus","Calculate ring torus volume and surface area.",[length("Major radius"),positive("Tube radius",1)],(x,y)=>{check(x>y,"Tube radius must be smaller.");return {Volume:2*pi*pi*x*y*y,Surface:4*pi*pi*x*y}});
  geometry("capsule","Capsule Volume","Find the volume of a cylinder with hemispherical ends.",[r,length("Straight section")],(x,y)=>({Volume:pi*x*x*(y+4*x/3),Length:y+2*x}));
  geometry("chord","Chord Length","Find the straight distance between two points on a circle.",[r,angle],(x,t)=>({Chord:2*x*Math.sin(pi*t/360)}));
  geometry("distance","Coordinate Distance","Calculate distance and midpoint between two points.",[number("X1",0),number("Y1",0),number("X2",3),number("Y2",4)],(x,y,u,v)=>({Distance:Math.hypot(x-u,y-v),"Midpoint X":(x+u)/2,"Midpoint Y":(y+v)/2}));

  section = "Everyday helpers";
  const ones="zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" ");
  const tens="zero ten twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
  function words(n,india=false){
    if(n<20)return ones[n];
    if(n<100)return tens[Math.floor(n/10)]+(n%10?"-"+ones[n%10]:"");
    const scales=india?[[1e7,"crore"],[1e5,"lakh"]]:[[1e9,"billion"],[1e6,"million"]];
    const [unit,name]=[...scales,[1000,"thousand"],[100,"hundred"]].find(([v])=>n>=v);
    return words(Math.floor(n/unit),india)+" "+name+(n%unit?" "+words(n%unit,india):"");
  }
  addTool("number-to-words","Number to Words","Spell out whole numbers using international or Indian grouping.",[integer("Whole number",123456,0,9999999999),choice("Grouping","International","Indian")],(n,g)=>({Words:words(n,g==="Indian")}));
  addTool("amount-in-words","Cheque Amount in Words","Write a rupee amount in Indian English with paise.",[number("Rupees",1500.75,0,999999999.99,.01)],n=>{
    const p=Math.round(n*100),r=Math.floor(p/100);
    return {Amount:words(r,true)+(r===1?" rupee":" rupees")+(p%100?" and "+words(p%100)+(p%100===1?" paisa":" paise"):"")+" only"};
  });
  addTool("relative-time","Relative Time","Describe a calendar date relative to today in days.",[date("Target date",7)],s=>{
    const t=new Date(),delta=(Date.parse(s)-Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()))/day;
    return {Relative:new Intl.RelativeTimeFormat("en",{numeric:"auto"}).format(delta,"day")};
  });
  addTool("phone-number-validator","International Phone Format Checker","Check international syntax with a plus and 7–15 digits. Does not verify ownership or service.",[list("Phone number","+44 20 7946 0958")],s=>{
    const n=s.replace(/[ ()-]/g,"");
    return {Format:/^\+[1-9]\d{6,14}$/.test(n)?n:"Check country code and digits"};
  });
  addTool("prime-number-checker","Prime Number Checker","Check whole numbers up to one billion for primality.",[integer("Whole number",97,0)],n=>{
    if(n<2)return {Prime:"No"};
    for(let i=2;i*i<=n;i++)if(n%i===0)return {Prime:"No"};
    return {Prime:"Yes"};
  });
  addTool("random-name-generator","Random Name Generator","Combine names from two custom lists for sample characters.",[list("First names","Mira, Ravi, Sam, Asha"),list("Last names","Das, Roy, Shah, Bose")],(...values)=>({Name:values.map(s=>{
    const options=s.split(/[,\n]/).map(x=>x.trim()).filter(Boolean);
    check(options.length,"Enter names in both lists.");return options[random(0,options.length-1)];
  }).join(" ")}));
  const count=integer("People",4), nights=integer("Nights",3);
  const size=positive("Length (m)",6), width=positive("Width (m)",4);
  addTool("trip-budget","Trip Budget Planner","Split a shared trip budget including lodging, food and transport.",[count,nights,amount("Group lodging per night",3000),amount("Daily meals per person",500),amount("Group transport",4000)],(n,d,l,f,t)=>{
    const total=d*l+(d+1)*n*f+t;return {Total:total,"Per traveler":total/n};
  });
  addTool("recipe-scaler","Recipe Scaler","Adjust an ingredient quantity for a different serving count.",[positive("Quantity",250),integer("Original servings",4),integer("New servings",6)],(v,n,m)=>({Quantity:v*m/n,Multiplier:m/n}));
  addTool("paint-estimator","Paint Estimator","Estimate liters from net wall area, coverage and coats.",[positive("Paintable area (m²)",65),positive("Coverage (m²/L)",10),integer("Coats",2)],(s,c,n)=>({Liters:s*n/c}));
  addTool("tile-estimator","Tile Estimator","Estimate tile count for a rectangular floor including a waste allowance.",[size,width,positive("Tile length (cm)",60),positive("Tile width (cm)",60),amount("Waste (%)",10)],(x,y,l,w,p)=>({"Tiles to buy":Math.ceil(x*y*10000/(l*w)*(1+p/100)),"Floor area (m²)":x*y}));
  addTool("flooring-cost","Flooring Cost Calculator","Estimate material packs and installation from room dimensions.",[size,width,positive("Coverage per pack (m²)",2),amount("Price per pack",500),amount("Labor per m²",80)],(x,y,c,p,l)=>({Packs:Math.ceil(x*y/c),Cost:Math.ceil(x*y/c)*p+x*y*l}));
  addTool("storage-duration","Video Storage Calculator","Estimate recording space from total bitrate and runtime, excluding overhead.",[positive("Total bitrate (Mbps)",8),positive("Runtime (minutes)",60)],(v,t)=>({"Storage (GB)":v*t*60/8000}));
  addTool("download-time","Download Time Calculator","Estimate transfer time at a constant connection speed.",[positive("File size (GB)",2),positive("Connection (Mbps)",50)],(s,v)=>({Seconds:s*8000/v,Minutes:s*8000/v/60}));
  addTool("screen-size","Screen Dimensions Calculator","Find display width and height from diagonal inches and aspect ratio.",[positive("Diagonal (in)",27),positive("Horizontal ratio",16),positive("Vertical ratio",9)],(d,x,y)=>({"Width (in)":d*x/Math.hypot(x,y),"Height (in)":d*y/Math.hypot(x,y)}));
  addTool("page-reading-plan","Reading Planner","Divide unfinished pages across available reading days.",[integer("Pages left",260),integer("Days",14)],(p,d)=>({"Daily page target":Math.ceil(p/d)}));
  addTool("attendance-planner","Attendance Planner","Find consecutive classes needed to reach a target attendance rate.",[integer("Classes attended",32,0),integer("Classes held",50),number("Target (%)",75,1,99.99)],(a,t,p)=>{
    check(a<=t,"Attendance cannot exceed classes held.");return {"Current (%)":100*a/t,"Classes needed":Math.max(0,Math.ceil((p*t-100*a)/(100-p)))};
  });
  addTool("exam-target","Final Exam Target","Calculate the final exam score required for a course goal.",[number("Current grade (%)",80,0,100),number("Exam weight (%)",25,1,100),number("Goal (%)",85,0,100)],(a,w,g)=>{
    const needed=(100*g-a*(100-w))/w;return {"Required (%)":needed>100?"Above 100%":Math.max(0,needed)};
  });
  addTool("round-robin","Round Robin Match Count","Count games when each pair plays once or twice.",[integer("Teams",8,2,10000),choice("Schedule","Single","Double")],(n,s)=>({Matches:n*(n-1)/(s==="Double"?1:2)}));
  addTool("timecode","Frame Timecode Converter","Convert a zero-based frame number into non-drop frame timecode.",[integer("Frame",2345,0),integer("Whole frames per second",25,1,120)],(n,f)=>{
    const seconds=Math.floor(n/f);return {Timecode:[Math.floor(seconds/3600),Math.floor(seconds/60)%60,seconds%60,n%f].map(v=>String(v).padStart(2,"0")).join(":")};
  });
  addTool("playback-duration","Playback Duration Calculator","Estimate listening time at a selected playback speed.",[positive("Original minutes",90),positive("Speed multiplier",1.5)],(m,v)=>({"Playback minutes":m/v,"Minutes saved":m-m/v}));
})();
