// Genere les PNG du logo Apple Music aux tailles attendues par le manifest
// Stream Deck. DA 2026 (iOS/macOS 27.2) : noir et blanc.
// Source : l'icone 256 px de l'app Apple Music Windows (version claire, note
// noire sur plaque blanche : Images\Square44x44Logo.targetsize-256_altform-
// unplated.png dans son dossier WindowsApps), copiee dans am-icon-pack/
// (gitignore, usage local uniquement).
//  - touche (key) : couleurs inversees -> note blanche sur plaque noire ;
//    le gamma ecrase l'ombre portee (devenue un halo gris une fois inversee).
//  - icones categorie/liste d'actions : note blanche seule sur fond
//    transparent (guidelines Elgato), recadree sur la note.
import { Resvg } from "@resvg/resvg-js";
import { readFileSync, writeFileSync } from "node:fs";

const icon = readFileSync("am-icon-pack/2026/Square44x44Logo.targetsize-256_altform-unplated.png").toString("base64");
const image = (filter) => `<image href="data:image/png;base64,${icon}" width="256" height="256" filter="url(#${filter})"/>`;

const plate = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
	<filter id="f"><feColorMatrix type="matrix" values="-1 0 0 0 1  0 -1 0 0 1  0 0 -1 0 1  0 0 0 1 0"/><feComponentTransfer><feFuncR type="gamma" exponent="4"/><feFuncG type="gamma" exponent="4"/><feFuncB type="gamma" exponent="4"/></feComponentTransfer></filter>
	${image("f")}
</svg>`;

// Alpha = sombre-ness du pixel (la note), masque par l'alpha d'origine pour
// garder les coins transparents ; la pente/intercept coupe l'ombre claire.
// Cadrage : bornes de la note mesurees sur l asset d oct. 2026 (x 47-187,
// y 33-221), centrees dans un carre avec ~8 px de marge. A remesurer si
// Apple change l asset.
const VIEWBOX = "15 25 204 204";
const glyph = `<svg xmlns="http://www.w3.org/2000/svg" width="204" height="204" viewBox="${VIEWBOX}">
	<filter id="g" x="0" y="0" width="100%" height="100%"><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  -0.333 -0.333 -0.333 0 1"/><feComponentTransfer><feFuncA type="linear" slope="2" intercept="-0.6"/></feComponentTransfer><feComposite in2="SourceAlpha" operator="in"/></filter>
	${image("g")}
</svg>`;

const base = "com.alexisvscsharp.nowplaying.sdPlugin";

function render(svg, size, outPath) {
	const resvg = new Resvg(svg, { fitTo: { mode: "width", value: size } });
	writeFileSync(outPath, resvg.render().asPng());
	console.log("wrote", outPath);
}

render(glyph, 28, `${base}/imgs/plugin/category-icon.png`);
render(glyph, 56, `${base}/imgs/plugin/category-icon@2x.png`);
render(glyph, 20, `${base}/imgs/actions/now-playing/icon.png`);
render(glyph, 40, `${base}/imgs/actions/now-playing/icon@2x.png`);
render(plate, 72, `${base}/imgs/actions/now-playing/key.png`);
render(plate, 144, `${base}/imgs/actions/now-playing/key@2x.png`);
