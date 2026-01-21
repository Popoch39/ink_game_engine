import fs from "fs";
import path from "path";
import { Compiler } from "inkjs/compiler/Compiler";

const resolveIncludes = (
  content: string,
  basePath: string,
  visitedFiles: Set<string> = new Set()
): string => {
  return content.replace(/INCLUDE\s+(\S+)/g, (match, filename) => {
    const fullPath = path.resolve(basePath, filename);

    if (visitedFiles.has(fullPath)) {
      console.warn(`Attention : Inclusion circulaire détectée pour ${fullPath}. Ignoré.`);
      return "";
    }

    visitedFiles.add(fullPath);

    try {
      const includedContent = fs.readFileSync(fullPath, "utf8");
      return resolveIncludes(includedContent, path.dirname(fullPath), visitedFiles);
    } catch (error) {
      console.error(`Erreur lors de la lecture du fichier ${fullPath}: ${error}`);
      return `// Erreur d'inclusion: ${filename}`;
    }
  });
};

try {
  const inkDir = path.join(process.cwd(), "ink");
  const inkFilePath = path.join(inkDir, "story.ink");
  const outputPath = path.join(process.cwd(), "public", "story.txt");

  const inkSource = fs.readFileSync(inkFilePath, "utf-8");
  const resolvedContent = resolveIncludes(inkSource, inkDir);

  const compiler = new Compiler(resolvedContent);
  const compiled = compiler.Compile();
  const storyJson = compiled.ToJson();

  fs.writeFileSync(outputPath, storyJson);
  console.log(`✓ Compilé: ${outputPath}`);
} catch (error) {
  console.error("Erreur:", error);
  process.exit(1);
}
