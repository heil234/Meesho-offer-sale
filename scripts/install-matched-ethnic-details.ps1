$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing

$generatedRoot = 'C:\Users\aruns\.codex\generated_images\01a22baa-2c5d-7ef0-8b81-9dc9d1e5787b'
$projectRoot = 'C:\Users\aruns\Downloads\Meesho\Meesho'
$outDir = Join-Path $projectRoot 'public/assets/products'
$seeds = Get-Content -Raw (Join-Path $projectRoot 'src/data/productSeeds.json') | ConvertFrom-Json
$ids = @($seeds | Where-Object { $_.category -eq 'women-ethnic' } | Select-Object -ExpandProperty id)
$sheets = @(Get-ChildItem $generatedRoot -Filter '*.png' | Sort-Object LastWriteTime | Select-Object -Last $ids.Count)

function Get-MeanColor($image, $rect) {
  $points = @(
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.35), $rect.Y + [int]($rect.Height * 0.35)),
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.50), $rect.Y + [int]($rect.Height * 0.35)),
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.65), $rect.Y + [int]($rect.Height * 0.35)),
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.35), $rect.Y + [int]($rect.Height * 0.55)),
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.50), $rect.Y + [int]($rect.Height * 0.55)),
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.65), $rect.Y + [int]($rect.Height * 0.55)),
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.35), $rect.Y + [int]($rect.Height * 0.72)),
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.50), $rect.Y + [int]($rect.Height * 0.72)),
    [System.Drawing.Point]::new($rect.X + [int]($rect.Width * 0.65), $rect.Y + [int]($rect.Height * 0.72))
  )
  [double]$red = 0; [double]$green = 0; [double]$blue = 0
  foreach ($point in $points) {
    $pixel = $image.GetPixel($point.X, $point.Y)
    $red = $red + [double]$pixel.R
    $green = $green + [double]$pixel.G
    $blue = $blue + [double]$pixel.B
  }
  return ,@($red / 9.0, $green / 9.0, $blue / 9.0)
}

function Get-Signature($path, $mode) {
  $image = [System.Drawing.Bitmap]::new($path)
  try {
    if ($mode -eq 'cover') {
      $third = [int]($image.Width / 3)
      return @(
        (Get-MeanColor $image ([System.Drawing.Rectangle]::new(0, 0, $third, $image.Height))),
        (Get-MeanColor $image ([System.Drawing.Rectangle]::new($third, 0, $third, $image.Height))),
        (Get-MeanColor $image ([System.Drawing.Rectangle]::new($third * 2, 0, $image.Width - ($third * 2), $image.Height)))
      )
    }
    $w = [int]($image.Width / 2); $h = [int]($image.Height / 2)
    return @(
      (Get-MeanColor $image ([System.Drawing.Rectangle]::new(0, 0, $w, $h))),
      (Get-MeanColor $image ([System.Drawing.Rectangle]::new($w, 0, $image.Width - $w, $h))),
      (Get-MeanColor $image ([System.Drawing.Rectangle]::new(0, $h, $w, $image.Height - $h)))
    )
  } finally { $image.Dispose() }
}

function Get-Score($a, $b) {
  $score = 0.0
  for ($i = 0; $i -lt 3; $i++) {
    for ($j = 0; $j -lt 3; $j++) { $score += [math]::Abs($a[$i][$j] - $b[$i][$j]) }
  }
  return $score
}

$coverSigs = @{}
foreach ($id in $ids) { $coverSigs[$id] = Get-Signature (Join-Path $outDir "$id-1.jpg") 'cover' }
$sheetSigs = @{}
foreach ($sheet in $sheets) { $sheetSigs[$sheet.FullName] = Get-Signature $sheet.FullName 'sheet' }

$pairs = foreach ($id in $ids) {
  foreach ($sheetPath in $sheetSigs.Keys) { [pscustomobject]@{ Id = $id; Sheet = $sheetPath; Score = Get-Score $coverSigs[$id] $sheetSigs[$sheetPath] } }
}
$usedIds = @{}; $usedSheets = @{}; $matches = @{}
foreach ($pair in ($pairs | Sort-Object Score)) {
  if (!$usedIds.ContainsKey($pair.Id) -and !$usedSheets.ContainsKey($pair.Sheet)) {
    $matches[$pair.Id] = $pair.Sheet; $usedIds[$pair.Id] = $true; $usedSheets[$pair.Sheet] = $true
  }
}
if ($matches.Count -ne $ids.Count) { throw "Only matched $($matches.Count) of $($ids.Count) ethnic products." }

foreach ($id in $ids) {
  $source = [System.Drawing.Image]::FromFile($matches[$id])
  try {
    $w = [int]($source.Width / 2); $h = [int]($source.Height / 2)
    $crops = @(
      [System.Drawing.Rectangle]::new(0, 0, $w - 6, $h - 6),
      [System.Drawing.Rectangle]::new($w + 6, 0, $source.Width - $w - 6, $h - 6),
      [System.Drawing.Rectangle]::new(0, $h + 6, $w - 6, $source.Height - $h - 6)
    )
    for ($i = 0; $i -lt 3; $i++) {
      $crop = $crops[$i]; $canvas = [System.Drawing.Bitmap]::new($crop.Width, $crop.Height)
      try {
        $graphics = [System.Drawing.Graphics]::FromImage($canvas)
        try { $graphics.DrawImage($source, [System.Drawing.Rectangle]::new(0, 0, $crop.Width, $crop.Height), $crop, [System.Drawing.GraphicsUnit]::Pixel) }
        finally { $graphics.Dispose() }
        $canvas.Save((Join-Path $outDir "$id-detail-$($i + 1).jpg"), [System.Drawing.Imaging.ImageFormat]::Jpeg)
      } finally { $canvas.Dispose() }
    }
  } finally { $source.Dispose() }
}
Write-Output "Matched and installed 294 generated ethnic detail photos for 98 products."
