import fs from "fs";
import path from "path";
import { Compiler } from "inkjs/compiler/Compiler";

const INK_DIR = path.join(process.cwd(), "ink");
const INK_FILE = path.join(INK_DIR, "story.ink");
const OUTPUT_FILE = path.join(process.cwd(), "public", "story.txt");

const resolveIncludes = (
  content: string,
  basePath: string,
  visitedFiles: Set<string> = new Set()
): string => {
  return content.replace(/INCLUDE\s+(\S+)/g, (_, filename) => {
    const fullPath = path.resolve(basePath, filename);

    if (visitedFiles.has(fullPath)) {
      console.warn(`⚠ Inclusion circulaire: ${fullPath}`);
      return "";
    }

    visitedFiles.add(fullPath);

    try {
      const includedContent = fs.readFileSync(fullPath, "utf8");
      return resolveIncludes(includedContent, path.dirname(fullPath), visitedFiles);
    } catch (error) {
      console.error(`✗ Erreur lecture ${fullPath}: ${error}`);
      return `// Erreur: ${filename}`;
    }
  });
};

const compile = () => {
  try {
    const inkSource = fs.readFileSync(INK_FILE, "utf-8");
    const resolvedContent = resolveIncludes(inkSource, INK_DIR);

    const compiler = new Compiler(resolvedContent);
    const compiled = compiler.Compile();
    const storyJson = compiled.ToJson();

    fs.writeFileSync(OUTPUT_FILE, JSON.stringify(storyJson, null, 2));
    console.log(`\x1b[32m✓ Compilé: ${OUTPUT_FILE}\x1b[0m`);
  } catch (error) {
    console.error(`\x1b[31m✗ Erreur:\x1b[0m`, error);
  }
};

// Debounce pour éviter les compilations multiples
let timeout: NodeJS.Timeout | null = null;
const debouncedCompile = () => {
  if (timeout) clearTimeout(timeout);
  timeout = setTimeout(compile, 100);
};

console.log(`Surveillance des fichiers .ink dans ${INK_DIR}/`);
console.log("Ctrl+C pour arrêter\n---");

// Compilation initiale
compile();

// Lister et surveiller les fichiers .ink
const inkFiles = fs.readdirSync(INK_DIR).filter((f) => f.endsWith(".ink"));
console.log("Fichiers surveillés:", inkFiles);

fs.watch(INK_DIR, (eventType, filename) => {
  if (filename && filename.endsWith(".ink")) {
    console.log(`\x1b[33m→ ${eventType}: ${filename}\x1b[0m`);
    debouncedCompile();
  }
});

console.log("Watcher prêt, en attente de modifications...");
