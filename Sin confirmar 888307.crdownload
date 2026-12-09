# Estudio HZ - Optimiza las fotos de /images para la web
# - Achica a 2000 px el lado mas largo y guarda JPG a calidad 82
# - Guarda copia de los originales en ..\fotos-originales-estudiohz (fuera del repo)
# - Solo toca fotos JPG pesadas (mas de 1.5 MB) y que midan mas de 2000 px
# - Se puede correr las veces que quieras: las ya optimizadas se saltean

Add-Type -AssemblyName PresentationCore

$repo     = $PSScriptRoot
$root     = Join-Path $repo "images"
$backup   = Join-Path (Split-Path $repo) "fotos-originales-estudiohz"
$maxSide  = 2000
$quality  = 82
$minBytes = 1.5MB

if (-not (Test-Path $root)) { Write-Host "No encuentro la carpeta images en $repo"; exit 1 }

$hechas = 0; $saltadas = 0; $errores = 0

Get-ChildItem $root -Recurse -File | Where-Object { $_.Extension -match '^\.(jpg|jpeg)$' } | ForEach-Object {
  $f = $_
  $rel = $f.FullName.Substring($root.Length + 1)
  $tmp = $f.FullName + ".tmp"
  try {
    if ($f.Length -le $minBytes) { $saltadas++; return }

    # leer a memoria (no deja el archivo bloqueado)
    $fs = New-Object System.IO.FileStream($f.FullName, 'Open', 'Read', 'ReadWrite')
    $ms = New-Object System.IO.MemoryStream
    $fs.CopyTo($ms); $fs.Close()
    $ms.Position = 0
    $dec = [System.Windows.Media.Imaging.BitmapDecoder]::Create($ms, 'None', 'OnLoad')
    $pw = $dec.Frames[0].PixelWidth; $ph = $dec.Frames[0].PixelHeight

    if ([Math]::Max($pw, $ph) -le $maxSide) { $ms.Dispose(); $saltadas++; return }

    # copia de seguridad del original
    $dest = Join-Path $backup $rel
    New-Item -ItemType Directory -Force -Path (Split-Path $dest) | Out-Null
    if (-not (Test-Path $dest)) { Copy-Item $f.FullName $dest }

    $ms.Position = 0
    $bi = New-Object System.Windows.Media.Imaging.BitmapImage
    $bi.BeginInit()
    $bi.StreamSource = $ms
    $bi.CacheOption = 'OnLoad'
    if ($pw -ge $ph) { $bi.DecodePixelWidth = $maxSide } else { $bi.DecodePixelHeight = $maxSide }
    $bi.EndInit()
    $bi.Freeze()
    $ms.Dispose()

    $enc = New-Object System.Windows.Media.Imaging.JpegBitmapEncoder
    $enc.QualityLevel = $quality
    $enc.Frames.Add([System.Windows.Media.Imaging.BitmapFrame]::Create($bi))
    $out = [System.IO.File]::Create($tmp)
    $enc.Save($out)
    $out.Close()

    Move-Item -Force $tmp $f.FullName
    $hechas++
    "{0}: {1}x{2} -> {3:N2} MB" -f $rel, $pw, $ph, ((Get-Item $f.FullName).Length / 1MB)
  } catch {
    $errores++
    if (Test-Path $tmp) { Remove-Item $tmp -Force -ErrorAction SilentlyContinue }
    "ERROR en ${rel}: $($_.Exception.Message)"
  }
}

""
"Listo. Optimizadas: $hechas | Ya estaban bien: $saltadas | Errores: $errores"
"Originales guardados en: $backup"
"Ahora hace commit y push en GitHub Desktop."
