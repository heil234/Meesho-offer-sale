$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$generatedRoot = 'C:\Users\aruns\.codex\generated_images\01a22baa-2c5d-7ef0-8b81-9dc9d1e5787b'
$projectRoot = 'C:\Users\aruns\Downloads\Meesho\Meesho'
$outDir = Join-Path $projectRoot 'public/assets/products'
$seeds = Get-Content -Raw (Join-Path $projectRoot 'src/data/productSeeds.json') | ConvertFrom-Json
$ids = @($seeds | Where-Object { $_.category -eq 'women-ethnic' } | Select-Object -ExpandProperty id)
$sheets = @(Get-ChildItem $generatedRoot -Filter '*.png' | Sort-Object LastWriteTime | Select-Object -Last $ids.Count)
if ($sheets.Count -ne $ids.Count) { throw "Expected $($ids.Count) generated sheets, found $($sheets.Count)." }

for ($sheetIndex = 0; $sheetIndex -lt $ids.Count; $sheetIndex++) {
  $source = [System.Drawing.Image]::FromFile($sheets[$sheetIndex].FullName)
  try {
    $halfWidth = [int]($source.Width / 2)
    $halfHeight = [int]($source.Height / 2)
    $crops = @(
      [System.Drawing.Rectangle]::new(0, 0, $halfWidth - 6, $halfHeight - 6),
      [System.Drawing.Rectangle]::new($halfWidth + 6, 0, $source.Width - $halfWidth - 6, $halfHeight - 6),
      [System.Drawing.Rectangle]::new(0, $halfHeight + 6, $halfWidth - 6, $source.Height - $halfHeight - 6)
    )
    for ($i = 0; $i -lt 3; $i++) {
      $crop = $crops[$i]
      $canvas = [System.Drawing.Bitmap]::new($crop.Width, $crop.Height)
      try {
        $graphics = [System.Drawing.Graphics]::FromImage($canvas)
        try { $graphics.DrawImage($source, [System.Drawing.Rectangle]::new(0, 0, $crop.Width, $crop.Height), $crop, [System.Drawing.GraphicsUnit]::Pixel) }
        finally { $graphics.Dispose() }
        $canvas.Save((Join-Path $outDir "$($ids[$sheetIndex])-detail-$($i + 1).jpg"), [System.Drawing.Imaging.ImageFormat]::Jpeg)
      } finally { $canvas.Dispose() }
    }
  } finally { $source.Dispose() }
}
Write-Output "Installed $($ids.Count * 3) regenerated ethnic detail photos for $($ids.Count) products."
