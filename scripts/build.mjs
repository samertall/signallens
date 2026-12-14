import {mkdir,copyFile} from "node:fs/promises";
await mkdir("dist",{recursive:true});
for(const path of ["index.html","styles.css","app.js","favicon.svg"])await copyFile(path,"dist/"+path);
