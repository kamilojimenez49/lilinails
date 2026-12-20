import {readFileSync} from "node:fs"
const proxy = {"/api":{target:"https://lilinails-estudio-rosa.bracedhazel17.chatgpt.site",changeOrigin:true}}
export default {plugins:[{name:"seo",generateBundle(){for(const fileName of ["robots.txt","sitemap.xml","google7d9f901d813fd303.html"])this.emitFile({type:"asset",fileName,source:readFileSync(fileName)})}}],server:{proxy},preview:{proxy},oxc:{jsx:{runtime:"automatic"}}}
