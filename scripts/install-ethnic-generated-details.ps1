$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$generatedRoot = 'C:\Users\aruns\.codex\generated_images\01a22baa-2c5d-7ef0-8b81-9dc9d1e5787b'
$outDir = 'C:\Users\aruns\Downloads\Meesho\Meesho\public\assets\products'
$sheets = @(
  'exec-0758537a-baab-4008-9110-065d5b7a416c.png',
  'exec-31ef03a3-c7e9-4df3-9d25-9e2191b3e88c.png',
  'exec-839bb0bc-6908-4e88-9590-90253ae7a2da.png',
  'exec-2fd692d8-33f4-489b-8f35-85da067ce68a.png',
  'exec-da6e4a83-ff9d-4b64-864f-2ae06b1fe59c.png',
  'exec-b742159c-7a61-4d5d-9012-421af437ffc2.png',
  'exec-8161bf59-373c-43b7-ad4e-2b3f27c84d39.png',
  'exec-d9843d79-a1c6-4fed-9043-f52126f23d66.png',
  'exec-16ac81fa-6adb-4a19-9853-36c3e29044ee.png',
  'exec-4ae6bfe4-1cf5-43af-a609-0fdd07f3c343.png'
)
$ids = 201..210 | ForEach-Object { "p$_" }

for ($sheetIndex = 0; $sheetIndex -lt $sheets.Count; $sheetIndex++) {
  $source = [System.Drawing.Image]::FromFile((Join-Path $generatedRoot $sheets[$sheetIndex]))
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
Write-Output 'Installed 30 newly generated ethnic detail photos for p201-p210.'
