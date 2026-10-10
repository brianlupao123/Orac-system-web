const fs = require('fs');

const path = './src/data/content.js';
let content = fs.readFileSync(path, 'utf8');

// Add images to divisions
content = content.replace(/id: "engineering",\r?\n\s+title: "Engineering Division",/g, 'id: "engineering",\n    image: IMG.workshop,\n    title: "Engineering Division",');
content = content.replace(/id: "construction",\r?\n\s+title: "Construction Division",/g, 'id: "construction",\n    image: IMG.constructionA,\n    title: "Construction Division",');
content = content.replace(/id: "logistics",\r?\n\s+title: "Transport & Logistics Division",/g, 'id: "logistics",\n    image: IMG.logistics,\n    title: "Transport & Logistics Division",');

// Add images to services (mapped based on title)
const serviceImageMap = {
  "SMPP Projects": "IMG.workshop",
  "Precision Machining": "IMG.renderC",
  "Sandblasting & Industrial": "IMG.sitePhoto1",
  "Conveyor Systems Design": "IMG.conveyorSystems",
  "Conveyor Belt Splicing": "IMG.hotSplice",
  "Conveyor Belt Audits": "IMG.sitePhoto2",
  "Wear-Resistant Lining – Alumina": "IMG.renderD",
  "Wear-Resistant Lining – Industrial Rubber": "IMG.renderE",
  "Conveyor Pulley & Drum Lagging": "IMG.renderA",
  "Shaft Laser Alignment": "IMG.shaftAlignment",
  "Dynamic Fan Balancing": "IMG.renderF",
  "TRU-TRAC Conveyor Products": "IMG.conveyorSystems",
  "Plant & Structural Engineering": "IMG.renderB",
  "Plant Maintenance & Specialized": "IMG.plantMaint",
  "Orac Pavers & Precast": "IMG.constructionA",
  "Concrete Batching & Ready-Mix": "IMG.constructionB",
  "Steel Fixing & Concrete": "IMG.projectOSP004",
  "Turnkey Civil Works": "IMG.sitePhoto3",
  "Hwesa Homes & Precast": "IMG.constructionA",
  "Heavy Haulage, Freight": "IMG.logistics",
  "Yellow Equipment & Earthmoving": "IMG.logistics",
  "Mobile Crane Hire": "IMG.projectOSP008"
};

for (const [key, img] of Object.entries(serviceImageMap)) {
  const regex = new RegExp(`(title: "${key}[^"]*",)`);
  content = content.replace(regex, `$1\n    image: ${img},`);
}

// Add images to case studies
const caseStudyImageMap = {
  "Zimplats Expansion": "IMG.projectOSP004",
  "Shamva Mine Crushing": "IMG.projectOSP008",
  "Underground 17-Level": "IMG.sitePhoto1",
  "Coal Handling Conveyor": "IMG.hotSplice",
  "Tailings Pipework": "IMG.sitePhoto3",
  "Processing Plant Setup": "IMG.plantMaint"
};

for (const [key, img] of Object.entries(caseStudyImageMap)) {
  const regex = new RegExp(`(title: "${key}[^"]*",)`);
  content = content.replace(regex, `$1\n    image: ${img},`);
}

fs.writeFileSync(path, content, 'utf8');

// Patch Services.jsx
const sPath = './src/pages/Services.jsx';
let sContent = fs.readFileSync(sPath, 'utf8');
const sReplacement = `
                  >
                    {s.image && (
                      <div style={{ margin: "-28px -24px 20px", height: 180, overflow: "hidden", borderRadius: "16px 16px 0 0" }}>
                        <img src={s.image} alt={s.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }} className="card-img" />
                      </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
`;
sContent = sContent.replace(/\s+>\r?\n\s+<div style=\{\{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 \}\}>/, sReplacement);
fs.writeFileSync(sPath, sContent, 'utf8');

// Patch Projects.jsx
const pPath = './src/pages/Projects.jsx';
let pContent = fs.readFileSync(pPath, 'utf8');
const pReplacement = `
              >
                {c.image && (
                  <div style={{ margin: "-32px -28px 24px", height: 220, overflow: "hidden", borderRadius: "16px 16px 0 0" }}>
                    <img src={c.image} alt={c.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }} className="card-img" />
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
`;
pContent = pContent.replace(/\s+>\r?\n\s+<div style=\{\{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 \}\}>/, pReplacement);
fs.writeFileSync(pPath, pContent, 'utf8');

// Patch theme.css
const cssPath = './src/theme.css';
let cssContent = fs.readFileSync(cssPath, 'utf8');
if(!cssContent.includes('.card-img')) {
  cssContent += `\n\n.glass:hover .card-img { transform: scale(1.05); }`;
  fs.writeFileSync(cssPath, cssContent, 'utf8');
}

console.log("Successfully patched content and UI!");
