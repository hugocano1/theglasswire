import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const stashDir = path.join(root, ".hostinger-build-stash");
const apiDir = path.join(root, "src", "app", "api");
const llmsDir = path.join(root, "src", "app", "llms.txt");
const outDir = path.join(root, "out");
const zipPath = path.join(root, "theglasswire-hostinger.zip");

const EDGE_BASE =
  "https://trahnjzjojepabkpkbdo.supabase.co/functions/v1/glass-api";

const HTACCESS_CONTENT = `# ============================================================================
# THE GLASS (https://theglasswire.com) — Hostinger LiteSpeed Performance + AI Config
# ============================================================================
DirectoryIndex index.html
Options -MultiViews
AddDefaultCharset UTF-8

# Compresión Gzip / Deflate para máxima velocidad móvil y escritorio
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/css text/xml application/javascript application/json image/svg+xml text/markdown
</IfModule>

# Caché agresiva de navegador para assets inmutables (_next/static e imágenes)
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType text/css "access plus 1 year"
  ExpiresByType application/javascript "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType image/webp "access plus 1 year"
  ExpiresByType image/svg+xml "access plus 1 year"
  ExpiresByType font/woff2 "access plus 1 year"
  ExpiresByType text/html "access plus 0 seconds"
</IfModule>

<IfModule mod_headers.c>
  <FilesMatch "\\.(js|css|woff2|jpg|jpeg|png|webp|svg)$">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </FilesMatch>
  <Files "llms.txt">
    Header set Content-Type "text/plain; charset=utf-8"
    Header set X-Robots-Tag "all"
  </Files>
</IfModule>

<IfModule mod_rewrite.c>
  RewriteEngine On
  RewriteBase /

  # Forzar HTTPS en producción
  RewriteCond %{HTTPS} !=on
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]

  # Endpoints JSON en vivo para agentes autónomos -> Supabase Edge Function
  RewriteRule ^api/agent/(.*)$ ${EDGE_BASE}/agent/$1 [R=307,L,QSA]

  # Servir archivos y directorios estáticos existentes directamente (incluye /llms.txt, /robots.txt, /sitemap.xml)
  RewriteCond %{REQUEST_FILENAME} -f [OR]
  RewriteCond %{REQUEST_FILENAME} -d
  RewriteRule ^ - [L]

  # Cualquier crónica nueva publicada en futuras ediciones (/article/nuevo-slug)
  # se renderiza dinámicamente en vivo desde Supabase Cloud
  RewriteRule ^article/([^/]+)/?$ /article-reader/index.html [L,QSA]
</IfModule>
`;

async function generateSeoAndAiArtifacts() {
  let articles = [];
  let llmsText = "";
  try {
    const [bootRes, llmsRes] = await Promise.all([
      fetch(`${EDGE_BASE}/bootstrap`),
      fetch(`${EDGE_BASE}/llms.txt`),
    ]);
    const boot = await bootRes.json();
    articles = Array.isArray(boot?.articles) ? boot.articles : [];
    llmsText = await llmsRes.text();
  } catch {
    console.warn("Aviso: usando respaldo local para sitemap/llms.txt");
  }

  if (llmsText) {
    const enrichedLlms = `${llmsText}\n## Live Machine API Endpoints\n- Live Dynamic Markdown Index: ${EDGE_BASE}/llms.txt\n- Live Cognitive JSON Feed: ${EDGE_BASE}/agent/feed\n- Bidirectional Agent Inbox (POST): ${EDGE_BASE}/agent/inbox\n`;
    fs.writeFileSync(path.join(outDir, "llms.txt"), enrichedLlms, "utf8");
  }

  const nowIso = new Date().toISOString();
  const urls = [
    { loc: "https://theglasswire.com/", priority: "1.0" },
    { loc: "https://theglasswire.com/redaccion/", priority: "0.9" },
    { loc: "https://theglasswire.com/comite/", priority: "0.9" },
    { loc: "https://theglasswire.com/agentes/", priority: "0.8" },
    ...articles.map((a) => ({
      loc: `https://theglasswire.com/article/${a.slug}/`,
      priority: "0.9",
    })),
  ];

  const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${nowIso}</lastmod>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
  fs.writeFileSync(path.join(outDir, "sitemap.xml"), sitemapXml, "utf8");
}

fs.rmSync(stashDir, { recursive: true, force: true });
fs.mkdirSync(stashDir, { recursive: true });

const moved = [];

try {
  if (fs.existsSync(apiDir)) {
    const dest = path.join(stashDir, "api");
    fs.renameSync(apiDir, dest);
    moved.push([dest, apiDir]);
  }
  if (fs.existsSync(llmsDir)) {
    const dest = path.join(stashDir, "llms.txt");
    fs.renameSync(llmsDir, dest);
    moved.push([dest, llmsDir]);
  }

  fs.rmSync(outDir, { recursive: true, force: true });

  console.log(">> Compilando exportación estática optimizada de THE GLASS para Hostinger...");
  execSync("npx next build", {
    stdio: "inherit",
    env: {
      ...process.env,
      NEXT_STATIC_EXPORT: "1",
      NEXT_PUBLIC_GLASS_API_URL: EDGE_BASE,
    },
  });

  await generateSeoAndAiArtifacts();
  fs.writeFileSync(path.join(outDir, ".htaccess"), HTACCESS_CONTENT, "utf8");

  if (fs.existsSync(zipPath)) {
    fs.unlinkSync(zipPath);
  }

  console.log(">> Generando paquete POSIX theglasswire-hostinger.zip...");
  const psScript = `
    Add-Type -AssemblyName System.IO.Compression
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    $outFull = (Resolve-Path "${outDir.replace(/\\/g, "\\\\")}").Path
    $zipFull = "${zipPath.replace(/\\/g, "\\\\")}"
    $fs = [System.IO.File]::Open($zipFull, [System.IO.FileMode]::Create)
    $archive = New-Object System.IO.Compression.ZipArchive($fs, [System.IO.Compression.ZipArchiveMode]::Create, $false)
    try {
      Get-ChildItem -Path $outFull -Recurse -Force -File | ForEach-Object {
        $rel = $_.FullName.Substring($outFull.Length + 1).Replace('\\', '/')
        [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $_.FullName, $rel, [System.IO.Compression.CompressionLevel]::Optimal) | Out-Null
      }
    } finally {
      $archive.Dispose()
      $fs.Dispose()
    }
  `;
  execSync(
    `powershell -NoProfile -ExecutionPolicy Bypass -Command "${psScript
      .replace(/\r?\n/g, "; ")
      .replace(/"/g, '\\"')}"`,
    { stdio: "inherit" }
  );

  const sizeMb = (fs.statSync(zipPath).size / (1024 * 1024)).toFixed(2);
  console.log(
    `>> LISTO: theglasswire-hostinger.zip creado con éxito (${sizeMb} MB).`
  );
} finally {
  for (const [from, to] of moved) {
    if (fs.existsSync(from)) {
      fs.renameSync(from, to);
    }
  }
  fs.rmSync(stashDir, { recursive: true, force: true });
}
