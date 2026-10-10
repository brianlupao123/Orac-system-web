const fs = require('fs');

// Patch Services.jsx
const sPath = './src/pages/Services.jsx';
let sContent = fs.readFileSync(sPath, 'utf8');
const sReplacement = 
                  >
                    {s.image && (
                      <div style={{ margin: "-28px -24px 20px", height: 180, overflow: "hidden", borderRadius: "16px 16px 0 0" }}>
                        <img src={s.image} alt={s.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }} className="card-img" />
                      </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
;
sContent = sContent.replace(/\s+>\r?\n\s+<div style=\{\{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 \}\}>/, sReplacement);
fs.writeFileSync(sPath, sContent, 'utf8');

// Patch Projects.jsx
const pPath = './src/pages/Projects.jsx';
let pContent = fs.readFileSync(pPath, 'utf8');
const pReplacement = 
              >
                {c.image && (
                  <div style={{ margin: "-32px -28px 24px", height: 220, overflow: "hidden", borderRadius: "16px 16px 0 0" }}>
                    <img src={c.image} alt={c.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.5s ease" }} className="card-img" />
                  </div>
                )}
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
;
pContent = pContent.replace(/\s+>\r?\n\s+<div style=\{\{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 \}\}>/, pReplacement);

// Optional: The video embed is already correctly parsing the Youtube source but let's confirm it in Projects.jsx:
// The Projects.jsx has an iframe: <iframe width="100%" height="100%" src="https://www.youtube.com/embed?listType=user_uploads&list=UCGI1teERVbIS0bXV6A74slQ" ...>
// This is already perfectly valid.

fs.writeFileSync(pPath, pContent, 'utf8');

// Patch theme.css for hover effect
const cssPath = './src/theme.css';
let cssContent = fs.readFileSync(cssPath, 'utf8');
if(!cssContent.includes('.card-img')) {
  cssContent += \n\n.glass:hover .card-img { transform: scale(1.05); };
  fs.writeFileSync(cssPath, cssContent, 'utf8');
}
console.log("Successfully patched Services.jsx and Projects.jsx");
