import fs from "fs";
import path from "path";
import { swaggerSpec } from "../src/lib/swagger";

const outputPath = path.join(process.cwd(), "public", "swagger-spec.json");

// Ensure public directory exists
const publicDir = path.dirname(outputPath);
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

fs.writeFileSync(outputPath, JSON.stringify(swaggerSpec, null, 2));

const pathsCount = Object.keys((swaggerSpec as Record<string, unknown>).paths || {}).length;
console.log(`Swagger spec generated: ${pathsCount} paths -> ${outputPath}`);
