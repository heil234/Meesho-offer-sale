$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$root = 'C:\Users\aruns\Downloads\Meesho\Meesho'
$seeds = Get-Content -Raw (Join-Path $root 'src/data/productSeeds.json') | ConvertFrom-Json
$outDir = Join-Path $root 'public/assets/products'
$count = 0

foreach ($seed in $seeds) {
  if ($seed.category -ne 'women-ethnic') { continue }
  $sourcePath = Join-Path $outDir "$($seed.id)-1.jpg"
  $source = [System.Drawing.Image]::FromFile($sourcePath)
  try {
    $third = [int]($source.Width / 3)
    for ($i = 0; $i -lt 3; $i++) {
      $x = $i * $third
      $width = if ($i -eq 2) { $source.Width - $x } else { $third }
      $crop = [System.Drawing.Rectangle]::new($x, 0, $width, $source.Height)
      $canvas = [System.Drawing.Bitmap]::new($width, $source.Height)
      try {
        $graphics = [System.Drawing.Graphics]::FromImage($canvas)
        try { $graphics.DrawImage($source, [System.Drawing.Rectangle]::new(0, 0, $width, $source.Height), $crop, [System.Drawing.GraphicsUnit]::Pixel) }
        finally { $graphics.Dispose() }
        $target = Join-Path $outDir "$($seed.id)-detail-$($i + 1).jpg"
        $canvas.Save($target, [System.Drawing.Imaging.ImageFormat]::Jpeg)
      } finally { $canvas.Dispose() }
    }
  } finally { $source.Dispose() }
  $count++
}
Write-Output "Created $($count * 3) individual ethnic detail images for $count products."
