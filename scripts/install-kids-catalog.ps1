$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$projectRoot = Split-Path -Parent $PSScriptRoot
$generatedRoot = 'C:\Users\aruns\.codex\generated_images\01a22baa-2c5d-7ef0-8b81-9dc9d1e5787b'
$sheets = @(
  'exec-87eb13f3-c8e8-4a3a-a63d-0811a627e95c.png',
  'exec-2476bbe9-87df-4af9-b768-e2da22418834.png',
  'exec-35c327aa-48ad-4484-ab33-56feaadd3f0e.png',
  'exec-cd545abb-340f-4b80-b9cb-3a773030b350.png',
  'exec-369b8b2b-3d25-4eb8-ac2e-1f8b45de6a7b.png',
  'exec-f5d9f93b-fd80-4919-95b2-f0f2697e8d4c.png'
)
$ids = @('p024') + (400..419 | ForEach-Object { "p$_" })
$outDir = Join-Path $projectRoot 'public/assets/products'
$index = 0

foreach ($sheetName in $sheets) {
  $source = [System.Drawing.Image]::FromFile((Join-Path $generatedRoot $sheetName))
  try {
    $halfWidth = [int]($source.Width / 2)
    $halfHeight = [int]($source.Height / 2)
    $crops = @(
      [System.Drawing.Rectangle]::new(0, 0, $halfWidth - 6, $halfHeight - 6),
      [System.Drawing.Rectangle]::new($halfWidth + 6, 0, $source.Width - $halfWidth - 6, $halfHeight - 6),
      [System.Drawing.Rectangle]::new(0, $halfHeight + 6, $halfWidth - 6, $source.Height - $halfHeight - 6),
      [System.Drawing.Rectangle]::new($halfWidth + 6, $halfHeight + 6, $source.Width - $halfWidth - 6, $source.Height - $halfHeight - 6)
    )
    foreach ($crop in $crops) {
      if ($index -ge $ids.Count) { break }
      $canvas = [System.Drawing.Bitmap]::new($crop.Width, $crop.Height)
      try {
        $graphics = [System.Drawing.Graphics]::FromImage($canvas)
        try { $graphics.DrawImage($source, [System.Drawing.Rectangle]::new(0, 0, $crop.Width, $crop.Height), $crop, [System.Drawing.GraphicsUnit]::Pixel) }
        finally { $graphics.Dispose() }
        $canvas.Save((Join-Path $outDir "$($ids[$index])-1.png"), [System.Drawing.Imaging.ImageFormat]::Png)
      } finally { $canvas.Dispose() }
      $index++
    }
  } finally { $source.Dispose() }
}
Write-Output "Installed $index distinct Kids catalog images."
